import { useState, useContext, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { AssessmentContext } from '@/contexts/AssessmentContext';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Download, Check, ChevronDown, ChevronUp, Linkedin,
  MessageSquareText, BarChart4, LightbulbIcon
} from 'lucide-react';
import ProgressTracker from '@/components/progress-tracker';
import RadarChart from '@/components/ui/radar-chart';
import ScoreChart from '@/components/ui/score-chart';
import { LoadingIndicators, AILoadingOverlay } from '@/components/loading-indicators';
import { GeminiChat } from '@/components/gemini-chat';
import BenchmarkComparison from '@/components/ui/benchmark-comparison';
import { fetchIndustryBenchmarks, getIndustryInsights } from '@/lib/benchmark-service';
import { getIndustryName, calculateQuadrantScores, calculateOverallScore } from '@/lib/utils';
import { getAssessment, updateLinkedinUrl } from '@/lib/gemini';
import { RecommendationData } from '@shared/schema';

// Define types for assessment response
interface AssessmentResponse {
  success: boolean;
  assessment?: {
    email: string;
    industry: string; 
    linkedinUrl?: string;
    answers: Record<string, number>;
    recommendations: RecommendationData;
  };
  error?: string;
}

const steps = [
  { id: 1, name: 'Email' },
  { id: 2, name: 'Industry' },
  { id: 3, name: 'Assessment' },
  { id: 4, name: 'Results' }
];

