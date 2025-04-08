import { useState, useContext, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { AssessmentContext } from '@/App';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Download, Check, ChevronDown, ChevronUp 
} from 'lucide-react';
import ProgressTracker from '@/components/progress-tracker';
import RadarChart from '@/components/ui/radar-chart';
import ScoreChart from '@/components/ui/score-chart';
import { getIndustryName, calculateQuadrantScores, calculateOverallScore } from '@/lib/utils';
import { getAssessment } from '@/lib/gemini';

const steps = [
  { id: 1, name: 'Email' },
  { id: 2, name: 'Industry' },
  { id: 3, name: 'Assessment' },
  { id: 4, name: 'Results' }
];

export default function Results() {
  const [expandedRecommendation, setExpandedRecommendation] = useState<number | null>(null);
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { assessmentData } = useContext(AssessmentContext);
  
  // Get assessment results from API
  const { data, isLoading, error } = useQuery({
    queryKey: [`/api/assessment/${assessmentData.email}`],
    enabled: !!assessmentData.email
  });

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

  const handleDownloadReport = () => {
    toast({
      title: "Report Download",
      description: `The complete report will be generated and sent to ${assessmentData.email}`,
    });
  };

  const toggleRecommendation = (index: number) => {
    if (expandedRecommendation === index) {
      setExpandedRecommendation(null);
    } else {
      setExpandedRecommendation(index);
    }
  };

  // Format results data
  const results = data?.assessment?.recommendations || {};
  const overallScore = results.overallScore || calculateOverallScore(assessmentData.answers);
  const quadrants = results.quadrants || calculateQuadrantScores(assessmentData.answers);
  const strengths = results.strengths || ["Technology and Data", "Strategy and Leadership"];
  const improvements = results.improvements || ["Processes and Governance", "People and Culture"];
  const recommendations = results.specificRecommendations || [];
  const shortTermActions = results.shortTermActions || [
    "Conduct data inventory and quality assessment",
    "Develop AI governance framework",
    "Implement training program for leaders"
  ];
  const mediumTermActions = results.mediumTermActions || [
    "Establish AI center of excellence",
    "Develop centralized data infrastructure",
    "Implement industry-specific pilot projects"
  ];

  if (isLoading) {
    return (
      <div className="space-y-4">
        <ProgressTracker steps={steps} currentStep={4} />
        <Card>
          <CardContent className="pt-6">
            <h2 className="text-2xl font-semibold mb-6 text-neutral-900">Analyzing Your Results</h2>
            <div className="flex justify-center items-center p-16">
              <div className="space-y-4 w-full max-w-lg">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-64 w-full" />
              </div>
            </div>
          </CardContent>
        </Card>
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
            
            {/* Action Plan */}
            <div>
              <h3 className="text-lg font-medium mb-4 text-neutral-900">Recommended Action Plan</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-neutral-200 rounded-lg p-4 bg-neutral-50">
                  <h4 className="font-medium text-neutral-900 mb-3">Short Term (3-6 months)</h4>
                  <ul className="space-y-2 text-neutral-700">
                    {shortTermActions.map((action, index) => (
                      <li key={`short-${index}`} className="flex items-start">
                        <Check className="h-5 w-5 text-primary mt-0.5 mr-2" />
                        {action}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="border border-neutral-200 rounded-lg p-4 bg-neutral-50">
                  <h4 className="font-medium text-neutral-900 mb-3">Medium Term (6-12 months)</h4>
                  <ul className="space-y-2 text-neutral-700">
                    {mediumTermActions.map((action, index) => (
                      <li key={`medium-${index}`} className="flex items-start">
                        <Check className="h-5 w-5 text-primary mt-0.5 mr-2" />
                        {action}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            
            <div className="mt-8 text-center">
              <Button 
                onClick={handleDownloadReport}
                className="px-6 py-3 inline-flex items-center"
              >
                <Download className="h-5 w-5 mr-2" />
                Download Complete Report
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
