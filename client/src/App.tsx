import React from "react";
import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";

// Pages
import Home from "@/pages/home";
import Industry from "@/pages/industry";
import Assessment from "@/pages/assessment";
import Results from "@/pages/results";
import SalesLeads from "@/pages/sales-leads";
import NotFound from "@/pages/not-found";
import PrivacyTerms from "@/pages/privacy-terms";

// Components
import Header from "@/components/header";
import Footer from "@/components/footer";

// Import our assessment context provider
import { AssessmentProvider, AssessmentContext } from "@/contexts/AssessmentContext";

function Router() {
  return (
    <AssessmentProvider>
      <AppContent />
    </AssessmentProvider>
  );
}

// Separate component to consume the context
function AppContent() {
  // Get the current email from context to pass to header
  const { assessmentData } = React.useContext(AssessmentContext);
  
  return (
    <div className="min-h-screen flex flex-col bg-neutral-50">
      <Header userEmail={assessmentData.email} />
      
      <main className="flex-grow container mx-auto px-4 py-8">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/industry" component={Industry} />
          <Route path="/assessment" component={Assessment} />
          <Route path="/results" component={Results} />
          <Route path="/sales-leads" component={SalesLeads} />
          <Route path="/privacy-terms" component={PrivacyTerms} />
          <Route component={NotFound} />
        </Switch>
      </main>
      
      <Footer />
    </div>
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
