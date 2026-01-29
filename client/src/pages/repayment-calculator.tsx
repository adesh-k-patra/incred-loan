import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { getAuthHeaders } from "@/lib/auth";
import { BottomNavigation } from "@/components/ui/bottom-navigation";
import { GlassmorphicCard } from "@/components/ui/glassmorphic-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { 
  ArrowLeft,
  Calculator,
  TrendingUp,
  TrendingDown,
  Calendar,
  DollarSign,
  Target,
  PieChart,
  BarChart3,
  LineChart,
  CheckCircle,
  AlertTriangle,
  Download,
  Share2,
  Clock,
  Zap,
  Plus,
  Minus,
  Filter,
  Settings,
  Percent,
  CreditCard,
  Eye,
  EyeOff
} from "lucide-react";

interface LoanData {
  id: string;
  name: string;
  lenderName: string;
  outstandingAmount: number;
  principalAmount: number;
  interestRate: number;
  currentEmi: number;
  remainingTenure: number;
  totalTenure: number;
  loanType: string;
  selected: boolean;
}

interface RepaymentResult {
  monthsToRepay: number;
  totalInterestPaid: number;
  totalAmountPaid: number;
  monthlySavings: number;
  interestSaved: number;
  payoffDate: string;
  paymentSchedule: PaymentDetail[];
}

interface PaymentDetail {
  month: number;
  emiAmount: number;
  principalPayment: number;
  interestPayment: number;
  remainingBalance: number;
  cumulativeInterest: number;
}

interface MultiLoanResult {
  totalMonthsToRepay: number;
  totalInterestPaid: number;
  totalAmountPaid: number;
  totalInterestSaved: number;
  payoffSequence: LoanPayoffDetail[];
}

interface LoanPayoffDetail {
  loanId: string;
  loanName: string;
  payoffMonth: number;
  totalInterestPaid: number;
  interestSaved: number;
}

interface AggregateKPIs {
  totalOutstanding: number;
  totalCurrentEMI: number;
  averageInterestRate: number;
  totalInterestPaid: number;
  highestLoanAmount: number;
  lowestLoanAmount: number;
  longestTenure: number;
  shortestTenure: number;
  onTimePaymentRate: number;
}

