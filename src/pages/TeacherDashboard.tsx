import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Home, BookOpen, Users, Settings, Plus, Eye } from "lucide-react";

export default function TeacherDashboard() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<any[]>([]);
  const [attempts, setAttempts] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      fetchCourses();
      fetchAttempts();
    }
  }, [user]);

  const fetchCourses = async () => {
    const { data } = await supabase
      .from("courses")
      .select("*")
      .order("created_at", { ascending: false });
    setCourses(data || []);
  };

  const fetchAttempts = async () => {
    const { data } = await supabase
      .from("assessment_attempts")
      .select("*, assessments(title, course_id)")
      .order("started_at", { ascending: false })
      .limit(5);
    setAttempts(data || []);
  };

  const menuItems = [
    { title: "Dashboard", icon: Home, url: "/dashboard" },
    { title: "My Courses", icon: BookOpen, url: "/dashboard" },
    { title: "Students", icon: Users, url: "/dashboard" },
    { title: "Settings", icon: Settings, url: "/dashboard" },
  ];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background-dark">
        <Sidebar className="border-r border-border-dark bg-background-dark">
          <SidebarContent>
            <div className="p-4 border-b border-border-dark">
              <h2 className="text-xl font-bold text-foreground">EduPlatform</h2>
              <p className="text-sm text-muted-foreground">Teacher Portal</p>
            </div>
            
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {menuItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton onClick={() => navigate(item.url)}>
                        <item.icon className="mr-3 h-5 w-5" />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <div className="flex-1">
          <header className="border-b border-border-dark bg-background-dark">
            <div className="flex items-center justify-between px-6 py-4">
              <div className="flex items-center gap-4">
                <SidebarTrigger />
                <h1 className="text-xl font-semibold">Teacher Dashboard</h1>
              </div>
              
              <div className="flex items-center gap-4">
                <Button onClick={() => navigate("/courses/new")}>
                  <Plus className="h-4 w-4 mr-2" />
                  New Course
                </Button>
                <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center font-bold">
                  {profile?.full_name?.charAt(0) || "T"}
                </div>
              </div>
            </div>
          </header>

          <main className="p-6">
            <div className="mb-8">
              <h2 className="text-3xl font-bold mb-2">Welcome, {profile?.full_name}!</h2>
              <p className="text-muted-foreground">Monitor your courses and student progress</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="bg-card border-border-dark">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Total Courses</span>
                    <BookOpen className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="text-3xl font-bold">{courses.length}</div>
                  <p className="text-xs text-muted-foreground">Active courses</p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border-dark">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Total Students</span>
                    <Users className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="text-3xl font-bold">24</div>
                  <p className="text-xs text-muted-foreground">Active learners</p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border-dark">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Avg Progress</span>
                    <Eye className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="text-3xl font-bold">68%</div>
                  <p className="text-xs text-success">↑ 8% this week</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="bg-card border-border-dark">
                <CardHeader>
                  <CardTitle>My Courses</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {courses.map((course) => (
                    <Card key={course.id} className="bg-muted/5 border-border-dark hover:bg-muted/10 transition-colors cursor-pointer" onClick={() => navigate(`/courses/${course.id}`)}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold">{course.title}</h3>
                          <Badge variant="secondary">Active</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{course.description}</p>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); navigate(`/courses/${course.id}/edit`); }}>
                            Edit
                          </Button>
                          <Button size="sm" onClick={(e) => { e.stopPropagation(); navigate(`/courses/${course.id}`); }}>
                            View
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </CardContent>
              </Card>

              <Card className="bg-card border-border-dark">
                <CardHeader>
                  <CardTitle>Recent Assessment Attempts</CardTitle>
                  <p className="text-sm text-muted-foreground">Monitor student progress</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  {attempts.length > 0 ? attempts.map((attempt) => (
                    <div key={attempt.id} className="p-4 bg-muted/5 rounded-lg border border-border-dark">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-medium">Student Assessment</h4>
                          <p className="text-sm text-muted-foreground">Score: {attempt.score || "In Progress"}%</p>
                        </div>
                        {attempt.passed !== null && (
                          <Badge variant={attempt.passed ? "default" : "destructive"}>
                            {attempt.passed ? "Passed" : "Failed"}
                          </Badge>
                        )}
                      </div>
                      <Progress value={attempt.score || 0} className="h-2" />
                    </div>
                  )) : (
                    <p className="text-sm text-muted-foreground text-center py-8">No assessment attempts yet</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
