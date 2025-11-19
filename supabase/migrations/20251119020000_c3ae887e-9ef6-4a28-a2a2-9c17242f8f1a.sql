-- Add time tracking to user_progress table
ALTER TABLE user_progress 
ADD COLUMN IF NOT EXISTS time_spent_minutes integer DEFAULT 0;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON user_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_user_id ON enrollments(user_id);