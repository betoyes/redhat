import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Calendar, Mail, Building, TrendingUp, Users, Target, Lock, ChevronDown, ChevronUp, LightbulbIcon, BarChart4, Download } from "lucide-react";
import RadarChart from "@/components/ui/radar-chart";
import ScoreChart from "@/components/ui/score-chart";
import BenchmarkComparison from "@/components/ui/benchmark-comparison";
import { getIndustryName } from "@/lib/utils";
import { RecommendationData } from "@shared/schema";

interface SalesLead {
  id: number;
  email: string;
  industry: string;
  score: number;
  submittedAt: string;
  linkedinUrl: string | null;
  pdfPath?: string;
  quadrants: {
    technology: number;
    people: number;
    process: number;
    strategy: number;
  };
  strengths: string[];
  improvements: string[];
  recommendations: RecommendationData;
}

interface SalesLeadsData {
  success: boolean;
  leads: SalesLead[];
  totalLeads: number;
  summary: {
    totalAssessments: number;
    industriesRepresented: string[];
    averageScore: number;
    recentLeads: SalesLead[];
  };
}

// Component for detailed view of a lead's assessment
function DetailedLeadView({ lead }: { lead: SalesLead }) {
  const [expandedRecommendation, setExpandedRecommendation] = useState<number | null>(null);
  
  // Use the recommendations data directly from the lead object
  const recommendations = lead.recommendations;
  
  // Get benchmark comparison data
  const { data: benchmarkData } = useQuery({
    queryKey: [`/api/industry-benchmarks`],
    enabled: true,
    retry: 1,
  });

  const downloadPDF = async () => {
    try {
      const response = await fetch(`/api/assessment/${lead.email}/pdf`);
      
      if (!response.ok) {
        throw new Error('Failed to download PDF');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ai-assessment-${lead.email}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Error downloading PDF:', error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-gray-900">AI Readiness Assessment Results</h2>
        <p className="text-gray-600">{lead.email} • {getIndustryName(lead.industry)}</p>
        <p className="text-sm text-gray-500">Submitted: {new Date(lead.submittedAt).toLocaleDateString()}</p>
        
        {/* PDF Download Button */}
        <div className="flex justify-center">
          <Button 
            onClick={downloadPDF}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md flex items-center gap-2"
          >
            <Download className="h-4 w-4" />
            Download PDF Report
          </Button>
        </div>
      </div>

      {/* Score Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Overall Score */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart4 className="h-5 w-5" />
              Overall AI Readiness Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">{lead.score}/100</div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className="bg-blue-600 h-2.5 rounded-full transition-all duration-500" 
                  style={{ width: `${lead.score}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-600 mt-2">
                {lead.score >= 80 ? 'Advanced' : lead.score >= 60 ? 'Progressing' : lead.score >= 40 ? 'Developing' : 'Emerging'}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Quadrant Analysis */}
        <Card>
          <CardHeader>
            <CardTitle>Readiness Quadrants</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{lead.quadrants.technology}%</div>
                <div className="text-sm text-gray-600">Technology</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{lead.quadrants.people}%</div>
                <div className="text-sm text-gray-600">People</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">{lead.quadrants.process}%</div>
                <div className="text-sm text-gray-600">Process</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{lead.quadrants.strategy}%</div>
                <div className="text-sm text-gray-600">Strategy</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Strengths and Improvements */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-green-700">Key Strengths</CardTitle>
          </CardHeader>
          <CardContent>
            {lead.strengths && lead.strengths.length > 0 ? (
              <ul className="space-y-2">
                {lead.strengths.map((strength, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-sm">{strength}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 text-sm">No strengths data available</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-amber-700">Areas for Improvement</CardTitle>
          </CardHeader>
          <CardContent>
            {lead.improvements && lead.improvements.length > 0 ? (
              <ul className="space-y-2">
                {lead.improvements.map((improvement, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-amber-500 rounded-full mt-2 flex-shrink-0"></div>
                    <span className="text-sm">{improvement}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-500 text-sm">No improvement areas data available</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recommendations */}
      {recommendations?.specificRecommendations && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LightbulbIcon className="h-5 w-5" />
              Personalized Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recommendations.specificRecommendations.map((rec: any, index: number) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between cursor-pointer"
                       onClick={() => setExpandedRecommendation(expandedRecommendation === index ? null : index)}>
                    <h4 className="font-medium text-gray-900">{rec.title}</h4>
                    {expandedRecommendation === index ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                  
                  <p className="text-sm text-gray-600 mt-2">{rec.description}</p>
                  
                  {expandedRecommendation === index && (
                    <div className="mt-4 pt-4 border-t">
                      <div className="prose prose-sm max-w-none">
                        <p className="text-gray-700">{rec.detail}</p>
                      </div>
                      
                      {rec.actionPlan && (
                        <div className="mt-4 space-y-4">
                          {rec.actionPlan.shortTerm && (
                            <div>
                              <h5 className="font-medium text-gray-900 mb-2">Short-term Actions</h5>
                              <div className="space-y-2">
                                {rec.actionPlan.shortTerm.map((action: any, actionIndex: number) => (
                                  <div key={actionIndex} className="bg-blue-50 p-3 rounded-md">
                                    <div className="font-medium text-blue-900">{action.action}</div>
                                    <div className="text-sm text-blue-800 mt-1">{action.details}</div>
                                    <div className="text-xs text-blue-600 mt-1">Timeline: {action.timeline}</div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {rec.actionPlan.mediumTerm && (
                            <div>
                              <h5 className="font-medium text-gray-900 mb-2">Medium-term Actions</h5>
                              <div className="space-y-2">
                                {rec.actionPlan.mediumTerm.map((action: any, actionIndex: number) => (
                                  <div key={actionIndex} className="bg-green-50 p-3 rounded-md">
                                    <div className="font-medium text-green-900">{action.action}</div>
                                    <div className="text-sm text-green-800 mt-1">{action.details}</div>
                                    <div className="text-xs text-green-600 mt-1">Timeline: {action.timeline}</div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Assessment Status */}
      {!recommendations && !isLoading && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LightbulbIcon className="h-5 w-5" />
              Assessment Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">
              {error 
                ? "Unable to load detailed recommendations. The assessment data may not be available."
                : "Basic assessment information is shown above. Detailed recommendations are not available at this time."
              }
            </p>
          </CardContent>
        </Card>
      )}

      {/* LinkedIn Information */}
      {lead.linkedinUrl && (
        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-600" />
              <a 
                href={lead.linkedinUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                LinkedIn Profile
              </a>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ROI Information */}
      {recommendations?.roi && (
        <Card>
          <CardHeader>
            <CardTitle>Expected ROI & Impact</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 mb-4">{recommendations.roi.summary}</p>
            
            {recommendations.roi.metrics && (
              <div className="space-y-4">
                <h4 className="font-medium">Key Metrics</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {recommendations.roi.metrics.map((metric: any, index: number) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="font-medium text-gray-900">{metric.name}</div>
                      <div className="text-sm text-gray-600 mt-1">{metric.description}</div>
                      <div className="text-sm font-medium text-green-600 mt-2">
                        Potential Improvement: {metric.potentialImprovement}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function SalesLeads() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [industryFilter, setIndustryFilter] = useState("");
  const [emailFilter, setEmailFilter] = useState("");
  const [domainFilter, setDomainFilter] = useState("");

  const { data: salesData, isLoading, error } = useQuery<SalesLeadsData>({
    queryKey: ["/api/sales-leads", searchTerm, industryFilter, emailFilter, domainFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (industryFilter) params.append('industry', industryFilter);
      if (emailFilter) params.append('email', emailFilter);
      if (domainFilter) params.append('domain', domainFilter);
      
      const response = await fetch(`/api/sales-leads?${params.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch sales leads');
      }
      return response.json();
    },
    refetchInterval: 30000, // Refresh every 30 seconds
    enabled: isAuthenticated, // Only fetch data when authenticated
  });

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "C@rol123") {
      setIsAuthenticated(true);
      setPasswordError("");
    } else {
      setPasswordError("Incorrect password. Please try again.");
      setPassword("");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getReadinessColor = (level: string) => {
    switch (level) {
      case 'Advanced': return 'bg-green-100 text-green-800';
      case 'Progressing': return 'bg-blue-100 text-blue-800';
      case 'Developing': return 'bg-yellow-100 text-yellow-800';
      case 'Emerging': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Show password protection screen if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <Lock className="w-6 h-6 text-blue-600" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900">
              Protected Access
            </CardTitle>
            <p className="text-gray-600 mt-2">
              Enter password to access sales leads dashboard
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="mt-1"
                  required
                />
              </div>
              {passwordError && (
                <p className="text-red-600 text-sm">{passwordError}</p>
              )}
              <Button type="submit" className="w-full">
                Access Dashboard
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading sales leads...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="text-red-800 font-medium">Error Loading Sales Leads</h3>
          <p className="text-red-600 mt-2">Please check your connection and try again.</p>
        </div>
      </div>
    );
  }

  const leads = salesData?.leads || [];
  const summary = salesData?.summary || {
    totalAssessments: 0,
    industriesRepresented: [],
    averageScore: 0,
    recentLeads: []
  };

  return (
    <div className="container mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Sales Leads Dashboard</h1>
        <p className="text-gray-600">Track and manage potential leads from AI assessment submissions</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Leads</p>
                <p className="text-2xl font-bold text-gray-900">{summary.totalAssessments}</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Average Score</p>
                <p className="text-2xl font-bold text-gray-900">{Math.round(summary.averageScore)}/100</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Industries</p>
                <p className="text-2xl font-bold text-gray-900">{summary.industriesRepresented.length}</p>
              </div>
              <Building className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Recent Leads</p>
                <p className="text-2xl font-bold text-gray-900">{summary.recentLeads.length}</p>
              </div>
              <Target className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter Section */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Search and Filter Leads</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="search">Search</Label>
              <Input
                id="search"
                type="text"
                placeholder="Search by email, industry, or strengths..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="industry">Industry</Label>
              <Input
                id="industry"
                type="text"
                placeholder="Filter by industry..."
                value={industryFilter}
                onChange={(e) => setIndustryFilter(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="text"
                placeholder="Filter by email..."
                value={emailFilter}
                onChange={(e) => setEmailFilter(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="domain">Company Domain</Label>
              <Input
                id="domain"
                type="text"
                placeholder="Filter by domain..."
                value={domainFilter}
                onChange={(e) => setDomainFilter(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setSearchTerm("");
                setIndustryFilter("");
                setEmailFilter("");
                setDomainFilter("");
              }}
            >
              Clear Filters
            </Button>
            <div className="text-sm text-gray-600 flex items-center">
              Showing {leads.length} of {summary.totalAssessments} leads
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Tabs defaultValue="all-leads" className="space-y-6">
        <TabsList>
          <TabsTrigger value="all-leads">All Leads</TabsTrigger>
          <TabsTrigger value="recent">Recent Submissions</TabsTrigger>
          <TabsTrigger value="high-potential">High Potential</TabsTrigger>
        </TabsList>

        <TabsContent value="all-leads">
          <Card>
            <CardHeader>
              <CardTitle>All Sales Leads</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Contact</TableHead>
                      <TableHead>Industry</TableHead>
                      <TableHead>Readiness Level</TableHead>
                      <TableHead>Score</TableHead>
                      <TableHead>Improvement Areas</TableHead>
                      <TableHead>Submitted</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {leads.map((lead) => (
                      <TableRow key={lead.id}>
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <Mail className="h-4 w-4 text-gray-400" />
                            <div>
                              <p className="font-medium">{lead.email}</p>
                              {lead.linkedinUrl && (
                                <a href={lead.linkedinUrl} target="_blank" rel="noopener noreferrer" 
                                   className="text-blue-600 hover:underline text-sm">
                                  LinkedIn Profile
                                </a>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{lead.industry}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={getReadinessColor(lead.score >= 80 ? 'Advanced' : lead.score >= 60 ? 'Progressing' : lead.score >= 40 ? 'Developing' : 'Emerging')}>
                            {lead.score >= 80 ? 'Advanced' : lead.score >= 60 ? 'Progressing' : lead.score >= 40 ? 'Developing' : 'Emerging'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="font-medium">{lead.score}/100</span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-gray-600">{lead.improvements || 'View details for more information'}</span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Calendar className="h-4 w-4 text-gray-400" />
                            <span className="text-sm">{formatDate(lead.submittedAt)}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                  View Details
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
                                <DialogHeader>
                                  <DialogTitle>Assessment Details - {lead.email}</DialogTitle>
                                </DialogHeader>
                                <DetailedLeadView lead={lead} />
                              </DialogContent>
                            </Dialog>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={async () => {
                                try {
                                  const response = await fetch(`/api/assessment/${lead.email}/pdf`);
                                  if (!response.ok) throw new Error('Failed to download PDF');
                                  const blob = await response.blob();
                                  const url = window.URL.createObjectURL(blob);
                                  const a = document.createElement('a');
                                  a.href = url;
                                  a.download = `ai-assessment-${lead.email}.pdf`;
                                  document.body.appendChild(a);
                                  a.click();
                                  window.URL.revokeObjectURL(url);
                                  document.body.removeChild(a);
                                } catch (error) {
                                  console.error('Error downloading PDF:', error);
                                }
                              }}
                            >
                              <Download className="h-4 w-4 mr-1" />
                              PDF
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recent">
          <Card>
            <CardHeader>
              <CardTitle>Recent Submissions (Last 10)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {summary.recentLeads.map((lead) => (
                  <div key={lead.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-medium">{lead.email}</h4>
                        <p className="text-sm text-gray-600">{lead.industry} • {lead.score}/100</p>
                      </div>
                      <Badge className={getReadinessColor(lead.score >= 80 ? 'Advanced' : lead.score >= 60 ? 'Progressing' : lead.score >= 40 ? 'Developing' : 'Emerging')}>
                        {lead.score >= 80 ? 'Advanced' : lead.score >= 60 ? 'Progressing' : lead.score >= 40 ? 'Developing' : 'Emerging'}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Technology:</span>
                        <span className="ml-2 font-medium">{lead.quadrants.technology}%</span>
                      </div>
                      <div>
                        <span className="text-gray-600">People:</span>
                        <span className="ml-2 font-medium">{lead.quadrants.people}%</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Process:</span>
                        <span className="ml-2 font-medium">{lead.quadrants.process}%</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Strategy:</span>
                        <span className="ml-2 font-medium">{lead.quadrants.strategy}%</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      Submitted: {formatDate(lead.submittedAt)}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="high-potential">
          <Card>
            <CardHeader>
              <CardTitle>High Potential Leads</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {leads.filter(lead => lead.score >= 60).map((lead) => (
                  <div key={lead.id} className="border rounded-lg p-4 bg-green-50">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-medium">{lead.email}</h4>
                        <p className="text-sm text-gray-600">{lead.industry} • {lead.score}/100</p>
                      </div>
                      <Badge className="bg-green-100 text-green-800">High Potential</Badge>
                    </div>
                    <div className="mt-2">
                      <p className="text-sm"><span className="font-medium">Strengths:</span> {typeof lead.strengths === 'string' ? lead.strengths : lead.strengths.join(", ")}</p>
                      <p className="text-sm mt-1"><span className="font-medium">Opportunities:</span> {typeof lead.improvements === 'string' ? lead.improvements : lead.improvements.join(", ")}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}