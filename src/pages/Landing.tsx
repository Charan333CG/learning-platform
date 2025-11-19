import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Zap, Users, TrendingUp, BookOpen, Target, Award } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";

export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-primary-accent border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-lg bg-black flex items-center justify-center">
                <span className="text-primary-accent font-bold text-xl">E</span>
              </div>
              <span className="text-2xl font-bold text-muted">EduPlatform</span>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => navigate("/dashboard")}>
                Dashboard
              </Button>
              <Button onClick={() => navigate("/auth")}>Get Started</Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary to-primary-dark py-20 px-4">
        <div className="container mx-auto text-center text-white">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">
            Learn, Collaborate,
            <br />
            Succeed Together
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-primary-foreground/90 max-w-3xl mx-auto">
            A modern educational platform combining efficiency, real-time
            collaboration, and stunning design to transform your learning
            experience.
          </p>
          <div className="flex gap-4 justify-center">
            <Button size="lg" variant="secondary" onClick={() => navigate("/auth")}>
              Start Learning
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10" onClick={() => navigate("/dashboard")}>
              Explore Courses
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-primary-accent py-20 px-4">
        <div className="container mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-4 text-muted">
            Everything You Need to Excel
          </h2>
          <p className="text-center text-lg mb-12 text-muted/80">
            Powerful features designed to enhance your learning journey
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="bg-card hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="h-12 w-12 rounded-lg bg-muted/10 flex items-center justify-center mb-4">
                  <Zap className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Efficient Learning</h3>
                <p className="text-muted-foreground">
                  Streamlined interface inspired by Raycast for quick access to courses
                  and resources with keyboard shortcuts.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="h-12 w-12 rounded-lg bg-muted/10 flex items-center justify-center mb-4">
                  <Users className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Real-time Collaboration</h3>
                <p className="text-muted-foreground">
                  Work together with peers, see live activity, and share progress with
                  collaborative workspaces.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="h-12 w-12 rounded-lg bg-muted/10 flex items-center justify-center mb-4">
                  <TrendingUp className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Progress Tracking</h3>
                <p className="text-muted-foreground">
                  Visual progress bars, achievement badges, and detailed analytics to
                  keep you motivated.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="h-12 w-12 rounded-lg bg-muted/10 flex items-center justify-center mb-4">
                  <BookOpen className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Curated Courses</h3>
                <p className="text-muted-foreground">
                  Access high-quality courses across multiple categories taught by
                  industry experts.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="h-12 w-12 rounded-lg bg-muted/10 flex items-center justify-center mb-4">
                  <Target className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Personalized Goals</h3>
                <p className="text-muted-foreground">
                  Set and track learning goals with intelligent recommendations tailored
                  to your journey.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-card hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="h-12 w-12 rounded-lg bg-muted/10 flex items-center justify-center mb-4">
                  <Award className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Achievements & Rewards</h3>
                <p className="text-muted-foreground">
                  Earn badges and unlock achievements as you progress through your
                  learning path.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-primary-accent py-20 px-4">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6 text-muted">
                A Platform Built for Success
              </h2>
              <p className="text-lg mb-8 text-muted/80">
                Join thousands of learners who are achieving their goals with our
                innovative platform. Track your progress, collaborate with peers, and
                unlock achievements along the way.
              </p>

              <div className="grid grid-cols-2 gap-6 mb-8">
                <div>
                  <div className="text-5xl font-bold mb-2 text-muted">10k+</div>
                  <div className="text-sm text-muted/70">Active Learners</div>
                </div>
                <div>
                  <div className="text-5xl font-bold mb-2 text-muted">500+</div>
                  <div className="text-sm text-muted/70">Courses</div>
                </div>
              </div>

              <div className="mb-8">
                <div className="text-5xl font-bold mb-2 text-muted">95%</div>
                <div className="text-sm text-muted/70">Completion Rate</div>
              </div>

              <Button size="lg" onClick={() => navigate("/auth")}>
                Join Now
              </Button>
            </div>

            <div className="bg-gradient-to-br from-primary to-primary-dark rounded-2xl p-12 text-center text-white">
              <BookOpen className="h-24 w-24 mx-auto mb-6 opacity-90" />
              <h3 className="text-2xl font-bold mb-2">Dashboard Preview</h3>
              <p className="text-primary-foreground/80">Beautiful, intuitive interface</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-black py-20 px-4 text-white">
        <div className="container mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Start Your Journey?
          </h2>
          <p className="text-xl mb-8 text-white/80">
            Join our community of learners and unlock your potential today.
          </p>
          <Button size="lg" variant="secondary" onClick={() => navigate("/auth")}>
            Get Started for Free
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary-accent border-t py-8 px-4">
        <div className="container mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="h-8 w-8 rounded-lg bg-black flex items-center justify-center">
              <span className="text-primary-accent font-bold">E</span>
            </div>
            <span className="text-xl font-bold text-muted">EduPlatform</span>
          </div>
          <p className="text-sm text-muted/70">
            © 2024 EduPlatform. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
