import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { BottomNavigation } from "@/components/ui/bottom-navigation";
import { GlassmorphicCard } from "@/components/ui/glassmorphic-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { getAuthHeaders } from "@/lib/auth";
import { 
  ArrowLeft,
  Target,
  CheckCircle,
  AlertTriangle,
  Clock,
  TrendingUp,
  CreditCard,
  Calendar,
  Award,
  ArrowRight,
  Info,
  Lightbulb,
  Zap,
  Star,
  Crown,
  Shield,
  Brain,
  Sparkles,
  Trophy,
  Plus,
  ChevronRight,
  Check
} from "lucide-react";

interface ImprovementArea {
  id: string;
  title: string;
  description: string;
  impact: "high" | "medium" | "low";
  estimatedPoints: number;
  timeframe: string;
  status: "pending" | "in_progress" | "completed";
  color: string;
  icon: any;
  steps: {
    title: string;
    description: string;
    completed: boolean;
    dueDate?: Date;
  }[];
}

interface Milestone {
  id: string;
  title: string;
  description: string;
  targetDate: Date;
  progress: number;
  rewards: string[];
  color: string;
  icon: any;
}

export default function MyPath() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [selectedArea, setSelectedArea] = useState<string | null>(null);
  const [userPoints, setUserPoints] = useState(350);
  const [overallProgress, setOverallProgress] = useState(68);
  const [showXpAnimation, setShowXpAnimation] = useState(false);
  const [animatingXp, setAnimatingXp] = useState(0);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, authLoading, navigate]);

  // Mock data with modern styling
  const mockImprovements: ImprovementArea[] = [
    {
      id: "credit-utilization",
      title: "Reduce Credit Utilization",
      description: "Lower your credit card usage below 30% to boost score",
      impact: "high",
      estimatedPoints: 45,
      timeframe: "2-3 months",
      status: "in_progress",
      color: "from-red-400 to-pink-500",
      icon: CreditCard,
      steps: [
        { title: "Pay down current balances", description: "Target 25% utilization", completed: true },
        { title: "Set up balance alerts", description: "Get notified at 25% usage", completed: true },
        { title: "Increase credit limits", description: "Request limit increases", completed: false }
      ]
    },
    {
      id: "payment-history",
      title: "Perfect Payment History", 
      description: "Maintain 100% on-time payments for all accounts",
      impact: "high",
      estimatedPoints: 35,
      timeframe: "6 months",
      status: "pending",
      color: "from-green-400 to-emerald-500",
      icon: CheckCircle,
      steps: [
        { title: "Set up autopay", description: "For all credit accounts", completed: false },
        { title: "Create payment calendar", description: "Track all due dates", completed: false },
        { title: "Build payment buffer", description: "Emergency payment fund", completed: false }
      ]
    },
    {
      id: "credit-age",
      title: "Improve Credit Age",
      description: "Keep old accounts open and avoid unnecessary inquiries", 
      impact: "medium",
      estimatedPoints: 25,
      timeframe: "Long term",
      status: "pending",
      color: "from-blue-400 to-cyan-500",
      icon: Calendar,
      steps: [
        { title: "Keep oldest accounts active", description: "Use them occasionally", completed: false },
        { title: "Avoid closing old cards", description: "Unless annual fees are high", completed: true },
        { title: "Space out new applications", description: "Wait 6+ months between", completed: false }
      ]
    },
    {
      id: "credit-mix",
      title: "Optimize Credit Mix",
      description: "Diversify with different types of credit accounts",
      impact: "low", 
      estimatedPoints: 15,
      timeframe: "3-6 months",
      status: "completed",
      color: "from-purple-400 to-indigo-500",
      icon: Award,
      steps: [
        { title: "Add installment loan", description: "Consider personal loan", completed: true },
        { title: "Maintain credit cards", description: "Keep 2-3 cards active", completed: true },
        { title: "Monitor credit reports", description: "Check for accuracy", completed: true }
      ]
    }
  ];

  const mockMilestones: Milestone[] = [
    {
      id: "excellent-score",
      title: "Reach 750+ Score",
      description: "Join the excellent credit tier",
      targetDate: new Date(2024, 8, 15),
      progress: 85,
      rewards: ["Lower interest rates", "Premium credit cards", "Better loan terms"],
      color: "from-green-400 to-emerald-600",
      icon: Trophy
    },
    {
      id: "debt-freedom",
      title: "Become Debt Free", 
      description: "Pay off all high-interest debt",
      targetDate: new Date(2024, 11, 31),
      progress: 45,
      rewards: ["Financial freedom", "Monthly savings", "Peace of mind"],
      color: "from-blue-400 to-indigo-600", 
      icon: Shield
    },
    {
      id: "credit-master",
      title: "Credit Master Status",
      description: "Perfect credit management for 12 months",
      targetDate: new Date(2025, 5, 30),
      progress: 20,
      rewards: ["Premium benefits", "VIP status", "Exclusive offers"],
      color: "from-purple-400 to-pink-600",
      icon: Crown
    }
  ];

  const { data: pathData, isLoading } = useQuery({
    queryKey: ["/api/mypath"],
    enabled: isAuthenticated,
    queryFn: async () => {
      return {
        completedSteps: 8,
        totalSteps: 15,
        overallProgress: overallProgress,
        userPoints: userPoints
      };
    },
  });

  const improvements = mockImprovements;
  const milestones = mockMilestones;

  const getImpactBadge = (impact: string) => {
    switch (impact) {
      case "high":
        return (
          <Badge className="bg-gradient-to-r from-red-500 to-pink-500 text-white border-0 text-xs">
            <Zap className="h-3 w-3 mr-1" />
            High Impact
          </Badge>
        );
      case "medium":
        return (
          <Badge className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white border-0 text-xs">
            <Star className="h-3 w-3 mr-1" />
            Medium Impact
          </Badge>
        );
      default:
        return (
          <Badge className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-0 text-xs">
            <Info className="h-3 w-3 mr-1" />
            Low Impact
          </Badge>
        );
    }
  };

  const handleMarkAsDone = (areaId: string, stepIndex: number, pointsReward: number) => {
    setUserPoints(prev => prev + 10);
    setAnimatingXp(10);
    setShowXpAnimation(true);
    
    setTimeout(() => {
      setShowXpAnimation(false);
      setAnimatingXp(0);
      setOverallProgress(prev => Math.min(prev + 5, 100));
    }, 1000);
    
    console.log(`Marked step ${stepIndex} in area ${areaId} as done. Awarded 10XP. Points: ${pointsReward}`);
  };

  if (!isAuthenticated) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your personalized path...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 pb-20">
      {/* Orange Themed Hero Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-600 via-amber-600 to-orange-700"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/10 to-transparent"></div>
        <div className="absolute top-0 left-0 w-96 h-96 bg-white/10 rounded-full -translate-x-48 -translate-y-48 blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-72 h-72 bg-yellow-400/20 rounded-full translate-x-36 translate-y-36 blur-3xl"></div>
        
        <div className="relative z-10 pt-12 pb-20 px-6">
          <div className="flex items-center gap-4 mb-8">
            <Button
              onClick={() => navigate("/")}
              variant="ghost"
              size="sm"
              className="text-white/80 hover:text-white hover:bg-white/20 rounded-full backdrop-blur-sm p-2"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-white text-3xl font-bold">Perfect Finance</h1>
              <p className="text-white/80 text-lg">Your personalized credit improvement roadmap</p>
            </div>
          </div>

          {/* Progress Overview Card */}
          <div className="max-w-md mx-auto mb-8">
            <div className="bg-white/20 backdrop-blur-md rounded-3xl p-8 border border-white/30 shadow-2xl text-center">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white/30">
                <Target className="h-10 w-10 text-white" />
              </div>
              <div className="text-4xl font-bold text-white mb-2">{overallProgress}%</div>
              <div className="text-white/90 text-lg mb-4">Progress to Credit Excellence</div>
              <div className="relative">
                <div 
                  className="w-full bg-white/20 backdrop-blur-sm rounded-full h-4 mb-4 border border-white/30 shadow-inner overflow-hidden"
                  style={{
                    boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.2), 0 1px 2px rgba(255, 255, 255, 0.3)',
                    filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.1))'
                  }}
                >
                  <div 
                    className="h-full bg-gradient-to-r from-green-400 to-emerald-500 rounded-full transition-all duration-500 relative overflow-hidden"
                    style={{ 
                      width: `${overallProgress}%`,
                      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.4)',
                    }}
                  >
                    {/* 3D highlight effect */}
                    <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/20 to-white/40 rounded-full"></div>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-center gap-4 text-white/80 text-sm">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4" />
                  <span>{userPoints} XP</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  <span>{pathData?.completedSteps || 8}/{pathData?.totalSteps || 15} Done</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto">
            <div className="text-center bg-white/15 backdrop-blur-md rounded-xl p-4 border border-white/20">
              <div className="text-white text-2xl font-bold">+45</div>
              <div className="text-white/80 text-sm">Potential Score Boost</div>
            </div>
            <div className="text-center bg-white/15 backdrop-blur-md rounded-xl p-4 border border-white/20">
              <div className="text-white text-2xl font-bold">4</div>
              <div className="text-white/80 text-sm">Active Strategies</div>
            </div>
            <div className="text-center bg-white/15 backdrop-blur-md rounded-xl p-4 border border-white/20">
              <div className="text-white text-2xl font-bold">3</div>
              <div className="text-white/80 text-sm">Major Milestones</div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 -mt-12 max-w-6xl mx-auto">
        {/* Priority Improvements Section */}
        <div className="mb-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-3">Priority Improvement Areas</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {improvements.map((area, index) => {
              const AreaIcon = area.icon;
              
              return (
                <div
                  key={area.id}
                  className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/40 shadow-lg hover:shadow-xl transition-all duration-300 group hover:scale-105"
                  style={{ 
                    boxShadow: '0 8px 32px rgba(31, 38, 135, 0.15), 0 2px 8px rgba(0, 0, 0, 0.1)' 
                  }}
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-14 h-14 bg-gradient-to-br ${area.color} rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <AreaIcon className="h-7 w-7 text-white" />
                    </div>
                    {getImpactBadge(area.impact)}
                  </div>

                  {/* Content */}
                  <div className="mb-4">
                    <h3 className="font-bold text-gray-800 text-xl mb-2 group-hover:text-indigo-600 transition-colors">
                      {area.title}
                    </h3>
                    <p className="text-gray-600 text-sm leading-relaxed mb-3">
                      {area.description}
                    </p>
                    
                    {/* Stats */}
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <TrendingUp className="h-4 w-4 text-green-600" />
                        <span className="font-semibold text-green-600">+{area.estimatedPoints} pts</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4 text-gray-500" />
                        <span className="text-gray-600">{area.timeframe}</span>
                      </div>
                    </div>
                  </div>

                  {/* Glassmorphic Progress Bar */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2 text-sm">
                      <span className="text-gray-600">Progress</span>
                      <span className="font-medium">{area.steps.filter(s => s.completed).length}/{area.steps.length}</span>
                    </div>
                    <div className="relative">
                      <div 
                        className="h-4 bg-white/30 backdrop-blur-sm rounded-full overflow-hidden border border-white/40 shadow-inner"
                        style={{
                          boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(255, 255, 255, 0.3)',
                          filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.1))'
                        }}
                      >
                        <div 
                          className={`h-full bg-gradient-to-r ${area.color} rounded-full transition-all duration-500 relative overflow-hidden`}
                          style={{ 
                            width: `${(area.steps.filter(s => s.completed).length / area.steps.length) * 100}%`,
                            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.2), inset 0 1px 1px rgba(255, 255, 255, 0.3)',
                          }}
                        >
                          {/* 3D highlight effect */}
                          <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/20 to-white/30 rounded-full"></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div className="text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        area.status === 'completed' ? 'bg-green-100 text-green-700' :
                        area.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {area.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    
                    <Button
                      onClick={() => setSelectedArea(selectedArea === area.id ? null : area.id)}
                      size="sm"
                      className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl px-4 py-2 font-medium transition-all duration-200"
                    >
                      {selectedArea === area.id ? 'Close' : 'View Steps'}
                      <ChevronRight className="h-3 w-3 ml-1" />
                    </Button>
                  </div>

                  {/* Expandable Steps */}
                  {selectedArea === area.id && (
                    <div className="mt-6 pt-4 border-t border-gray-100">
                      <h4 className="font-semibold text-gray-800 mb-3">Action Steps</h4>
                      <div className="space-y-3">
                        {area.steps.map((step, stepIndex) => (
                          <div key={stepIndex} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center mt-0.5 ${
                              step.completed ? 'bg-green-500' : 'bg-gray-300'
                            }`}>
                              {step.completed && <Check className="h-3 w-3 text-white" />}
                            </div>
                            <div className="flex-1">
                              <div className="font-medium text-gray-800 text-sm">{step.title}</div>
                              <div className="text-gray-600 text-xs">{step.description}</div>
                            </div>
                            {!step.completed && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-xs"
                                onClick={() => handleMarkAsDone(area.id, stepIndex, area.estimatedPoints)}
                              >
                                Mark Done
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Milestones Section */}
        <div className="mb-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-3">Your Credit Journey Milestones</h2>
            <p className="text-gray-600 text-lg">Celebrate your progress with these major achievements</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {milestones.map((milestone, index) => {
              const MilestoneIcon = milestone.icon;
              
              return (
                <div
                  key={milestone.id}
                  className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/40 shadow-lg hover:shadow-xl transition-all duration-300 group hover:scale-105"
                  style={{ 
                    boxShadow: '0 8px 32px rgba(31, 38, 135, 0.15), 0 2px 8px rgba(0, 0, 0, 0.1)' 
                  }}
                >
                  {/* Header */}
                  <div className="text-center mb-6">
                    <div className={`w-16 h-16 bg-gradient-to-br ${milestone.color} rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <MilestoneIcon className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="font-bold text-gray-800 text-lg mb-2 group-hover:text-indigo-600 transition-colors">
                      {milestone.title}
                    </h3>
                    <p className="text-gray-600 text-sm">
                      {milestone.description}
                    </p>
                  </div>

                  {/* Progress */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2 text-sm">
                      <span className="text-gray-600">Progress</span>
                      <span className="font-bold text-lg">{milestone.progress}%</span>
                    </div>
                    <div className="relative">
                      <div 
                        className="w-full bg-white/30 backdrop-blur-sm rounded-full h-4 mb-3 border border-white/40 shadow-inner overflow-hidden"
                        style={{
                          boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(255, 255, 255, 0.3)',
                          filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.1))'
                        }}
                      >
                        <div 
                          className={`h-full bg-gradient-to-r ${milestone.color} rounded-full transition-all duration-500 relative overflow-hidden`}
                          style={{ 
                            width: `${milestone.progress}%`,
                            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.2), inset 0 1px 1px rgba(255, 255, 255, 0.3)',
                          }}
                        >
                          {/* 3D highlight effect */}
                          <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/20 to-white/30 rounded-full"></div>
                        </div>
                      </div>
                    </div>
                    <div className="text-xs text-gray-600 text-center">
                      Target: {milestone.targetDate.toLocaleDateString()}
                    </div>
                  </div>

                  {/* Rewards */}
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2 text-sm">Rewards</h4>
                    <div className="space-y-2">
                      {milestone.rewards.map((reward, rewardIndex) => (
                        <div key={rewardIndex} className="flex items-center gap-2 text-xs text-gray-600">
                          <Sparkles className="h-3 w-3 text-yellow-500" />
                          <span>{reward}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* XP Animation */}
      {showXpAnimation && (
        <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50">
          <div className="animate-bounce bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-6 py-3 rounded-full shadow-lg">
            <span className="font-bold text-lg">+{animatingXp}XP</span>
          </div>
        </div>
      )}

      <BottomNavigation />
    </div>
  );
}