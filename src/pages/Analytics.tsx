import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BarChart, Users, TrendingUp, Star } from "lucide-react";

interface CourseAnalytics {
  course_id: string;
  title: string;
  total_students: number;
  completed_students: number;
  completion_rate: number;
  avg_assessment_score: number;
  total_feedback: number;
  avg_rating: number;
}

export default function Analytics() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState<CourseAnalytics[]>([]);
  const [loading, setLoading] = useState(true);
  const [overallStats, setOverallStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    avgCompletionRate: 0,
    avgScore: 0,
  });

  useEffect(() => {
    if (!user || !profile) {
      navigate("/auth");
      return;
    }

    if (!['admin', 'teacher'].includes(profile.role)) {
      navigate("/dashboard");
      return;
    }

    fetchAnalytics();
  }, [user, profile, navigate]);

  const fetchAnalytics = async () => {
    if (!user) return;

    // Fetch course analytics using the view we created
    const { data, error } = await supabase
      .from('course_analytics')
      .select('*')
      .eq('created_by', user.id);

    if (error) {
      console.error('Error fetching analytics:', error);
      setLoading(false);
      return;
    }

    const analyticsData = data || [];
    setAnalytics(analyticsData);

    // Calculate overall stats
    const totalCourses = analyticsData.length;
    const totalStudents = analyticsData.reduce((sum, course) => sum + (course.total_students || 0), 0);
    const avgCompletionRate = analyticsData.reduce((sum, course) => sum + (course.completion_rate || 0), 0) / totalCourses || 0;
    const avgScore = analyticsData.reduce((sum, course) => sum + (course.avg_assessment_score || 0), 0) / totalCourses || 0;

    setOverallStats({
      totalCourses,
      totalStudents,
      avgCompletionRate: Math.round(avgCompletionRate),
      avgScore: Math.round(avgScore),
    });

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Analytics Dashboard</h1>

        {/* Overall Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
              <BarChart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overallStats.totalCourses}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Students</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overallStats.totalStudents}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Avg Completion</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overallStats.avgCompletionRate}%</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Avg Score</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overallStats.avgScore}%</div>
            </CardContent>
          </Card>
        </div>

        {/* Course Details */}
        <Card>
          <CardHeader>
            <CardTitle>Course Performance</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-12">Loading analytics...</div>
            ) : analytics.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                No courses created yet. Create a course to see analytics.
              </div>
            ) : (
              <div className="space-y-6">
                {analytics.map((course) => (
                  <div key={course.course_id} className="border rounded-lg p-4">
                    <h3 className="font-semibold mb-4">{course.title}</h3>
                    
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <div className="space-y-4">
                          <div>
                            <div className="flex justify-between text-sm mb-2">
                              <span className="text-muted-foreground">Students Enrolled</span>
                              <span className="font-medium">{course.total_students || 0}</span>
                            </div>
                          </div>
                          
                          <div>
                            <div className="flex justify-between text-sm mb-2">
                              <span className="text-muted-foreground">Completed</span>
                              <span className="font-medium">{course.completed_students || 0}</span>
                            </div>
                          </div>
                          
                          <div>
                            <div className="flex justify-between text-sm mb-2">
                              <span className="text-muted-foreground">Completion Rate</span>
                              <span className="font-medium">{course.completion_rate || 0}%</span>
                            </div>
                            <Progress value={course.completion_rate || 0} className="h-2" />
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className="space-y-4">
                          <div>
                            <div className="flex justify-between text-sm mb-2">
                              <span className="text-muted-foreground">Avg Assessment Score</span>
                              <span className="font-medium">{course.avg_assessment_score || 0}%</span>
                            </div>
                            <Progress value={course.avg_assessment_score || 0} className="h-2" />
                          </div>
                          
                          <div>
                            <div className="flex justify-between text-sm mb-2">
                              <span className="text-muted-foreground">Feedback Count</span>
                              <span className="font-medium">{course.total_feedback || 0}</span>
                            </div>
                          </div>
                          
                          <div>
                            <div className="flex justify-between text-sm mb-2">
                              <span className="text-muted-foreground">Avg Rating</span>
                              <span className="font-medium">
                                {course.avg_rating ? `${course.avg_rating.toFixed(1)} ⭐` : 'N/A'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
