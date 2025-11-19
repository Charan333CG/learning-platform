import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { AccessibilityProvider } from "./contexts/AccessibilityContext";
import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import Auth from "./pages/Auth";
import CourseForm from "./pages/CourseForm";
import CoursePage from "./pages/CoursePage";
import Courses from "./pages/Courses";
import Feedback from "./pages/Feedback";
import AssessmentBuilder from "./pages/AssessmentBuilder";
import TakeAssessment from "./pages/TakeAssessment";
import AssessmentMonitor from "./pages/AssessmentMonitor";
import Profile from "./pages/Profile";
import Progress from "./pages/Progress";
import Collaboration from "./pages/Collaboration";
import Settings from "./pages/Settings";
import Analytics from "./pages/Analytics";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <AccessibilityProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/courses" element={<Courses />} />
              <Route path="/courses/new" element={<CourseForm />} />
              <Route path="/courses/:id" element={<CoursePage />} />
              <Route path="/courses/:id/edit" element={<CourseForm />} />
              <Route path="/courses/:id/feedback" element={<Feedback />} />
              <Route path="/courses/:courseId/assessment/new" element={<AssessmentBuilder />} />
              <Route path="/assessment/:assessmentId/take" element={<TakeAssessment />} />
              <Route path="/assessment/:assessmentId/monitor" element={<AssessmentMonitor />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/progress" element={<Progress />} />
              <Route path="/collaboration" element={<Collaboration />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AccessibilityProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