export default function Results() {
  const [expandedRecommendation, setExpandedRecommendation] = useState<number | null>(null);
  const [linkedinUrl, setLinkedinUrl] = useState<string>("");
  const [linkedinError, setLinkedinError] = useState<string>("");
  const [isSubmittingLinkedin, setIsSubmittingLinkedin] = useState<boolean>(false);
  const [canDownload, setCanDownload] = useState<boolean>(false);
  const [benchmarkData, setBenchmarkData] = useState<any[]>([]);
  const [industryInsights, setIndustryInsights] = useState<{title: string; insights: string[]}>({title: '', insights: []});
  const [isBenchmarkLoading, setIsBenchmarkLoading] = useState<boolean>(false);
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { assessmentData } = useContext(AssessmentContext);
  
  // Get assessment results from API
  const { data, isLoading, error } = useQuery<AssessmentResponse>({
    queryKey: [`/api/assessment/${assessmentData.email}`],
    enabled: !!assessmentData.email,
    retry: 2,
    retryDelay: 1000,
    onError: (err: Error) => console.error("Error fetching assessment:", err)
  } as any);

  // Check if LinkedIn URL is already provided
  useEffect(() => {
    if (data?.assessment?.linkedinUrl) {
      setLinkedinUrl(data.assessment.linkedinUrl);
      setCanDownload(true);
    }
  }, [data]);

  // If no email, redirect to home
  useEffect(() => {
    if (!assessmentData.email) {
      navigate('/');
      toast({
        title: "Information needed",
        description: "Please complete the assessment first.",
        variant: "destructive"
      });
    }
  }, [assessmentData.email, navigate, toast]);
  
  // Fetch industry benchmark data
  useEffect(() => {
    const industry = assessmentData.industry;
    if (!isLoading && industry) {
      const fetchBenchmarks = async () => {
        setIsBenchmarkLoading(true);
        try {
          // Get the industry insights safely, with fallbacks
          const insights = getIndustryInsights(industry);
          setIndustryInsights(insights);
          
          // Calculate quadrants from local data if we don't have it from the server
          const quadrants = calculateQuadrantScores(assessmentData.answers);
          
          const benchmarkResponse = await fetchIndustryBenchmarks(
            industry, 
            quadrants
          );
          
          if (benchmarkResponse.success) {
            setBenchmarkData(benchmarkResponse.benchmarks);
          } else {
            console.error("Error fetching benchmarks:", benchmarkResponse.message);
          }
        } catch (error) {
          console.error("Error fetching industry benchmarks:", error);
        } finally {
          setIsBenchmarkLoading(false);
        }
      };
      
      fetchBenchmarks();
    }
  }, [isLoading, assessmentData.industry, assessmentData.answers]);

  const handleSubmitLinkedin = async () => {
    if (!linkedinUrl) {
      setLinkedinError("Please enter your LinkedIn URL");
      return;
    }

    // Basic validation
    if (!linkedinUrl.includes('linkedin.com/in/')) {
      setLinkedinError("Please enter a valid LinkedIn profile URL (e.g., https://www.linkedin.com/in/username)");
      return;
    }

    setIsSubmittingLinkedin(true);
    setLinkedinError("");

    try {
      const response = await updateLinkedinUrl(assessmentData.email, linkedinUrl);
      
      if (response.success) {
        setCanDownload(true);
        toast({
          title: "LinkedIn profile verified",
          description: "You can now download your complete assessment report",
        });
        
        // Invalidate and refetch the assessment data
        queryClient.invalidateQueries({ 
          queryKey: [`/api/assessment/${assessmentData.email}`] 
        });
      } else {
        setLinkedinError(response.error || "Failed to verify LinkedIn URL. Please try again.");
      }
    } catch (error) {
      console.error("LinkedIn update error:", error);
      setLinkedinError("An unexpected error occurred. Please try again.");
    } finally {
      setIsSubmittingLinkedin(false);
    }
  };

  const handleDownloadReport = () => {
    if (!canDownload) {
      toast({
        title: "LinkedIn profile required",
        description: "Please provide your LinkedIn profile URL to download the report",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Report Download",
      description: "Your report is being generated and will download shortly...",
    });
    
    try {
      // Create a download URL for the PDF
      const pdfUrl = `/api/assessment/${assessmentData.email}/pdf`;
      
      // Create a hidden anchor element to trigger the download
      const link = document.createElement('a');
      link.href = pdfUrl;
      link.setAttribute('download', `AI_Readiness_Assessment_${data?.assessment?.industry || 'Report'}.pdf`);
      
      // Append to the document body, click to download, then remove
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Error downloading PDF:", error);
      toast({
        title: "Download Failed",
        description: "There was a problem generating your report. Please try again.",
        variant: "destructive"
      });
    }
  };

  const toggleRecommendation = (index: number) => {
    if (expandedRecommendation === index) {
      setExpandedRecommendation(null);
    } else {
      setExpandedRecommendation(index);
    }
  };

  // Format results data
  const results: RecommendationData = data?.assessment?.recommendations || {
    overallScore: calculateOverallScore(assessmentData.answers),
    quadrants: calculateQuadrantScores(assessmentData.answers),
    strengths: ["Technology and Data", "Strategy and Leadership"],
    improvements: ["Processes and Governance", "People and Culture"],
    specificRecommendations: [],
    actionPlan: {
      shortTerm: [
        {
          action: "Conduct data inventory and quality assessment",
          details: "Map all available data sources across the organization, evaluate data quality, and identify gaps.",
          timeline: "1-3 months",
          expectedOutcome: "Comprehensive data catalog with quality scores and identified areas for improvement."
        },
        {
          action: "Develop AI governance framework",
          details: "Create policies, procedures, and documentation standards for AI development.",
          timeline: "2-4 months",
          expectedOutcome: "Documented governance framework with clear guidelines for AI system development."
        },
        {
          action: "Implement training program for leaders",
          details: "Develop and deliver executive-focused training on AI capabilities and strategies.",
          timeline: "2-3 months",
          expectedOutcome: "Leadership team with improved AI literacy capable of identifying high-value AI use cases."
        }
      ],
      mediumTerm: [
        {
          action: "Establish AI center of excellence",
          details: "Form a cross-functional team responsible for AI strategy, standards, and knowledge sharing.",
          timeline: "4-6 months",
          expectedOutcome: "Operational center of excellence providing guidance and oversight to AI initiatives."
        },
        {
          action: "Develop centralized data infrastructure",
          details: "Implement modern data architecture with data lake/warehouse capability.",
          timeline: "6-9 months",
          expectedOutcome: "Scalable data platform that supports diverse AI use cases with governance controls."
        },
        {
          action: "Implement industry-specific pilot projects",
          details: "Select 2-3 high-value use cases based on industry benchmarks and priorities.",
          timeline: "6-12 months",
          expectedOutcome: "Working AI solutions with measurable business impact and learnings."
        }
      ]
    },
    roi: {
      summary: "Based on your assessment score and industry benchmarks, we estimate implementing these recommendations could generate 15-25% efficiency improvements and 10-20% revenue growth over a 3-year period.",
      metrics: [
        {
          name: "Operational Efficiency",
          description: "Automation of manual processes and improved decision-making speed",
          potentialImprovement: "15-30% reduction in processing time and operational costs"
        },
        {
          name: "Customer Experience",
          description: "Enhanced personalization and service delivery",
          potentialImprovement: "20-40% improvement in customer satisfaction metrics"
        }
      ]
    },
    shortTermActions: [
      "Conduct data inventory and quality assessment",
      "Develop AI governance framework",
      "Implement training program for leaders"
    ],
    mediumTermActions: [
      "Establish AI center of excellence",
      "Develop centralized data infrastructure",
      "Implement industry-specific pilot projects"
    ]
  };
  
  const { 
    overallScore, 
    quadrants, 
    strengths, 
    improvements, 
    specificRecommendations: recommendations, 
    actionPlan,
    roi,
    shortTermActions, 
    mediumTermActions 
  } = results;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <ProgressTracker steps={steps} currentStep={4} />
        <LoadingIndicators 
          title="Analyzing Your Assessment" 
          message="Our AI is processing your answers to generate personalized recommendations for your industry. This typically takes 15-20 seconds to prepare a comprehensive report."
          type="brain"
          size="lg"
          className="mt-6"
          showQuote={true}
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <ProgressTracker steps={steps} currentStep={4} />
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-2xl font-semibold mb-6 text-neutral-900">Error Loading Results</h2>
            <p className="text-red-500">An error occurred while retrieving your assessment results. Please try again.</p>
            <Button className="mt-4" onClick={() => navigate('/')}>
              Start Over
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <ProgressTracker steps={steps} currentStep={4} />
      <AILoadingOverlay 
        isLoading={isSubmittingLinkedin} 
        message="Verifying your LinkedIn profile..." 
        spinnerType="pulse"
      />
      
      <div className="space-y-6">
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-2xl font-semibold mb-2 text-neutral-900">Assessment Results</h2>
            <p className="text-neutral-500 mb-6">Complete analysis based on your responses.</p>
            
            {/* Overall Score Section */}
            <div className="mb-10 bg-neutral-50 rounded-lg p-6 border border-neutral-200">
              <div className="flex flex-col md:flex-row items-center justify-between">
                <div className="mb-4 md:mb-0">
                  <h3 className="text-lg font-medium mb-1 text-neutral-900">Overall Score</h3>
                  <p className="text-neutral-500">AI Adoption Readiness Level</p>
                </div>
                <div className="flex items-center">
                  <ScoreChart score={overallScore} />
                  <div className="ml-4 md:ml-8">
                    <div className="text-sm font-medium text-green-600">
                      <span>Strengths:</span>
                      <ul className="mt-1 list-disc list-inside">
                        {strengths.map((strength, index) => (
                          <li key={`strength-${index}`}>{strength}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="text-sm font-medium text-red-600 mt-3">
                      <span>Areas to Improve:</span>
                      <ul className="mt-1 list-disc list-inside">
                        {improvements.map((improvement, index) => (
                          <li key={`improvement-${index}`}>{improvement}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Radar Chart Section */}
            <div className="mb-10">
              <h3 className="text-lg font-medium mb-4 text-neutral-900">Quadrant Analysis</h3>
              
              <div className="flex flex-col md:flex-row">
                <div className="w-full md:w-1/2 p-4">
                  <RadarChart data={quadrants} />
                </div>
                <div className="w-full md:w-1/2 p-4">
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium text-neutral-900">Technology and Data</h4>
                      <div className="flex items-center mt-1">
                        <div className="w-full bg-neutral-200 rounded-full h-2.5">
                          <div 
                            className="bg-primary h-2.5 rounded-full" 
                            style={{ width: `${quadrants.technology}%` }}
                          ></div>
                        </div>
                        <span className="ml-2 text-sm font-medium text-neutral-900">{quadrants.technology}%</span>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-neutral-900">People and Culture</h4>
                      <div className="flex items-center mt-1">
                        <div className="w-full bg-neutral-200 rounded-full h-2.5">
                          <div 
                            className="bg-primary h-2.5 rounded-full" 
                            style={{ width: `${quadrants.people}%` }}
                          ></div>
                        </div>
                        <span className="ml-2 text-sm font-medium text-neutral-900">{quadrants.people}%</span>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-neutral-900">Processes and Governance</h4>
                      <div className="flex items-center mt-1">
                        <div className="w-full bg-neutral-200 rounded-full h-2.5">
                          <div 
                            className="bg-primary h-2.5 rounded-full" 
                            style={{ width: `${quadrants.process}%` }}
                          ></div>
                        </div>
                        <span className="ml-2 text-sm font-medium text-neutral-900">{quadrants.process}%</span>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-neutral-900">Strategy and Leadership</h4>
                      <div className="flex items-center mt-1">
                        <div className="w-full bg-neutral-200 rounded-full h-2.5">
                          <div 
                            className="bg-primary h-2.5 rounded-full" 
                            style={{ width: `${quadrants.strategy}%` }}
                          ></div>
                        </div>
                        <span className="ml-2 text-sm font-medium text-neutral-900">{quadrants.strategy}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Industry-Specific Recommendations */}
            <div className="mb-10">
              <h3 className="text-lg font-medium mb-4 text-neutral-900">
                Recommendations for {getIndustryName(assessmentData.industry)}
              </h3>
              
              <div className="space-y-4">
                {recommendations.map((recommendation, index) => (
                  <div 
                    key={`rec-${index}`}
                    className="p-4 border border-neutral-200 rounded-lg hover:bg-neutral-50 transition duration-200 cursor-pointer"
                    onClick={() => toggleRecommendation(index)}
                  >
                    <div className="flex items-start">
                      <div className="flex-shrink-0 bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center mr-3">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium text-neutral-900">{recommendation.title}</h4>
                          {expandedRecommendation === index ? (
                            <ChevronUp className="h-5 w-5 text-neutral-500" />
                          ) : (
                            <ChevronDown className="h-5 w-5 text-neutral-500" />
                          )}
                        </div>
                        <p className="mt-1 text-neutral-500">{recommendation.description}</p>
                        {expandedRecommendation === index && (
                          <div className="mt-3 p-3 bg-neutral-100 rounded-md text-sm text-neutral-700">
                            {recommendation.detail}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Enhanced Action Plan - Conditionally rendered */}
            {(actionPlan?.shortTerm?.length > 0 || actionPlan?.mediumTerm?.length > 0) && (
              <div className="mb-10">
                <h3 className="text-lg font-medium mb-4 text-neutral-900">Detailed Action Plan</h3>
                
                <div className="space-y-8">
                  {/* Short Term Actions */}
                  {actionPlan?.shortTerm?.length > 0 && (
                    <div>
                      <h4 className="font-medium text-neutral-900 mb-3 pb-2 border-b border-neutral-200">
                        Short Term Actions (3-6 months)
                      </h4>
                      
                      <div className="space-y-6 mt-4">
                        {actionPlan.shortTerm.map((item, index) => (
                          <div key={`short-action-${index}`} className="border border-neutral-200 rounded-lg p-4 hover:bg-neutral-50 transition-colors">
                            <div className="flex items-start">
                              <div className="flex-shrink-0 bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center mr-3">
                                {index + 1}
                              </div>
                              <div className="flex-1">
                                <h5 className="font-semibold text-neutral-900">{item.action}</h5>
                                <p className="mt-2 text-neutral-700">{item.details}</p>
                                
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                                  <div>
                                    <span className="text-sm font-medium text-neutral-500">Timeline:</span>
                                    <p className="text-neutral-800">{item.timeline}</p>
                                  </div>
                                  <div className="md:col-span-2">
                                    <span className="text-sm font-medium text-neutral-500">Expected Outcome:</span>
                                    <p className="text-neutral-800">{item.expectedOutcome}</p>
                                  </div>
                                </div>
                                
                                {item.caseStudy && (
                                  <div className="mt-4 bg-neutral-100 p-3 rounded-md border-l-4 border-primary">
                                    <h6 className="font-medium text-neutral-900 mb-1">
                                      Case Study: {item.caseStudy.company}
                                    </h6>
                                    <p className="text-sm text-neutral-600 mb-1">
                                      Industry: {item.caseStudy.industry}
                                    </p>
                                    <p className="text-sm text-neutral-700 mb-1">
                                      <span className="font-medium">Outcome:</span> {item.caseStudy.outcome}
                                    </p>
                                    <p className="text-sm text-neutral-700">
                                      <span className="font-medium">ROI:</span> {item.caseStudy.roi}
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Medium Term Actions */}
                  {actionPlan?.mediumTerm?.length > 0 && (
                    <div>
                      <h4 className="font-medium text-neutral-900 mb-3 pb-2 border-b border-neutral-200">
                        Medium Term Actions (6-12 months)
                      </h4>
                      
                      <div className="space-y-6 mt-4">
                        {actionPlan.mediumTerm.map((item, index) => (
                          <div key={`medium-action-${index}`} className="border border-neutral-200 rounded-lg p-4 hover:bg-neutral-50 transition-colors">
                            <div className="flex items-start">
                              <div className="flex-shrink-0 bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center mr-3">
                                {index + 1}
                              </div>
                              <div className="flex-1">
                                <h5 className="font-semibold text-neutral-900">{item.action}</h5>
                                <p className="mt-2 text-neutral-700">{item.details}</p>
                                
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                                  <div>
                                    <span className="text-sm font-medium text-neutral-500">Timeline:</span>
                                    <p className="text-neutral-800">{item.timeline}</p>
                                  </div>
                                  <div className="md:col-span-2">
                                    <span className="text-sm font-medium text-neutral-500">Expected Outcome:</span>
                                    <p className="text-neutral-800">{item.expectedOutcome}</p>
                                  </div>
                                </div>
                                
                                {item.caseStudy && (
                                  <div className="mt-4 bg-neutral-100 p-3 rounded-md border-l-4 border-primary">
                                    <h6 className="font-medium text-neutral-900 mb-1">
                                      Case Study: {item.caseStudy.company}
                                    </h6>
                                    <p className="text-sm text-neutral-600 mb-1">
                                      Industry: {item.caseStudy.industry}
                                    </p>
                                    <p className="text-sm text-neutral-700 mb-1">
                                      <span className="font-medium">Outcome:</span> {item.caseStudy.outcome}
                                    </p>
                                    <p className="text-sm text-neutral-700">
                                      <span className="font-medium">ROI:</span> {item.caseStudy.roi}
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* ROI Potential Section - Conditionally rendered */}
            {roi?.summary && roi?.metrics && roi.metrics.length > 0 && (
              <div className="mb-10">
                <h3 className="text-lg font-medium mb-4 text-neutral-900">Potential ROI Impact</h3>
                
                <div className="border border-neutral-200 rounded-lg p-5 bg-neutral-50">
                  <p className="text-neutral-700 mb-4">{roi.summary}</p>
                  
                  <h4 className="font-medium text-neutral-900 mb-3">Key Metrics</h4>
                  <div className="space-y-4">
                    {roi.metrics.map((metric, index) => (
                      <div key={`metric-${index}`} className="bg-white p-3 rounded-md border border-neutral-100">
                        <h5 className="font-medium text-neutral-900">{metric.name}</h5>
                        <p className="text-sm text-neutral-600 mt-1">{metric.description}</p>
                        <div className="flex items-center mt-2">
                          <div className="h-2.5 w-2.5 rounded-full bg-green-500 mr-2"></div>
                          <p className="text-sm font-medium text-green-700">{metric.potentialImprovement}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            
            {/* LinkedIn URL Input Section */}
            <div className="mt-8 mb-6 p-6 border border-neutral-200 rounded-lg">
              <h3 className="text-lg font-medium mb-4 text-neutral-900 flex items-center">
                <Linkedin className="h-5 w-5 mr-2" />
                Connect Your LinkedIn Profile
              </h3>
              <p className="text-neutral-500 mb-4">
                Provide your LinkedIn profile URL to gain full access to your assessment report and download capabilities.
              </p>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="linkedin-url" className="block text-sm font-medium text-neutral-700 mb-1">
                    LinkedIn URL
                  </Label>
                  <div className="flex">
                    <Input 
                      id="linkedin-url" 
                      type="url" 
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                      className="flex-1 mr-2" 
                      placeholder="https://www.linkedin.com/in/your-profile"
                      disabled={canDownload || isSubmittingLinkedin}
                    />
                    <Button 
                      onClick={handleSubmitLinkedin}
                      disabled={canDownload || isSubmittingLinkedin}
                      className="whitespace-nowrap"
                    >
                      {isSubmittingLinkedin ? "Verifying..." : canDownload ? "Verified" : "Verify Profile"}
                    </Button>
                  </div>
                  {linkedinError && (
                    <div className="mt-2 text-sm text-red-600">{linkedinError}</div>
                  )}
                </div>
              </div>
            </div>
            
            {/* Gemini AI Chat Assistant */}
            <div className="mt-8 mb-8">
              <h3 className="text-lg font-medium mb-4 text-neutral-900">AI Assistant</h3>
              <p className="text-neutral-500 mb-4">
                Chat with our AI assistant to get more insights about your assessment results and AI adoption strategy.
              </p>
              
              <Tabs defaultValue="chat" className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-4">
                  <TabsTrigger value="chat" className="flex items-center gap-2">
                    <MessageSquareText className="h-4 w-4" />
                    Chat Assistant
                  </TabsTrigger>
                  <TabsTrigger value="benchmark" className="flex items-center gap-2">
                    <BarChart4 className="h-4 w-4" />
                    Industry Benchmarks
                  </TabsTrigger>
                  <TabsTrigger value="info" className="flex items-center gap-2">
                    <Linkedin className="h-4 w-4" />
                    LinkedIn Verification
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="chat" className="mt-0">
                  <div className="h-[500px]">
                    <GeminiChat
                      email={assessmentData.email}
                      title="AI Strategy Assistant"
                      description={`Based on your ${getIndustryName(assessmentData.industry)} industry assessment with a score of ${overallScore}, chat with our AI for personalized strategies.`}
                      className="h-full"
                      systemPrompt={`You are an AI advisor specializing in AI adoption strategies. 
                      The user has completed an AI readiness assessment for the ${getIndustryName(assessmentData.industry)} industry.
                      Their overall score is ${overallScore}/100, with these quadrant scores:
                      - Technology and Data: ${quadrants.technology}%
                      - People and Culture: ${quadrants.people}%
                      - Processes and Governance: ${quadrants.process}%
                      - Strategy and Leadership: ${quadrants.strategy}%
                      
                      Their strengths are: ${strengths.join(', ')}
                      Areas to improve: ${improvements.join(', ')}
                      
                      Provide helpful, strategic advice tailored to their specific situation and industry context.
                      ${roi && roi.summary ? `When discussing ROI, reference that implementing these recommendations could generate ${roi.summary}` : 'Include potential ROI benefits when discussing implementation strategies.'}
                      Focus on practical, actionable guidance that takes their current maturity level into account.`}
                    />
                  </div>
                </TabsContent>
                
                <TabsContent value="benchmark" className="mt-0">
                  <div className="mb-8">
                    {isBenchmarkLoading ? (
                      <div className="p-8 flex flex-col items-center justify-center">
                        <LoadingIndicators
                          title="Loading Industry Benchmarks"
                          message="Comparing your scores with industry averages and top performers..."
                          type="pulse"
                          size="md"
                        />
                      </div>
                    ) : benchmarkData.length > 0 ? (
                      <div className="space-y-6">
                        <BenchmarkComparison
                          data={benchmarkData}
                          industry={getIndustryName(assessmentData.industry)}
                        />
                        
                        <div className="bg-neutral-50 p-6 rounded-lg border border-neutral-200 mt-8">
                          <h3 className="text-lg font-semibold mb-2 text-neutral-900">
                            {industryInsights.title}
                          </h3>
                          <div className="grid gap-4 mt-4">
                            {industryInsights.insights.map((insight, index) => (
                              <div key={index} className="flex items-start gap-3">
                                <LightbulbIcon className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                                <p className="text-neutral-700">{insight}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-8 text-center">
                        <p className="text-neutral-600">
                          Could not load benchmark data. Please try again later.
                        </p>
                      </div>
                    )}
                  </div>
                </TabsContent>
                
                <TabsContent value="info">
                  <div className="bg-neutral-50 rounded-lg p-6 border border-neutral-200">
                    <h3 className="text-lg font-medium mb-2">LinkedIn Verification</h3>
                    <p className="text-neutral-600 mb-4">
                      To download your complete assessment report, please verify your LinkedIn profile. 
                      This helps us personalize recommendations and connect you with relevant resources.
                    </p>
                    
                    <div className="mt-4 space-y-4">
                      <div>
                        <Label htmlFor="linkedin-url-tab" className="block text-sm font-medium text-neutral-700 mb-1">
                          LinkedIn URL
                        </Label>
                        <div className="flex">
                          <Input 
                            id="linkedin-url-tab" 
                            type="url" 
                            value={linkedinUrl}
                            onChange={(e) => setLinkedinUrl(e.target.value)}
                            className="flex-1 mr-2" 
                            placeholder="https://www.linkedin.com/in/your-profile"
                            disabled={canDownload || isSubmittingLinkedin}
                          />
                          <Button 
                            onClick={handleSubmitLinkedin}
                            disabled={canDownload || isSubmittingLinkedin || !linkedinUrl.trim()}
                            className="whitespace-nowrap"
                          >
                            {isSubmittingLinkedin ? "Verifying..." : canDownload ? "Verified" : "Verify Profile"}
                          </Button>
                        </div>
                        {linkedinError && (
                          <div className="mt-2 text-sm text-red-600">{linkedinError}</div>
                        )}
                      </div>
                      
                      <div className="mt-8 text-center">
                        <Button 
                          onClick={handleDownloadReport}
                          className={`px-6 py-3 inline-flex items-center ${!canDownload ? 'opacity-50 cursor-not-allowed' : ''}`}
                          disabled={!canDownload}
                        >
                          <Download className="h-5 w-5 mr-2" />
                          Download Complete Report
                        </Button>
                        {!canDownload && (
                          <p className="mt-2 text-sm text-neutral-500">
                            Please verify your LinkedIn profile to enable downloads
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
