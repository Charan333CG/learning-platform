import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { MessageSquare, Users } from "lucide-react";

export default function Collaboration() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!user) {
      navigate("/auth");
    }
  }, [user, navigate]);

  const handlePostMessage = () => {
    if (!message.trim()) {
      toast({
        title: "Error",
        description: "Please enter a message",
        variant: "destructive",
      });
      return;
    }

    // Placeholder for future implementation
    toast({
      title: "Coming Soon",
      description: "Collaboration features will be available soon. Your message has been noted.",
    });
    setMessage("");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">Collaboration</h1>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">12</div>
                <p className="text-xs text-muted-foreground">
                  Users online now
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Discussions</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">8</div>
                <p className="text-xs text-muted-foreground">
                  Active discussions
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Discussion Board */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Discussion Board</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="border rounded-lg p-4">
                  <div className="flex items-start gap-3 mb-2">
                    <div className="bg-primary/10 rounded-full h-10 w-10 flex items-center justify-center">
                      <span className="text-sm font-semibold">A</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-sm">Admin</p>
                      <p className="text-xs text-muted-foreground">2 hours ago</p>
                    </div>
                  </div>
                  <p className="text-sm">
                    Welcome to the collaboration space! Feel free to ask questions and share your learning experiences.
                  </p>
                </div>

                <div className="border rounded-lg p-4">
                  <div className="flex items-start gap-3 mb-2">
                    <div className="bg-primary/10 rounded-full h-10 w-10 flex items-center justify-center">
                      <span className="text-sm font-semibold">T</span>
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-sm">Teacher</p>
                      <p className="text-xs text-muted-foreground">5 hours ago</p>
                    </div>
                  </div>
                  <p className="text-sm">
                    New course materials have been uploaded. Check your dashboard for updates!
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Post New Message */}
          <Card>
            <CardHeader>
              <CardTitle>Post a Message</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Textarea
                  placeholder="Share your thoughts, ask questions, or start a discussion..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                />
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setMessage("")}>
                    Cancel
                  </Button>
                  <Button onClick={handlePostMessage}>
                    Post Message
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
