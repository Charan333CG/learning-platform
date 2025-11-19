import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Home, BookOpen, TrendingUp, Users, Settings, Star, Trophy, Flame, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function StudentDashboard() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchCourses();
    }
  }, [user]);

  const fetchCourses = async () => {
    const { data, error } = await supabase
      .from("courses")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(2);
    
    if (!error) {
      setCourses(data || []);
    }
    setLoading(false);
  };

  const menuItems = [
    { title: "Dashboard", icon: Home, url: "/dashboard" },
    { title: "Courses", icon: BookOpen, url: "/dashboard" },
    { title: "Progress", icon: TrendingUp, url: "/dashboard" },
    { title: "Collaboration", icon: Users, url: "/dashboard" },
    { title: "Settings", icon: Settings, url: "/dashboard" },
  ];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background-dark">
        {/* Sidebar */}
        <Sidebar className="border-r border-border-dark bg-background-dark">
          <SidebarContent>
            <div className="p-4 border-b border-border-dark">
              <h2 className="text-xl font-bold text-foreground">EduPlatform</h2>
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

        {/* Main Content */}
        <div className="flex-1">
          {/* Top Bar */}
          <header className="border-b border-border-dark bg-background-dark">
            <div className="flex items-center justify-between px-6 py-4">
              <div className="flex items-center gap-4">
                <SidebarTrigger />
                <div className="flex-1 max-w-md">
                  <div className="relative">
                    <input
                      type="search"
                      placeholder="Search..."
                      className="w-full px-4 py-2 rounded-lg bg-muted/10 border border-border-dark focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <kbd className="absolute right-3 top-2.5 px-2 py-0.5 text-xs bg-muted/20 rounded">⌘K</kbd>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon">
                  <span className="sr-only">Notifications</span>
                  🔔
                </Button>
                <Button variant="ghost" size="icon">
                  <span className="sr-only">Theme</span>
                  ☀️
                </Button>
                <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center font-bold">
                  {profile?.full_name?.charAt(0) || "U"}
                </div>
              </div>
            </div>
          </header>

          {/* Dashboard Content */}
          <main className="p-6">
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2">Welcome back, {profile?.full_name}!</h1>
              <p className="text-muted-foreground">Here's what's happening with your learning today.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card className="bg-card border-border-dark">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Total Courses</span>
                    <BookOpen className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="text-3xl font-bold mb-1">2</div>
                  <p className="text-xs text-muted-foreground">Currently enrolled</p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border-dark">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Avg Progress</span>
                    <TrendingUp className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="text-3xl font-bold mb-1">54%</div>
                  <p className="text-xs text-success">↑ 12% from last month</p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border-dark">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Completed</span>
                    <Trophy className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="text-3xl font-bold mb-1">0</div>
                  <p className="text-xs text-muted-foreground">Courses finished</p>
                </CardContent>
              </Card>

              <Card className="bg-card border-border-dark">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Achievements</span>
                    <Star className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div className="text-3xl font-bold mb-1">4</div>
                  <p className="text-xs text-muted-foreground">Badges earned</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
              {/* Courses in Progress */}
              <div className="lg:col-span-2">
                <Card className="bg-card border-border-dark">
                  <CardHeader>
                    <CardTitle>Courses in Progress</CardTitle>
                    <p className="text-sm text-muted-foreground">Continue where you left off</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {courses.map((course) => (
                      <Card key={course.id} className="bg-muted/5 border-border-dark hover:bg-muted/10 transition-colors cursor-pointer" onClick={() => navigate(`/courses/${course.id}`)}>
                        <CardContent className="p-4">
                          <div className="flex gap-4">
                            <div className="h-20 w-32 bg-gradient-to-br from-primary/20 to-primary-dark/20 rounded-lg flex items-center justify-center">
                              <BookOpen className="h-8 w-8 text-primary" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-start justify-between mb-2">
                                <div>
                                  <h3 className="font-semibold">{course.title}</h3>
                                  <p className="text-sm text-muted-foreground">By {profile?.full_name}</p>
                                </div>
                                <Badge variant="secondary">Beginner</Badge>
                              </div>
                              <div className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-muted-foreground">Progress</span>
                                  <span className="font-medium">65%</span>
                                </div>
                                <Progress value={65} className="h-2" />
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </CardContent>
                </Card>
              </div>

              {/* Activity Feed & Achievements */}
              <div className="space-y-6">
                <Card className="bg-card border-border-dark">
                  <CardHeader>
                    <CardTitle>Activity Feed</CardTitle>
                    <p className="text-sm text-muted-foreground">Recent collaboration updates</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-sm font-bold">
                        SC
                      </div>
                      <div className="flex-1">
                        <p className="text-sm"><span className="font-medium">Sarah Chen</span> completed <span className="font-medium">Advanced JavaScript Patterns</span></p>
                        <p className="text-xs text-muted-foreground">13m ago</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3">
                      <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center text-sm font-bold">
                        JW
                      </div>
                      <div className="flex-1">
                        <p className="text-sm"><span className="font-medium">James Wilson</span> started <span className="font-medium">Machine Learning Basics</span></p>
                        <p className="text-xs text-muted-foreground">28m ago</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card border-border-dark">
                  <CardHeader>
                    <CardTitle>Recent Achievements</CardTitle>
                    <p className="text-sm text-muted-foreground">Your latest badges</p>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-4 bg-muted/5 rounded-lg">
                        <Star className="h-8 w-8 mx-auto mb-2 text-primary" />
                        <p className="text-sm font-medium">First Steps</p>
                      </div>
                      <div className="text-center p-4 bg-muted/5 rounded-lg">
                        <Flame className="h-8 w-8 mx-auto mb-2 text-orange-500" />
                        <p className="text-sm font-medium">Week Warrior</p>
                      </div>
                      <div className="text-center p-4 bg-muted/5 rounded-lg">
                        <Zap className="h-8 w-8 mx-auto mb-2 text-yellow-500" />
                        <p className="text-sm font-medium">Quick Learner</p>
                      </div>
                      <div className="text-center p-4 bg-muted/5 rounded-lg">
                        <Trophy className="h-8 w-8 mx-auto mb-2 text-primary" />
                        <p className="text-sm font-medium">Course Complete</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
