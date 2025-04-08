import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { useState } from "react";

// Pages
import Home from "@/pages/home";
import Industry from "@/pages/industry";
import Assessment from "@/pages/assessment";
import Results from "@/pages/results";
import NotFound from "@/pages/not-found";

// Components
import Header from "@/components/header";
import Footer from "@/components/footer";

// Context for assessment data
import { createContext } from "react";

interface AssessmentData {
  email: string;
  industry: string;
  answers: Record<string, number>;
}

export const AssessmentContext = createContext<{
  assessmentData: AssessmentData;
  setAssessmentData: React.Dispatch<React.SetStateAction<AssessmentData>>;
}>({
  assessmentData: {
    email: "",
    industry: "",
    answers: {}
  },
  setAssessmentData: () => {}
});

function Router() {
  const [assessmentData, setAssessmentData] = useState<AssessmentData>({
    email: "",
    industry: "",
    answers: {}
  });

  return (
    <AssessmentContext.Provider value={{ assessmentData, setAssessmentData }}>
      <div className="min-h-screen flex flex-col bg-neutral-50">
        <Header userEmail={assessmentData.email} />
        
        <main className="flex-grow container mx-auto px-4 py-8">
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/industry" component={Industry} />
            <Route path="/assessment" component={Assessment} />
            <Route path="/results" component={Results} />
            <Route component={NotFound} />
          </Switch>
        </main>
        
        <Footer />
      </div>
    </AssessmentContext.Provider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router />
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
