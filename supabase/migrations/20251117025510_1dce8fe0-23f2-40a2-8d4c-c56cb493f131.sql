-- Add user_progress table for tracking course completion
CREATE TABLE public.user_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'started' CHECK (status IN ('started', 'completed')),
  score NUMERIC,
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, course_id)
);

-- Add missing fields to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS bio TEXT;

-- Add missing fields to courses for additional file types
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS ppt_url TEXT;
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS external_video_url TEXT;

-- Enable RLS on user_progress
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;

-- RLS policies for user_progress
CREATE POLICY "Users can view their own progress"
  ON public.user_progress
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own progress"
  ON public.user_progress
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own progress"
  ON public.user_progress
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Teachers and admins can view all progress"
  ON public.user_progress
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() 
      AND role IN ('teacher', 'admin')
    )
  );

-- Trigger for user_progress updated_at
CREATE TRIGGER update_user_progress_updated_at
  BEFORE UPDATE ON public.user_progress
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage bucket for profile avatars
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for avatars
CREATE POLICY "Avatar images are publicly accessible"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload their own avatar"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can update their own avatar"
  ON storage.objects
  FOR UPDATE
  USING (
    bucket_id = 'avatars' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own avatar"
  ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'avatars' 
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Create storage bucket for PPT files
INSERT INTO storage.buckets (id, name, public)
VALUES ('course-ppt', 'course-ppt', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for PPT
CREATE POLICY "PPT files are publicly accessible"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'course-ppt');

CREATE POLICY "Teachers and admins can upload PPT"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'course-ppt'
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()
      AND role IN ('teacher', 'admin')
    )
  );

CREATE POLICY "Teachers and admins can delete PPT"
  ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'course-ppt'
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()
      AND role IN ('teacher', 'admin')
    )
  );

-- Create storage bucket for sign language videos
INSERT INTO storage.buckets (id, name, public)
VALUES ('sign-language-videos', 'sign-language-videos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for sign language videos
CREATE POLICY "Sign language videos are publicly accessible"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'sign-language-videos');

CREATE POLICY "Teachers and admins can upload sign language videos"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'sign-language-videos'
    AND EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid()
      AND role IN ('teacher', 'admin')
    )
  );