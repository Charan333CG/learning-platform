import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useAccessibility } from "@/contexts/AccessibilityContext";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Volume2, VolumeX, Mic, MicOff, MessageSquare, FileText, Headphones, Video } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Course {
  id: string;
  title: string;
  description: string;
  lesson_content: string | null;
  video_url: string | null;
  audio_url: string | null;
  pdf_url: string | null;
  ppt_url: string | null;
  captions_url: string | null;
  sign_language_video_url: string | null;
  external_video_url: string | null;
}

export default function CoursePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { speak, stopSpeaking, isSpeaking } = useAccessibility();
  const { toast } = useToast();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [recognition, setRecognition] = useState<any>(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    
    fetchCourse();
    checkEnrollment();
    
    // Initialize speech recognition
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      recognitionInstance.continuous = true;
      recognitionInstance.interimResults = true;
      
      recognitionInstance.onresult = (event: any) => {
        const current = event.resultIndex;
        const transcriptText = event.results[current][0].transcript;
        setTranscript(transcriptText);
      };
      
      recognitionInstance.onerror = (event: any) => {
        console.error("Speech recognition error:", event.error);
        setIsListening(false);
        toast({
          title: "Recognition Error",
          description: "Failed to capture speech. Please try again.",
          variant: "destructive",
        });
      };
      
      setRecognition(recognitionInstance);
    }
  }, [user, id, navigate]);

  const fetchCourse = async () => {
    const { data, error } = await supabase
      .from("courses")
      .select("*")
      .eq("id", id)
      .single();
    
    if (error) {
      toast({
        title: "Error",
        description: "Course not found",
        variant: "destructive",
      });
      navigate("/courses");
    } else {
      setCourse(data);
    }
    setLoading(false);
  };

  const checkEnrollment = async () => {
    if (!user) return;

    const { data } = await supabase
      .from("enrollments")
      .select("id")
      .eq("user_id", user.id)
      .eq("course_id", id)
      .maybeSingle();

    setIsEnrolled(!!data);
  };

  const handleEnroll = async () => {
    if (!user || !id) return;

    setEnrolling(true);
    const { error } = await supabase
      .from("enrollments")
      .insert({
        user_id: user.id,
        course_id: id,
      });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to enroll in course",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Successfully enrolled in course!",
      });
      setIsEnrolled(true);
    }
    setEnrolling(false);
  };

  const toggleSpeech = () => {
    if (isSpeaking) {
      stopSpeaking();
    } else if (course) {
      const text = `${course.title}. ${course.description}. ${course.lesson_content || ''}`;
      speak(text);
    }
  };

  const toggleListening = () => {
    if (!recognition) {
      toast({
        title: "Not Supported",
        description: "Speech recognition is not supported in this browser.",
        variant: "destructive",
      });
      return;
    }
    
    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      recognition.start();
      setIsListening(true);
      setTranscript("");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading course...</p>
      </div>
    );
  }

  if (!course) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between">
              <CardTitle className="text-3xl">{course.title}</CardTitle>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={toggleSpeech}
                  aria-label={isSpeaking ? "Stop speech" : "Read aloud"}
                >
                  {isSpeaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={toggleListening}
                  aria-label={isListening ? "Stop listening" : "Start voice input"}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground">{course.description}</p>
            </div>

            {course.lesson_content && (
              <div>
                <h3 className="font-semibold mb-2">Lesson Content</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">{course.lesson_content}</p>
              </div>
            )}

            {isListening && transcript && (
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <Mic className="h-4 w-4" />
                  Live Captions
                </h4>
                <p className="text-sm">{transcript}</p>
              </div>
            )}

            {/* Video Content */}
            {(course.video_url || course.external_video_url) && (
              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Video className="h-4 w-4" />
                  Course Video
                </h3>
                <div className="aspect-video bg-black rounded-lg overflow-hidden">
                  {course.external_video_url ? (
                    <iframe
                      src={course.external_video_url}
                      className="w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <video controls className="w-full h-full">
                      <source src={course.video_url!} type="video/mp4" />
                      Your browser does not support the video tag.
                    </video>
                  )}
                </div>
              </div>
            )}

            {/* Sign Language Video */}
            {course.sign_language_video_url && (
              <div>
                <h3 className="font-semibold mb-2">Sign Language Interpretation</h3>
                <div className="aspect-video bg-black rounded-lg overflow-hidden">
                  <video controls className="w-full h-full">
                    <source src={course.sign_language_video_url} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                </div>
              </div>
            )}

            {/* Audio Content */}
            {course.audio_url && (
              <div>
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Headphones className="h-4 w-4" />
                  Audio Version
                </h3>
                <audio controls className="w-full">
                  <source src={course.audio_url} type="audio/mpeg" />
                  Your browser does not support the audio tag.
                </audio>
              </div>
            )}

            {/* Downloadable Resources */}
            <div className="flex flex-wrap gap-3">
              {course.pdf_url && (
                <Button variant="outline" asChild>
                  <a href={course.pdf_url} target="_blank" rel="noopener noreferrer">
                    <FileText className="h-4 w-4 mr-2" />
                    Download PDF
                  </a>
                </Button>
              )}
              {course.ppt_url && (
                <Button variant="outline" asChild>
                  <a href={course.ppt_url} target="_blank" rel="noopener noreferrer">
                    <FileText className="h-4 w-4 mr-2" />
                    Download Presentation
                  </a>
                </Button>
              )}
              {course.captions_url && (
                <Button variant="outline" asChild>
                  <a href={course.captions_url} target="_blank" rel="noopener noreferrer">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Download Captions
                  </a>
                </Button>
              )}
            </div>

            {/* Enrollment and Actions */}
            <div className="flex gap-3 pt-4 border-t">
              {profile?.role === 'student' && !isEnrolled && (
                <Button onClick={handleEnroll} disabled={enrolling}>
                  {enrolling ? "Enrolling..." : "Enroll in Course"}
                </Button>
              )}
              {isEnrolled && (
                <Button onClick={() => navigate(`/feedback/${id}`)}>
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Give Feedback
                </Button>
              )}
              <Button variant="outline" onClick={() => navigate("/courses")}>
                Back to Courses
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
