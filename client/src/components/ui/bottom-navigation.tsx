import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Home, 
  Search, 
  Shield, 
  MessageCircle, 
  User,
  Users,
  Calculator,
  TrendingUp,
  Plus,
  Star,
  Award,
  Clock,
  DollarSign,
  Percent,
  ChevronUp,
  Target,
  BookOpen,
  Zap,
  Grid3X3,
  Sparkles,
  Crown,
  Activity,
  X
} from "lucide-react";

export function BottomNavigation() {
  const [location, navigate] = useLocation();
  const [showCalculator, setShowCalculator] = useState(false);
  const [showCibilTool, setShowCibilTool] = useState(false);
  const [showQuickTools, setShowQuickTools] = useState(false);
  
  // Calculator states
  const [loanAmount, setLoanAmount] = useState("500000");
  const [interestRate, setInterestRate] = useState("12");
  const [tenure, setTenure] = useState("24");
  const [emi, setEmi] = useState(0);
  
  // CIBIL states
  const [cibilScore, setCibilScore] = useState(750);
  const [creditUtilization, setCreditUtilization] = useState(35);

  const calculateEMI = () => {
    const principal = parseFloat(loanAmount);
    const rate = parseFloat(interestRate) / 100 / 12;
    const time = parseFloat(tenure);
    
    if (principal && rate && time) {
      const emiAmount = (principal * rate * Math.pow(1 + rate, time)) / (Math.pow(1 + rate, time) - 1);
      setEmi(Math.round(emiAmount));
    }
  };

  const getCibilScoreColor = (score: number) => {
    if (score >= 750) return "text-green-600";
    if (score >= 650) return "text-yellow-600";
    return "text-red-600";
  };

  const getCibilScoreStatus = (score: number) => {
    if (score >= 750) return "Excellent";
    if (score >= 700) return "Good";
    if (score >= 650) return "Fair";
    return "Poor";
  };

  const navItems = [
    { 
      icon: Home, 
      label: "Home", 
      path: "/home",
      isActive: location === "/home"
    },
    { 
      icon: Search, 
      label: "Marketplace", 
      path: "/marketplace",
      isActive: location === "/marketplace"
    },
    { 
      icon: Plus, 
      label: "Tools", 
      path: "#",
      isActive: false,
      isToolsButton: true
    },
    { 
      icon: Clock, 
      label: "Loan History", 
      path: "/my-loans",
      isActive: location === "/my-loans"
    },
    { 
      icon: User, 
      label: "Profile", 
      path: "/profile",
      isActive: location === "/profile"
    }
  ];

  const quickTools = [
    {
      icon: Calculator,
      label: "EMI Calculator",
      description: "Calculate loan EMI",
      color: "bg-blue-500",
      action: () => setShowCalculator(true)
    },
    {
      icon: Search,
      label: "Loan Finder",
      description: "Smart loan matching",
      color: "bg-cyan-500",
      action: () => navigate("/marketplace")
    },
    {
      icon: TrendingUp,
      label: "CreditPro Report",
      description: "AI credit insights",
      color: "bg-purple-500",
      action: () => navigate("/myreport")
    },
    {
      icon: Calculator,
      label: "Repayment Calculator",
      description: "Smart EMI planning",
      color: "bg-indigo-500",
      action: () => navigate("/repayment-calculator")
    },
    {
      icon: MessageCircle,
      label: "FinAdvisor",
      description: "AI financial coach",
      color: "bg-gradient-to-r from-purple-500 to-pink-500",
      action: () => navigate("/coach")
    },
    {
      icon: Activity,
      label: "FitFinance",
      description: "Fitness meets finance",
      color: "bg-pink-500",
      action: () => navigate("/fitness")
    },
    {
      icon: TrendingUp,
      label: "Credit Score",
      description: "Free analysis & report",
      color: "bg-green-500",
      action: () => navigate("/cibil-checker")
    },
    {
      icon: Shield,
      label: "Loan Spam Detector",
      description: "Fraud protection",
      color: "bg-red-500",
      action: () => navigate("/security")
    },
    {
      icon: BookOpen,
      label: "Learn Karo",
      description: "Financial education",
      color: "bg-yellow-500",
      action: () => navigate("/learn")
    },
    {
      icon: Users,
      label: "Creator Connect",
      description: "Expert consultations",
      color: "bg-indigo-600",
      action: () => navigate("/learn")
    },
    {
      icon: Target,
      label: "Perfect Finance",
      description: "Credit improvement",
      color: "bg-orange-500",
      action: () => navigate("/mypath")
    },
    {
      icon: Grid3X3,
      label: "Pro Tools",
      description: "Premium features",
      color: "bg-gradient-to-r from-orange-500 to-red-500",
      action: () => navigate("/pro-tools")
    }
  ];

  return (
    <>
      {/* Main Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden">
        {/* Enhanced Glassmorphic Background with 3D Effects */}
        <div className="relative bg-white/85 backdrop-blur-xl border-t border-white/30 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1),0_-2px_8px_-3px_rgba(0,0,0,0.05)] before:absolute before:inset-0 before:bg-gradient-to-t before:from-white/20 before:to-transparent before:pointer-events-none">
          {/* Navigation Items */}
          <div className="flex items-center justify-around px-3 py-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Button
                  key={item.label}
                  onClick={() => {
                    if (item.isToolsButton) {
                      setShowQuickTools(!showQuickTools);
                    } else {
                      navigate(item.path);
                      setShowQuickTools(false);
                    }
                  }}
                  variant="ghost"
                  className={`relative flex-1 flex flex-col items-center gap-1 h-16 rounded-2xl transition-all duration-300 transform ${
                    item.isActive 
                      ? "bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-[0_8px_30px_rgb(0,0,0,0.12),0_2px_4px_rgb(0,0,0,0.08)] scale-105 border border-orange-300/30" 
                      : item.isToolsButton && showQuickTools
                      ? "text-gray-600 hover:bg-white/60 hover:text-gray-800 hover:shadow-[0_4px_20px_rgb(0,0,0,0.08)] hover:border hover:border-gray-200/50 hover:backdrop-blur-sm"
                      : "text-gray-600 hover:bg-white/60 hover:text-gray-800 hover:shadow-[0_4px_20px_rgb(0,0,0,0.08)] hover:border hover:border-gray-200/50 hover:backdrop-blur-sm"
                  }`}
                  data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
                >
                  <div className="relative">
                    <Icon className={`h-5 w-5 ${item.isToolsButton && showQuickTools ? 'rotate-45' : ''} transition-transform duration-300`} />
                    {item.isActive && (
                      <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-white rounded-full shadow-sm animate-pulse"></div>
                    )}
                  </div>
                  <span className="text-xs font-medium leading-tight">{item.label}</span>
                  {item.isActive && (
                    <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-8 h-1 bg-white/80 rounded-full shadow-sm"></div>
                  )}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Enhanced Quick Tools Panel */}
        {showQuickTools && (
          <div 
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
            onClick={() => setShowQuickTools(false)}
          >
            <div 
              className="absolute bottom-20 left-4 right-4 bg-white/95 backdrop-blur-xl rounded-2xl shadow-[0_-20px_60px_-15px_rgba(0,0,0,0.15),0_-8px_25px_-8px_rgba(0,0,0,0.1)] border border-white/40 p-6 max-h-[70vh] overflow-y-auto before:absolute before:inset-0 before:bg-gradient-to-b before:from-white/30 before:to-transparent before:rounded-2xl before:pointer-events-none"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Center pointer triangle */}
              <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-8 border-l-transparent border-r-transparent border-t-white/95 drop-shadow-sm"></div>
              <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-3 border-r-3 border-t-6 border-l-transparent border-r-transparent border-t-white"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-orange-600" />
                    Quick Tools
                  </h3>
                  <div className="flex items-center gap-2">
                    <Badge className="bg-gradient-to-r from-orange-500 to-pink-500 text-white border-0 shadow-md">
                      <Crown className="h-3 w-3 mr-1" />
                      Premium
                    </Badge>
                    <Button
                      onClick={() => setShowQuickTools(false)}
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-800 transition-colors"
                      data-testid="close-quick-tools"
                    >
                      <X className="h-4 w-4" />
                      <span className="sr-only">Close</span>
                    </Button>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto">
                  {quickTools.map((tool) => {
                    const ToolIcon = tool.icon;
                    return (
                      <Button
                        key={tool.label}
                        onClick={() => {
                          tool.action();
                          setShowQuickTools(false);
                        }}
                        variant="ghost"
                        className="h-auto p-5 flex flex-col items-center gap-3 rounded-2xl hover:bg-gradient-to-br hover:from-gray-50 hover:to-white border-2 border-transparent hover:border-gray-200/50 hover:shadow-[0_8px_25px_-8px_rgba(0,0,0,0.1)] transition-all duration-300 transform hover:scale-105"
                      >
                        <div className={`w-12 h-12 ${tool.color} rounded-2xl flex items-center justify-center shadow-lg border border-white/20`}>
                          <ToolIcon className="h-6 w-6 text-white" />
                        </div>
                        <div className="text-center">
                          <div className="text-sm font-semibold text-gray-800 mb-1">{tool.label}</div>
                          <div className="text-xs text-gray-500 leading-relaxed">{tool.description}</div>
                        </div>
                      </Button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* EMI Calculator Modal */}
      <Dialog open={showCalculator} onOpenChange={setShowCalculator}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
                <Calculator className="h-5 w-5 text-white" />
              </div>
              <DialogTitle>EMI Calculator</DialogTitle>
            </div>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Loan Amount */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Loan Amount
              </label>
              <Input
                type="number"
                value={loanAmount}
                onChange={(e) => setLoanAmount(e.target.value)}
                placeholder="Enter amount"
                className="text-lg"
              />
              <p className="text-sm text-gray-500 mt-1">₹{parseInt(loanAmount || "0").toLocaleString()}</p>
            </div>

            {/* Interest Rate */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Interest Rate (% per annum)
              </label>
              <Input
                type="number"
                step="0.1"
                value={interestRate}
                onChange={(e) => setInterestRate(e.target.value)}
                placeholder="Enter rate"
                className="text-lg"
              />
            </div>

            {/* Tenure */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tenure (months)
              </label>
              <Input
                type="number"
                value={tenure}
                onChange={(e) => setTenure(e.target.value)}
                placeholder="Enter tenure"
                className="text-lg"
              />
              <p className="text-sm text-gray-500 mt-1">{Math.round(parseInt(tenure || "0") / 12)} years {parseInt(tenure || "0") % 12} months</p>
            </div>

            {/* Calculate Button */}
            <Button
              onClick={calculateEMI}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3"
            >
              Calculate EMI
            </Button>

            {/* Result */}
            {emi > 0 && (
              <div className="bg-gradient-to-r from-blue-50 to-green-50 p-4 rounded-xl border border-blue-200">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600 mb-2">
                    ₹{emi.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-600">Monthly EMI</div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
                  <div className="text-center">
                    <div className="font-semibold text-gray-800">
                      ₹{(emi * parseInt(tenure)).toLocaleString()}
                    </div>
                    <div className="text-gray-600">Total Amount</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-gray-800">
                      ₹{((emi * parseInt(tenure)) - parseInt(loanAmount)).toLocaleString()}
                    </div>
                    <div className="text-gray-600">Total Interest</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* CIBIL Score Tool Modal */}
      <Dialog open={showCibilTool} onOpenChange={setShowCibilTool}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-white" />
              </div>
              <DialogTitle>CIBIL Score Checker</DialogTitle>
            </div>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Current Score Display */}
            <div className="text-center">
              <div className="relative w-32 h-32 mx-auto mb-4">
                <div className="absolute inset-0 bg-gray-200 rounded-full"></div>
                <div 
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-green-400 to-blue-500"
                  style={{
                    background: `conic-gradient(from 0deg, ${
                      cibilScore >= 750 ? '#10b981' : 
                      cibilScore >= 650 ? '#f59e0b' : '#ef4444'
                    } ${(cibilScore / 900) * 360}deg, #e5e7eb 0deg)`
                  }}
                ></div>
                <div className="absolute inset-2 bg-white rounded-full flex items-center justify-center">
                  <div className="text-center">
                    <div className={`text-2xl font-bold ${getCibilScoreColor(cibilScore)}`}>
                      {cibilScore}
                    </div>
                    <div className="text-xs text-gray-500">CIBIL</div>
                  </div>
                </div>
              </div>
              
              <div className="mb-4">
                <div className={`text-lg font-semibold ${getCibilScoreColor(cibilScore)}`}>
                  {getCibilScoreStatus(cibilScore)} Credit Score
                </div>
                <div className="text-sm text-gray-600">
                  Last updated: Today
                </div>
              </div>
            </div>

            {/* Score Breakdown */}
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold text-gray-800 mb-3">Score Factors</h4>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Payment History</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-gray-200 rounded-full">
                        <div className="w-4/5 h-2 bg-green-500 rounded-full"></div>
                      </div>
                      <span className="text-sm font-medium text-green-600">Good</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Credit Utilization</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-gray-200 rounded-full">
                        <div className="w-2/5 h-2 bg-yellow-500 rounded-full"></div>
                      </div>
                      <span className="text-sm font-medium text-yellow-600">{creditUtilization}%</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Credit Age</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-gray-200 rounded-full">
                        <div className="w-3/5 h-2 bg-blue-500 rounded-full"></div>
                      </div>
                      <span className="text-sm font-medium text-blue-600">3.2 yrs</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recommendations */}
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h4 className="font-semibold text-blue-800 mb-2 flex items-center gap-2">
                  <Star className="h-4 w-4" />
                  Improvement Tips
                </h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Reduce credit utilization below 30%</li>
                  <li>• Pay all bills before due date</li>
                  <li>• Don't close old credit accounts</li>
                  <li>• Monitor credit report regularly</li>
                </ul>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button
                onClick={() => navigate("/mypath")}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              >
                Improve Score
              </Button>
              <Button
                onClick={() => navigate("/myreport")}
                variant="outline"
                className="flex-1"
              >
                Full Report
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}