export default function RepaymentCalculator() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, navigate] = useLocation();
  
  // State management
  const [selectedTab, setSelectedTab] = useState("single");
  const [selectedLoan, setSelectedLoan] = useState<string>("");
  const [loans, setLoans] = useState<LoanData[]>([]);
  const [multiLoanStrategy, setMultiLoanStrategy] = useState<'snowball' | 'avalanche' | 'custom'>('avalanche');
  const [extraPayment, setExtraPayment] = useState(0);
  const [oneTimePrepayment, setOneTimePrepayment] = useState(0);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  // Fetch user's actual loans
  const { data: userLoans, isLoading: loansLoading } = useQuery({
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

  // Initialize loans data
  useEffect(() => {
    if (userLoans && userLoans.length > 0) {
      const formattedLoans: LoanData[] = userLoans.map((loan: any) => ({
        id: loan.id,
        name: loan.loanType || "Personal Loan",
        lenderName: loan.lenderName || "Bank",
        outstandingAmount: loan.principalAmount - (loan.paidAmount || 0),
        principalAmount: loan.principalAmount,
        interestRate: loan.interestRate,
        currentEmi: loan.emiAmount,
        remainingTenure: loan.tenure - (loan.paidInstallments || 0),
        totalTenure: loan.tenure,
        loanType: loan.loanType || "personal",
        selected: true
      }));
      setLoans(formattedLoans);
      if (formattedLoans.length > 0 && !selectedLoan) {
        setSelectedLoan(formattedLoans[0].id);
      }
    } else {
      // Mock data for demo
      const mockLoans: LoanData[] = [
        {
          id: "1",
          name: "Personal Loan",
          lenderName: "HDFC Bank",
          outstandingAmount: 850000,
          principalAmount: 1000000,
          interestRate: 12.5,
          currentEmi: 18500,
          remainingTenure: 36,
          totalTenure: 48,
          loanType: "personal",
          selected: true
        },
        {
          id: "2", 
          name: "Home Loan",
          lenderName: "SBI",
          outstandingAmount: 3200000,
          principalAmount: 4000000,
          interestRate: 8.75,
          currentEmi: 35000,
          remainingTenure: 180,
          totalTenure: 240,
          loanType: "home",
          selected: true
        },
        {
          id: "3",
          name: "Car Loan", 
          lenderName: "ICICI Bank",
          outstandingAmount: 450000,
          principalAmount: 600000,
          interestRate: 9.25,
          currentEmi: 15200,
          remainingTenure: 24,
          totalTenure: 36,
          loanType: "auto",
          selected: true
        }
      ];
      setLoans(mockLoans);
      if (!selectedLoan) {
        setSelectedLoan(mockLoans[0].id);
      }
    }
  }, [userLoans, selectedLoan]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, isLoading, navigate]);

  // Calculation Functions
  const calculateSingleLoanRepayment = (loan: LoanData, extraMonthlyPayment: number = 0, prepayment: number = 0): RepaymentResult => {
    const monthlyRate = loan.interestRate / 100 / 12;
    let balance = loan.outstandingAmount - prepayment;
    let months = 0;
    let totalInterest = 0;
    const paymentSchedule: PaymentDetail[] = [];
    const totalPayment = loan.currentEmi + extraMonthlyPayment;
    
    while (balance > 0 && months < 600) { // Max 50 years
      const interestPayment = balance * monthlyRate;
      const principalPayment = Math.min(totalPayment - interestPayment, balance);
      
      if (principalPayment <= 0) break;
      
      totalInterest += interestPayment;
      balance -= principalPayment;
      months++;
      
      paymentSchedule.push({
        month: months,
        emiAmount: totalPayment,
        principalPayment,
        interestPayment,
        remainingBalance: Math.max(0, balance),
        cumulativeInterest: totalInterest
      });
    }
    
    const originalMonths = loan.remainingTenure;
    const originalInterest = (loan.currentEmi * originalMonths) - loan.outstandingAmount;
    
    return {
      monthsToRepay: months,
      totalInterestPaid: totalInterest,
      totalAmountPaid: loan.outstandingAmount + totalInterest - prepayment,
      monthlySavings: extraMonthlyPayment,
      interestSaved: Math.max(0, originalInterest - totalInterest),
      payoffDate: new Date(Date.now() + months * 30 * 24 * 60 * 60 * 1000).toLocaleDateString(),
      paymentSchedule
    };
  };

  const calculateMultiLoanStrategy = (selectedLoans: LoanData[], strategy: 'snowball' | 'avalanche' | 'custom', extraPayment: number): MultiLoanResult => {
    const activeLoans = [...selectedLoans];
    let remainingLoans = activeLoans.map(loan => ({ ...loan }));
    const payoffSequence: LoanPayoffDetail[] = [];
    
    let totalMonths = 0;
    let totalInterestPaid = 0;
    let totalOriginalInterest = 0;
    
    // Calculate original interest for all loans
    remainingLoans.forEach(loan => {
      totalOriginalInterest += (loan.currentEmi * loan.remainingTenure) - loan.outstandingAmount;
    });
    
    while (remainingLoans.length > 0 && totalMonths < 600) {
      totalMonths++;
      let availableExtraPayment = extraPayment;
      
      // Sort loans based on strategy
      if (strategy === 'snowball') {
        remainingLoans.sort((a, b) => a.outstandingAmount - b.outstandingAmount);
      } else if (strategy === 'avalanche') {
        remainingLoans.sort((a, b) => b.interestRate - a.interestRate);
      }
      
      // Pay minimum on all loans
      remainingLoans.forEach(loan => {
        const monthlyRate = loan.interestRate / 100 / 12;
        const interestPayment = loan.outstandingAmount * monthlyRate;
        const principalPayment = Math.min(loan.currentEmi - interestPayment, loan.outstandingAmount);
        
        loan.outstandingAmount -= principalPayment;
        totalInterestPaid += interestPayment;
      });
      
      // Apply extra payment to first loan (based on strategy)
      if (availableExtraPayment > 0 && remainingLoans.length > 0) {
        const targetLoan = remainingLoans[0];
        const extraPrincipal = Math.min(availableExtraPayment, targetLoan.outstandingAmount);
        targetLoan.outstandingAmount -= extraPrincipal;
      }
      
      // Remove paid off loans
      remainingLoans = remainingLoans.filter(loan => {
        if (loan.outstandingAmount <= 0) {
          payoffSequence.push({
            loanId: loan.id,
            loanName: loan.name,
            payoffMonth: totalMonths,
            totalInterestPaid: 0,
            interestSaved: 0
          });
          return false;
        }
        return true;
      });
    }
    
    return {
      totalMonthsToRepay: totalMonths,
      totalInterestPaid,
      totalAmountPaid: selectedLoans.reduce((sum, loan) => sum + loan.outstandingAmount, 0) + totalInterestPaid,
      totalInterestSaved: Math.max(0, totalOriginalInterest - totalInterestPaid),
      payoffSequence
    };
  };

  const calculateAggregateKPIs = (selectedLoans: LoanData[]): AggregateKPIs => {
    if (selectedLoans.length === 0) {
      return {
        totalOutstanding: 0,
        totalCurrentEMI: 0,
        averageInterestRate: 0,
        totalInterestPaid: 0,
        highestLoanAmount: 0,
        lowestLoanAmount: 0,
        longestTenure: 0,
        shortestTenure: 0,
        onTimePaymentRate: 98.5
      };
    }
    
    const outstandingAmounts = selectedLoans.map(loan => loan.outstandingAmount);
    const tenures = selectedLoans.map(loan => loan.remainingTenure);
    
    return {
      totalOutstanding: selectedLoans.reduce((sum, loan) => sum + loan.outstandingAmount, 0),
      totalCurrentEMI: selectedLoans.reduce((sum, loan) => sum + loan.currentEmi, 0),
      averageInterestRate: selectedLoans.reduce((sum, loan) => sum + loan.interestRate, 0) / selectedLoans.length,
      totalInterestPaid: selectedLoans.reduce((sum, loan) => sum + (loan.currentEmi * loan.remainingTenure - loan.outstandingAmount), 0),
      highestLoanAmount: Math.max(...outstandingAmounts),
      lowestLoanAmount: Math.min(...outstandingAmounts),
      longestTenure: Math.max(...tenures),
      shortestTenure: Math.min(...tenures),
      onTimePaymentRate: 98.5
    };
  };

  // Get calculations for current state
  const selectedLoanData = loans.find(loan => loan.id === selectedLoan);
  const selectedMultiLoans = loans.filter(loan => loan.selected);
  const singleLoanResult = selectedLoanData ? calculateSingleLoanRepayment(selectedLoanData, extraPayment, oneTimePrepayment) : null;
  const multiLoanResult = selectedMultiLoans.length > 0 ? calculateMultiLoanStrategy(selectedMultiLoans, multiLoanStrategy, extraPayment) : null;
  const aggregateKPIs = calculateAggregateKPIs(selectedMultiLoans);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (isLoading || loansLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading calculator...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-amber-600 pt-12 pb-8 px-6">
        <div className="flex items-center justify-between mb-6">
          <Button
            onClick={() => navigate("/pro-tools")}
            variant="ghost"
            className="text-white hover:bg-white/20 rounded-full"
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              className="text-white hover:bg-white/20 rounded-full"
              data-testid="button-export"
            >
              <Download className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              className="text-white hover:bg-white/20 rounded-full"
              data-testid="button-share"
            >
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="text-center">
          <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-2 mb-4">
            <Calculator className="h-5 w-5 text-white" />
            <span className="text-white font-medium">Advanced Repayment Calculator</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Smart Loan Management</h1>
          <p className="text-white/90">Optimize repayments, compare strategies, and save on interest</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6 -mt-6 max-w-7xl mx-auto">
        {/* KPI Dashboard */}
        <GlassmorphicCard hover={true} className="bg-white/90 backdrop-blur-lg border-2 border-white/30 shadow-2xl drop-shadow-md mb-8">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-800">Portfolio Overview</h3>
              <Badge className="bg-blue-100 text-blue-800">
                <TrendingUp className="h-3 w-3 mr-1" />
                {aggregateKPIs.onTimePaymentRate}% On-Time
              </Badge>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-400 to-cyan-500 rounded-xl blur opacity-20 group-hover:opacity-40 transition duration-300"></div>
                <div className="relative text-center p-4 bg-white/60 backdrop-blur-xl rounded-xl border-2 border-blue-200/70 shadow-xl drop-shadow-sm">
                  <div className="text-2xl font-bold text-blue-600 mb-1">{formatCurrency(aggregateKPIs.totalOutstanding)}</div>
                  <div className="text-sm text-gray-700 font-medium">Total Outstanding</div>
                </div>
              </div>
              
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-green-400 to-emerald-500 rounded-xl blur opacity-20 group-hover:opacity-40 transition duration-300"></div>
                <div className="relative text-center p-4 bg-white/60 backdrop-blur-xl rounded-xl border-2 border-green-200/70 shadow-xl drop-shadow-sm">
                  <div className="text-2xl font-bold text-green-600 mb-1">{formatCurrency(aggregateKPIs.totalCurrentEMI)}</div>
                  <div className="text-sm text-gray-700 font-medium">Monthly EMI</div>
                </div>
              </div>
              
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-400 to-pink-500 rounded-xl blur opacity-20 group-hover:opacity-40 transition duration-300"></div>
                <div className="relative text-center p-4 bg-white/60 backdrop-blur-xl rounded-xl border-2 border-purple-200/70 shadow-xl drop-shadow-sm">
                  <div className="text-2xl font-bold text-purple-600 mb-1">{aggregateKPIs.averageInterestRate.toFixed(1)}%</div>
                  <div className="text-sm text-gray-700 font-medium">Avg Interest Rate</div>
                </div>
              </div>
              
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl blur opacity-20 group-hover:opacity-40 transition duration-300"></div>
                <div className="relative text-center p-4 bg-white/60 backdrop-blur-xl rounded-xl border-2 border-yellow-200/70 shadow-xl drop-shadow-sm">
                  <div className="text-2xl font-bold text-yellow-600 mb-1">{formatCurrency(aggregateKPIs.totalInterestPaid)}</div>
                  <div className="text-sm text-gray-700 font-medium">Total Interest</div>
                </div>
              </div>
            </div>

            {/* Additional KPIs */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-bold text-gray-800">{formatCurrency(aggregateKPIs.highestLoanAmount)}</div>
                <div className="text-xs text-gray-600">Highest Loan</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-bold text-gray-800">{formatCurrency(aggregateKPIs.lowestLoanAmount)}</div>
                <div className="text-xs text-gray-600">Lowest Loan</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-bold text-gray-800">{aggregateKPIs.longestTenure}</div>
                <div className="text-xs text-gray-600">Longest Tenure</div>
              </div>
              <div className="text-center p-3 bg-gray-50 rounded-lg">
                <div className="text-lg font-bold text-gray-800">{aggregateKPIs.shortestTenure}</div>
                <div className="text-xs text-gray-600">Shortest Tenure</div>
              </div>
            </div>
          </div>
        </GlassmorphicCard>

        {/* Main Calculator Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
          <div className="bg-white/90 backdrop-blur-lg rounded-2xl p-2 mb-8 border-2 border-white/30 shadow-2xl drop-shadow-md">
            <TabsList className="grid w-full grid-cols-2 bg-transparent">
              <TabsTrigger 
                value="single" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-indigo-500 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:drop-shadow-sm rounded-xl"
                data-testid="tab-single-loan"
              >
                <CreditCard className="h-4 w-4 mr-2" />
                Single Loan
              </TabsTrigger>
              <TabsTrigger 
                value="multiple" 
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-indigo-500 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:drop-shadow-sm rounded-xl"
                data-testid="tab-multiple-loans"
              >
                <BarChart3 className="h-4 w-4 mr-2" />
                Multiple Loans
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Single Loan Tab */}
          <TabsContent value="single" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Loan Selection & Inputs */}
              <GlassmorphicCard hover={true} className="bg-white/85 backdrop-blur-lg border-2 border-blue-200/30 shadow-xl drop-shadow-md">
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Loan Selection</h3>
                  
                  {/* Loan Selection */}
                  <div className="mb-6">
                    <Label className="text-sm font-medium text-gray-700">Select Loan</Label>
                    <div className="mt-2 space-y-2">
                      {loans.map((loan) => (
                        <div
                          key={loan.id}
                          onClick={() => setSelectedLoan(loan.id)}
                          className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                            selectedLoan === loan.id
                              ? "border-orange-500 bg-orange-50 shadow-lg"
                              : "border-gray-200 hover:border-orange-300"
                          }`}
                          data-testid={`loan-option-${loan.id}`}
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-semibold text-gray-800">{loan.name}</h4>
                              <p className="text-sm text-gray-600">{loan.lenderName}</p>
                              <p className="text-xs text-gray-500">{loan.interestRate}% APR</p>
                            </div>
                            <div className="text-right">
                              <div className="font-bold text-gray-800">{formatCurrency(loan.outstandingAmount)}</div>
                              <div className="text-xs text-gray-500">Outstanding</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Extra Payment Input */}
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm font-medium text-gray-700">Extra Monthly Payment</Label>
                      <div className="mt-2">
                        <Input
                          type="number"
                          value={extraPayment}
                          onChange={(e) => setExtraPayment(Number(e.target.value))}
                          placeholder="Enter amount"
                          className="w-full"
                          data-testid="input-extra-payment"
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-sm font-medium text-gray-700">One-time Prepayment</Label>
                      <div className="mt-2">
                        <Input
                          type="number"
                          value={oneTimePrepayment}
                          onChange={(e) => setOneTimePrepayment(Number(e.target.value))}
                          placeholder="Enter amount"
                          className="w-full"
                          data-testid="input-prepayment"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </GlassmorphicCard>

              {/* Results */}
              {singleLoanResult && (
                <GlassmorphicCard hover={true} className="bg-white/85 backdrop-blur-lg border-2 border-blue-200/30 shadow-xl drop-shadow-md">
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-4">Repayment Projection</h3>
                    
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl border border-orange-200/40 shadow-sm drop-shadow-sm">
                          <div className="text-2xl font-bold text-orange-600">{singleLoanResult.monthsToRepay}</div>
                          <div className="text-sm text-gray-600">Months to Payoff</div>
                        </div>
                        <div className="p-4 bg-gradient-to-br from-amber-50 to-yellow-50 rounded-xl border border-amber-200/40 shadow-sm drop-shadow-sm">
                          <div className="text-2xl font-bold text-amber-600">{formatCurrency(singleLoanResult.interestSaved)}</div>
                          <div className="text-sm text-gray-600">Interest Saved</div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Total Interest:</span>
                          <span className="font-bold">{formatCurrency(singleLoanResult.totalInterestPaid)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Total Amount:</span>
                          <span className="font-bold">{formatCurrency(singleLoanResult.totalAmountPaid)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Payoff Date:</span>
                          <span className="font-bold">{singleLoanResult.payoffDate}</span>
                        </div>
                      </div>

                      <Button 
                        variant="outline" 
                        className="w-full mt-4"
                        onClick={() => setShowDetails(!showDetails)}
                        data-testid="button-toggle-details"
                      >
                        {showDetails ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                        {showDetails ? 'Hide Details' : 'Show Payment Schedule'}
                      </Button>
                    </div>
                  </div>
                </GlassmorphicCard>
              )}
            </div>

            {/* Payment Schedule Details */}
            {showDetails && singleLoanResult && (
              <GlassmorphicCard hover={true} className="bg-white/85 backdrop-blur-lg border-2 border-blue-200/30 shadow-xl drop-shadow-md">
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Payment Schedule</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="p-3 text-left">Month</th>
                          <th className="p-3 text-left">EMI</th>
                          <th className="p-3 text-left">Principal</th>
                          <th className="p-3 text-left">Interest</th>
                          <th className="p-3 text-left">Balance</th>
                        </tr>
                      </thead>
                      <tbody>
                        {singleLoanResult.paymentSchedule.slice(0, 12).map((payment) => (
                          <tr key={payment.month} className="border-b border-gray-100">
                            <td className="p-3">{payment.month}</td>
                            <td className="p-3">{formatCurrency(payment.emiAmount)}</td>
                            <td className="p-3">{formatCurrency(payment.principalPayment)}</td>
                            <td className="p-3">{formatCurrency(payment.interestPayment)}</td>
                            <td className="p-3">{formatCurrency(payment.remainingBalance)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {singleLoanResult.paymentSchedule.length > 12 && (
                      <p className="text-sm text-gray-500 mt-4 text-center">
                        Showing first 12 months. {singleLoanResult.paymentSchedule.length - 12} more payments...
                      </p>
                    )}
                  </div>
                </div>
              </GlassmorphicCard>
            )}
          </TabsContent>

          {/* Multiple Loans Tab */}
          <TabsContent value="multiple" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Strategy Selection */}
              <GlassmorphicCard hover={true} className="bg-white/85 backdrop-blur-lg border-2 border-blue-200/30 shadow-xl drop-shadow-md">
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">Repayment Strategy</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm font-medium text-gray-700">Strategy</Label>
                      <Select value={multiLoanStrategy} onValueChange={(value: any) => setMultiLoanStrategy(value)}>
                        <SelectTrigger className="w-full mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="avalanche">
                            Avalanche (Highest Interest First)
                          </SelectItem>
                          <SelectItem value="snowball">
                            Snowball (Smallest Balance First)
                          </SelectItem>
                          <SelectItem value="custom">
                            Custom Priority
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-sm font-medium text-gray-700">Extra Monthly Payment</Label>
                      <Input
                        type="number"
                        value={extraPayment}
                        onChange={(e) => setExtraPayment(Number(e.target.value))}
                        placeholder="Enter amount"
                        className="w-full mt-2"
                        data-testid="input-multi-extra-payment"
                      />
                    </div>
                  </div>

                  {/* Loan Selection */}
                  <div className="mt-6">
                    <Label className="text-sm font-medium text-gray-700">Select Loans to Include</Label>
                    <div className="mt-2 space-y-2">
                      {loans.map((loan) => (
                        <div
                          key={loan.id}
                          className="flex items-center justify-between p-3 rounded-lg border border-gray-200"
                        >
                          <div className="flex items-center gap-3">
                            <Switch
                              checked={loan.selected}
                              onCheckedChange={(checked) => {
                                setLoans(loans.map(l => 
                                  l.id === loan.id ? { ...l, selected: checked } : l
                                ));
                              }}
                              data-testid={`switch-loan-${loan.id}`}
                            />
                            <div>
                              <div className="font-medium text-gray-800">{loan.name}</div>
                              <div className="text-xs text-gray-500">{loan.lenderName}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-gray-800">{formatCurrency(loan.outstandingAmount)}</div>
                            <div className="text-xs text-gray-500">{loan.interestRate}%</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </GlassmorphicCard>

              {/* Multi-Loan Results */}
              {multiLoanResult && (
                <GlassmorphicCard hover={true} className="bg-white/85 backdrop-blur-lg border-2 border-blue-200/30 shadow-xl drop-shadow-md">
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-800 mb-4">Strategy Results</h3>
                    
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl border border-orange-200/40 shadow-sm drop-shadow-sm">
                          <div className="text-2xl font-bold text-orange-600">{multiLoanResult.totalMonthsToRepay}</div>
                          <div className="text-sm text-gray-600">Total Months</div>
                        </div>
                        <div className="p-4 bg-gradient-to-br from-amber-50 to-yellow-50 rounded-xl border border-amber-200/40 shadow-sm drop-shadow-sm">
                          <div className="text-2xl font-bold text-amber-600">{formatCurrency(multiLoanResult.totalInterestSaved)}</div>
                          <div className="text-sm text-gray-600">Interest Saved</div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Total Interest:</span>
                          <span className="font-bold">{formatCurrency(multiLoanResult.totalInterestPaid)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Total Amount:</span>
                          <span className="font-bold">{formatCurrency(multiLoanResult.totalAmountPaid)}</span>
                        </div>
                      </div>

                      {/* Payoff Sequence */}
                      <div className="mt-6">
                        <h4 className="font-semibold text-gray-800 mb-3">Payoff Sequence</h4>
                        <div className="space-y-2">
                          {multiLoanResult.payoffSequence.map((payoff, index) => (
                            <div key={payoff.loanId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                              <div className="flex items-center gap-3">
                                <div className="w-6 h-6 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-xs font-bold border border-orange-200 shadow-sm">
                                  {index + 1}
                                </div>
                                <span className="font-medium text-gray-800">{payoff.loanName}</span>
                              </div>
                              <span className="text-sm text-gray-600">Month {payoff.payoffMonth}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </GlassmorphicCard>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <BottomNavigation />
    </div>
  );
}