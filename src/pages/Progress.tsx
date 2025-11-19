import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress as ProgressBar } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface EnrolledCourse {
  id: string;
  course_id: string;
  enrolled_at: string;
  status: string;
  course: {
    title: string;
    description: string;
  };
  progress?: {
    status: string;
    score: number | null;
    time_spent_minutes: number;
    completed_at: string | null;
  };
}

export default function Progress() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [enrolledCourses, setEnrolledCourses] = useState<EnrolledCourse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }

    fetchProgress();
  }, [user, navigate]);

  const fetchProgress = async () => {
    if (!user) return;

    // Fetch enrollments with course details
    const { data: enrollments, error: enrollError } = await supabase
      .from("enrollments")
      .select(`
        id,
        course_id,
        enrolled_at,
        status,
        course:courses(title, description)
      `)
      .eq("user_id", user.id)
      .order("enrolled_at", { ascending: false });

    if (enrollError) {
      console.error("Error fetching enrollments:", enrollError);
      setLoading(false);
      return;
    }

    // Fetch progress for each enrolled course
    const { data: progressData, error: progressError } = await supabase
      .from("user_progress")
      .select("course_id, status, score, time_spent_minutes, completed_at")
      .eq("user_id", user.id);

    if (progressError) {
      console.error("Error fetching progress:", progressError);
    }

    // Combine enrollments with progress
    const combined = enrollments?.map((enrollment: any) => {
      const progress = progressData?.find(p => p.course_id === enrollment.course_id);
      return {
        ...enrollment,
        progress: progress || null
      };
    }) || [];

    setEnrolledCourses(combined);
    setLoading(false);
  };

  const getProgressPercentage = (item: EnrolledCourse) => {
    if (!item.progress) return 0;
    if (item.progress.status === "completed") return 100;
    if (item.progress.score !== null) return Math.min(item.progress.score, 100);
    return 30; // Default for started courses
  };

  const formatTimeSpent = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">My Progress</h1>

        {loading ? (
          <div className="text-center py-12">Loading...</div>
        ) : enrolledCourses.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground mb-4">
                You haven't enrolled in any courses yet.
              </p>
              <Button onClick={() => navigate("/courses")}>
                Browse Courses
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {enrolledCourses.map((item) => {
              const percentage = getProgressPercentage(item);
              const isCompleted = item.progress?.status === "completed";
              
              return (
                <Card key={item.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="mb-2">
                          {(item.course as any)?.title || "Unknown Course"}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {(item.course as any)?.description || ""}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Enrolled: {new Date(item.enrolled_at).toLocaleDateString()}
                        </p>
                      </div>
                      <Badge variant={isCompleted ? "default" : "secondary"}>
                        {isCompleted ? "Completed" : item.progress ? "In Progress" : "Not Started"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span>Progress</span>
                          <span className="font-medium">{percentage}%</span>
                        </div>
                        <ProgressBar value={percentage} className="h-2" />
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        {item.progress?.score !== null && (
                          <div>
                            <span className="text-muted-foreground">Score: </span>
                            <span className="font-medium">{item.progress.score}%</span>
                          </div>
                        )}
                        {item.progress?.time_spent_minutes > 0 && (
                          <div>
                            <span className="text-muted-foreground">Time Spent: </span>
                            <span className="font-medium">
                              {formatTimeSpent(item.progress.time_spent_minutes)}
                            </span>
                          </div>
                        )}
                        {item.progress?.completed_at && (
                          <div className="col-span-2">
                            <span className="text-muted-foreground">Completed: </span>
                            <span className="font-medium">
                              {new Date(item.progress.completed_at).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex gap-2">
                        <Button 
                          onClick={() => navigate(`/courses/${item.course_id}`)}
                          variant={isCompleted ? "outline" : "default"}
                        >
                          {isCompleted ? "Review Course" : item.progress ? "Continue Learning" : "Start Course"}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
