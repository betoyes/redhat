import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar, Mail, Building, TrendingUp, Users, Target, Lock } from "lucide-react";

interface SalesLead {
  id: number;
  email: string;
  industry: string;
  score: number;
  submittedAt: string;
  linkedinUrl: string | null;
  quadrants: {
    technology: number;
    people: number;
    process: number;
    strategy: number;
  };
  overallScore: number;
  strengths: string[];
  improvements: string[];
  leadSummary: {
    readinessLevel: string;
    primaryInterest: string;
    keyOpportunity: string;
    industryContext: string;
  };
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

export default function SalesLeads() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const { data: salesData, isLoading, error } = useQuery<SalesLeadsData>({
    queryKey: ["/api/sales-leads"],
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
                      <TableHead>Key Opportunity</TableHead>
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
                          <Badge className={getReadinessColor(lead.leadSummary.readinessLevel)}>
                            {lead.leadSummary.readinessLevel}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="font-medium">{lead.score}/100</span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-gray-600">{lead.leadSummary.keyOpportunity}</span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Calendar className="h-4 w-4 text-gray-400" />
                            <span className="text-sm">{formatDate(lead.submittedAt)}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button variant="outline" size="sm">
                            View Details
                          </Button>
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
                      <Badge className={getReadinessColor(lead.leadSummary.readinessLevel)}>
                        {lead.leadSummary.readinessLevel}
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
                      <p className="text-sm"><span className="font-medium">Strengths:</span> {lead.strengths.join(", ")}</p>
                      <p className="text-sm mt-1"><span className="font-medium">Opportunities:</span> {lead.improvements.join(", ")}</p>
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