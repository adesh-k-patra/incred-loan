import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { BottomNavigation } from "@/components/ui/bottom-navigation";
import { LoanCard } from "@/components/ui/loan-card";
import { GlassmorphicCard } from "@/components/ui/glassmorphic-card";
import { Button } from "@/components/ui/button";
import { getAuthHeaders } from "@/lib/auth";
import type { LoanApplication, Notification } from "@shared/schema";
import { 
  Bell, 
  Plus, 
  Calculator,
  TrendingUp,
  Wallet,
  Clock,
  CheckCircle,
  FileText,
  Handshake,
  Shield,
  Award,
  Star,
  CreditCard,
  Calendar,
  ExternalLink,
  Building,
  Search,
  MessageCircle,
  Scan,
  BookOpen,
  Activity,
  Zap,
  Target,
  Gift,
  Compass,
  BadgeCheck,
  ArrowRight,
  Sparkles,
  X,
  Home as HomeIcon,
  User
} from "lucide-react";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [showCreditScore, setShowCreditScore] = useState(true);


  // Animate between credit score and next repayment every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setShowCreditScore(prev => !prev);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const { data: loans = [] } = useQuery<LoanApplication[]>({
    queryKey: ["/api/loans"],
    enabled: isAuthenticated,
    queryFn: async () => {
      const response = await fetch("/api/loans", {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Failed to fetch loans");
      return response.json();
    },
  });

  const { data: notifications = [] } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
    enabled: isAuthenticated,
    queryFn: async () => {
      const response = await fetch("/api/notifications", {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Failed to fetch notifications");
      return response.json();
    },
  });

  // Fetch MyReport data
  const { data: myReport } = useQuery({
    queryKey: ["/api/myreport"],
    enabled: isAuthenticated,
    queryFn: async () => {
      const response = await fetch("/api/myreport", {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Failed to fetch report");
      return response.json();
    },
  });

  // Fetch user points
  const { data: userPoints } = useQuery({
    queryKey: ["/api/points"],
    enabled: isAuthenticated,
    queryFn: async () => {
      const response = await fetch("/api/points", {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Failed to fetch points");
      return response.json();
    },
  });

  const activeLoan = loans.find(loan => loan.status === "active");
  const unreadCount = notifications.filter(n => n.isRead === 0).length;
  const lastCreditScoreUpdate = "15 Dec 2024";
  const creditScore = 785;

  // Calculate next repayment info
  const getNextRepaymentInfo = () => {
    if (!activeLoan?.nextEmiDate) {
      const mockDate = new Date();
      mockDate.setDate(mockDate.getDate() + 3);
      return {
        days: 3,
        amount: "15420",
        date: mockDate
      };
    }
    
    const nextEmiDate = new Date(activeLoan.nextEmiDate);
    const today = new Date();
    const diffTime = nextEmiDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return {
      days: diffDays > 0 ? diffDays : 0,
      amount: activeLoan.emi,
      date: nextEmiDate
    };
  };

  const nextRepayment = getNextRepaymentInfo();

  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === "string" ? parseFloat(amount) : amount;
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(num);
  };

  // New feature cards for the enhanced home experience
  const featuredServices = [
    {
      id: "apply-loan",
      title: "Apply Loan",
      subtitle: "InCred exclusive loan offers",
      icon: Search,
      color: "from-orange-500 to-orange-600",
      badge: "InCred Only",
      action: () => navigate("/incred-loans"),
      stats: "Direct InCred loans, best rates"
    },
    {
      id: "myreport",
      title: "CreditPro Report",
      subtitle: "AI-powered financial roadmap", 
      icon: TrendingUp,
      color: "from-purple-500 to-purple-600",
      badge: myReport?.subscriptionTier === "pro" ? "Active" : "Upgrade",
      action: () => navigate("/myreport"),
      stats: myReport?.eligibilityScore ? `${myReport.eligibilityScore}% eligibility score` : "Get personalized insights"
    },
    {
      id: "security",
      title: "Loan Spam Detector",
      subtitle: "Instant fraud protection",
      icon: Shield,
      color: "from-green-500 to-green-600",
      badge: "Free",
      action: () => navigate("/security"),
      stats: "Scan links & messages"
    },
    {
      id: "coach",
      title: "FinAdvisor",
      subtitle: "24/7 financial guidance",
      icon: MessageCircle,
      color: "from-blue-500 to-blue-600",
      badge: "New",
      action: () => navigate("/coach"),
      stats: "Ask anything, get expert advice"
    }
  ];

  const quickActions = [
    {
      icon: Calculator,
      title: "EMI Calculator",
      subtitle: "Calculate loan EMI",
      action: () => navigate("/loan-application")
    },
    {
      icon: BookOpen,
      title: "Learn Karo",
      subtitle: "Financial education",
      action: () => navigate("/learn")
    },
    {
      icon: Target,
      title: "Perfect Finance",
      subtitle: "Improvement roadmap",
      action: () => navigate("/mypath")
    }
  ];


  return (
    <div className="min-h-screen bg-gray-50 pb-20 lg:pb-4 animate-fade-in">
      {/* Desktop Top Navigation */}
      <div className="hidden lg:block bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-8 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-lg">I</span>
              </div>
              <div>
                <span className="text-gray-800 text-2xl font-bold tracking-tight">InCred</span>
                <span className="text-gray-600 text-xl font-light ml-1">Finance</span>
              </div>
            </div>

            {/* Navigation Links */}
            <nav className="flex items-center space-x-8">
              <Button
                onClick={() => navigate("/home")}
                variant="ghost"
              >
                <HomeIcon className="h-4 w-4 mr-2" />
                Home
              </Button>
              <Button
                onClick={() => navigate("/marketplace")}
                variant="ghost"
              >
                <Search className="h-4 w-4 mr-2" />
                Marketplace
              </Button>
              <Button
                onClick={() => navigate("/my-loans")}
                variant="ghost"
              >
                <Clock className="h-4 w-4 mr-2" />
                My Loans
              </Button>
              <Button
                onClick={() => navigate("/profile")}
                variant="ghost"
              >
                <User className="h-4 w-4 mr-2" />
                Profile
              </Button>
            </nav>

            {/* User Info */}
            <div className="flex items-center gap-4">
              {userPoints && userPoints.availablePoints > 0 && (
                <div className="bg-gradient-to-r from-orange-100 to-orange-200 rounded-full px-4 py-2 flex items-center gap-2">
                  <Gift className="h-4 w-4 text-orange-600" />
                  <span className="text-orange-800 font-medium">{userPoints.availablePoints} Points</span>
                </div>
              )}
              <div className="text-gray-700 font-medium">
                InCred Finance
              </div>
            </div>
          </div>
        </div>
      </div>

        {/* Enhanced Header */}
      <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-purple-700 pt-8 pb-8 px-4 lg:px-8 rounded-b-3xl relative overflow-hidden lg:mt-4 lg:rounded-3xl lg:shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 backdrop-blur-sm"></div>
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-sm" data-testid="user-avatar">
                  {user?.name?.substring(0, 2).toUpperCase() || "U"}
                </span>
              </div>
              <div>
                <p className="text-white/80 text-sm">Welcome back,</p>
                <p className="text-white font-semibold text-lg" data-testid="user-name">
                  {user?.name || "User"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {userPoints && userPoints.availablePoints > 0 && (
                <div className="bg-white/20 backdrop-blur-md rounded-full px-3 py-1 flex items-center gap-1">
                  <Gift className="h-4 w-4 text-yellow-300" />
                  <span className="text-white text-sm font-medium">{userPoints.availablePoints}</span>
                </div>
              )}
              <div className="text-white font-bold text-lg">
                InCred Finance
              </div>
            </div>
          </div>

          {/* Enhanced Credit Score & MyReport Integration */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <GlassmorphicCard className="bg-white/10 backdrop-blur-lg border border-white/20 lg:col-span-1">
              <div className="flex items-center justify-between lg:flex-col lg:items-start lg:gap-2">
                <div className="transition-all duration-500 ease-in-out lg:w-full">
                  {showCreditScore ? (
                    <>
                      <p className="text-white/80 text-xs lg:text-sm">Credit Score</p>
                      <p className="text-white text-xl lg:text-2xl font-bold" data-testid="credit-score">
                        {creditScore}
                      </p>
                      <p className="text-green-300 text-xs">Updated: {lastCreditScoreUpdate}</p>
                    </>
                  ) : nextRepayment ? (
                    <>
                      <p className="text-white/80 text-xs lg:text-sm">Next EMI</p>
                      <p className="text-white text-xl lg:text-2xl font-bold" data-testid="next-repayment-days">
                        {nextRepayment.days}d
                      </p>
                      <p className="text-green-300 text-xs">{formatCurrency(nextRepayment.amount)}</p>
                    </>
                  ) : null}
                </div>
                <TrendingUp className="h-6 w-6 lg:h-8 lg:w-8 text-white/60 lg:self-end" />
              </div>
            </GlassmorphicCard>
            
            <GlassmorphicCard className="bg-white/10 backdrop-blur-lg border border-white/20 lg:col-span-1">
              <div className="flex items-center justify-between lg:flex-col lg:items-start lg:gap-2">
                <div className="lg:w-full">
                  <p className="text-white/80 text-xs lg:text-sm">MyReport Score</p>
                  <p className="text-white text-xl lg:text-2xl font-bold" data-testid="eligibility-score">
                    {myReport?.eligibilityScore || '--'}%
                  </p>
                  <p className="text-blue-300 text-xs">
                    {myReport?.subscriptionTier === 'pro' ? 'Premium Active' : 'Upgrade Available'}
                  </p>
                </div>
                <Sparkles className="h-6 w-6 lg:h-8 lg:w-8 text-white/60 lg:self-end" />
              </div>
            </GlassmorphicCard>

            {/* Additional cards for desktop */}
            <GlassmorphicCard className="hidden lg:block bg-white/10 backdrop-blur-lg border border-white/20">
              <div className="flex flex-col items-start gap-2">
                <div className="w-full">
                  <p className="text-white/80 text-sm">Active Loans</p>
                  <p className="text-white text-2xl font-bold">
                    {loans.filter(l => l.status === 'active').length}
                  </p>
                  <p className="text-yellow-300 text-xs">Current loans</p>
                </div>
                <Wallet className="h-8 w-8 text-white/60 self-end" />
              </div>
            </GlassmorphicCard>

            <GlassmorphicCard className="hidden lg:block bg-white/10 backdrop-blur-lg border border-white/20">
              <div className="flex flex-col items-start gap-2">
                <div className="w-full">
                  <p className="text-white/80 text-sm">Available Credit</p>
                  <p className="text-white text-2xl font-bold">₹5.2L</p>
                  <p className="text-orange-300 text-xs">Pre-approved</p>
                </div>
                <CreditCard className="h-8 w-8 text-white/60 self-end" />
              </div>
            </GlassmorphicCard>
          </div>
          
          {/* CTA Section */}
          <div className="mt-4">
            <Button
              onClick={() => navigate("/incred-loans")}
              className="w-full h-16 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold py-4 px-4 rounded-xl shadow-lg transition-all duration-300 transform hover:scale-[1.02]"
              data-testid="button-apply-loans"
            >
              <div className="flex items-center justify-center gap-3">
                <Search className="h-5 w-5" />
                <span className="text-lg">Apply Loan</span>
              </div>
            </Button>
          </div>
        </div>
      </div>

      {/* Featured Services - New Marketplace Experience */}
      <div className="px-4 lg:px-8 py-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-800">Discover InCred</h2>
          <span className="text-sm text-blue-600 font-medium">All services</span>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 mb-6">
          {featuredServices.map((service) => {
            const Icon = service.icon;
            return (
              <GlassmorphicCard 
                key={service.id}
                className={`bg-gradient-to-r ${service.color} hover:scale-105 transition-all duration-300 cursor-pointer shadow-lg`}
                onClick={service.action}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-white font-semibold text-lg">{service.title}</h3>
                        {service.badge && (
                          <span className="bg-white/20 backdrop-blur-md px-2 py-0.5 rounded-full text-white text-xs font-medium">
                            {service.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-white/80 text-sm">{service.subtitle}</p>
                      <p className="text-white/70 text-xs mt-1">{service.stats}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-white/60" />
                </div>
              </GlassmorphicCard>
            );
          })}
        </div>
        
        {/* Activity & Updates Section */}
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Activity & Updates</h3>
        <div className="space-y-3">
          <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
            <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
              <CheckCircle className="h-4 w-4 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-800">Loan Approved</p>
              <p className="text-xs text-gray-600">Personal loan of ₹2.5L approved successfully</p>
              <p className="text-xs text-green-600 font-medium">2 hours ago</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
              <Wallet className="h-4 w-4 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-800">Loan Paid</p>
              <p className="text-xs text-gray-600">EMI payment of ₹15,420 processed</p>
              <p className="text-xs text-blue-600 font-medium">1 day ago</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3 p-3 bg-orange-50 rounded-lg border border-orange-200">
            <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
              <FileText className="h-4 w-4 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-800">Loan Submitted</p>
              <p className="text-xs text-gray-600">Home loan application submitted for review</p>
              <p className="text-xs text-orange-600 font-medium">55 minutes ago</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3 p-3 bg-red-50 rounded-lg border border-red-200">
            <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0">
              <X className="h-4 w-4 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-800">Loan Rejected</p>
              <p className="text-xs text-gray-600">Business loan application needs additional documentation</p>
              <p className="text-xs text-red-600 font-medium">3 days ago</p>
            </div>
          </div>
        </div>
      </div>

      {/* AI-Powered Loan Marketplace */}
      <div className="px-4 lg:px-8 py-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Smart Loan Marketplace</h2>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-blue-600 hover:text-blue-700"
            onClick={() => navigate('/marketplace')}
            data-testid="button-view-marketplace"
          >
            Explore All
          </Button>
        </div>
        
        <GlassmorphicCard className="bg-gradient-to-br from-blue-50 to-indigo-100 border border-blue-200 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
                <Compass className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Apply for InCred Loans</h3>
                <p className="text-sm text-gray-600">Exclusive InCred loan products</p>
                <p className="text-xs text-orange-600 font-medium">Direct lender • Best rates guaranteed</p>
              </div>
            </div>
            <Button 
              onClick={() => navigate('/incred-loans')}
              className="h-12 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-6 font-semibold"
              data-testid="button-apply-loan"
            >
              Apply Now
            </Button>
          </div>
        </GlassmorphicCard>
      </div>

      {/* Active Loans Section */}
      {loans.length > 0 && (
        <div className="px-4 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Your Loans</h2>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-blue-600 hover:text-blue-700"
              data-testid="button-view-all-loans"
            >
              View All
            </Button>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
            {loans.slice(0, 2).map((loan) => (
              <LoanCard
                key={loan.id}
                loan={loan}
                onPayEmi={() => navigate(`/loan/${loan.id}/pay`)}
                onViewDetails={() => navigate(`/loan/${loan.id}`)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Trust Indicators */}
      <div className="px-4 lg:px-8 py-6">
        <div className="bg-gray-100 rounded-xl p-4">
          <h3 className="text-sm font-medium text-gray-700 mb-3 text-center">Trusted by millions</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <Shield className="h-6 w-6 text-blue-600 mx-auto mb-1" />
              <span className="text-xs text-gray-600">RBI Registered</span>
            </div>
            <div className="text-center">
              <Award className="h-6 w-6 text-green-600 mx-auto mb-1" />
              <span className="text-xs text-gray-600">ISO Certified</span>
            </div>
            <div className="text-center">
              <Star className="h-6 w-6 text-yellow-500 mx-auto mb-1" />
              <span className="text-xs text-gray-600">4.8★ Rating</span>
            </div>
          </div>
          <div className="text-center mt-3">
            <span className="text-xs text-gray-600">10L+ Happy Customers</span>
          </div>
        </div>
      </div>

        <BottomNavigation />
      </div>
  );
}