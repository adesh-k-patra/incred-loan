import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { BottomNavigation } from "@/components/ui/bottom-navigation";
import { GlassmorphicCard } from "@/components/ui/glassmorphic-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { getAuthHeaders } from "@/lib/auth";
import { StockMarketChart } from "@/components/ui/stock-market-chart";
import { RepaymentCalculator } from "@/components/ui/repayment-calculator";
import { TimelineRoadmap } from "@/components/ui/timeline-roadmap";
import { 
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Shield,
  CreditCard,
  DollarSign,
  Calendar,
  Award,
  AlertTriangle,
  CheckCircle,
  Target,
  RefreshCw,
  Download,
  Share2,
  BarChart3,
  PieChart,
  Activity,
  Clock,
  Crown,
  Calculator,
  Filter,
  Bot,
  Wallet,
  History,
  Settings,
  ChevronRight,
  ArrowRight,
  PlayCircle,
  RotateCcw,
  HelpCircle,
  Eye,
  EyeOff,
  Star,
  Zap,
  Brain,
  FileText,
  Layers,
  Search,
  Sparkles,
  BookOpen,
  Minus,
  Users,
  Heart
} from "lucide-react";

interface LoanDetails {
  id: string;
  lenderName: string;
  loanType: string;
  principalAmount: number;
  currentBalance: number;
  interestRate: number;
  tenure: number;
  emiAmount: number;
  startDate: string;
  nextDueDate: string;
  totalInterestPaid: number;
  totalInstallments: number;
  missedInstallments: number;
  paymentHistory: Array<{
    date: string;
    amount: number;
    status: "paid" | "missed" | "partial";
    daysLate?: number;
  }>;
}

interface ScoreTimelineEvent {
  date: string;
  score: number;
  change: number;
  reason: string;
  category: "payment" | "utilization" | "inquiry" | "account" | "other";
  impact: "positive" | "negative" | "neutral";
  details: string;
}

interface MyReportData {
  subscriptionTier: "free" | "premium";
  creditScore: number;
  lastUpdated: string;
  userId: string;
  overallHealth: number;
  improvements: {
    thisMonth: number;
    lastMonth: number;
  };
  profile: {
    name: string;
    phone: string;
    email: string;
    panNumber: string;
    address: string;
    employmentType: string;
    monthlyIncome: number;
    isVerified: boolean;
  };
  creditSummary: {
    totalAccounts: number;
    activeLoans: number;
    creditCards: number;
    totalCreditLimit: number;
    usedCredit: number;
    creditUtilization: number;
    paymentHistory: number;
    creditAge: string;
    hardInquiries: number;
  };
  recommendations: Array<{
    id: string;
    type: "critical" | "warning" | "improvement";
    title: string;
    description: string;
    impact: string;
    actionRequired: string;
  }>;
  scoreHistory: Array<{
    month: string;
    score: number;
    change: number;
  }>;
  detailedScoreTimeline: ScoreTimelineEvent[];
  loans: LoanDetails[];
}

// Simple Chart Components
const SimpleBarChart = ({ data, color = "bg-blue-500" }: { data: number[], color?: string }) => (
  <div className="flex items-end justify-between h-32 gap-2">
    {data.map((value, index) => (
      <div key={index} className="flex-1 flex flex-col items-center">
        <div 
          className={`w-full ${color} rounded-t-lg transition-all duration-500`}
          style={{ height: `${(value / Math.max(...data)) * 100}%` }}
        ></div>
        <span className="text-xs text-gray-500 mt-1">{index + 1}</span>
      </div>
    ))}
  </div>
);

const SimpleLineChart = ({ data, color = "border-green-500" }: { data: number[], color?: string }) => (
  <div className="relative h-32 w-full">
    <svg className="w-full h-full" viewBox="0 0 300 100">
      <path
        d={`M 0 ${100 - (data[0] / Math.max(...data)) * 80} ${data.map((point, index) => 
          `L ${(index / (data.length - 1)) * 300} ${100 - (point / Math.max(...data)) * 80}`
        ).join(' ')}`}
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        className={color.replace('border-', 'text-')}
      />
      {data.map((point, index) => (
        <circle
          key={index}
          cx={(index / (data.length - 1)) * 300}
          cy={100 - (point / Math.max(...data)) * 80}
          r="4"
          className={`${color.replace('border-', 'fill-')} stroke-white`}
          strokeWidth="2"
        />
      ))}
    </svg>
  </div>
);

const SimplePieChart = ({ data, colors }: { data: number[], colors: string[] }) => {
  const total = data.reduce((sum, val) => sum + val, 0);
  let currentAngle = 0;
  
  return (
    <div className="relative w-32 h-32 mx-auto">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 42 42">
        <circle cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="#e5e7eb" strokeWidth="3"/>
        {data.map((value, index) => {
          const strokeDasharray = `${(value / total) * 100} ${100 - (value / total) * 100}`;
          const strokeDashoffset = -currentAngle;
          currentAngle += (value / total) * 100;
          
          return (
            <circle
              key={index}
              cx="21"
              cy="21"
              r="15.91549430918954"
              fill="transparent"
              stroke={colors[index]}
              strokeWidth="3"
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-500"
            />
          );
        })}
      </svg>
    </div>
  );
};

