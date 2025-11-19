import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, XCircle, Clock } from "lucide-react";

interface Attempt {
  id: string;
  user_id: string;
  score: number | null;
  passed: boolean | null;
  started_at: string;
  completed_at: string | null;
  profiles: {
    full_name: string;
    avatar_url: string | null;
  };
}

export default function AssessmentMonitor() {
  const { assessmentId } = useParams();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !profile || !['admin', 'teacher'].includes(profile.role)) {
      navigate("/");
      return;
    }

    fetchAttempts();
    
    // Set up realtime subscription
    const channel = supabase
      .channel('assessment-attempts')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'assessment_attempts',
          filter: `assessment_id=eq.${assessmentId}`
        },
        () => {
          fetchAttempts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, profile, assessmentId, navigate]);

  const fetchAttempts = async () => {
    try {
      const { data, error } = await supabase
        .from("assessment_attempts")
        .select(`
          id,
          user_id,
          score,
          passed,
          started_at,
          completed_at,
          profiles!assessment_attempts_user_id_fkey (
            full_name,
            avatar_url
          )
        `)
        .eq("assessment_id", assessmentId)
        .order("started_at", { ascending: false });

      if (error) throw error;
      setAttempts(data as any || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (attempt: Attempt) => {
    if (!attempt.completed_at) {
      return <Badge variant="outline"><Clock className="mr-1 h-3 w-3" /> In Progress</Badge>;
    }
    if (attempt.passed) {
      return <Badge className="bg-green-500"><CheckCircle2 className="mr-1 h-3 w-3" /> Passed</Badge>;
    }
    return <Badge variant="destructive"><XCircle className="mr-1 h-3 w-3" /> Failed</Badge>;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto py-8 px-4 flex justify-center">
          <p>Loading attempts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold mb-6">Assessment Monitoring</h1>
        
        <div className="grid gap-4">
          {attempts.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                No attempts yet
              </CardContent>
            </Card>
          ) : (
            attempts.map((attempt) => (
              <Card key={attempt.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">
                        {attempt.profiles.full_name}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        Started: {new Date(attempt.started_at).toLocaleString()}
                      </p>
                      {attempt.completed_at && (
                        <p className="text-sm text-muted-foreground">
                          Completed: {new Date(attempt.completed_at).toLocaleString()}
                        </p>
                      )}
                    </div>
                    <div className="text-right space-y-2">
                      {getStatusBadge(attempt)}
                      {attempt.score !== null && (
                        <p className="text-2xl font-bold">
                          {attempt.score.toFixed(1)}%
                        </p>
                      )}
                    </div>
                  </div>
                </CardHeader>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
