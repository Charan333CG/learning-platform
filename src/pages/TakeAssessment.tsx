import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Clock, CheckCircle2 } from "lucide-react";

interface Question {
  id: string;
  question_text: string;
  options: string[];
  correct_answer: string;
  points: number;
}

interface Assessment {
  id: string;
  title: string;
  description: string;
  duration_minutes: number;
  passing_score: number;
  course_id: string;
}

export default function TakeAssessment() {
  const { assessmentId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchAssessment();
  }, [user, assessmentId]);

  useEffect(() => {
    if (started && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [started, timeLeft]);

  const fetchAssessment = async () => {
    try {
      const { data: assessmentData, error: assessmentError } = await supabase
        .from("assessments")
        .select("*")
        .eq("id", assessmentId)
        .single();

      if (assessmentError) throw assessmentError;
      setAssessment(assessmentData);

      const { data: questionsData, error: questionsError } = await supabase
        .from("assessment_questions")
        .select("*")
        .eq("assessment_id", assessmentId);

      if (questionsError) throw questionsError;
      setQuestions(questionsData.map(q => ({
        ...q,
        options: Array.isArray(q.options) ? q.options : []
      })) as Question[]);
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

  const startAssessment = async () => {
    setStarted(true);
    setTimeLeft(assessment!.duration_minutes * 60);

    const { error } = await supabase
      .from("assessment_attempts")
      .insert({
        assessment_id: assessmentId!,
        user_id: user!.id,
        started_at: new Date().toISOString(),
        answers: {}
      });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to start assessment",
        variant: "destructive",
      });
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);

    try {
      let score = 0;
      const totalPoints = questions.reduce((sum, q) => sum + q.points, 0);

      questions.forEach((question) => {
        if (answers[question.id] === question.correct_answer) {
          score += question.points;
        }
      });

      const percentage = (score / totalPoints) * 100;
      const passed = percentage >= assessment!.passing_score;

      const { error: updateError } = await supabase
        .from("assessment_attempts")
        .update({
          answers,
          score: percentage,
          passed,
          completed_at: new Date().toISOString()
        })
        .eq("assessment_id", assessmentId)
        .eq("user_id", user!.id);

      if (updateError) throw updateError;

      if (passed) {
        const { error: progressError } = await supabase
          .from("user_progress")
          .upsert({
            user_id: user!.id,
            course_id: assessment!.course_id,
            status: 'completed',
            score: percentage,
            completed_at: new Date().toISOString()
          });

        if (progressError) throw progressError;
      }

      toast({
        title: passed ? "Congratulations!" : "Assessment Complete",
        description: passed 
          ? `You passed with ${percentage.toFixed(1)}%!` 
          : `You scored ${percentage.toFixed(1)}%. Passing score is ${assessment!.passing_score}%.`,
        variant: passed ? "default" : "destructive",
      });

      navigate(`/courses/${assessment!.course_id}`);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto py-8 px-4 flex justify-center">
          <p>Loading assessment...</p>
        </div>
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto py-8 px-4">
          <p>Assessment not found</p>
        </div>
      </div>
    );
  }

  if (!started) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto py-8 px-4 max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle>{assessment.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">{assessment.description}</p>
              <div className="space-y-2">
                <p><strong>Duration:</strong> {assessment.duration_minutes} minutes</p>
                <p><strong>Passing Score:</strong> {assessment.passing_score}%</p>
                <p><strong>Questions:</strong> {questions.length}</p>
              </div>
              <Button onClick={startAssessment} size="lg">Start Assessment</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto py-8 px-4 max-w-4xl">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">{assessment.title}</h1>
          <div className="flex items-center gap-2 text-lg font-semibold">
            <Clock className="h-5 w-5" />
            <span className={timeLeft < 60 ? "text-destructive" : ""}>{formatTime(timeLeft)}</span>
          </div>
        </div>

        <div className="space-y-6">
          {questions.map((question, index) => (
            <Card key={question.id}>
              <CardHeader>
                <CardTitle className="text-base">
                  Question {index + 1} ({question.points} {question.points === 1 ? 'point' : 'points'})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="font-medium">{question.question_text}</p>
                <RadioGroup
                  value={answers[question.id] || ""}
                  onValueChange={(value) => setAnswers({ ...answers, [question.id]: value })}
                >
                  {question.options.map((option, optionIndex) => (
                    <div key={optionIndex} className="flex items-center space-x-2">
                      <RadioGroupItem value={option} id={`q${question.id}-o${optionIndex}`} />
                      <Label htmlFor={`q${question.id}-o${optionIndex}`}>{option}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-8 flex justify-end">
          <Button 
            onClick={handleSubmit} 
            disabled={submitting || Object.keys(answers).length !== questions.length}
            size="lg"
          >
            <CheckCircle2 className="mr-2 h-5 w-5" />
            {submitting ? "Submitting..." : "Submit Assessment"}
          </Button>
        </div>
      </div>
    </div>
  );
}
