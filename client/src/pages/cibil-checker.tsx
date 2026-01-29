import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  ArrowLeft, 
  Shield, 
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Award,
  Target,
  Crown,
  Calculator,
  BarChart3,
  Percent,
  Calendar,
  Trophy,
  DollarSign,
  Brain,
  CreditCard,
  Phone,
  KeyRound,
  Building,
  Wrench,
  Activity,
  PieChart,
  X,
  BookOpen,
  Users
} from "lucide-react";

export default function CibilChecker() {
  const [step, setStep] = useState(1);
  const [scoreData, setScoreData] = useState<any>(null);
  const [showCheckModal, setShowCheckModal] = useState(false);
  const [modalStep, setModalStep] = useState(1);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  // Mock last CIBIL score data
  const lastScore = {
    score: 765,
    lastUpdated: '15 Jan 2024'
  };

  const handleSendOtp = async () => {
    if (!phoneNumber || phoneNumber.length !== 10) {
      toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid 10-digit phone number",
        variant: "destructive"
      });
      return;
    }

    setOtpLoading(true);
    
    setTimeout(() => {
      setOtpSent(true);
      setModalStep(2);
      setOtpLoading(false);
      
      toast({
        title: "OTP Sent",
        description: `Verification code sent to +91 ${phoneNumber}`,
      });
    }, 1500);
  };

  const handleVerifyOtp = async () => {
    if (!otp || otp.length !== 4) {
      toast({
        title: "Invalid OTP",
        description: "Please enter the 4-digit verification code",
        variant: "destructive"
      });
      return;
    }

    setOtpLoading(true);
    
    setTimeout(() => {
      setIsProcessing(true);
      setShowCheckModal(false);
    }, 1000);
    
    setTimeout(() => {
      const mockScore = 785;
      setScoreData({
        score: mockScore,
        grade: mockScore >= 750 ? 'Excellent' : mockScore >= 650 ? 'Good' : 'Fair',
        factors: [
          { factor: 'Payment History', impact: 'Positive', percentage: 92 },
          { factor: 'Credit Utilization', impact: 'Positive', percentage: 28 },
          { factor: 'Credit Age', impact: 'Positive', percentage: 68 },
          { factor: 'Credit Mix', impact: 'Positive', percentage: 75 },
        ],
        suggestions: [
          'Keep your credit utilization below 30%',
          'Pay all EMIs and credit card bills on time',
          'Maintain a healthy mix of secured and unsecured credit',
        ]
      });
      
      setIsProcessing(false);
      setStep(2);
      setOtpLoading(false);
      
      toast({
        title: "CIBIL Score Retrieved",
        description: `Your credit score is ${mockScore}! Excellent credit health.`,
      });
    }, 4000);
  };

  const resetModal = () => {
    setShowCheckModal(false);
    setModalStep(1);
    setPhoneNumber("");
    setOtp("");
    setOtpSent(false);
    setOtpLoading(false);
  };

  if (!isAuthenticated) {
    navigate("/");
    return null;
  }

  const getScoreColor = (score: number) => {
    if (score >= 750) return 'from-green-500 to-emerald-600';
    if (score >= 650) return 'from-yellow-500 to-orange-600';
    return 'from-red-500 to-pink-600';
  };

  const getScoreIcon = (score: number) => {
    if (score >= 750) return <Award className="h-6 w-6" />;
    if (score >= 650) return <Target className="h-6 w-6" />;
    return <AlertCircle className="h-6 w-6" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-orange-100 to-red-50 pb-20">
      {/* Hero Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500 via-orange-600 to-red-500"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/10 to-transparent"></div>
        <div className="absolute top-0 left-0 w-96 h-96 bg-white/10 rounded-full -translate-x-48 -translate-y-48 blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-72 h-72 bg-blue-400/20 rounded-full translate-x-36 translate-y-36 blur-3xl"></div>
        
        <div className="relative z-10 pt-12 pb-6 px-6">
          <div className="flex items-center gap-4 mb-6">
            <Button
              onClick={() => navigate("/home")}
              variant="ghost"
              size="sm"
              className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-full backdrop-blur-sm"
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-white font-bold text-2xl">CIBIL Score Checker</h1>
              <p className="text-white/80 text-sm">Check your credit score for free</p>
            </div>
          </div>
          
          {/* Enhanced Feature Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/20 backdrop-blur-lg rounded-xl p-3 border border-white/30">
              <BarChart3 className="h-5 w-5 text-white mb-2" />
              <p className="text-white text-sm font-semibold">Credit Tracking</p>
              <p className="text-white/80 text-xs">Monthly monitoring</p>
            </div>
            <div className="bg-white/20 backdrop-blur-lg rounded-xl p-3 border border-white/30">
              <Shield className="h-5 w-5 text-white mb-2" />
              <p className="text-white text-sm font-semibold">Secure & Free</p>
              <p className="text-white/80 text-xs">No impact on score</p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 -mt-2 relative z-20">
        {/* Step 1: Input Details */}
        {step === 1 && (
          <div className="space-y-6">
            {/* Current Score Card */}
            <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-green-200/50 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-green-400/10 rounded-full translate-x-16 -translate-y-16 blur-3xl"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-emerald-400/10 rounded-full -translate-x-12 translate-y-12 blur-3xl"></div>
              
              <div className="relative z-10">
                <div className="text-center mb-6">
                  <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-xl border-4 border-white">
                    <Crown className="h-12 w-12 text-white" />
                  </div>
                  <p className="text-gray-600 text-lg font-medium mb-2">Your Current CIBIL Score</p>
                  <div className="text-6xl font-black text-gray-900 mb-3 tracking-tight">{lastScore.score}</div>
                  
                  <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-gradient-to-r from-green-100 to-emerald-100 border-2 border-green-300">
                    <Award className="h-5 w-5 text-green-700" />
                    <span className="text-green-800 font-bold text-lg">Excellent Credit Level</span>
                    <Badge className="bg-white text-green-700 font-semibold">Top 25%</Badge>
                  </div>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span className="text-gray-600">Last Updated: {lastScore.lastUpdated}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    <span className="text-green-600 font-semibold">+15 this month</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Check Score Button */}
            <div className="bg-white/90 backdrop-blur-xl rounded-2xl p-4 shadow-lg border-2 border-orange-200/50">
              <Button
                onClick={() => setShowCheckModal(true)}
                className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white py-4 rounded-xl font-bold shadow-[0_8px_20px_-4px_rgba(249,115,22,0.4)] hover:shadow-[0_10px_25px_-4px_rgba(249,115,22,0.5)] transform hover:scale-[1.02] transition-all duration-300 text-lg border border-orange-400/30"
                data-testid="button-check-score"
              >
                <div className="flex items-center justify-center gap-2">
                  <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                  <div>Check CIBIL Score</div>
                </div>
              </Button>
            </div>

            {/* Pro Features Section on Main Page */}
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-3">Unlock Pro Features</h3>
                <p className="text-gray-600">Transform your credit journey with powerful tools</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Loan Finder */}
                <div className="bg-white/90 backdrop-blur-lg rounded-xl p-4 shadow-lg border border-blue-200/50 hover:shadow-xl transition-all duration-300 relative">
                  <div className="absolute top-2 right-2">
                    <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-3 w-3 text-white" />
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center">
                      <Building className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm">Loan Finder</h4>
                      <p className="text-xs text-blue-600 font-semibold">Smart loan selection with 98% approval rate</p>
                    </div>
                  </div>
                  <div className="space-y-1 mb-3">
                    <p className="text-xs text-black font-medium">✓ Save up to 40% on unwanted interest</p>
                    <p className="text-xs text-black font-medium">✓ Get 2x higher loan eligibility instantly</p>
                    <p className="text-xs text-black font-medium">✓ Unlock 70% faster loan approvals</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col text-left">
                      <span className="text-sm font-bold text-green-600">💰 SAVE 70%</span>
                      <span className="text-xs text-gray-500">with unlimited usage on monthly</span>
                    </div>
                    <Button size="sm" className="text-xs bg-blue-500 hover:bg-blue-600" data-testid="button-loan-finder">
                      Try ₹15 One-time
                    </Button>
                  </div>
                </div>

                {/* MyReport Pro */}
                <div className="bg-white/90 backdrop-blur-lg rounded-xl p-4 shadow-lg border border-purple-200/50 hover:shadow-xl transition-all duration-300 relative">
                  <div className="absolute top-2 right-2">
                    <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-3 w-3 text-white" />
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center">
                      <BarChart3 className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm">MyReport Pro</h4>
                      <p className="text-xs text-purple-600 font-semibold">Boost credit score by +30 points faster</p>
                    </div>
                  </div>
                  <div className="space-y-1 mb-3">
                    <p className="text-xs text-black font-medium">✓ Track spending & cut 30% wasteful costs</p>
                    <p className="text-xs text-black font-medium">✓ Improve approval chances by 60%</p>
                    <p className="text-xs text-black font-medium">✓ Smart alerts to save 15% on late fees</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col text-left">
                      <span className="text-sm font-bold text-green-600">💰 SAVE 70%</span>
                      <span className="text-xs text-gray-500">with unlimited usage on monthly</span>
                    </div>
                    <Button size="sm" className="text-xs bg-purple-500 hover:bg-purple-600" data-testid="button-myreport-pro">
                      Try ₹15 One-time
                    </Button>
                  </div>
                </div>

                {/* MyPath Recovery */}
                <div className="bg-white/90 backdrop-blur-lg rounded-xl p-4 shadow-lg border border-green-200/50 hover:shadow-xl transition-all duration-300 relative">
                  <div className="absolute top-2 right-2">
                    <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-3 w-3 text-white" />
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                      <Target className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm">Perfect Finance</h4>
                      <p className="text-xs text-green-600 font-semibold">Pay debts 2x faster with smart planning</p>
                    </div>
                  </div>
                  <div className="space-y-1 mb-3">
                    <p className="text-xs text-black font-medium">✓ Get 0% rejection risk with tailored advice</p>
                    <p className="text-xs text-black font-medium">✓ Avoid penalties and save ₹10,000 yearly</p>
                    <p className="text-xs text-black font-medium">✓ Increase savings rate by 40% yearly</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col text-left">
                      <span className="text-sm font-bold text-green-600">💰 SAVE 70%</span>
                      <span className="text-xs text-gray-500">with unlimited usage on monthly</span>
                    </div>
                    <Button size="sm" className="text-xs bg-green-500 hover:bg-green-600" data-testid="button-mypath-recovery">
                      Try ₹15 One-time
                    </Button>
                  </div>
                </div>

                {/* Repayment Calculator */}
                <div className="bg-white/90 backdrop-blur-lg rounded-xl p-4 shadow-lg border border-orange-200/50 hover:shadow-xl transition-all duration-300 relative">
                  <div className="absolute top-2 right-2">
                    <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-3 w-3 text-white" />
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
                      <Calculator className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm">Repayment Calculator</h4>
                      <p className="text-xs text-orange-600 font-semibold">Reduce EMIs by up to 35% with better plans</p>
                    </div>
                  </div>
                  <div className="space-y-1 mb-3">
                    <p className="text-xs text-black font-medium">✓ Cut 20% extra expenses every month</p>
                    <p className="text-xs text-black font-medium">✓ Save ₹5,000+ per month on hidden charges</p>
                    <p className="text-xs text-black font-medium">✓ Manage finances smarter, save 50% more monthly</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col text-left">
                      <span className="text-sm font-bold text-green-600">💰 SAVE 70%</span>
                      <span className="text-xs text-gray-500">with unlimited usage on monthly</span>
                    </div>
                    <Button size="sm" className="text-xs bg-orange-500 hover:bg-orange-600" data-testid="button-repayment-calc">
                      Try ₹15 One-time
                    </Button>
                  </div>
                </div>

                {/* FinAdvisor */}
                <div className="bg-white/90 backdrop-blur-lg rounded-xl p-4 shadow-lg border border-pink-200/50 hover:shadow-xl transition-all duration-300 relative">
                  <div className="absolute top-2 right-2">
                    <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-3 w-3 text-white" />
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-rose-600 rounded-lg flex items-center justify-center">
                      <Brain className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm">FinAdvisor</h4>
                      <p className="text-xs text-pink-600 font-semibold">Manage finances smarter, save 50% more monthly</p>
                    </div>
                  </div>
                  <div className="space-y-1 mb-3">
                    <p className="text-xs text-black font-medium">✓ Save 20% more on insurance premiums</p>
                    <p className="text-xs text-black font-medium">✓ Secure 3x better loan offers instantly</p>
                    <p className="text-xs text-black font-medium">✓ Increase savings rate by 40% yearly</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col text-left">
                      <span className="text-sm font-bold text-green-600">💰 SAVE 70%</span>
                      <span className="text-xs text-gray-500">with unlimited usage on monthly</span>
                    </div>
                    <Button size="sm" className="text-xs bg-pink-500 hover:bg-pink-600" data-testid="button-fin-advisor">
                      Try ₹15 One-time
                    </Button>
                  </div>
                </div>

                {/* Loan Spam Detector */}
                <div className="bg-white/90 backdrop-blur-lg rounded-xl p-4 shadow-lg border border-red-200/50 hover:shadow-xl transition-all duration-300 relative">
                  <div className="absolute top-2 right-2">
                    <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-3 w-3 text-white" />
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-pink-600 rounded-lg flex items-center justify-center">
                      <Shield className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm">Loan Spam Detector</h4>
                      <p className="text-xs text-red-600 font-semibold">Avoid fraud & save 100% of your money</p>
                    </div>
                  </div>
                  <div className="space-y-1 mb-3">
                    <p className="text-xs text-black font-medium">✓ Block 95% spam loan calls automatically</p>
                    <p className="text-xs text-black font-medium">✓ Detect fake loan offers instantly</p>
                    <p className="text-xs text-black font-medium">✓ Protect personal data from fraudsters</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col text-left">
                      <span className="text-sm font-bold text-green-600">💰 SAVE 70%</span>
                      <span className="text-xs text-gray-500">with unlimited usage on monthly</span>
                    </div>
                    <Button size="sm" className="text-xs bg-red-500 hover:bg-red-600" data-testid="button-spam-detector">
                      Try ₹15 One-time
                    </Button>
                  </div>
                </div>

                {/* Learn Karo */}
                <div className="bg-white/90 backdrop-blur-lg rounded-xl p-4 shadow-lg border border-yellow-200/50 hover:shadow-xl transition-all duration-300 relative">
                  <div className="absolute top-2 right-2">
                    <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-3 w-3 text-white" />
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-lg flex items-center justify-center">
                      <BookOpen className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm">Learn Karo</h4>
                      <p className="text-xs text-yellow-600 font-semibold">Save 25% on annual card charges</p>
                    </div>
                  </div>
                  <div className="space-y-1 mb-3">
                    <p className="text-xs text-black font-medium">✓ Learn smart money management techniques</p>
                    <p className="text-xs text-black font-medium">✓ Master credit card rewards optimization</p>
                    <p className="text-xs text-black font-medium">✓ Understand loan terms to avoid traps</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col text-left">
                      <span className="text-sm font-bold text-green-600">💰 SAVE 70%</span>
                      <span className="text-xs text-gray-500">with unlimited usage on monthly</span>
                    </div>
                    <Button size="sm" className="text-xs bg-yellow-500 hover:bg-yellow-600" data-testid="button-learn-karo">
                      Try ₹15 One-time
                    </Button>
                  </div>
                </div>

                {/* Creator Connect */}
                <div className="bg-white/90 backdrop-blur-lg rounded-xl p-4 shadow-lg border border-indigo-200/50 hover:shadow-xl transition-all duration-300 relative">
                  <div className="absolute top-2 right-2">
                    <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-3 w-3 text-white" />
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                      <Users className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm">Creator Connect</h4>
                      <p className="text-xs text-indigo-600 font-semibold">Get 0% rejection risk with tailored advice</p>
                    </div>
                  </div>
                  <div className="space-y-1 mb-3">
                    <p className="text-xs text-black font-medium">✓ Expert guidance from finance professionals</p>
                    <p className="text-xs text-black font-medium">✓ Personalized solutions for your goals</p>
                    <p className="text-xs text-black font-medium">✓ Build wealth with proven strategies</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col text-left">
                      <span className="text-sm font-bold text-green-600">💰 SAVE 70%</span>
                      <span className="text-xs text-gray-500">with unlimited usage on monthly</span>
                    </div>
                    <Button size="sm" className="text-xs bg-indigo-500 hover:bg-indigo-600" data-testid="button-creator-connect">
                      Try ₹15 One-time
                    </Button>
                  </div>
                </div>
              </div>
              
              {/* Pricing Plans Section */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h4 className="text-lg font-bold text-center text-gray-900 mb-6">Complete Feature Pack</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Monthly Plan - Glassmorphic Design */}
                  <div className="relative bg-gradient-to-br from-blue-100/80 via-cyan-50/90 to-indigo-100/80 backdrop-blur-xl rounded-2xl p-8 border border-white/40 shadow-[0_8px_32px_rgba(31,38,135,0.37)] hover:shadow-[0_12px_40px_rgba(31,38,135,0.45)] transition-all duration-500 transform hover:scale-[1.02]">
                    {/* Glassmorphic overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-2xl"></div>
                    
                    {/* 3D-like thin stroke */}
                    <div className="absolute inset-0 rounded-2xl border border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"></div>
                    
                    <div className="relative z-10">
                      <div className="text-center mb-6">
                        <h5 className="text-2xl font-bold text-gray-800 mb-2">Monthly Pack</h5>
                        <p className="text-4xl font-black text-blue-600 mb-1">₹399<span className="text-lg text-gray-600">/month</span></p>
                        <p className="text-sm text-gray-700 font-semibold">All 9 Premium Features Included</p>
                      </div>
                      
                      <div className="space-y-2 mb-8">
                        <p className="text-sm text-gray-800 font-medium">✓ Loan Finder - Smart loan matching</p>
                        <p className="text-sm text-gray-800 font-medium">✓ CreditPro Report - Credit score boost</p>
                        <p className="text-sm text-gray-800 font-medium">✓ Perfect Finance - Debt recovery</p>
                        <p className="text-sm text-gray-800 font-medium">✓ Repayment Calculator - EMI optimization</p>
                        <p className="text-sm text-gray-800 font-medium">✓ FinAdvisor - AI financial coach</p>
                        <p className="text-sm text-gray-800 font-medium">✓ Loan Spam Detector - Fraud protection</p>
                        <p className="text-sm text-gray-800 font-medium">✓ Learn Karo - Financial education</p>
                        <p className="text-sm text-gray-800 font-medium">✓ Creator Connect - Expert consultations</p>
                        <p className="text-sm text-gray-800 font-medium">✓ FitFinance - Fitness rewards</p>
                      </div>
                      
                      <Button className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300" data-testid="button-monthly-plan">
                        Buy ₹299
                      </Button>
                    </div>
                  </div>
                  
                  {/* Yearly Plan - Glassmorphic Design */}
                  <div className="relative bg-gradient-to-br from-purple-100/80 via-pink-50/90 to-indigo-100/80 backdrop-blur-xl rounded-2xl p-8 border border-white/40 shadow-[0_8px_32px_rgba(139,69,19,0.37)] hover:shadow-[0_12px_40px_rgba(139,69,19,0.45)] transition-all duration-500 transform hover:scale-[1.02]">
                    {/* Best Value Badge */}
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <Badge className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2 text-sm font-bold shadow-lg">Best Value - Save 30%</Badge>
                    </div>
                    
                    {/* Glassmorphic overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-2xl"></div>
                    
                    {/* 3D-like thin stroke */}
                    <div className="absolute inset-0 rounded-2xl border border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"></div>
                    
                    <div className="relative z-10">
                      <div className="text-center mb-6">
                        <h5 className="text-2xl font-bold text-gray-800 mb-2">Yearly Pack</h5>
                        <p className="text-4xl font-black text-purple-600 mb-1">₹4999<span className="text-lg text-gray-600">/year</span></p>
                        <p className="text-sm text-gray-700 font-semibold">All 9 Premium Features Included</p>
                        <p className="text-sm text-green-600 font-bold mt-1">Save ₹1,789 (30% off monthly)</p>
                      </div>
                      
                      <div className="space-y-2 mb-8">
                        <p className="text-sm text-gray-800 font-medium">✓ Loan Finder - Smart loan matching</p>
                        <p className="text-sm text-gray-800 font-medium">✓ CreditPro Report - Credit score boost</p>
                        <p className="text-sm text-gray-800 font-medium">✓ Perfect Finance - Debt recovery</p>
                        <p className="text-sm text-gray-800 font-medium">✓ Repayment Calculator - EMI optimization</p>
                        <p className="text-sm text-gray-800 font-medium">✓ FinAdvisor - AI financial coach</p>
                        <p className="text-sm text-gray-800 font-medium">✓ Loan Spam Detector - Fraud protection</p>
                        <p className="text-sm text-gray-800 font-medium">✓ Learn Karo - Financial education</p>
                        <p className="text-sm text-gray-800 font-medium">✓ Creator Connect - Expert consultations</p>
                        <p className="text-sm text-gray-800 font-medium">✓ FitFinance - Fitness rewards</p>
                        <p className="text-sm text-gray-800 font-medium">✓ <strong>Bonus:</strong> 2 months free included</p>
                        <p className="text-sm text-gray-800 font-medium">✓ <strong>Bonus:</strong> Priority support</p>
                      </div>
                      
                      <Button className="w-full bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300" data-testid="button-yearly-plan">
                        Buy ₹3499
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Score Results with Pro Features */}
        {step === 2 && scoreData && (
          <div className="space-y-8 pb-24">
            {/* Hero Score Section */}
            <div className="bg-gradient-to-br from-white via-green-50 to-emerald-50 rounded-3xl p-8 shadow-2xl border border-green-200/60 text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-green-200/20 rounded-full translate-x-16 -translate-y-16 blur-2xl"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-emerald-200/20 rounded-full -translate-x-12 translate-y-12 blur-2xl"></div>
              
              <div className="relative z-10">
                <div className="flex justify-center mb-6">
                  <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center shadow-xl border-4 border-white">
                    <Trophy className="h-10 w-10 text-white" />
                  </div>
                </div>
                
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Your New CIBIL Score</h2>
                <div className="text-7xl font-black text-gray-900 mb-6 tracking-tight">{scoreData.score}</div>
                
                <div className={`inline-flex items-center gap-3 px-8 py-4 rounded-2xl text-lg font-bold shadow-xl border-2 ${
                  scoreData.score >= 750 ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border-green-300' :
                  scoreData.score >= 650 ? 'bg-gradient-to-r from-yellow-100 to-amber-100 text-yellow-800 border-yellow-300' :
                  'bg-gradient-to-r from-red-100 to-pink-100 text-red-800 border-red-300'
                }`}>
                  {getScoreIcon(scoreData.score)}
                  <span>Credit Level: {scoreData.grade}</span>
                  <Badge className="bg-white text-gray-700 text-sm font-semibold">(Top {scoreData.score >= 750 ? '25%' : scoreData.score >= 650 ? '50%' : '75%'})</Badge>
                </div>
              </div>
            </div>

            {/* Current Pro Features Section */}
            <div className="space-y-6">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-3">Unlock Premium Features</h3>
                <p className="text-gray-600">Accelerate your financial growth with our advanced tools</p>
              </div>

              {/* New Features Grid - Result Page */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Loan Finder */}
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-5 shadow-lg border border-blue-200 hover:shadow-xl transition-all duration-300 relative">
                  <div className="absolute top-3 right-3">
                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-white" />
                    </div>
                  </div>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg">
                      <Building className="h-7 w-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-lg font-bold text-gray-900">Loan Finder</h4>
                      <p className="text-sm text-blue-600 font-semibold">Save up to 40% on interest rates</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">Find best loan rates from 50+ lenders instantly</p>
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-sm text-green-600 font-semibold">✓ Save ₹2.5L annually</div>
                    <span className="text-lg font-bold text-blue-600">₹199/mo</span>
                  </div>
                  <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold" data-testid="button-loan-finder-result">
                    Activate Now
                  </Button>
                </div>

                {/* MyReport Pro */}
                <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-5 shadow-lg border border-purple-200 hover:shadow-xl transition-all duration-300 relative">
                  <div className="absolute top-3 right-3">
                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-white" />
                    </div>
                  </div>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg">
                      <BarChart3 className="h-7 w-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-lg font-bold text-gray-900">MyReport Pro</h4>
                      <p className="text-sm text-purple-600 font-semibold">Boost score by 20% faster</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">Advanced credit report analysis & insights</p>
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-sm text-green-600 font-semibold">✓ 75+ point improvement</div>
                    <span className="text-lg font-bold text-purple-600">₹299/mo</span>
                  </div>
                  <Button className="w-full bg-purple-500 hover:bg-purple-600 text-white font-semibold" data-testid="button-myreport-pro-result">
                    Activate Now
                  </Button>
                </div>

                {/* MyPath Recovery */}
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 shadow-lg border border-green-200 hover:shadow-xl transition-all duration-300 relative">
                  <div className="absolute top-3 right-3">
                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-white" />
                    </div>
                  </div>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg">
                      <Target className="h-7 w-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-lg font-bold text-gray-900">Perfect Finance</h4>
                      <p className="text-sm text-green-600 font-semibold">Recover credit 15% faster</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">Personalized credit recovery roadmap</p>
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-sm text-green-600 font-semibold">✓ 6-month recovery plan</div>
                    <span className="text-lg font-bold text-green-600">₹399/mo</span>
                  </div>
                  <Button className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold" data-testid="button-mypath-recovery-result">
                    Activate Now
                  </Button>
                </div>

                {/* Repayment Calculator */}
                <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-5 shadow-lg border border-orange-200 hover:shadow-xl transition-all duration-300 relative">
                  <div className="absolute top-3 right-3">
                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-white" />
                    </div>
                  </div>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center shadow-lg">
                      <Calculator className="h-7 w-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-lg font-bold text-gray-900">Repayment Calculator</h4>
                      <p className="text-sm text-orange-600 font-semibold">Save 25% on EMI burden</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">Smart EMI planning & optimization tools</p>
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-sm text-green-600 font-semibold">✓ Save ₹50K yearly</div>
                    <span className="text-lg font-bold text-orange-600">₹99/mo</span>
                  </div>
                  <Button className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold" data-testid="button-repayment-calc-result">
                    Activate Now
                  </Button>
                </div>

                {/* FinAdvisor */}
                <div className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-xl p-5 shadow-lg border border-pink-200 hover:shadow-xl transition-all duration-300 relative">
                  <div className="absolute top-3 right-3">
                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-white" />
                    </div>
                  </div>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-pink-500 to-rose-500 rounded-xl flex items-center justify-center shadow-lg">
                      <Brain className="h-7 w-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-lg font-bold text-gray-900">FinAdvisor</h4>
                      <p className="text-sm text-pink-600 font-semibold">Improve decisions by 35%</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">24/7 AI financial coaching & guidance</p>
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-sm text-green-600 font-semibold">✓ Personal AI coach</div>
                    <span className="text-lg font-bold text-pink-600">₹499/mo</span>
                  </div>
                  <Button className="w-full bg-pink-500 hover:bg-pink-600 text-white font-semibold" data-testid="button-fin-advisor-result">
                    Activate Now
                  </Button>
                </div>

                {/* Loan Spam Detector */}
                <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-5 shadow-lg border border-red-200 hover:shadow-xl transition-all duration-300 relative">
                  <div className="absolute top-3 right-3">
                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-white" />
                    </div>
                  </div>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
                      <Shield className="h-7 w-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-lg font-bold text-gray-900">Loan Spam Detector</h4>
                      <p className="text-sm text-red-600 font-semibold">Block 95% spam calls</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">AI-powered fraud detection & call blocking</p>
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-sm text-green-600 font-semibold">✓ Prevent ₹5L fraud</div>
                    <span className="text-lg font-bold text-red-600">₹149/mo</span>
                  </div>
                  <Button className="w-full bg-red-500 hover:bg-red-600 text-white font-semibold" data-testid="button-spam-detector-result">
                    Activate Now
                  </Button>
                </div>

                {/* Learn Karo */}
                <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-5 shadow-lg border border-yellow-200 hover:shadow-xl transition-all duration-300 relative">
                  <div className="absolute top-3 right-3">
                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-white" />
                    </div>
                  </div>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg">
                      <BookOpen className="h-7 w-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-lg font-bold text-gray-900">Learn Karo</h4>
                      <p className="text-sm text-yellow-600 font-semibold">Boost knowledge by 50%</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">Financial education courses & certification</p>
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-sm text-green-600 font-semibold">✓ 100+ courses included</div>
                    <span className="text-lg font-bold text-yellow-600">₹199/mo</span>
                  </div>
                  <Button className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-semibold" data-testid="button-learn-karo-result">
                    Activate Now
                  </Button>
                </div>

                {/* Creator Connect */}
                <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-5 shadow-lg border border-indigo-200 hover:shadow-xl transition-all duration-300 relative">
                  <div className="absolute top-3 right-3">
                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-white" />
                    </div>
                  </div>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg">
                      <Users className="h-7 w-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-lg font-bold text-gray-900">Creator Connect</h4>
                      <p className="text-sm text-indigo-600 font-semibold">Get expert advice</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-4">1:1 sessions with finance experts & creators</p>
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-sm text-green-600 font-semibold">✓ Top-rated experts</div>
                    <span className="text-lg font-bold text-indigo-600">₹999/session</span>
                  </div>
                  <Button className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-semibold" data-testid="button-creator-connect-result">
                    Book Session
                  </Button>
                </div>

              </div>
              
              {/* Pricing Plans Section - Result Page */}
              <div className="mt-8 pt-6 border-t border-gray-200">
                <h4 className="text-lg font-bold text-center text-gray-900 mb-6">Complete Feature Pack</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Monthly Plan - Glassmorphic Design */}
                  <div className="relative bg-gradient-to-br from-blue-100/80 via-cyan-50/90 to-indigo-100/80 backdrop-blur-xl rounded-2xl p-8 border border-white/40 shadow-[0_8px_32px_rgba(31,38,135,0.37)] hover:shadow-[0_12px_40px_rgba(31,38,135,0.45)] transition-all duration-500 transform hover:scale-[1.02]">
                    {/* Glassmorphic overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-2xl"></div>
                    
                    {/* 3D-like thin stroke */}
                    <div className="absolute inset-0 rounded-2xl border border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"></div>
                    
                    <div className="relative z-10">
                      <div className="text-center mb-6">
                        <h5 className="text-2xl font-bold text-gray-800 mb-2">Monthly Pack</h5>
                        <p className="text-4xl font-black text-blue-600 mb-1">₹399<span className="text-lg text-gray-600">/month</span></p>
                        <p className="text-sm text-gray-700 font-semibold">All 9 Premium Features Included</p>
                      </div>
                      
                      <div className="space-y-2 mb-8">
                        <p className="text-sm text-gray-800 font-medium">✓ Loan Finder - Smart loan matching</p>
                        <p className="text-sm text-gray-800 font-medium">✓ CreditPro Report - Credit score boost</p>
                        <p className="text-sm text-gray-800 font-medium">✓ Perfect Finance - Debt recovery</p>
                        <p className="text-sm text-gray-800 font-medium">✓ Repayment Calculator - EMI optimization</p>
                        <p className="text-sm text-gray-800 font-medium">✓ FinAdvisor - AI financial coach</p>
                        <p className="text-sm text-gray-800 font-medium">✓ Loan Spam Detector - Fraud protection</p>
                        <p className="text-sm text-gray-800 font-medium">✓ Learn Karo - Financial education</p>
                        <p className="text-sm text-gray-800 font-medium">✓ Creator Connect - Expert consultations</p>
                        <p className="text-sm text-gray-800 font-medium">✓ FitFinance - Fitness rewards</p>
                      </div>
                      
                      <Button className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300" data-testid="button-monthly-plan-result">
                        Buy ₹299
                      </Button>
                    </div>
                  </div>
                  
                  {/* Yearly Plan - Glassmorphic Design */}
                  <div className="relative bg-gradient-to-br from-purple-100/80 via-pink-50/90 to-indigo-100/80 backdrop-blur-xl rounded-2xl p-8 border border-white/40 shadow-[0_8px_32px_rgba(139,69,19,0.37)] hover:shadow-[0_12px_40px_rgba(139,69,19,0.45)] transition-all duration-500 transform hover:scale-[1.02]">
                    {/* Best Value Badge */}
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <Badge className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2 text-sm font-bold shadow-lg">Best Value - Save 30%</Badge>
                    </div>
                    
                    {/* Glassmorphic overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-2xl"></div>
                    
                    {/* 3D-like thin stroke */}
                    <div className="absolute inset-0 rounded-2xl border border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"></div>
                    
                    <div className="relative z-10">
                      <div className="text-center mb-6">
                        <h5 className="text-2xl font-bold text-gray-800 mb-2">Yearly Pack</h5>
                        <p className="text-4xl font-black text-purple-600 mb-1">₹4999<span className="text-lg text-gray-600">/year</span></p>
                        <p className="text-sm text-gray-700 font-semibold">All 9 Premium Features Included</p>
                        <p className="text-sm text-green-600 font-bold mt-1">Save ₹1,789 (30% off monthly)</p>
                      </div>
                      
                      <div className="space-y-2 mb-8">
                        <p className="text-sm text-gray-800 font-medium">✓ Loan Finder - Smart loan matching</p>
                        <p className="text-sm text-gray-800 font-medium">✓ CreditPro Report - Credit score boost</p>
                        <p className="text-sm text-gray-800 font-medium">✓ Perfect Finance - Debt recovery</p>
                        <p className="text-sm text-gray-800 font-medium">✓ Repayment Calculator - EMI optimization</p>
                        <p className="text-sm text-gray-800 font-medium">✓ FinAdvisor - AI financial coach</p>
                        <p className="text-sm text-gray-800 font-medium">✓ Loan Spam Detector - Fraud protection</p>
                        <p className="text-sm text-gray-800 font-medium">✓ Learn Karo - Financial education</p>
                        <p className="text-sm text-gray-800 font-medium">✓ Creator Connect - Expert consultations</p>
                        <p className="text-sm text-gray-800 font-medium">✓ FitFinance - Fitness rewards</p>
                        <p className="text-sm text-gray-800 font-medium">✓ <strong>Bonus:</strong> 2 months free included</p>
                        <p className="text-sm text-gray-800 font-medium">✓ <strong>Bonus:</strong> Priority support</p>
                      </div>
                      
                      <Button className="w-full bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300" data-testid="button-yearly-plan-result">
                        Buy ₹3499
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-4 mt-8">
              <Button
                onClick={() => navigate("/incred-loans")}
                className="py-4 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold shadow-lg transition-all duration-300 transform hover:scale-[1.02]"
                data-testid="button-explore-loans"
              >
                <CreditCard className="h-5 w-5 mr-2" />
                Explore Loans
              </Button>
              
              <Button
                onClick={() => setStep(1)}
                variant="outline"
                className="py-4 rounded-xl border-2 border-gray-300 text-gray-700 hover:bg-gray-50 font-bold transition-all duration-300"
                data-testid="button-check-again"
              >
                <TrendingUp className="h-5 w-5 mr-2" />
                Check Again
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Overlay Modal for CIBIL Check */}
      {showCheckModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300"
            onClick={resetModal}
          />
          
          {/* Sliding Modal from Bottom */}
          <div className={`
            relative bg-white rounded-t-3xl w-full max-w-md mx-4 shadow-2xl border-t-4 border-orange-500
            transform transition-all duration-500 ease-out
            ${showCheckModal ? 'translate-y-0 opacity-100 animate-in slide-in-from-bottom-full' : 'translate-y-full opacity-0'}
          `}>
            <div className="p-8 pb-10">
              {/* Header with close button */}
              <div className="flex items-center justify-between mb-6">
                <div className="text-center flex-1">
                  <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-xl animate-pulse">
                    {modalStep === 1 ? (
                      <Phone className="h-8 w-8 text-white" />
                    ) : (
                      <KeyRound className="h-8 w-8 text-white" />
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-1">
                    {modalStep === 1 ? "Enter Mobile Number" : "Enter OTP"}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    {modalStep === 1 
                      ? "Get your free CIBIL score instantly" 
                      : `Code sent to +91 ${phoneNumber}`
                    }
                  </p>
                </div>
                <Button
                  onClick={resetModal}
                  variant="ghost"
                  size="sm"
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {modalStep === 1 ? (
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="phone" className="text-sm font-semibold text-gray-800 mb-2 block">Mobile Number</Label>
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-medium">+91</div>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="9876543210"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value.replace(/[^0-9]/g, '').slice(0, 10))}
                        className="pl-12 py-4 text-lg font-medium border-2 border-gray-200 focus:border-orange-500 rounded-xl transition-all duration-200"
                        data-testid="input-phone"
                        maxLength={10}
                      />
                    </div>
                  </div>
                  <Button
                    onClick={handleSendOtp}
                    disabled={otpLoading || phoneNumber.length !== 10}
                    className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold py-4 rounded-xl text-lg shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    data-testid="button-send-otp"
                  >
                    {otpLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Sending OTP...
                      </div>
                    ) : (
                      "Send OTP"
                    )}
                  </Button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="otp" className="text-sm font-semibold text-gray-800 mb-2 block">Verification Code</Label>
                    <div className="flex gap-3 justify-center">
                      {[0, 1, 2, 3].map((index) => (
                        <Input
                          key={index}
                          type="text"
                          maxLength={1}
                          value={otp[index] || ''}
                          onChange={(e) => {
                            const newOtp = otp.split('');
                            newOtp[index] = e.target.value.replace(/[^0-9]/g, '');
                            setOtp(newOtp.join(''));
                            
                            // Auto-focus next input
                            if (e.target.value && index < 3) {
                              const nextInput = document.querySelector(`[data-otp-index="${index + 1}"]`) as HTMLInputElement;
                              nextInput?.focus();
                            }
                          }}
                          onKeyDown={(e) => {
                            // Handle backspace to go to previous input
                            if (e.key === 'Backspace' && !otp[index] && index > 0) {
                              const prevInput = document.querySelector(`[data-otp-index="${index - 1}"]`) as HTMLInputElement;
                              prevInput?.focus();
                            }
                          }}
                          className="w-14 h-14 text-center text-2xl font-bold border-2 border-gray-200 focus:border-green-500 rounded-xl transition-all duration-200"
                          data-otp-index={index}
                        />
                      ))}
                    </div>
                  </div>
                  <Button
                    onClick={handleVerifyOtp}
                    disabled={otpLoading || otp.length !== 4}
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold py-4 rounded-xl text-lg shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    data-testid="button-verify-otp"
                  >
                    {otpLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Verifying...
                      </div>
                    ) : (
                      "Verify & Get Score"
                    )}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Processing Overlay with Animations */}
      {isProcessing && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl p-12 shadow-2xl text-center max-w-sm mx-4 animate-in zoom-in duration-500">
            {/* Animated Score Icon */}
            <div className="relative w-24 h-24 mx-auto mb-6">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center animate-spin-slow">
                <BarChart3 className="h-12 w-12 text-white" />
              </div>
              <div className="absolute inset-0 border-4 border-orange-200 rounded-full animate-ping"></div>
              <div className="absolute inset-0 border-2 border-orange-300 rounded-full animate-pulse"></div>
            </div>
            
            <h3 className="text-2xl font-bold text-gray-900 mb-3 animate-pulse">Analyzing Credit Profile</h3>
            <div className="space-y-2 mb-6">
              <p className="text-gray-600 text-sm animate-in slide-in-from-left delay-500">🔍 Scanning credit history...</p>
              <p className="text-gray-600 text-sm animate-in slide-in-from-left delay-700">📊 Calculating score factors...</p>
              <p className="text-gray-600 text-sm animate-in slide-in-from-left delay-1000">✨ Generating insights...</p>
            </div>
            
            {/* Enhanced Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-3 mb-4 overflow-hidden">
              <div className="bg-gradient-to-r from-orange-500 via-red-500 to-orange-600 h-3 rounded-full animate-pulse transition-all duration-1000 shadow-lg" 
                   style={{
                     width: '85%',
                     background: 'linear-gradient(45deg, #f97316, #ef4444, #f97316)',
                     backgroundSize: '200% 200%',
                     animation: 'gradient-shift 2s ease infinite, progress-fill 3s ease-out'
                   }}>
              </div>
            </div>
            
            <p className="text-xs text-gray-500 animate-pulse">This may take a few seconds...</p>
            
            {/* Floating particles animation */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-2 h-2 bg-orange-400 rounded-full opacity-60 animate-float"
                  style={{
                    left: `${Math.random() * 100}%`,
                    animationDelay: `${i * 0.5}s`,
                    animationDuration: `${3 + Math.random() * 2}s`
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}