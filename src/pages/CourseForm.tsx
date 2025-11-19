import { useState, useEffect, FormEvent } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";

export default function CourseForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [lessonContent, setLessonContent] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [signLanguageVideoFile, setSignLanguageVideoFile] = useState<File | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [captionsFile, setCaptionsFile] = useState<File | null>(null);
  const [pptFile, setPptFile] = useState<File | null>(null);
  const [externalVideoUrl, setExternalVideoUrl] = useState("");

  useEffect(() => {
    if (!user || !profile || !['admin', 'teacher'].includes(profile.role)) {
      navigate("/");
    }
    
    if (isEdit && id) {
      fetchCourse();
    }
  }, [user, profile, id]);

  const fetchCourse = async () => {
    const { data, error } = await supabase
      .from("courses")
      .select("*")
      .eq("id", id)
      .single();
    
    if (error) {
      toast({
        title: "Error",
        description: "Failed to load course",
        variant: "destructive",
      });
      navigate("/");
    } else {
      setTitle(data.title);
      setDescription(data.description);
      setLessonContent(data.lesson_content || "");
      setExternalVideoUrl(data.external_video_url || "");
    }
  };

  const uploadFile = async (file: File, bucket: string, path: string) => {
    const { error } = await supabase.storage
      .from(bucket)
      .upload(path, file, { upsert: true });
    
    if (error) throw error;
    
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setUploading(true);

    try {
      let pdfUrl = null;
      let videoUrl = null;
      let signLanguageVideoUrl = null;
      let audioUrl = null;
      let captionsUrl = null;
      let pptUrl = null;

      // Upload files if provided
      if (pdfFile) {
        pdfUrl = await uploadFile(pdfFile, 'course-pdfs', `${Date.now()}_${pdfFile.name}`);
      }
      if (videoFile) {
        videoUrl = await uploadFile(videoFile, 'course-videos', `${Date.now()}_${videoFile.name}`);
      }
      if (signLanguageVideoFile) {
        signLanguageVideoUrl = await uploadFile(signLanguageVideoFile, 'sign-language-videos', `${Date.now()}_${signLanguageVideoFile.name}`);
      }
      if (pptFile) {
        pptUrl = await uploadFile(pptFile, 'course-ppt', `${Date.now()}_${pptFile.name}`);
      }
      if (audioFile) {
        audioUrl = await uploadFile(audioFile, 'course-audio', `${Date.now()}_${audioFile.name}`);
      }
      if (captionsFile) {
        captionsUrl = await uploadFile(captionsFile, 'course-captions', `${Date.now()}_${captionsFile.name}`);
      }

      const courseData: any = {
        title,
        description,
        lesson_content: lessonContent,
        external_video_url: externalVideoUrl || null,
      };

      // Only include URLs if files were uploaded
      if (pdfUrl) courseData.pdf_url = pdfUrl;
      if (videoUrl) courseData.video_url = videoUrl;
      if (signLanguageVideoUrl) courseData.sign_language_video_url = signLanguageVideoUrl;
      if (pptUrl) courseData.ppt_url = pptUrl;
      if (audioUrl) courseData.audio_url = audioUrl;
      if (captionsUrl) courseData.captions_url = captionsUrl;

      if (!isEdit) {
        courseData.created_by = user!.id;
      }

      if (isEdit) {
        const { error } = await supabase
          .from("courses")
          .update(courseData)
          .eq("id", id);
        
        if (error) throw error;
        
        toast({
          title: "Success",
          description: "Course updated successfully",
        });
        navigate("/");
      } else {
        const { data, error } = await supabase
          .from("courses")
          .insert([courseData])
          .select()
          .single();
        
        if (error) throw error;
        
        toast({
          title: "Success",
          description: "Course created successfully",
        });
        navigate(`/courses/${data.id}/feedback`);
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to save course",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>{isEdit ? "Edit Course" : "Create New Course"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Course Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  aria-required="true"
                  placeholder="Introduction to Web Accessibility"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  aria-required="true"
                  placeholder="Learn the fundamentals of web accessibility..."
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="lessonContent">Lesson Content</Label>
                <Textarea
                  id="lessonContent"
                  value={lessonContent}
                  onChange={(e) => setLessonContent(e.target.value)}
                  placeholder="Detailed lesson content, instructions, and materials..."
                  rows={6}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="pdf">Course PDF / Video</Label>
                <Input
                  id="pdf"
                  type="file"
                  accept=".pdf,video/*"
                  onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="video">Video / Sign-Language Video</Label>
                <Input
                  id="video"
                  type="file"
                  accept="video/*"
                  onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="signLanguageVideo">Additional Sign-Language Video</Label>
                <Input
                  id="signLanguageVideo"
                  type="file"
                  accept="video/*"
                  onChange={(e) => setSignLanguageVideoFile(e.target.files?.[0] || null)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="audio">Audio</Label>
                <Input
                  id="audio"
                  type="file"
                  accept="audio/*"
                  onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="captions">Captions / Transcript</Label>
                <Input
                  id="captions"
                  type="file"
                  accept=".vtt,.srt,.txt"
                  onChange={(e) => setCaptionsFile(e.target.files?.[0] || null)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="ppt">PowerPoint / PDF Presentation</Label>
                <Input
                  id="ppt"
                  type="file"
                  accept=".pptx,.pdf"
                  onChange={(e) => setPptFile(e.target.files?.[0] || null)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="externalVideo">External Video URL (YouTube, etc.)</Label>
                <Input
                  id="externalVideo"
                  type="url"
                  value={externalVideoUrl}
                  onChange={(e) => setExternalVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                />
              </div>
              
              <div className="flex gap-4">
                <Button type="submit" disabled={loading || uploading} className="flex-1">
                  {uploading ? "Uploading..." : loading ? "Saving..." : (isEdit ? "Update Course" : "Create Course")}
                </Button>
                <Button type="button" variant="outline" onClick={() => navigate("/")} className="flex-1">
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
