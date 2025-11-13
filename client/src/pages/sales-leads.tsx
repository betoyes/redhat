import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Calendar, Mail, Building, TrendingUp, Users, Target, Lock, ChevronDown, ChevronUp, LightbulbIcon, BarChart4, Download, Trash2, MessageSquare, FileDown } from "lucide-react";
import RadarChart from "@/components/ui/radar-chart";
import ScoreChart from "@/components/ui/score-chart";
import BenchmarkComparison from "@/components/ui/benchmark-comparison";
import { getIndustryName } from "@/lib/utils";
import { RecommendationData } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";

interface SalesLead {
  id: number;
  email: string;
  industry: string;
  score: number;
  submittedAt: string;
  linkedinUrl: string | null;
  pdfPath?: string;
  comments?: string;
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
      {!recommendations && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LightbulbIcon className="h-5 w-5" />
              Assessment Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">
              Basic assessment information is shown above. Detailed recommendations are not available at this time.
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
  
  // Filter state - these don't trigger query directly
  const [searchInput, setSearchInput] = useState("");
  const [industryInput, setIndustryInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [domainInput, setDomainInput] = useState("");
  
  // Applied filter state - these trigger the query
  const [searchTerm, setSearchTerm] = useState("");
  const [industryFilter, setIndustryFilter] = useState("");
  const [emailFilter, setEmailFilter] = useState("");
  const [domainFilter, setDomainFilter] = useState("");
  
  // Comment dialog state
  const [commentDialogOpen, setCommentDialogOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<SalesLead | null>(null);
  const [commentText, setCommentText] = useState("");
  
  // Selection state for checkbox deletion
  const [selectedLeadIds, setSelectedLeadIds] = useState<Set<number>>(new Set());
  
  const { toast } = useToast();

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
  
  // Delete lead mutation
  const deleteMutation = useMutation({
    mutationFn: async (leadId: number) => {
      return await apiRequest('DELETE', `/api/sales-leads/${leadId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/sales-leads'] });
      toast({
        title: "Lead Deleted",
        description: "The lead has been successfully removed.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete lead. Please try again.",
        variant: "destructive",
      });
    },
  });
  
  // Delete all leads mutation
  const deleteAllMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('DELETE', '/api/sales-leads');
      return await response.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/sales-leads'] });
      toast({
        title: "All Leads Deleted",
        description: `Successfully deleted ${data.deletedCount || 0} leads.`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete all leads. Please try again.",
        variant: "destructive",
      });
    },
  });
  
  // Update comment mutation
  const updateCommentMutation = useMutation({
    mutationFn: async ({ id, comments }: { id: number; comments: string }) => {
      return await apiRequest('PATCH', `/api/sales-leads/${id}/comment`, { comments });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/sales-leads'] });
      setCommentDialogOpen(false);
      setSelectedLead(null);
      setCommentText("");
      toast({
        title: "Comment Updated",
        description: "Internal notes have been saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update comment. Please try again.",
        variant: "destructive",
      });
    },
  });
  
  // Delete selected leads mutation
  const deleteSelectedMutation = useMutation({
    mutationFn: async (ids: number[]) => {
      const response = await fetch('/api/sales-leads/delete-selected', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ids }),
        credentials: 'include',
      });
      if (!response.ok) {
        throw new Error('Failed to delete selected leads');
      }
      return await response.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/sales-leads'] });
      setSelectedLeadIds(new Set());
      toast({
        title: "Leads Deleted",
        description: `Successfully deleted ${data.deletedCount || 0} leads.`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete selected leads. Please try again.",
        variant: "destructive",
      });
    },
  });
  
  // Checkbox selection handlers
  const toggleLeadSelection = (leadId: number) => {
    setSelectedLeadIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(leadId)) {
        newSet.delete(leadId);
      } else {
        newSet.add(leadId);
      }
      return newSet;
    });
  };
  
  const toggleSelectAll = () => {
    if (selectedLeadIds.size === leads.length) {
      setSelectedLeadIds(new Set());
    } else {
      setSelectedLeadIds(new Set(leads.map(lead => lead.id)));
    }
  };
  
  // Handle filter form submission (Enter key or Apply button)
  const applyFilters = () => {
    setSearchTerm(searchInput);
    setIndustryFilter(industryInput);
    setEmailFilter(emailInput);
    setDomainFilter(domainInput);
    toast({
      title: "Filters Applied",
      description: "The search filters have been applied.",
    });
  };
  
  // Handle filter form submission on Enter key
  const handleFilterKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      applyFilters();
    }
  };
  
  // Clear all filters
  const clearFilters = () => {
    setSearchInput("");
    setIndustryInput("");
    setEmailInput("");
    setDomainInput("");
    setSearchTerm("");
    setIndustryFilter("");
    setEmailFilter("");
    setDomainFilter("");
    toast({
      title: "Filters Cleared",
      description: "All filters have been removed.",
    });
  };
  
  // Open comment dialog
  const openCommentDialog = (lead: SalesLead) => {
    setSelectedLead(lead);
    setCommentText(lead.comments || "");
    setCommentDialogOpen(true);
  };
  
  // Handle CSV export
  const handleExportCSV = async () => {
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (industryFilter) params.append('industry', industryFilter);
      if (emailFilter) params.append('email', emailFilter);
      if (domainFilter) params.append('domain', domainFilter);
      
      const response = await fetch(`/api/sales-leads/export?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error('Failed to export leads');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sales-leads-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Export Successful",
        description: "Sales leads have been exported to CSV.",
      });
    } catch (error) {
      console.error('Error exporting CSV:', error);
      toast({
        title: "Error",
        description: "Failed to export leads. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Handle Excel export
  const handleExportExcel = async () => {
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (industryFilter) params.append('industry', industryFilter);
      if (emailFilter) params.append('email', emailFilter);
      if (domainFilter) params.append('domain', domainFilter);
      
      const response = await fetch(`/api/sales-leads/export-excel?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error('Failed to export leads to Excel');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sales-leads-${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Export Successful",
        description: "Sales leads have been exported to Excel.",
      });
    } catch (error) {
      console.error('Error exporting Excel:', error);
      toast({
        title: "Error",
        description: "Failed to export leads to Excel. Please try again.",
        variant: "destructive",
      });
    }
  };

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
          <p className="text-sm text-gray-600 mt-1">
            Press <kbd className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded">Enter</kbd> to apply filters
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" onKeyDown={handleFilterKeyPress}>
            <div>
              <Label htmlFor="search">Search</Label>
              <Input
                id="search"
                type="text"
                placeholder="Search by email, industry, or strengths..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="mt-1"
                data-testid="input-search"
              />
            </div>
            <div>
              <Label htmlFor="industry">Industry</Label>
              <Input
                id="industry"
                type="text"
                placeholder="Filter by industry..."
                value={industryInput}
                onChange={(e) => setIndustryInput(e.target.value)}
                className="mt-1"
                data-testid="input-industry"
              />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="text"
                placeholder="Filter by email..."
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="mt-1"
                data-testid="input-email"
              />
            </div>
            <div>
              <Label htmlFor="domain">Company Domain</Label>
              <Input
                id="domain"
                type="text"
                placeholder="Filter by domain..."
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value)}
                className="mt-1"
                data-testid="input-domain"
              />
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 items-center">
            <Button
              onClick={applyFilters}
              data-testid="button-apply-filters"
            >
              Apply Filters
            </Button>
            <Button
              variant="outline"
              onClick={clearFilters}
              data-testid="button-clear-filters"
            >
              Clear Filters
            </Button>
            <Button
              variant="outline"
              onClick={handleExportCSV}
              data-testid="button-export-csv"
            >
              <FileDown className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
            <Button
              variant="outline"
              onClick={handleExportExcel}
              data-testid="button-export-excel"
            >
              <FileDown className="h-4 w-4 mr-2" />
              Export to Excel
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  disabled={selectedLeadIds.size === 0}
                  data-testid="button-delete-selected"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Selected ({selectedLeadIds.size})
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Selected Leads?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete {selectedLeadIds.size} selected leads? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => deleteSelectedMutation.mutate(Array.from(selectedLeadIds))}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    Delete Selected
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructive"
                  disabled={leads.length === 0}
                  data-testid="button-delete-all"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete All Leads
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete all {leads.length} sales leads from the database. This action cannot be undone.
                    Note: Assessment records will not be deleted.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => deleteAllMutation.mutate()}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    Delete All
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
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
                      <TableHead className="w-12">
                        <input
                          type="checkbox"
                          checked={selectedLeadIds.size > 0 && selectedLeadIds.size === leads.length}
                          onChange={toggleSelectAll}
                          data-testid="checkbox-select-all"
                          className="cursor-pointer"
                        />
                      </TableHead>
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
                        <TableCell className="w-12">
                          <input
                            type="checkbox"
                            checked={selectedLeadIds.has(lead.id)}
                            onChange={() => toggleLeadSelection(lead.id)}
                            data-testid={`checkbox-lead-${lead.id}`}
                            className="cursor-pointer"
                          />
                        </TableCell>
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
                          <div className="flex gap-2 flex-wrap">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="outline" size="sm" data-testid={`button-view-details-${lead.id}`}>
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
                              data-testid={`button-download-pdf-${lead.id}`}
                            >
                              <Download className="h-4 w-4 mr-1" />
                              PDF
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openCommentDialog(lead)}
                              data-testid={`button-comment-${lead.id}`}
                            >
                              <MessageSquare className="h-4 w-4 mr-1" />
                              {lead.comments ? 'Edit Note' : 'Add Note'}
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  disabled={deleteMutation.isPending}
                                  data-testid={`button-delete-${lead.id}`}
                                >
                                  <Trash2 className="h-4 w-4 mr-1" />
                                  Delete
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Lead?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete the lead for {lead.email}? This action cannot be undone.
                                    Note: The assessment record will not be deleted.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => deleteMutation.mutate(lead.id)}
                                    className="bg-red-600 hover:bg-red-700"
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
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
      
      {/* Comment Dialog */}
      <Dialog open={commentDialogOpen} onOpenChange={setCommentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Internal Notes</DialogTitle>
            <p className="text-sm text-gray-600">
              Add internal notes for {selectedLead?.email}
            </p>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="comment">Notes</Label>
              <Textarea
                id="comment"
                placeholder="Enter internal notes or comments about this lead..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="mt-1 min-h-[120px]"
                data-testid="textarea-comment"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  setCommentDialogOpen(false);
                  setSelectedLead(null);
                  setCommentText("");
                }}
                data-testid="button-cancel-comment"
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (selectedLead) {
                    updateCommentMutation.mutate({
                      id: selectedLead.id,
                      comments: commentText
                    });
                  }
                }}
                disabled={updateCommentMutation.isPending}
                data-testid="button-save-comment"
              >
                {updateCommentMutation.isPending ? 'Saving...' : 'Save Notes'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}