export default function MyReport() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [selectedTab, setSelectedTab] = useState("overview");
  const [showSensitiveData, setShowSensitiveData] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState<string | null>(null);
  const [calculatorAmount, setCalculatorAmount] = useState([50000]);
  const [filterByType, setFilterByType] = useState("all");
  const [timeRange, setTimeRange] = useState("6months");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, authLoading, navigate]);

  const { data: reportData, isLoading, refetch } = useQuery({
    queryKey: ["/api/myreport"],
    enabled: isAuthenticated,
    queryFn: async (): Promise<MyReportData> => {
      const response = await fetch("/api/myreport", {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Failed to fetch report");
      return response.json();
    },
  });

  const getScoreColor = (score: number) => {
    if (score >= 750) return "text-green-600";
    if (score >= 650) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreStatus = (score: number) => {
    if (score >= 750) return "Excellent";
    if (score >= 700) return "Good";  
    if (score >= 650) return "Fair";
    return "Poor";
  };

  const maskSensitiveData = (data: string, type: "pan" | "phone" | "email") => {
    if (showSensitiveData) return data;
    
    switch (type) {
      case "pan":
        return data.substring(0, 4) + "****" + data.substring(8);
      case "phone":
        return data.substring(0, 3) + "****" + data.substring(7);
      case "email":
        const [username, domain] = data.split("@");
        return username.substring(0, 2) + "****@" + domain;
      default:
        return data;
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your report...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 pb-20">
      {/* Modern Header */}
      <div className="relative bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 pt-12 pb-8">
        <div className="absolute inset-0 bg-black/10"></div>
        
        <div className="relative px-6 max-w-7xl mx-auto">
          {/* Header Controls */}
          <div className="flex items-center justify-between mb-8">
            <Button
              onClick={() => navigate("/home")}
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/20 rounded-full"
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            
            <div className="flex items-center gap-3">
              <Button
                onClick={() => navigate("/cibil-checker")}
                className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold px-4 py-2 rounded-xl border-0"
                data-testid="button-check-cibil"
              >
                Check CIBIL Score
              </Button>
              <Button
                onClick={() => refetch()}
                variant="ghost"
                size="sm"
                className="text-white hover:bg-white/20 rounded-full"
                data-testid="button-refresh"
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Hero Section */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Shield className="h-6 w-6 text-white" />
              <h1 className="text-3xl font-bold text-white">MyCredit Report</h1>
              {reportData?.subscriptionTier === "premium" && (
                <Badge className="bg-orange-500/20 text-white border-0">
                  <Crown className="h-3 w-3 mr-1" />
                  Premium
                </Badge>
              )}
            </div>
            <p className="text-white/90">Your complete financial dashboard</p>
          </div>

          {/* Quick Stats Grid */}
          {reportData && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/15 backdrop-blur-lg rounded-2xl p-4 border border-white/20" data-testid="stat-credit-score">
                <div className="text-center">
                  <div className="text-3xl font-bold text-white mb-1">{reportData.creditScore}</div>
                  <div className="text-white/80 text-sm">Credit Score</div>
                  <Badge className="bg-white/20 text-white text-xs mt-1">
                    {getScoreStatus(reportData.creditScore)}
                  </Badge>
                </div>
              </div>

              <div className="bg-white/15 backdrop-blur-lg rounded-2xl p-4 border border-white/20" data-testid="stat-health-score">
                <div className="text-center">
                  <div className="text-3xl font-bold text-white mb-1">{reportData.overallHealth}%</div>
                  <div className="text-white/80 text-sm">Health Score</div>
                  <div className="text-white/60 text-xs flex items-center justify-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    +{reportData.improvements?.thisMonth || 5}
                  </div>
                </div>
              </div>

              <div className="bg-white/15 backdrop-blur-lg rounded-2xl p-4 border border-white/20" data-testid="stat-loans">
                <div className="text-center">
                  <div className="text-3xl font-bold text-white mb-1">{reportData.loans?.length || 3}</div>
                  <div className="text-white/80 text-sm">Active Loans</div>
                  <div className="text-white/60 text-xs">
                    ₹{((reportData.loans?.reduce((sum, loan) => sum + loan.emiAmount, 0) || 45000) / 1000).toFixed(0)}K EMI
                  </div>
                </div>
              </div>

              <div className="bg-white/15 backdrop-blur-lg rounded-2xl p-4 border border-white/20" data-testid="stat-utilization">
                <div className="text-center">
                  <div className="text-3xl font-bold text-white mb-1">{reportData.creditSummary?.creditUtilization || 28}%</div>
                  <div className="text-white/80 text-sm">Utilization</div>
                  <div className="text-white/60 text-xs">
                    ₹{((reportData.creditSummary?.usedCredit || 135000) / 1000).toFixed(0)}K used
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6 -mt-6 max-w-7xl mx-auto">
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
          {/* Modern Tab Navigation */}
          <div className="bg-white/90 backdrop-blur-lg rounded-2xl p-2 mb-8 border border-orange-200/30 shadow-xl">
            <TabsList className="grid w-full grid-cols-4 bg-transparent">
              <TabsTrigger 
                value="overview" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-xl"
                data-testid="tab-overview"
              >
                <BarChart3 className="h-4 w-4 mr-2" />
                Overview
              </TabsTrigger>
              <TabsTrigger 
                value="timeline" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-xl"
                data-testid="tab-timeline"
              >
                <Activity className="h-4 w-4 mr-2" />
                Timeline
              </TabsTrigger>
              <TabsTrigger 
                value="loans" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-xl"
                data-testid="tab-loans"
              >
                <Wallet className="h-4 w-4 mr-2" />
                Loans
              </TabsTrigger>
              <TabsTrigger 
                value="tools" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-amber-500 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-xl"
                data-testid="tab-tools"
              >
                <Calculator className="h-4 w-4 mr-2" />
                Tools
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {reportData && (
              <>
                {/* Credit Score Visual */}
                <GlassmorphicCard className="bg-white/80 backdrop-blur-lg border border-white/20 shadow-xl">
                  <div className="p-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      {/* Score Display */}
                      <div className="text-center">
                        <h3 className="text-2xl font-bold text-gray-800 mb-6">Credit Score Breakdown</h3>
                        <div className="relative mx-auto w-48 h-48 mb-6">
                          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="40" fill="none" stroke="#e5e7eb" strokeWidth="8"/>
                            <circle 
                              cx="50" 
                              cy="50" 
                              r="40" 
                              fill="none" 
                              stroke="url(#scoreGradient)" 
                              strokeWidth="8"
                              strokeDasharray={`${(reportData.creditScore / 850) * 251.2} 251.2`}
                              strokeLinecap="round"
                            />
                            <defs>
                              <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="#10b981" />
                                <stop offset="50%" stopColor="#3b82f6" />
                                <stop offset="100%" stopColor="#8b5cf6" />
                              </linearGradient>
                            </defs>
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <div className={`text-4xl font-bold ${getScoreColor(reportData.creditScore)}`}>
                              {reportData.creditScore}
                            </div>
                            <div className="text-gray-600 text-sm">{getScoreStatus(reportData.creditScore)}</div>
                          </div>
                        </div>
                        
                        {/* Key Metrics */}
                        <div className="grid grid-cols-2 gap-4">
                          <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl">
                            <div className="text-lg font-bold text-green-600">+{reportData.improvements?.thisMonth || 12}</div>
                            <div className="text-sm text-gray-600">This Month</div>
                          </div>
                          <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl">
                            <div className="text-lg font-bold text-blue-600">{reportData.overallHealth}%</div>
                            <div className="text-sm text-gray-600">Health Score</div>
                          </div>
                        </div>
                      </div>

                      {/* Score History Chart */}
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-lg font-semibold text-gray-800">Score Trend</h4>
                          <select 
                            value={timeRange}
                            onChange={(e) => setTimeRange(e.target.value)}
                            className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm"
                            data-testid="select-time-range"
                          >
                            <option value="3months">3 Months</option>
                            <option value="6months">6 Months</option>
                            <option value="1year">1 Year</option>
                          </select>
                        </div>
                        
                        <SimpleLineChart 
                          data={reportData.scoreHistory?.map(h => h.score) || [720, 735, 742, 750, 748, 750]} 
                          color="border-blue-500"
                        />
                        
                        <div className="mt-4 grid grid-cols-3 gap-3">
                          <div className="text-center p-3 bg-green-50 rounded-lg">
                            <div className="text-sm font-semibold text-green-700">Best Score</div>
                            <div className="text-lg font-bold text-green-600">
                              {Math.max(...(reportData.scoreHistory?.map(h => h.score) || [750]))}
                            </div>
                          </div>
                          <div className="text-center p-3 bg-blue-50 rounded-lg">
                            <div className="text-sm font-semibold text-blue-700">Average</div>
                            <div className="text-lg font-bold text-blue-600">
                              {Math.round((reportData.scoreHistory?.reduce((sum, h) => sum + h.score, 0) || 4470) / (reportData.scoreHistory?.length || 6))}
                            </div>
                          </div>
                          <div className="text-center p-3 bg-orange-50 rounded-lg">
                            <div className="text-sm font-semibold text-orange-700">Improvement</div>
                            <div className="text-lg font-bold text-orange-600">+30</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </GlassmorphicCard>

                {/* Credit Factors */}
                <GlassmorphicCard className="bg-white/80 backdrop-blur-lg border border-white/20 shadow-xl">
                  <div className="p-8">
                    <h3 className="text-2xl font-bold text-gray-800 mb-6">Credit Factors Impact</h3>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      {/* Factors Breakdown */}
                      <div className="space-y-4">
                        {[
                          { name: "Payment History", score: 98, impact: "positive", weight: 35 },
                          { name: "Credit Utilization", score: 75, impact: "neutral", weight: 30 },
                          { name: "Credit Length", score: 82, impact: "positive", weight: 15 },
                          { name: "Credit Mix", score: 65, impact: "negative", weight: 10 },
                          { name: "New Credit", score: 88, impact: "positive", weight: 10 }
                        ].map((factor, index) => (
                          <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                            <div className="flex items-center gap-3">
                              <div className={`w-3 h-3 rounded-full ${
                                factor.impact === 'positive' ? 'bg-green-500' :
                                factor.impact === 'negative' ? 'bg-red-500' : 'bg-yellow-500'
                              }`}></div>
                              <div>
                                <div className="font-semibold text-gray-800">{factor.name}</div>
                                <div className="text-sm text-gray-600">{factor.weight}% weight</div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-bold text-gray-800">{factor.score}%</div>
                              <div className={`text-sm ${
                                factor.impact === 'positive' ? 'text-green-600' :
                                factor.impact === 'negative' ? 'text-red-600' : 'text-yellow-600'
                              }`}>
                                {factor.impact === 'positive' ? 'Good' : factor.impact === 'negative' ? 'Poor' : 'Fair'}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Visual Chart */}
                      <div>
                        <h4 className="text-lg font-semibold text-gray-800 mb-4">Impact Distribution</h4>
                        <div className="space-y-6">
                          <SimplePieChart 
                            data={[35, 30, 15, 10, 10]} 
                            colors={["#10b981", "#3b82f6", "#8b5cf6", "#f59e0b", "#ef4444"]}
                          />
                          
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            {[
                              { label: "Payment History", color: "bg-green-500" },
                              { label: "Utilization", color: "bg-blue-500" },
                              { label: "Credit Length", color: "bg-purple-500" },
                              { label: "Credit Mix", color: "bg-yellow-500" },
                              { label: "New Credit", color: "bg-red-500" }
                            ].map((item, index) => (
                              <div key={index} className="flex items-center gap-2">
                                <div className={`w-3 h-3 rounded-full ${item.color}`}></div>
                                <span className="text-gray-600">{item.label}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </GlassmorphicCard>

                {/* Quick Actions */}
                <GlassmorphicCard className="bg-white/80 backdrop-blur-lg border border-white/20 shadow-xl">
                  <div className="p-8">
                    <h3 className="text-2xl font-bold text-gray-800 mb-6">Recommended Actions</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {reportData.recommendations?.slice(0, 3).map((rec, index) => (
                        <div key={rec.id} className={`p-6 rounded-2xl border-2 ${
                          rec.type === 'critical' ? 'border-red-200 bg-red-50' :
                          rec.type === 'warning' ? 'border-yellow-200 bg-yellow-50' :
                          'border-green-200 bg-green-50'
                        }`} data-testid={`action-${rec.id}`}>
                          <div className="flex items-center gap-3 mb-4">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white ${
                              rec.type === 'critical' ? 'bg-red-500' :
                              rec.type === 'warning' ? 'bg-yellow-500' : 'bg-green-500'
                            }`}>
                              {index + 1}
                            </div>
                            <div>
                              <div className="font-bold text-gray-800">{rec.title}</div>
                              <Badge className={`text-xs mt-1 ${
                                rec.type === 'critical' ? 'bg-red-100 text-red-800' :
                                rec.type === 'warning' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-green-100 text-green-800'
                              }`}>
                                {rec.impact}
                              </Badge>
                            </div>
                          </div>
                          
                          <p className="text-sm text-gray-600 mb-4">{rec.description}</p>
                          
                          <Button 
                            size="sm" 
                            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                            data-testid={`button-action-${rec.id}`}
                          >
                            <Target className="h-4 w-4 mr-2" />
                            Start Now
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </GlassmorphicCard>
              </>
            )}
          </TabsContent>

          {/* Timeline Tab */}
          <TabsContent value="timeline" className="min-h-screen">
            {reportData && (
              <>
                {/* Modern Timeline Header */}
                <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-2xl p-8 mb-6 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-3xl font-bold mb-2">Financial Timeline</h3>
                      <p className="text-indigo-100">Track your financial journey through time</p>
                    </div>
                    <div className="flex gap-3">
                      <select className="px-4 py-2 bg-white/20 border border-white/30 rounded-xl text-white placeholder-white/70 backdrop-blur-sm text-sm" data-testid="filter-timeline-period">
                        <option value="all" className="text-gray-800">All Time</option>
                        <option value="2024" className="text-gray-800">2024</option>
                        <option value="2023" className="text-gray-800">2023</option>
                      </select>
                      <Button variant="secondary" size="sm" className="bg-white/20 border-white/30 text-white hover:bg-white/30" data-testid="button-export-timeline">
                        <Download className="h-4 w-4 mr-2" />
                        Export
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Year-based Timeline with Sticky Tabs */}
                <div className="bg-white rounded-2xl border border-gray-200 shadow-lg mb-6 overflow-hidden">
                  {/* Sticky Header with Tabs */}
                  <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-semibold text-gray-800">Activity Timeline</h4>
                      
                      {/* Year Tabs - Now Sticky */}
                      <div className="flex bg-gray-100 rounded-xl p-1 shadow-sm">
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium transition-all duration-200 hover:bg-blue-700" data-testid="tab-year-2024">
                          2024
                        </button>
                        <button className="px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg text-sm font-medium transition-all duration-200" data-testid="tab-year-2023">
                          2023
                        </button>
                        <button className="px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg text-sm font-medium transition-all duration-200" data-testid="tab-year-2022">
                          2022
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Vertical Timeline Container - 2024 Data */}
                  <div className="max-h-[70vh] overflow-y-auto">
                    <div className="p-6 space-y-8">
                      {/* Timeline Months for 2024 - Now Vertical Layout */}
                      {[
                        { month: 'Oct', year: '2024', events: 2 },
                        { month: 'Nov', year: '2024', events: 3 },
                        { month: 'Dec', year: '2024', events: 4 },
                        { month: 'Jan', year: '2025', events: 1 }
                      ].map((period, periodIndex) => (
                        <div key={periodIndex} className="relative">
                          {/* Month/Year Header - Horizontal Layout */}
                          <div className="flex items-center mb-6">
                            <div className="flex items-center">
                              <div className="text-2xl font-bold text-gray-800 mr-4">{period.month}</div>
                              <div className="text-sm text-gray-500 mr-4">{period.year}</div>
                              <div className="flex-1 h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full min-w-[100px]"></div>
                            </div>
                            <div className="ml-4 text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                              {period.events} events
                            </div>
                          </div>
                          
                          {/* Events Grid - 2 columns for better space usage */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                            {periodIndex === 0 && [
                              {
                                date: "15",
                                title: "Credit Score Improved",
                                description: "Loan paid for HDFC Home Loan 240th installment\nOn-time EMI payments increased your score",
                                amount: "",
                                type: "credit",
                                color: "from-emerald-500 to-teal-600"
                              },
                              {
                                date: "20",
                                title: "Car Loan EMI Paid",
                                description: "Loan paid for Axis Car Loan 31st installment\nAutomatic payment processed successfully",
                                amount: "",
                                type: "payment",
                                color: "from-blue-500 to-indigo-600"
                              }
                            ].map((event, eventIndex) => (
                              <div key={eventIndex} className="relative">
                                <div className={`bg-gradient-to-br ${event.color} rounded-2xl p-4 border-2 border-white shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1`} data-testid={`timeline-event-${periodIndex}-${eventIndex}`}>
                                  <div className="text-white">
                                    <div className="flex items-center justify-between mb-2">
                                      <span className="text-xs bg-white/20 px-2 py-1 rounded-full">{period.month} {event.date}</span>
                                      {event.type === 'credit' && <CheckCircle className="h-4 w-4" />}
                                      {event.type === 'payment' && <DollarSign className="h-4 w-4" />}
                                      {event.type === 'milestone' && <Award className="h-4 w-4" />}
                                      {event.type === 'loan' && <CreditCard className="h-4 w-4" />}
                                    </div>
                                    <h5 className="font-semibold mb-2">{event.title}</h5>
                                    <p className="text-xs opacity-90 leading-relaxed whitespace-pre-line">{event.description}</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                            
                            {periodIndex === 1 && [
                              {
                                date: "28",
                                title: "Personal Loan Started",
                                description: "Loan amount ₹5,00,000 disbursed for ICICI Personal Loan\nNew loan account opened successfully",
                                amount: "",
                                type: "loan",
                                color: "from-blue-500 to-indigo-600"
                              },
                              {
                                date: "20",
                                title: "Home Loan EMI Paid",
                                description: "Loan paid for HDFC Home Loan 35th installment\nMaintaining excellent payment record",
                                amount: "",
                                type: "payment",
                                color: "from-green-500 to-emerald-600"
                              },
                              {
                                date: "15",
                                title: "Credit Score Improved",
                                description: "Loan paid for ICICI Personal Loan 2nd installment\nConsistent payments improved credit profile",
                                amount: "",
                                type: "credit",
                                color: "from-purple-500 to-violet-600"
                              }
                            ].map((event, eventIndex) => (
                              <div key={eventIndex} className="relative">
                                <div className={`bg-gradient-to-br ${event.color} rounded-2xl p-4 border-2 border-white shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1`} data-testid={`timeline-event-${periodIndex}-${eventIndex}`}>
                                  <div className="text-white">
                                    <div className="flex items-center justify-between mb-2">
                                      <span className="text-xs bg-white/20 px-2 py-1 rounded-full">{period.month} {event.date}</span>
                                      {event.type === 'credit' && <CheckCircle className="h-4 w-4" />}
                                      {event.type === 'payment' && <DollarSign className="h-4 w-4" />}
                                      {event.type === 'milestone' && <Award className="h-4 w-4" />}
                                      {event.type === 'loan' && <CreditCard className="h-4 w-4" />}
                                    </div>
                                    <h5 className="font-semibold mb-2">{event.title}</h5>
                                    <p className="text-xs opacity-90 leading-relaxed whitespace-pre-line">{event.description}</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                            
                            {periodIndex === 2 && [
                              {
                                date: "16",
                                title: "Credit Score Improved",
                                description: "Loan paid for HDFC Home Loan 36th installment\nOn-time EMI payments increased your score",
                                amount: "",
                                type: "credit",
                                color: "from-green-500 to-emerald-600"
                              },
                              {
                                date: "15",
                                title: "Personal Loan EMI Paid",
                                description: "Loan paid for ICICI Personal Loan 3rd installment\nLoan amount ₹14,208 processed successfully",
                                amount: "",
                                type: "payment",
                                color: "from-cyan-500 to-blue-600"
                              },
                              {
                                date: "10",
                                title: "Car Loan EMI Paid",
                                description: "Loan paid for Axis Car Loan 30th installment\nLoan amount ₹12,800 payment completed",
                                amount: "",
                                type: "payment",
                                color: "from-teal-500 to-cyan-600"
                              },
                              {
                                date: "05",
                                title: "Credit Score Improved",
                                description: "Multiple loan payments for 3 active loans\nExcellent payment history boosted credit profile",
                                amount: "",
                                type: "credit",
                                color: "from-violet-500 to-purple-600"
                              }
                            ].map((event, eventIndex) => (
                              <div key={eventIndex} className="relative">
                                <div className={`bg-gradient-to-br ${event.color} rounded-2xl p-4 border-2 border-white shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1`} data-testid={`timeline-event-${periodIndex}-${eventIndex}`}>
                                  <div className="text-white">
                                    <div className="flex items-center justify-between mb-2">
                                      <span className="text-xs bg-white/20 px-2 py-1 rounded-full">{period.month} {event.date}</span>
                                      {event.type === 'credit' && <CheckCircle className="h-4 w-4" />}
                                      {event.type === 'payment' && <DollarSign className="h-4 w-4" />}
                                      {event.type === 'milestone' && <Award className="h-4 w-4" />}
                                      {event.type === 'loan' && <CreditCard className="h-4 w-4" />}
                                    </div>
                                    <h5 className="font-semibold mb-2">{event.title}</h5>
                                    <p className="text-xs opacity-90 leading-relaxed whitespace-pre-line">{event.description}</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                            
                            {periodIndex === 3 && [
                              {
                                date: "03",
                                title: "Car Loan Closed",
                                description: "Loan amount ₹3,20,000 final payment completed\nAxis Car Loan successfully closed after 84 installments",
                                amount: "",
                                type: "milestone",
                                color: "from-amber-500 to-orange-600"
                              }
                            ].map((event, eventIndex) => (
                              <div key={eventIndex} className="relative">
                                <div className={`bg-gradient-to-br ${event.color} rounded-2xl p-4 border-2 border-white shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:-translate-y-1`} data-testid={`timeline-event-${periodIndex}-${eventIndex}`}>
                                  <div className="text-white">
                                    <div className="flex items-center justify-between mb-2">
                                      <span className="text-xs bg-white/20 px-2 py-1 rounded-full">{period.month} {event.date}</span>
                                      {event.type === 'credit' && <CheckCircle className="h-4 w-4" />}
                                      {event.type === 'payment' && <DollarSign className="h-4 w-4" />}
                                      {event.type === 'milestone' && <Award className="h-4 w-4" />}
                                      {event.type === 'loan' && <CreditCard className="h-4 w-4" />}
                                    </div>
                                    <h5 className="font-semibold mb-2">{event.title}</h5>
                                    <p className="text-xs opacity-90 leading-relaxed whitespace-pre-line">{event.description}</p>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                          
                          {/* Connecting Line - Now Vertical */}
                          {periodIndex < 3 && (
                            <div className="absolute -bottom-4 left-8 w-0.5 h-8 bg-gradient-to-b from-gray-300 to-gray-400 z-0"></div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Timeline Navigation */}
                  <div className="p-6 border-t border-gray-100 bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-gray-600">Showing activities for 2024</div>
                      <Button variant="outline" size="sm" data-testid="button-load-more-timeline">
                        <ChevronRight className="h-4 w-4 mr-2" />
                        View All Activities
                      </Button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </TabsContent>

          {/* Loans Tab */}
          <TabsContent value="loans" className="space-y-6">
            {reportData && (
              <>
                {/* Loans Overview */}
                <GlassmorphicCard className="bg-white/80 backdrop-blur-lg border border-white/20 shadow-xl">
                  <div className="p-8">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-2xl font-bold text-gray-800">Loan Portfolio</h3>
                      
                      <div className="flex gap-3">
                        <select 
                          value={filterByType}
                          onChange={(e) => setFilterByType(e.target.value)}
                          className="px-4 py-2 bg-white border border-gray-200 rounded-lg"
                          data-testid="filter-loan-type"
                        >
                          <option value="all">All Loans</option>
                          <option value="home">Home Loans</option>
                          <option value="personal">Personal Loans</option>
                          <option value="car">Car Loans</option>
                        </select>
                        <Button variant="outline" size="sm">
                          <Filter className="h-4 w-4 mr-2" />
                          Filter
                        </Button>
                      </div>
                    </div>
                    
                    {/* Enhanced KPI Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                      <div className="relative overflow-hidden rounded-2xl border-2 border-blue-200 bg-gradient-to-br from-blue-500 to-indigo-600 p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-6 translate-x-6"></div>
                        <div className="relative z-10">
                          <div className="flex items-center gap-3 mb-2">
                            <DollarSign className="h-8 w-8" />
                            <span className="text-sm font-medium opacity-90">Outstanding</span>
                          </div>
                          <div className="text-3xl font-bold mb-1">
                            ₹{(reportData.loans?.reduce((sum, loan) => sum + loan.currentBalance, 0) / 100000 || 15.8).toFixed(1)}L
                          </div>
                          <div className="text-xs opacity-75">Total Amount</div>
                        </div>
                      </div>
                      
                      <div className="relative overflow-hidden rounded-2xl border-2 border-green-200 bg-gradient-to-br from-green-500 to-emerald-600 p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-6 translate-x-6"></div>
                        <div className="relative z-10">
                          <div className="flex items-center gap-3 mb-2">
                            <Calendar className="h-8 w-8" />
                            <span className="text-sm font-medium opacity-90">Monthly EMI</span>
                          </div>
                          <div className="text-3xl font-bold mb-1">
                            ₹{reportData.loans?.reduce((sum, loan) => sum + loan.emiAmount, 0)?.toLocaleString() || '42,850'}
                          </div>
                          <div className="text-xs opacity-75">Due Date: 15th</div>
                        </div>
                      </div>
                      
                      <div className="relative overflow-hidden rounded-2xl border-2 border-purple-200 bg-gradient-to-br from-purple-500 to-violet-600 p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-6 translate-x-6"></div>
                        <div className="relative z-10">
                          <div className="flex items-center gap-3 mb-2">
                            <CreditCard className="h-8 w-8" />
                            <span className="text-sm font-medium opacity-90">Active Loans</span>
                          </div>
                          <div className="text-3xl font-bold mb-1">
                            {reportData.loans?.length || 3}
                          </div>
                          <div className="text-xs opacity-75">All On Track</div>
                        </div>
                      </div>
                      
                      <div className="relative overflow-hidden rounded-2xl border-2 border-orange-200 bg-gradient-to-br from-orange-500 to-red-600 p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                        <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-6 translate-x-6"></div>
                        <div className="relative z-10">
                          <div className="flex items-center gap-3 mb-2">
                            <AlertTriangle className="h-8 w-8" />
                            <span className="text-sm font-medium opacity-90">Missed EMIs</span>
                          </div>
                          <div className="text-3xl font-bold mb-1">
                            {reportData.loans?.reduce((sum, loan) => sum + loan.missedInstallments, 0) || 0}
                          </div>
                          <div className="text-xs opacity-75">Perfect Record</div>
                        </div>
                      </div>
                    </div>

                    {/* Enhanced Charts Section */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                      {/* EMI Trend Chart */}
                      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-200">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-lg font-semibold text-gray-800">Monthly EMI Trend</h4>
                          <span className="text-sm text-blue-600 bg-blue-100 px-3 py-1 rounded-full">↓ 7.7%</span>
                        </div>
                        <SimpleBarChart 
                          data={[42850, 42850, 41200, 41200, 39550, 39550]} 
                          color="bg-gradient-to-t from-blue-600 to-blue-400"
                        />
                        <div className="grid grid-cols-6 gap-2 mt-4 text-center text-xs text-gray-500">
                          {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map(month => (
                            <div key={month}>{month}</div>
                          ))}
                        </div>
                        <div className="mt-4 p-3 bg-white rounded-xl border border-blue-200">
                          <div className="text-sm text-gray-700">
                            <span className="font-medium">Trend:</span> EMI reduced by ₹3,300 due to car loan completion
                          </div>
                        </div>
                      </div>
                      
                      {/* Loan Portfolio Breakdown */}
                      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-200">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-lg font-semibold text-gray-800">Loan Portfolio</h4>
                          <span className="text-sm text-purple-600 bg-purple-100 px-3 py-1 rounded-full">3 Active</span>
                        </div>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-purple-200">
                            <div className="flex items-center gap-3">
                              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                              <span className="text-sm font-medium">Home Loan</span>
                            </div>
                            <span className="text-sm font-bold">₹18.8L</span>
                          </div>
                          <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-purple-200">
                            <div className="flex items-center gap-3">
                              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                              <span className="text-sm font-medium">Personal Loan</span>
                            </div>
                            <span className="text-sm font-bold">₹2.8L</span>
                          </div>
                          <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-purple-200">
                            <div className="flex items-center gap-3">
                              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                              <span className="text-sm font-medium">Car Loan</span>
                            </div>
                            <span className="text-sm font-bold">₹3.2L</span>
                          </div>
                        </div>
                        <div className="mt-4 p-3 bg-white rounded-xl border border-purple-200">
                          <div className="text-sm text-gray-700">
                            <span className="font-medium">Total Outstanding:</span> ₹24.8L across 3 loans
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Payment History Overview */}
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-200 mb-8">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-lg font-semibold text-gray-800">Payment History Overview</h4>
                        <span className="text-sm text-green-600 bg-green-100 px-3 py-1 rounded-full">100% On-time</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="text-center p-4 bg-white rounded-xl border border-green-200">
                          <div className="text-2xl font-bold text-green-600 mb-1">84</div>
                          <div className="text-sm text-gray-600">Total Payments</div>
                        </div>
                        <div className="text-center p-4 bg-white rounded-xl border border-green-200">
                          <div className="text-2xl font-bold text-blue-600 mb-1">₹45.2L</div>
                          <div className="text-sm text-gray-600">Amount Paid</div>
                        </div>
                        <div className="text-center p-4 bg-white rounded-xl border border-green-200">
                          <div className="text-2xl font-bold text-purple-600 mb-1">0</div>
                          <div className="text-sm text-gray-600">Late Payments</div>
                        </div>
                      </div>
                      <div className="mt-4 flex items-center justify-center gap-2 text-sm text-gray-600">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span>Perfect payment record maintained since loan inception</span>
                      </div>
                    </div>
                  </div>
                </GlassmorphicCard>

                {/* Individual Loan Cards */}
                <div className="space-y-6">
                  {(reportData.loans || [
                    {
                      id: "hl001",
                      lenderName: "HDFC Bank",
                      loanType: "Home Loan",
                      principalAmount: 2500000,
                      currentBalance: 1875000,
                      interestRate: 8.5,
                      tenure: 240,
                      emiAmount: 25842,
                      startDate: "2021-03-15",
                      nextDueDate: "2024-01-05",
                      totalInterestPaid: 285000,
                      totalInstallments: 36,
                      missedInstallments: 0,
                      paymentHistory: [
                        { date: "2023-12-05", amount: 25842, status: "paid" as const },
                        { date: "2023-11-05", amount: 25842, status: "paid" as const },
                        { date: "2023-10-05", amount: 25842, status: "paid" as const },
                        { date: "2023-09-05", amount: 25842, status: "paid" as const },
                        { date: "2023-08-05", amount: 25842, status: "paid" as const }
                      ]
                    },
                    {
                      id: "pl002",
                      lenderName: "ICICI Bank",
                      loanType: "Personal Loan",
                      principalAmount: 500000,
                      currentBalance: 275000,
                      interestRate: 12.5,
                      tenure: 48,
                      emiAmount: 14208,
                      startDate: "2022-08-20",
                      nextDueDate: "2024-01-20",
                      totalInterestPaid: 95000,
                      totalInstallments: 17,
                      missedInstallments: 0,
                      paymentHistory: [
                        { date: "2023-12-20", amount: 14208, status: "paid" as const },
                        { date: "2023-11-20", amount: 14208, status: "paid" as const },
                        { date: "2023-10-20", amount: 14208, status: "paid" as const },
                        { date: "2023-09-20", amount: 14208, status: "paid" as const },
                        { date: "2023-08-20", amount: 14208, status: "paid" as const }
                      ]
                    },
                    {
                      id: "cl003",
                      lenderName: "Axis Bank",
                      loanType: "Car Loan",
                      principalAmount: 800000,
                      currentBalance: 320000,
                      interestRate: 9.2,
                      tenure: 84,
                      emiAmount: 12800,
                      startDate: "2021-06-10",
                      nextDueDate: "2024-01-10",
                      totalInterestPaid: 145000,
                      totalInstallments: 31,
                      missedInstallments: 0,
                      paymentHistory: [
                        { date: "2023-12-10", amount: 12800, status: "paid" as const },
                        { date: "2023-11-10", amount: 12800, status: "paid" as const },
                        { date: "2023-10-10", amount: 12800, status: "paid" as const },
                        { date: "2023-09-10", amount: 12800, status: "paid" as const },
                        { date: "2023-08-10", amount: 12800, status: "paid" as const }
                      ]
                    }
                  ]).map((loan, index) => (
                    <GlassmorphicCard key={loan.id} className="bg-white/80 backdrop-blur-lg border border-white/20 shadow-xl">
                      <div className="p-8">
                        <div className="flex items-center justify-between mb-6">
                          <div>
                            <h4 className="text-xl font-bold text-gray-800">{loan.loanType}</h4>
                            <p className="text-gray-600">{loan.lenderName}</p>
                          </div>
                          <div className="text-right">
                            <Badge className="bg-green-100 text-green-800 mb-2">
                              ✓ On Track
                            </Badge>
                            <p className="text-xs text-gray-500">ID: {loan.id.toUpperCase()}</p>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                          {/* Loan Details */}
                          <div className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="p-4 bg-gray-50 rounded-xl">
                                <div className="text-lg font-bold text-gray-800">₹{(loan.principalAmount / 100000).toFixed(1)}L</div>
                                <div className="text-sm text-gray-600">Principal Amount</div>
                              </div>
                              <div className="p-4 bg-orange-50 rounded-xl">
                                <div className="text-lg font-bold text-orange-600">₹{(loan.currentBalance / 100000).toFixed(1)}L</div>
                                <div className="text-sm text-gray-600">Outstanding</div>
                              </div>
                              <div className="p-4 bg-blue-50 rounded-xl">
                                <div className="text-lg font-bold text-blue-600">{loan.interestRate}%</div>
                                <div className="text-sm text-gray-600">Interest Rate</div>
                              </div>
                              <div className="p-4 bg-green-50 rounded-xl">
                                <div className="text-lg font-bold text-green-600">₹{loan.emiAmount.toLocaleString()}</div>
                                <div className="text-sm text-gray-600">Monthly EMI</div>
                              </div>
                            </div>
                            
                            {/* Progress Bar */}
                            <div>
                              <div className="flex justify-between text-sm text-gray-600 mb-2">
                                <span>Repayment Progress</span>
                                <span>{Math.round(((loan.principalAmount - loan.currentBalance) / loan.principalAmount) * 100)}% Complete</span>
                              </div>
                              <Progress 
                                value={((loan.principalAmount - loan.currentBalance) / loan.principalAmount) * 100} 
                                className="h-3"
                              />
                            </div>
                            
                            {/* Key Info Points */}
                            <div className="space-y-3">
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">• Start Date:</span>
                                <span className="font-medium">{new Date(loan.startDate).toLocaleDateString()}</span>
                              </div>
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">• Next Due:</span>
                                <span className="font-medium text-orange-600">{new Date(loan.nextDueDate).toLocaleDateString()}</span>
                              </div>
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">• Interest Paid:</span>
                                <span className="font-medium">₹{(loan.totalInterestPaid / 1000).toFixed(0)}K</span>
                              </div>
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600">• Installments:</span>
                                <span className="font-medium">{loan.totalInstallments} / {loan.tenure}</span>
                              </div>
                            </div>
                          </div>
                          
                          {/* Payment History Chart */}
                          <div>
                            <h5 className="text-lg font-semibold text-gray-800 mb-4">Payment History</h5>
                            <SimpleBarChart 
                              data={loan.paymentHistory.map(p => p.amount)} 
                              color="bg-gradient-to-t from-green-600 to-green-400"
                            />
                            
                            {/* Recent Payments */}
                            <div className="mt-6 space-y-2">
                              <h6 className="font-medium text-gray-800">Recent Payments</h6>
                              {loan.paymentHistory.slice(0, 3).map((payment, payIndex) => (
                                <div key={payIndex} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg" data-testid={`payment-${loan.id}-${payIndex}`}>
                                  <div className="flex items-center gap-3">
                                    <CheckCircle className="h-4 w-4 text-green-600" />
                                    <span className="text-sm text-gray-600">{new Date(payment.date).toLocaleDateString()}</span>
                                  </div>
                                  <span className="font-medium">₹{payment.amount.toLocaleString()}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                        
                        {/* Action Buttons */}
                        <div className="flex gap-3 mt-8">
                          <Button 
                            onClick={() => setSelectedLoan(selectedLoan === loan.id ? null : loan.id)}
                            className={selectedLoan === loan.id ? 
                              "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700" :
                              "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                            }
                            data-testid={`button-view-calendar-${loan.id}`}
                          >
                            <Calendar className="h-4 w-4 mr-2" />
                            {selectedLoan === loan.id ? 'Hide Calendar' : 'View Payment Calendar'}
                          </Button>
                          <Button 
                            variant="outline"
                            onClick={() => navigate(`/loan/${loan.id}`)}
                            data-testid={`button-view-details-${loan.id}`}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </Button>
                          <Button 
                            variant="outline"
                            data-testid={`button-view-statement-${loan.id}`}
                          >
                            <FileText className="h-4 w-4 mr-2" />
                            Statement
                          </Button>
                        </div>
                        
                        {/* Yearly Payment Calendar */}
                        {selectedLoan === loan.id && (
                          <div className="mt-8 p-6 bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl border border-blue-200">
                            <h5 className="text-lg font-semibold text-gray-800 mb-6 flex items-center gap-2">
                              <Calendar className="h-5 w-5" />
                              2024 Payment Calendar - {loan.loanType}
                            </h5>
                            
                            <div className="grid grid-cols-6 md:grid-cols-12 gap-2">
                              {[
                                'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                                'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
                              ].map((month, monthIndex) => {
                                // Simulate payment status for each month
                                const isPaid = monthIndex < 11; // All months except Dec are paid
                                const isDue = monthIndex === 11; // Dec is due
                                
                                return (
                                  <div key={month} className="text-center">
                                    <div className="text-xs font-medium text-gray-600 mb-2">{month}</div>
                                    <div className="text-xs text-gray-500 mb-1">2024</div>
                                    <div 
                                      className={`w-full h-12 rounded-xl border-2 flex items-center justify-center font-medium text-xs transition-all duration-200 cursor-pointer hover:scale-105 ${
                                        isPaid 
                                          ? 'bg-green-500 border-green-600 text-white shadow-lg' 
                                          : isDue 
                                          ? 'bg-red-500 border-red-600 text-white shadow-lg animate-pulse' 
                                          : 'bg-gray-200 border-gray-300 text-gray-500'
                                      }`}
                                      data-testid={`calendar-month-${monthIndex}`}
                                    >
                                      {isPaid ? (
                                        <CheckCircle className="h-4 w-4" />
                                      ) : isDue ? (
                                        <Clock className="h-4 w-4" />
                                      ) : (
                                        <Minus className="h-4 w-4" />
                                      )}
                                    </div>
                                    <div className={`text-xs mt-1 font-medium ${
                                      isPaid ? 'text-green-600' : isDue ? 'text-red-600' : 'text-gray-400'
                                    }`}>
                                      {isPaid ? 'Paid' : isDue ? 'Due' : 'Future'}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                            
                            <div className="mt-6 flex items-center justify-center gap-6 text-sm">
                              <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-green-500 rounded border border-green-600"></div>
                                <span className="text-gray-700">Paid (11)</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-red-500 rounded border border-red-600"></div>
                                <span className="text-gray-700">Due (1)</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="w-4 h-4 bg-gray-200 rounded border border-gray-300"></div>
                                <span className="text-gray-700">Future (0)</span>
                              </div>
                            </div>
                            
                            <div className="mt-4 p-4 bg-white rounded-xl border border-blue-200">
                              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                                <div>
                                  <span className="text-gray-600">EMI Amount:</span>
                                  <div className="font-semibold text-gray-800">₹{loan.emiAmount.toLocaleString()}</div>
                                </div>
                                <div>
                                  <span className="text-gray-600">Next Due:</span>
                                  <div className="font-semibold text-red-600">{new Date(loan.nextDueDate).toLocaleDateString()}</div>
                                </div>
                                <div>
                                  <span className="text-gray-600">Payment Method:</span>
                                  <div className="font-semibold text-gray-800">Auto-debit</div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </GlassmorphicCard>
                  ))}
                </div>
              </>
            )}
          </TabsContent>

          {/* Tools Tab */}
          <TabsContent value="tools" className="space-y-6">
            {reportData && (
              <>
                {/* Professional Tools Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Tool 1: Find Your Loan */}
                  <GlassmorphicCard className="bg-white/80 backdrop-blur-lg border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300 group">
                    <div className="p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                          <Search className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-800">Find Your Loan</h3>
                          <Badge variant="outline" className="text-xs">Free</Badge>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-4">Search, compare, and apply to 15+ lenders instantly</p>
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Smart matching
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Trust badges
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Instant comparison
                        </div>
                      </div>
                      <Button onClick={() => navigate("/marketplace")} className="w-full" size="sm">
                        Use Free
                      </Button>
                    </div>
                  </GlassmorphicCard>

                  {/* Tool 2: MyReport Premium */}
                  <GlassmorphicCard className="bg-white/80 backdrop-blur-lg border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300 group">
                    <div className="p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                          <TrendingUp className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-800">MyReport Premium</h3>
                          <Badge className="bg-purple-100 text-purple-800 text-xs">
                            <Crown className="h-3 w-3 mr-1" />
                            Premium
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-4">Deep personalized financial roadmap with AI insights</p>
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Credit score tracking
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Scenario simulator
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Weekly updates
                        </div>
                      </div>
                      <Button onClick={() => navigate("/myreport")} className="w-full bg-purple-600 hover:bg-purple-700" size="sm">
                        Access Now
                      </Button>
                    </div>
                  </GlassmorphicCard>

                  {/* Tool 3: MyPath Recovery */}
                  <GlassmorphicCard className="bg-white/80 backdrop-blur-lg border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300 group">
                    <div className="p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                          <Target className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-800">MyPath Recovery</h3>
                          <Badge variant="outline" className="text-xs">Free</Badge>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-4">Rejection to roadmap - turn setbacks into comebacks</p>
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Rejection analysis
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Improvement plan
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Progress tracking
                        </div>
                      </div>
                      <Button onClick={() => navigate("/mypath")} className="w-full" size="sm">
                        Use Free
                      </Button>
                    </div>
                  </GlassmorphicCard>

                  {/* Tool 4: Repayment Calculator */}
                  <GlassmorphicCard className="bg-white/80 backdrop-blur-lg border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300 group">
                    <div className="p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                          <Calculator className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-800">Repayment Calculator</h3>
                          <Badge className="bg-green-100 text-green-800 text-xs">
                            <Sparkles className="h-3 w-3 mr-1" />
                            New
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-4">Smart EMI planning with payoff simulations and debt strategies</p>
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Payment scenarios
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Interest tracking
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Payoff timeline
                        </div>
                      </div>
                      <Button onClick={() => navigate("/repayment-calculator")} className="w-full" size="sm">
                        Try for ₹15
                      </Button>
                    </div>
                  </GlassmorphicCard>

                  {/* Tool 5: AI Financial Coach */}
                  <GlassmorphicCard className="bg-white/80 backdrop-blur-lg border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300 group">
                    <div className="p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
                          <Bot className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-800">AI Financial Coach</h3>
                          <Badge className="bg-green-100 text-green-800 text-xs">
                            <Sparkles className="h-3 w-3 mr-1" />
                            New
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-4">24/7 context-aware financial guidance and Q&A</p>
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Personalized advice
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Context awareness
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Quick answers
                        </div>
                      </div>
                      <Button onClick={() => navigate("/coach")} className="w-full" size="sm">
                        Try for ₹15
                      </Button>
                    </div>
                  </GlassmorphicCard>

                  {/* Tool 6: InCredSecure */}
                  <GlassmorphicCard className="bg-white/80 backdrop-blur-lg border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300 group">
                    <div className="p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                          <Shield className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-800">InCredSecure</h3>
                          <Badge variant="outline" className="text-xs">Free</Badge>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-4">Instant fraud detection for links, messages & screenshots</p>
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          URL scanning
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Screenshot analysis
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Fraud alerts
                        </div>
                      </div>
                      <Button onClick={() => navigate("/security")} className="w-full" size="sm">
                        Use Free
                      </Button>
                    </div>
                  </GlassmorphicCard>

                  {/* Tool 7: Learn & Earn */}
                  <GlassmorphicCard className="bg-white/80 backdrop-blur-lg border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300 group">
                    <div className="p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg">
                          <BookOpen className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-800">Learn & Earn</h3>
                          <Badge variant="outline" className="text-xs">Free</Badge>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-4">Financial education with creator content and live sessions</p>
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Video courses
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Live sessions
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Creator content
                        </div>
                      </div>
                      <Button onClick={() => navigate("/learn")} className="w-full" size="sm">
                        Use Free
                      </Button>
                    </div>
                  </GlassmorphicCard>

                  {/* Tool 8: Creator 1v1 Sessions */}
                  <GlassmorphicCard className="bg-white/80 backdrop-blur-lg border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300 group">
                    <div className="p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                          <Users className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-800">Creator 1v1 Sessions</h3>
                          <Badge className="bg-purple-100 text-purple-800 text-xs">
                            <Crown className="h-3 w-3 mr-1" />
                            Premium
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-4">Personal financial coaching with verified creators</p>
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          1-on-1 coaching
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Expert guidance
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Custom plans
                        </div>
                      </div>
                      <Button onClick={() => navigate("/learn")} className="w-full" size="sm">
                        Try for ₹15
                      </Button>
                    </div>
                  </GlassmorphicCard>

                  {/* Tool 9: InCredFit Challenge */}
                  <GlassmorphicCard className="bg-white/80 backdrop-blur-lg border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300 group">
                    <div className="p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg">
                          <Activity className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-800">InCredFit Challenge</h3>
                          <Badge className="bg-green-100 text-green-800 text-xs">
                            <Sparkles className="h-3 w-3 mr-1" />
                            New
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-4">Fitness-based loan eligibility and rewards program</p>
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Step challenges
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Leaderboards
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Loan benefits
                        </div>
                      </div>
                      <Button onClick={() => navigate("/fitness")} className="w-full" size="sm">
                        Try for ₹15
                      </Button>
                    </div>
                  </GlassmorphicCard>

                  {/* Tool 10: Fitness App Integration */}
                  <GlassmorphicCard className="bg-white/80 backdrop-blur-lg border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300 group">
                    <div className="p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
                          <Heart className="h-6 w-6 text-white" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-800">Fitness App Integration</h3>
                          <Badge className="bg-purple-100 text-purple-800 text-xs">
                            <Crown className="h-3 w-3 mr-1" />
                            Premium
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-4">Connect with popular fitness apps for enhanced benefits</p>
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          App sync
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Advanced tracking
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Premium rewards
                        </div>
                      </div>
                      <Button onClick={() => navigate("/fitness")} className="w-full" size="sm">
                        Try for ₹15
                      </Button>
                    </div>
                  </GlassmorphicCard>
                </div>

                {/* Export Tools */}
                <GlassmorphicCard className="bg-white/80 backdrop-blur-lg border border-white/20 shadow-xl">
                  <div className="p-8">
                    <div className="flex items-center gap-2 mb-6">
                      <Shield className="h-6 w-6 text-green-600" />
                      <h3 className="text-2xl font-bold text-gray-800">Export & Share</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <Button className="h-20 flex-col gap-2 bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800" data-testid="button-export-pdf">
                        <FileText className="h-6 w-6" />
                        <span className="text-sm">PDF Report</span>
                      </Button>
                      
                      <Button variant="outline" className="h-20 flex-col gap-2" data-testid="button-export-csv">
                        <Layers className="h-6 w-6" />
                        <span className="text-sm">CSV Data</span>
                      </Button>
                      
                      <Button variant="outline" className="h-20 flex-col gap-2" data-testid="button-share-secure">
                        <Share2 className="h-6 w-6" />
                        <span className="text-sm">Secure Share</span>
                      </Button>
                      
                      <Button variant="outline" className="h-20 flex-col gap-2" data-testid="button-print">
                        <Download className="h-6 w-6" />
                        <span className="text-sm">Print Copy</span>
                      </Button>
                    </div>
                    
                    <div className="mt-6 p-4 bg-green-50 rounded-xl">
                      <h4 className="font-semibold text-green-800 mb-2">Security Features</h4>
                      <div className="grid grid-cols-2 gap-2 text-sm text-green-700">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4" />
                          256-bit encryption
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4" />
                          Auto-expiry links
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4" />
                          Password protection
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4" />
                          Access tracking
                        </div>
                      </div>
                    </div>
                  </div>
                </GlassmorphicCard>
              </>
            )}
          </TabsContent>

          {/* Timeline Tab */}
          <TabsContent value="timeline" className="space-y-6">
            {reportData && (
              <>
              </>
            )}
          </TabsContent>

          {/* Loans Tab */}
          <TabsContent value="loans" className="space-y-6">
            {reportData && (
              <>
                {/* Loan Portfolio Overview */}
                <GlassmorphicCard className="bg-white/90 backdrop-blur-lg border border-orange-200/30 shadow-xl">
                  <div className="p-8">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-2xl font-bold text-gray-800">Loan Portfolio</h3>
                      <div className="flex items-center gap-2">
                        <select 
                          value={filterByType}
                          onChange={(e) => setFilterByType(e.target.value)}
                          className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm"
                          data-testid="select-loan-filter"
                        >
                          <option value="all">All Loans</option>
                          <option value="personal">Personal</option>
                          <option value="vehicle">Vehicle</option>
                          <option value="home">Home</option>
                        </select>
                      </div>
                    </div>

                    {/* Loan Stats - Modern Glassmorphic Design */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                      <div className="relative group">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-500 to-amber-500 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-300"></div>
                        <div className="relative text-center p-6 bg-white/20 backdrop-blur-xl rounded-2xl border border-white/30 shadow-xl hover:shadow-2xl transition-all duration-300 card-3d">
                          <div className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent mb-2">₹12.5L</div>
                          <div className="text-sm font-medium text-gray-700">Total Borrowed</div>
                        </div>
                      </div>
                      <div className="relative group">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-300"></div>
                        <div className="relative text-center p-6 bg-white/20 backdrop-blur-xl rounded-2xl border border-white/30 shadow-xl hover:shadow-2xl transition-all duration-300 card-3d">
                          <div className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-2">₹8.2L</div>
                          <div className="text-sm font-medium text-gray-700">Outstanding</div>
                        </div>
                      </div>
                      <div className="relative group">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-300"></div>
                        <div className="relative text-center p-6 bg-white/20 backdrop-blur-xl rounded-2xl border border-white/30 shadow-xl hover:shadow-2xl transition-all duration-300 card-3d">
                          <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">₹4.3L</div>
                          <div className="text-sm font-medium text-gray-700">Paid So Far</div>
                        </div>
                      </div>
                      <div className="relative group">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-red-500 to-pink-500 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-300"></div>
                        <div className="relative text-center p-6 bg-white/20 backdrop-blur-xl rounded-2xl border border-white/30 shadow-xl hover:shadow-2xl transition-all duration-300 card-3d">
                          <div className="text-3xl font-bold bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent mb-2">₹1.8L</div>
                          <div className="text-sm font-medium text-gray-700">Interest Paid</div>
                        </div>
                      </div>
                    </div>

                    {/* Active Loans List */}
                    <div className="space-y-4">
                      {[
                        {
                          id: "1",
                          lenderName: "HDFC Bank",
                          loanType: "Personal Loan",
                          principalAmount: 500000,
                          currentBalance: 320000,
                          interestRate: 12.5,
                          tenure: 36,
                          emiAmount: 18500,
                          nextDueDate: "2024-06-15",
                          totalInstallments: 36,
                          paidInstallments: 14,
                          missedInstallments: 0
                        },
                        {
                          id: "2", 
                          lenderName: "SBI",
                          loanType: "Vehicle Loan",
                          principalAmount: 800000,
                          currentBalance: 500000,
                          interestRate: 8.9,
                          tenure: 60,
                          emiAmount: 16800,
                          nextDueDate: "2024-06-20",
                          totalInstallments: 60,
                          paidInstallments: 18,
                          missedInstallments: 1
                        }
                      ].map((loan) => (
                        <div 
                          key={loan.id} 
                          className="relative group"
                          onClick={() => navigate(`/loan/${loan.id}`)}
                          data-testid={`loan-card-${loan.id}`}
                        >
                          <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-400 to-amber-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-300"></div>
                          <div className="relative bg-white/30 backdrop-blur-xl rounded-2xl p-6 border border-white/40 shadow-xl hover:shadow-2xl transition-all duration-300 card-3d cursor-pointer">
                            
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <h4 className="text-lg font-bold text-gray-800">{loan.loanType}</h4>
                              <p className="text-sm text-gray-600">{loan.lenderName}</p>
                            </div>
                            <div className="text-right">
                              <div className="text-xl font-bold text-orange-600">
                                ₹{(loan.currentBalance / 100000).toFixed(1)}L
                              </div>
                              <div className="text-sm text-gray-600">Outstanding</div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                            <div>
                              <div className="text-sm text-gray-600">EMI Amount</div>
                              <div className="font-semibold">₹{loan.emiAmount.toLocaleString()}</div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-600">Interest Rate</div>
                              <div className="font-semibold">{loan.interestRate}%</div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-600">Next Due</div>
                              <div className="font-semibold">{new Date(loan.nextDueDate).toLocaleDateString()}</div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-600">Progress</div>
                              <div className="font-semibold">{loan.paidInstallments}/{loan.totalInstallments}</div>
                            </div>
                          </div>

                          {/* Progress Bar */}
                          <div className="mb-4">
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-sm text-gray-600">Loan Progress</span>
                              <span className="text-sm font-medium">
                                {Math.round((loan.paidInstallments / loan.totalInstallments) * 100)}%
                              </span>
                            </div>
                            <Progress 
                              value={(loan.paidInstallments / loan.totalInstallments) * 100} 
                              className="h-2"
                            />
                          </div>

                          {loan.missedInstallments > 0 && (
                            <div className="flex items-center gap-2 p-3 bg-red-50 rounded-lg">
                              <AlertTriangle className="h-4 w-4 text-red-600" />
                              <span className="text-sm text-red-700">
                                {loan.missedInstallments} missed payment(s)
                              </span>
                            </div>
                          )}

                          <div className="flex items-center justify-between mt-4">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                // Handle quick payment
                              }}
                              data-testid={`button-pay-${loan.id}`}
                            >
                              <DollarSign className="h-4 w-4 mr-1" />
                              Pay EMI
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/loan/${loan.id}`);
                              }}
                              data-testid={`button-view-details-${loan.id}`}
                            >
                              View Details
                              <ChevronRight className="h-4 w-4 ml-1" />
                            </Button>
                          </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </GlassmorphicCard>

                {/* Payment History Overview - GitHub Style Calendar Design */}
                <GlassmorphicCard className="bg-white/90 backdrop-blur-lg border border-orange-200/30 shadow-xl">
                  <div className="p-8">
                    <div className="flex items-center justify-between mb-8">
                      <h4 className="text-2xl font-bold text-gray-800">Payment History Overview</h4>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar className="h-4 w-4" />
                        2024 Payment Activity
                      </div>
                    </div>

                    {/* GitHub-style Payment Calendar */}
                    <div className="mb-8">
                      <div className="mb-4">
                        <h5 className="font-semibold text-gray-800 mb-3">12-Month Payment Calendar</h5>
                        <div className="text-sm text-gray-600 mb-4">Track your payment consistency throughout the year</div>
                      </div>
                      
                      {/* Calendar Grid */}
                      <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 border border-gray-200">
                        <div className="grid grid-cols-12 gap-2 mb-4">
                          {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month, index) => (
                            <div key={month} className="text-center">
                              <div className="text-xs font-medium text-gray-600 mb-2">{month}</div>
                            </div>
                          ))}
                        </div>
                        
                        {/* Payment Activity Grid */}
                        <div className="grid grid-cols-12 gap-2">
                          {Array.from({ length: 12 }, (_, monthIndex) => {
                            // Generate payment status for each month
                            const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
                            const month = monthNames[monthIndex];
                            const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][monthIndex];
                            const weeks = Math.ceil(daysInMonth / 7);
                            
                            return (
                              <div key={monthIndex} className="space-y-1">
                                {Array.from({ length: weeks }, (_, weekIndex) => (
                                  <div key={weekIndex} className="flex gap-1">
                                    {Array.from({ length: 7 }, (_, dayIndex) => {
                                      const dayNumber = weekIndex * 7 + dayIndex + 1;
                                      if (dayNumber > daysInMonth) return null;
                                      
                                      // Simulate payment status
                                      const isEMIDay = dayNumber <= 15; // EMI due first half of month
                                      const isPaid = monthIndex < 11 && isEMIDay; // All months except Dec are paid
                                      const isLate = monthIndex === 8 && isEMIDay; // Sept had late payment
                                      const isMissed = monthIndex === 11 && isEMIDay; // Dec is missed
                                      
                                      let bgColor = 'bg-gray-100';
                                      if (isPaid && !isLate) bgColor = 'bg-green-500 shadow-sm';
                                      else if (isLate) bgColor = 'bg-yellow-500 shadow-sm';
                                      else if (isMissed) bgColor = 'bg-red-500 shadow-sm animate-pulse';
                                      
                                      return (
                                        <div
                                          key={dayIndex}
                                          className={`w-3 h-3 rounded-sm ${bgColor} transition-all duration-200 hover:scale-125 cursor-pointer`}
                                          title={`${month} ${dayNumber}: ${isPaid ? 'Paid' : isLate ? 'Late' : isMissed ? 'Missed' : 'No EMI'}`}
                                        />
                                      );
                                    })}
                                  </div>
                                ))}
                              </div>
                            );
                          })}
                        </div>
                        
                        {/* Legend */}
                        <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t border-gray-200">
                          <div className="flex items-center gap-2 text-sm">
                            <div className="w-3 h-3 bg-gray-100 rounded-sm"></div>
                            <span className="text-gray-600">No EMI</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <div className="w-3 h-3 bg-green-500 rounded-sm"></div>
                            <span className="text-gray-600">Paid on time</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <div className="w-3 h-3 bg-yellow-500 rounded-sm"></div>
                            <span className="text-gray-600">Late payment</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <div className="w-3 h-3 bg-red-500 rounded-sm"></div>
                            <span className="text-gray-600">Missed payment</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Summary Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="relative group">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-green-400 to-emerald-500 rounded-xl blur opacity-20 group-hover:opacity-40 transition duration-300"></div>
                        <div className="relative text-center p-4 bg-white/40 backdrop-blur-xl rounded-xl border border-white/50 shadow-lg">
                          <div className="text-2xl font-bold text-green-600 mb-1">96%</div>
                          <div className="text-sm text-gray-600 font-medium">On-Time Rate</div>
                        </div>
                      </div>
                      <div className="relative group">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-400 to-cyan-500 rounded-xl blur opacity-20 group-hover:opacity-40 transition duration-300"></div>
                        <div className="relative text-center p-4 bg-white/40 backdrop-blur-xl rounded-xl border border-white/50 shadow-lg">
                          <div className="text-2xl font-bold text-blue-600 mb-1">₹4.2L</div>
                          <div className="text-sm text-gray-600 font-medium">Total Paid</div>
                        </div>
                      </div>
                      <div className="relative group">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl blur opacity-20 group-hover:opacity-40 transition duration-300"></div>
                        <div className="relative text-center p-4 bg-white/40 backdrop-blur-xl rounded-xl border border-white/50 shadow-lg">
                          <div className="text-2xl font-bold text-yellow-600 mb-1">2</div>
                          <div className="text-sm text-gray-600 font-medium">Late Payments</div>
                        </div>
                      </div>
                      <div className="relative group">
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-red-400 to-pink-500 rounded-xl blur opacity-20 group-hover:opacity-40 transition duration-300"></div>
                        <div className="relative text-center p-4 bg-white/40 backdrop-blur-xl rounded-xl border border-white/50 shadow-lg">
                          <div className="text-2xl font-bold text-red-600 mb-1">1</div>
                          <div className="text-sm text-gray-600 font-medium">Missed Payment</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </GlassmorphicCard>
              </>
            )}
          </TabsContent>

          {/* Tools Tab */}
          <TabsContent value="tools" className="space-y-6">
            {/* Check Credit Score - Prominent Section */}
            <GlassmorphicCard className="bg-gradient-to-r from-green-500 to-emerald-600 border border-green-300 shadow-2xl">
              <div className="p-8 text-white text-center">
                <Shield className="h-16 w-16 mx-auto mb-4" />
                <h3 className="text-3xl font-bold mb-4">Check Your Credit Score</h3>
                <p className="text-green-100 text-lg mb-6 max-w-2xl mx-auto">
                  Get your updated CIBIL score instantly and track your credit health journey
                </p>
                <Button 
                  size="lg"
                  className="bg-white text-green-600 hover:bg-gray-100 px-8 py-4 text-lg font-bold rounded-2xl shadow-lg"
                  onClick={() => navigate("/cibil-checker")}
                  data-testid="button-check-credit-score-hero"
                >
                  <Shield className="h-5 w-5 mr-2" />
                  Check Score Now - Free
                </Button>
              </div>
            </GlassmorphicCard>

            <GlassmorphicCard className="bg-white/90 backdrop-blur-lg border border-orange-200/30 shadow-xl">
              <div className="p-8">
                <div className="text-center mb-8">
                  <h3 className="text-3xl font-bold text-gray-800 mb-4">Transform Your Financial Future</h3>
                  <p className="text-gray-600 text-lg max-w-3xl mx-auto">
                    Access powerful tools designed to optimize your finances, reduce debt, and accelerate your wealth-building journey.
                  </p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {/* Note: Removed tools as requested - Smart Loan Optimizer, Loan Planner, Score Booster, Debt Freedom Plan, Wealth Builder, Smart Budget */}
                </div>

                <div className="mt-8 p-6 bg-gradient-to-r from-orange-100 to-amber-100 rounded-xl">
                  <h4 className="font-bold text-orange-800 mb-2">🚀 Coming Soon</h4>
                  <p className="text-orange-700 text-sm">
                    Advanced tax planning tools, insurance calculator, retirement planner, and more financial tools are coming to help you make better financial decisions.
                  </p>
                </div>
              </div>
            </GlassmorphicCard>
          </TabsContent>

          {/* Calculator Tab */}
          <TabsContent value="calculator" className="space-y-6">
            <RepaymentCalculator 
              loans={(reportData?.loans || []).map(loan => ({
                id: loan.id,
                lenderName: loan.lenderName,
                loanType: loan.loanType,
                principalAmount: loan.principalAmount,
                outstandingAmount: loan.currentBalance,
                interestRate: loan.interestRate,
                currentEMI: loan.emiAmount,
                remainingTenure: loan.totalInstallments - (loan.totalInstallments - loan.missedInstallments || 0),
                nextEMIDate: loan.nextDueDate
              }))}
              onClose={() => setSelectedTab("tools")}
            />
          </TabsContent>
        </Tabs>
      </div>

      {/* Floating Coach Button */}
      <div className="fixed bottom-24 right-6 z-50">
        <Button 
          className="w-16 h-16 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-2xl border-4 border-white"
          data-testid="floating-coach-button"
        >
          <Bot className="h-6 w-6 text-white" />
        </Button>
      </div>

      <BottomNavigation />
    </div>
  );
}