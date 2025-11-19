-- Create notifications table for real-time notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('assessment_completed', 'feedback_submitted', 'course_enrolled', 'achievement_unlocked')),
  related_id UUID,
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Users can view their own notifications
CREATE POLICY "Users can view their own notifications"
ON public.notifications
FOR SELECT
USING (auth.uid() = user_id);

-- System can insert notifications (we'll use service role or triggers)
CREATE POLICY "Anyone can insert notifications"
ON public.notifications
FOR INSERT
WITH CHECK (true);

-- Users can update their own notifications (mark as read)
CREATE POLICY "Users can update their own notifications"
ON public.notifications
FOR UPDATE
USING (auth.uid() = user_id);

-- Enable realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- Enable realtime for assessment_attempts (for monitoring)
ALTER PUBLICATION supabase_realtime ADD TABLE public.assessment_attempts;

-- Enable realtime for feedbacks
ALTER PUBLICATION supabase_realtime ADD TABLE public.feedbacks;

-- Function to create notification when assessment is completed
CREATE OR REPLACE FUNCTION public.notify_assessment_completed()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  course_creator UUID;
  student_name TEXT;
  assessment_title TEXT;
BEGIN
  -- Get course creator
  SELECT c.created_by INTO course_creator
  FROM assessments a
  JOIN courses c ON a.course_id = c.id
  WHERE a.id = NEW.assessment_id;
  
  -- Get student name
  SELECT full_name INTO student_name
  FROM profiles
  WHERE id = NEW.user_id;
  
  -- Get assessment title
  SELECT title INTO assessment_title
  FROM assessments
  WHERE id = NEW.assessment_id;
  
  -- Create notification for course creator
  IF NEW.completed_at IS NOT NULL AND course_creator IS NOT NULL THEN
    INSERT INTO notifications (user_id, title, message, type, related_id)
    VALUES (
      course_creator,
      'Assessment Completed',
      student_name || ' completed "' || assessment_title || '" with a score of ' || COALESCE(NEW.score::TEXT, '0') || '%',
      'assessment_completed',
      NEW.assessment_id
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger for assessment completion notifications
DROP TRIGGER IF EXISTS on_assessment_completed ON public.assessment_attempts;
CREATE TRIGGER on_assessment_completed
  AFTER INSERT OR UPDATE ON public.assessment_attempts
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_assessment_completed();

-- Function to create notification when feedback is submitted
CREATE OR REPLACE FUNCTION public.notify_feedback_submitted()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  course_creator UUID;
  student_name TEXT;
  course_title TEXT;
BEGIN
  -- Get course creator and title
  SELECT created_by, title INTO course_creator, course_title
  FROM courses
  WHERE id = NEW.course_id;
  
  -- Get student name
  SELECT full_name INTO student_name
  FROM profiles
  WHERE id = NEW.user_id;
  
  -- Create notification for course creator
  IF course_creator IS NOT NULL THEN
    INSERT INTO notifications (user_id, title, message, type, related_id)
    VALUES (
      course_creator,
      'New Feedback Received',
      student_name || ' submitted feedback for "' || course_title || '" with a ' || NEW.rating || '-star rating',
      'feedback_submitted',
      NEW.course_id
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger for feedback submission notifications
DROP TRIGGER IF EXISTS on_feedback_submitted ON public.feedbacks;
CREATE TRIGGER on_feedback_submitted
  AFTER INSERT ON public.feedbacks
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_feedback_submitted();

-- Create view for analytics
CREATE OR REPLACE VIEW public.course_analytics AS
SELECT 
  c.id as course_id,
  c.title,
  c.created_by,
  COUNT(DISTINCT up.user_id) as total_students,
  COUNT(DISTINCT CASE WHEN up.status = 'completed' THEN up.user_id END) as completed_students,
  ROUND(
    (COUNT(DISTINCT CASE WHEN up.status = 'completed' THEN up.user_id END)::NUMERIC / 
    NULLIF(COUNT(DISTINCT up.user_id), 0) * 100), 
    2
  ) as completion_rate,
  ROUND(AVG(CASE WHEN aa.score IS NOT NULL THEN aa.score END), 2) as avg_assessment_score,
  COUNT(DISTINCT f.id) as total_feedback,
  ROUND(AVG(f.rating), 2) as avg_rating
FROM courses c
LEFT JOIN user_progress up ON c.id = up.course_id
LEFT JOIN assessments a ON c.id = a.course_id
LEFT JOIN assessment_attempts aa ON a.id = aa.assessment_id AND aa.completed_at IS NOT NULL
LEFT JOIN feedbacks f ON c.id = f.course_id
GROUP BY c.id, c.title, c.created_by;