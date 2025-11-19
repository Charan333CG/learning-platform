-- Add lesson content and file reference columns to courses table
ALTER TABLE public.courses 
ADD COLUMN lesson_content TEXT,
ADD COLUMN pdf_url TEXT,
ADD COLUMN video_url TEXT,
ADD COLUMN sign_language_video_url TEXT,
ADD COLUMN audio_url TEXT,
ADD COLUMN captions_url TEXT;

-- Create storage buckets for course materials
INSERT INTO storage.buckets (id, name, public) 
VALUES 
  ('course-pdfs', 'course-pdfs', true),
  ('course-videos', 'course-videos', true),
  ('course-audio', 'course-audio', true),
  ('course-captions', 'course-captions', true);

-- Storage policies for course-pdfs bucket
CREATE POLICY "Anyone can view course PDFs"
ON storage.objects FOR SELECT
USING (bucket_id = 'course-pdfs');

CREATE POLICY "Admins can upload course PDFs"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'course-pdfs' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'::user_role
  )
);

CREATE POLICY "Admins can update course PDFs"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'course-pdfs' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'::user_role
  )
);

CREATE POLICY "Admins can delete course PDFs"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'course-pdfs' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'::user_role
  )
);

-- Storage policies for course-videos bucket
CREATE POLICY "Anyone can view course videos"
ON storage.objects FOR SELECT
USING (bucket_id = 'course-videos');

CREATE POLICY "Admins can upload course videos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'course-videos' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'::user_role
  )
);

CREATE POLICY "Admins can update course videos"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'course-videos' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'::user_role
  )
);

CREATE POLICY "Admins can delete course videos"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'course-videos' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'::user_role
  )
);

-- Storage policies for course-audio bucket
CREATE POLICY "Anyone can view course audio"
ON storage.objects FOR SELECT
USING (bucket_id = 'course-audio');

CREATE POLICY "Admins can upload course audio"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'course-audio' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'::user_role
  )
);

CREATE POLICY "Admins can update course audio"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'course-audio' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'::user_role
  )
);

CREATE POLICY "Admins can delete course audio"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'course-audio' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'::user_role
  )
);

-- Storage policies for course-captions bucket
CREATE POLICY "Anyone can view course captions"
ON storage.objects FOR SELECT
USING (bucket_id = 'course-captions');

CREATE POLICY "Admins can upload course captions"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'course-captions' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'::user_role
  )
);

CREATE POLICY "Admins can update course captions"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'course-captions' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'::user_role
  )
);

CREATE POLICY "Admins can delete course captions"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'course-captions' AND
  EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.id = auth.uid() AND profiles.role = 'admin'::user_role
  )
);