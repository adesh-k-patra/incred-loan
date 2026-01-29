import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { 
  CheckCircle, 
  ArrowLeft,
  Sparkles,
  Award,
  Calculator,
  Shield,
  TrendingUp,
  FileText,
  CreditCard,
  Phone,
  Calendar,
  Bell,
  BarChart3,
  Target,
  Crown,
  Zap,
  Star,
  ArrowRight,
  Gift,
  Lock,
  Eye,
  Clock,
  Download
} from "lucide-react";

export default function LoanConfirmation() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [selectedPlan, setSelectedPlan] = useState<"free" | "pro">("free");

  // Featured tools and services with pricing
  const featuredTools = [
    {
      id: "credit-monitor",
      name: "Credit Score Monitor",
      description: "Real-time credit score tracking & alerts",
      freeFeatures: ["Monthly score update", "Basic insights"],
      proFeatures: ["Daily updates", "Detailed analysis", "Score improvement tips"],
      freePrice: "Free",
      proPrice: "₹99/month",
      icon: TrendingUp,
      color: "from-blue-500 to-blue-600"
    },
    {
      id: "emi-optimizer",
      name: "EMI Optimizer Pro",
      description: "AI-powered EMI planning & optimization",
      freeFeatures: ["Basic EMI calculator"],
      proFeatures: ["Smart restructuring", "Payment reminders", "Tax benefits tracker"],
      freePrice: "Free",
      proPrice: "₹149/month",
      icon: Calculator,
      color: "from-green-500 to-green-600"
    },
    {
      id: "loan-guard",
      name: "LoanGuard Insurance",
      description: "Protect your loans with comprehensive coverage",
      freeFeatures: ["Basic information"],
      proFeatures: ["Complete coverage", "Claim assistance", "Family protection"],
      freePrice: "Not available",
      proPrice: "₹199/month",
      icon: Shield,
      color: "from-purple-500 to-purple-600"
    },
    {
      id: "financial-advisor",
      name: "AI Financial Advisor",
      description: "24/7 personalized financial guidance",
      freeFeatures: ["Basic chatbot"],
      proFeatures: ["AI advisor", "Investment planning", "Goal tracking"],
      freePrice: "Limited",
      proPrice: "₹299/month",
      icon: Award,
      color: "from-orange-500 to-orange-600"
    }
  ];

  const handleUpgradeToPro = () => {
    toast({
      title: "Upgrade to Pro",
      description: "Redirecting to subscription management...",
    });
    navigate("/pro-tools");
  };

  const handleUseTool = (toolId: string, isPro: boolean) => {
    if (isPro && selectedPlan === "free") {
      toast({
        title: "Upgrade Required",
        description: "This feature is available with Pro subscription.",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Tool Activated",
      description: `Opening ${toolId} for you...`,
    });

    // Navigate to specific tool based on toolId
    switch(toolId) {
      case "credit-monitor":
        navigate("/credit-score");
        break;
      case "emi-optimizer":
        navigate("/emi-calculator");
        break;
      case "loan-guard":
        navigate("/insurance");
        break;
      case "financial-advisor":
        navigate("/coach");
        break;
      default:
        navigate("/pro-tools");
    }
  };

  if (!isAuthenticated) {
    navigate("/");
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 pb-20">
      {/* Success Header */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 pt-8 pb-6 px-4">
        <div className="flex items-center gap-3 mb-4">
          <Button
            onClick={() => navigate("/home")}
            variant="ghost"
            size="sm"
            className="text-white p-2 hover:bg-white/20 rounded-full"
            data-testid="button-back-home"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1 text-center">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
              <CheckCircle className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-white text-2xl font-bold">Application Submitted!</h1>
            <p className="text-white/80 text-sm">Your loan application is being processed</p>
          </div>
          <div className="w-12"></div> {/* Spacer for centered title */}
        </div>
      </div>

      {/* Application Status */}
      <div className="px-4 pt-4 pb-2">
        <div className="bg-white rounded-xl p-5 shadow-lg border border-gray-200 mb-4">
          <div className="text-center mb-4">
            <h2 className="text-xl font-bold text-gray-800 mb-2">What's Next?</h2>
            <p className="text-gray-600 text-sm">Track your application and explore our premium tools</p>
          </div>
          
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <FileText className="h-6 w-6 text-green-600 mx-auto mb-2" />
              <p className="text-xs text-green-700 font-medium">Document Review</p>
              <p className="text-xs text-gray-500">1-2 hours</p>
            </div>
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <Phone className="h-6 w-6 text-blue-600 mx-auto mb-2" />
              <p className="text-xs text-blue-700 font-medium">Verification Call</p>
              <p className="text-xs text-gray-500">Same day</p>
            </div>
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <CreditCard className="h-6 w-6 text-orange-600 mx-auto mb-2" />
              <p className="text-xs text-orange-700 font-medium">Fund Transfer</p>
              <p className="text-xs text-gray-500">24 hours</p>
            </div>
          </div>
        </div>
      </div>

      {/* Pro Subscription Banner */}
      <div className="px-4 mb-4">
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-4 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-yellow-400/20 rounded-full translate-x-6 -translate-y-6"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <Crown className="h-5 w-5 text-yellow-300" />
              <span className="font-bold">InCred Pro</span>
              <Badge className="bg-yellow-400 text-purple-800 text-xs">Limited Offer</Badge>
            </div>
            <p className="text-purple-100 text-sm mb-3">Unlock premium tools and save ₹2,000+ monthly</p>
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold">₹499/month</div>
              <Button
                onClick={handleUpgradeToPro}
                className="bg-white text-purple-600 hover:bg-white/90 font-semibold px-4 py-2 rounded-lg"
                data-testid="button-upgrade-pro"
              >
                Upgrade Now
                <Sparkles className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Plan Selection */}
      <div className="px-4 mb-4">
        <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-200">
          <h3 className="font-bold text-gray-800 mb-3 text-center">Choose Your Experience</h3>
          <div className="grid grid-cols-2 gap-3">
            <Button
              onClick={() => setSelectedPlan("free")}
              variant={selectedPlan === "free" ? "default" : "outline"}
              className={`p-3 rounded-lg font-medium ${
                selectedPlan === "free" 
                  ? "bg-gray-800 text-white" 
                  : "border-gray-300 text-gray-600 hover:border-gray-400"
              }`}
              data-testid="button-select-free"
            >
              <div className="text-center">
                <p className="font-semibold">Free Plan</p>
                <p className="text-xs opacity-80">Basic features</p>
              </div>
            </Button>
            <Button
              onClick={() => setSelectedPlan("pro")}
              variant={selectedPlan === "pro" ? "default" : "outline"}
              className={`p-3 rounded-lg font-medium relative ${
                selectedPlan === "pro" 
                  ? "bg-purple-600 text-white" 
                  : "border-purple-300 text-purple-600 hover:border-purple-400"
              }`}
              data-testid="button-select-pro"
            >
              <Crown className="h-3 w-3 absolute top-1 right-1" />
              <div className="text-center">
                <p className="font-semibold">Pro Plan</p>
                <p className="text-xs opacity-80">All features</p>
              </div>
            </Button>
          </div>
        </div>
      </div>

      {/* Feature Tools Cards */}
      <div className="px-4 space-y-4">
        <h3 className="font-bold text-gray-800 text-lg">Explore Financial Tools</h3>
        
        {featuredTools.map((tool) => {
          const Icon = tool.icon;
          const isProOnly = tool.freePrice === "Not available" || tool.freePrice === "Limited";
          const showProFeatures = selectedPlan === "pro";
          
          return (
            <div 
              key={tool.id}
              className="bg-white rounded-xl p-4 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300"
              data-testid={`tool-card-${tool.id}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 bg-gradient-to-br ${tool.color} rounded-xl flex items-center justify-center shadow-lg`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800">{tool.name}</h4>
                    <p className="text-gray-600 text-xs">{tool.description}</p>
                  </div>
                </div>
                {isProOnly && (
                  <Crown className="h-4 w-4 text-purple-500" />
                )}
              </div>

              {/* Features Comparison */}
              <div className="mb-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-gray-700">Free Plan</span>
                      <span className="text-sm font-bold text-gray-800">{tool.freePrice}</span>
                    </div>
                    <div className="space-y-1">
                      {tool.freeFeatures.map((feature, index) => (
                        <div key={index} className="flex items-center gap-1">
                          <CheckCircle className="h-3 w-3 text-gray-500" />
                          <span className="text-xs text-gray-600">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="bg-purple-50 rounded-lg p-3 relative">
                    {selectedPlan === "pro" && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-purple-500 rounded-full flex items-center justify-center">
                        <CheckCircle className="h-3 w-3 text-white" />
                      </div>
                    )}
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-purple-700">Pro Plan</span>
                      <span className="text-sm font-bold text-purple-800">{tool.proPrice}</span>
                    </div>
                    <div className="space-y-1">
                      {tool.proFeatures.map((feature, index) => (
                        <div key={index} className="flex items-center gap-1">
                          <CheckCircle className="h-3 w-3 text-purple-500" />
                          <span className="text-xs text-purple-700">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button
                  onClick={() => handleUseTool(tool.id, false)}
                  variant="outline"
                  disabled={isProOnly}
                  className={`flex-1 text-sm py-2 ${
                    isProOnly 
                      ? "opacity-50 cursor-not-allowed" 
                      : "border-gray-300 text-gray-700 hover:border-gray-400"
                  }`}
                  data-testid={`button-use-free-${tool.id}`}
                >
                  {isProOnly ? (
                    <>
                      <Lock className="h-3 w-3 mr-1" />
                      Pro Only
                    </>
                  ) : (
                    <>
                      <Eye className="h-3 w-3 mr-1" />
                      Try Free
                    </>
                  )}
                </Button>
                <Button
                  onClick={() => handleUseTool(tool.id, true)}
                  className="flex-1 bg-purple-600 text-white hover:bg-purple-700 text-sm py-2"
                  data-testid={`button-use-pro-${tool.id}`}
                >
                  {selectedPlan === "pro" ? (
                    <>
                      <Zap className="h-3 w-3 mr-1" />
                      Use Now
                    </>
                  ) : (
                    <>
                      <Crown className="h-3 w-3 mr-1" />
                      Get Pro
                    </>
                  )}
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pro Subscription Benefits */}
      <div className="px-4 mt-6 mb-4">
        <div className="bg-gradient-to-br from-purple-600 via-purple-700 to-indigo-800 rounded-xl p-5 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-400/20 rounded-full translate-x-8 -translate-y-8"></div>
          <div className="absolute bottom-0 left-0 w-16 h-16 bg-pink-400/20 rounded-full -translate-x-4 translate-y-4"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3">
              <Crown className="h-6 w-6 text-yellow-300" />
              <h3 className="text-xl font-bold">InCred Pro Benefits</h3>
            </div>
            
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-white/10 rounded-lg p-3 backdrop-blur-sm">
                <BarChart3 className="h-5 w-5 mb-2 text-yellow-300" />
                <p className="text-sm font-semibold">Advanced Analytics</p>
                <p className="text-xs text-purple-200">Real-time insights & reports</p>
              </div>
              <div className="bg-white/10 rounded-lg p-3 backdrop-blur-sm">
                <Target className="h-5 w-5 mb-2 text-yellow-300" />
                <p className="text-sm font-semibold">Goal Tracking</p>
                <p className="text-xs text-purple-200">AI-powered financial planning</p>
              </div>
              <div className="bg-white/10 rounded-lg p-3 backdrop-blur-sm">
                <Bell className="h-5 w-5 mb-2 text-yellow-300" />
                <p className="text-sm font-semibold">Smart Alerts</p>
                <p className="text-xs text-purple-200">Never miss a payment</p>
              </div>
              <div className="bg-white/10 rounded-lg p-3 backdrop-blur-sm">
                <Gift className="h-5 w-5 mb-2 text-yellow-300" />
                <p className="text-sm font-semibold">Exclusive Offers</p>
                <p className="text-xs text-purple-200">Special rates & cashbacks</p>
              </div>
            </div>
            
            <div className="bg-white/10 rounded-lg p-3 backdrop-blur-sm mb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-lg">Save ₹2,400/month</p>
                  <p className="text-xs text-purple-200">Average savings with Pro tools</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-yellow-300">₹499</p>
                  <p className="text-xs text-purple-200 line-through">₹999</p>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={() => navigate("/home")}
                variant="outline"
                className="flex-1 bg-white/10 border-white/20 text-white hover:bg-white/20"
                data-testid="button-continue-free"
              >
                Continue Free
              </Button>
              <Button
                onClick={handleUpgradeToPro}
                className="flex-1 bg-yellow-400 text-purple-800 hover:bg-yellow-300 font-bold"
                data-testid="button-upgrade-now"
              >
                Upgrade to Pro
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-4">
        <div className="bg-white rounded-xl p-4 shadow-lg border border-gray-200">
          <h3 className="font-bold text-gray-800 mb-3">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-3">
            <Button
              onClick={() => navigate("/my-loans")}
              variant="outline"
              className="py-3 border-gray-300 text-gray-700 hover:border-orange-500 hover:bg-orange-50"
              data-testid="button-view-loans"
            >
              <FileText className="h-4 w-4 mr-2" />
              View My Loans
            </Button>
            <Button
              onClick={() => navigate("/emi-calculator")}
              variant="outline"
              className="py-3 border-gray-300 text-gray-700 hover:border-blue-500 hover:bg-blue-50"
              data-testid="button-emi-calculator"
            >
              <Calculator className="h-4 w-4 mr-2" />
              EMI Calculator
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

}