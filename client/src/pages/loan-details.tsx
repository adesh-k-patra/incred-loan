import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { LoanApplication } from "@shared/schema";
import { getAuthHeaders } from "@/lib/auth";
import { 
  ArrowLeft, 
  Calendar,
  CreditCard,
  CheckCircle,
  Clock,
  AlertCircle,
  TrendingUp,
  DollarSign,
  FileText,
  Download
} from "lucide-react";

export default function LoanDetails() {
  const [, navigate] = useLocation();
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  
  // Get loan ID from URL params
  const loanId = new URLSearchParams(window.location.search).get("id");
  
  // Fetch loan details
  const { data: loan, isLoading } = useQuery<LoanApplication>({
    queryKey: ["/api/loans", loanId],
    enabled: !!loanId,
  });

  const { data: emiPayments = [] } = useQuery({
    queryKey: ["/api/emi-payments", loanId],
    enabled: !!loanId && loan?.status === "active",
  });

  if (!loanId) {
    navigate("/my-loans");
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-orange-200 rounded-lg w-1/3"></div>
          <div className="h-48 bg-orange-200 rounded-xl"></div>
          <div className="h-32 bg-orange-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (!loan) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100 p-6">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-800">Loan not found</h2>
          <Button onClick={() => navigate("/my-loans")} className="mt-4">
            Back to My Loans
          </Button>
        </div>
      </div>
    );
  }

  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === "string" ? parseFloat(amount) : amount;
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(num);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active": return CheckCircle;
      case "pending": return Clock;
      case "approved": return CheckCircle;
      case "completed": return CheckCircle;
      case "rejected": return AlertCircle;
      default: return Clock;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800 border-green-200";
      case "pending": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "approved": return "bg-blue-100 text-blue-800 border-blue-200";
      case "completed": return "bg-gray-100 text-gray-800 border-gray-200";
      case "rejected": return "bg-red-100 text-red-800 border-red-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const StatusIcon = getStatusIcon(loan.status);
  const totalPaid = parseFloat(loan.totalPaid || "0");
  const totalAmount = parseFloat(loan.amount);
  const progressPercentage = totalAmount > 0 ? (totalPaid / totalAmount) * 100 : 0;

  // Generate sample EMI calendar data
  const generateEmiCalendar = () => {
    const calendar = [];
    const startDate = new Date(loan.createdAt || new Date());
    const tenure = loan.tenure;
    
    for (let i = 0; i < tenure; i++) {
      const emiDate = new Date(startDate);
      emiDate.setMonth(emiDate.getMonth() + i + 1);
      emiDate.setDate(15); // EMI due on 15th of each month
      
      const isPaid = i < Math.floor((totalPaid / parseFloat(loan.emi)) * 1.2); // Add some variation
      const isOverdue = emiDate < new Date() && !isPaid;
      const isUpcoming = emiDate > new Date();
      
      calendar.push({
        date: emiDate,
        amount: parseFloat(loan.emi),
        status: isPaid ? 'paid' : isOverdue ? 'overdue' : 'upcoming',
        emiNumber: i + 1
      });
    }
    
    return calendar;
  };

  const emiCalendar = generateEmiCalendar();
  const currentMonthEmis = emiCalendar.filter(emi => 
    emi.date.getMonth() === selectedMonth && emi.date.getFullYear() === selectedYear
  );

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-orange-100">
      {/* Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-600 via-orange-700 to-red-600"></div>
        <div className="relative z-10 pt-12 pb-8 px-6">
          <div className="flex items-center gap-4 mb-6">
            <Button
              onClick={() => navigate("/my-loans")}
              variant="ghost"
              size="sm"
              className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-full backdrop-blur-sm"
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-white font-bold text-2xl">Loan Details</h1>
              <p className="text-white/80 text-sm">{loan.applicationNumber}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 -mt-4 relative z-20 pb-20">
        {/* Loan Overview Card */}
        <div className="bg-white/95 backdrop-blur-xl rounded-2xl p-6 shadow-xl border-2 border-orange-200/50 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-gray-800 capitalize">
                {loan.loanType} Loan
              </h2>
              <p className="text-gray-600">{loan.purpose}</p>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-medium capitalize border-2 ${getStatusColor(loan.status)}`}>
              <StatusIcon className="h-3 w-3 inline mr-1" />
              {loan.status}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-orange-50 rounded-xl p-4 border-2 border-orange-200/50">
              <p className="text-orange-600 text-sm font-medium">Loan Amount</p>
              <p className="text-2xl font-bold text-gray-800">{formatCurrency(loan.amount)}</p>
            </div>
            <div className="bg-orange-50 rounded-xl p-4 border-2 border-orange-200/50">
              <p className="text-orange-600 text-sm font-medium">Monthly EMI</p>
              <p className="text-2xl font-bold text-gray-800">{formatCurrency(loan.emi)}</p>
            </div>
          </div>

          {loan.status === "active" && (
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600 text-sm">Repayment Progress</span>
                <span className="text-gray-800 font-medium">{progressPercentage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 border-2 border-gray-300">
                <div 
                  className="bg-gradient-to-r from-orange-500 to-orange-600 h-full rounded-full transition-all duration-300"
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-xs mt-2">
                <span className="text-gray-600">{formatCurrency(totalPaid)} paid</span>
                <span className="text-gray-600">{formatCurrency(loan.outstandingAmount || "0")} remaining</span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-gray-600 text-xs">Interest Rate</p>
              <p className="font-bold text-gray-800">{loan.interestRate}% p.a.</p>
            </div>
            <div className="text-center">
              <p className="text-gray-600 text-xs">Tenure</p>
              <p className="font-bold text-gray-800">{loan.tenure} months</p>
            </div>
            <div className="text-center">
              <p className="text-gray-600 text-xs">Total Paid</p>
              <p className="font-bold text-gray-800">{formatCurrency(totalPaid)}</p>
            </div>
          </div>
        </div>

        {/* EMI Calendar Section - Only for active/completed loans */}
        {(loan.status === "active" || loan.status === "completed") && (
          <div className="bg-white/95 backdrop-blur-xl rounded-2xl p-6 shadow-xl border-2 border-orange-200/50 mb-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <Calendar className="h-5 w-5 text-orange-600" />
                Payment Calendar
              </h3>
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => {
                    if (selectedMonth === 0) {
                      setSelectedMonth(11);
                      setSelectedYear(selectedYear - 1);
                    } else {
                      setSelectedMonth(selectedMonth - 1);
                    }
                  }}
                  variant="outline"
                  size="sm"
                  className="px-2 py-1 text-xs border-orange-200 text-orange-600 hover:bg-orange-50"
                >
                  ←
                </Button>
                <span className="text-sm font-medium text-gray-800 min-w-[120px] text-center">
                  {monthNames[selectedMonth]} {selectedYear}
                </span>
                <Button
                  onClick={() => {
                    if (selectedMonth === 11) {
                      setSelectedMonth(0);
                      setSelectedYear(selectedYear + 1);
                    } else {
                      setSelectedMonth(selectedMonth + 1);
                    }
                  }}
                  variant="outline"
                  size="sm"
                  className="px-2 py-1 text-xs border-orange-200 text-orange-600 hover:bg-orange-50"
                >
                  →
                </Button>
              </div>
            </div>

            {/* Calendar Legend */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full border border-black/20"></div>
                <span className="text-xs text-gray-600">Paid</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full border border-black/20"></div>
                <span className="text-xs text-gray-600">Overdue</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-orange-500 rounded-full border border-black/20"></div>
                <span className="text-xs text-gray-600">Upcoming</span>
              </div>
            </div>

            {/* EMI Calendar Grid */}
            <div className="space-y-3">
              {currentMonthEmis.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No EMI scheduled for this month</p>
              ) : (
                currentMonthEmis.map((emi) => (
                  <div
                    key={emi.emiNumber}
                    className={`p-4 rounded-xl border-2 flex items-center justify-between ${
                      emi.status === 'paid' 
                        ? 'bg-green-50 border-green-200' 
                        : emi.status === 'overdue'
                        ? 'bg-red-50 border-red-200'
                        : 'bg-orange-50 border-orange-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-4 h-4 rounded-full border-2 border-black/20 ${
                        emi.status === 'paid' ? 'bg-green-500' : 
                        emi.status === 'overdue' ? 'bg-red-500' : 'bg-orange-500'
                      }`}></div>
                      <div>
                        <p className="font-semibold text-gray-800">
                          EMI #{emi.emiNumber}
                        </p>
                        <p className="text-sm text-gray-600">
                          {emi.date.toLocaleDateString('en-IN')}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-800">{formatCurrency(emi.amount)}</p>
                      <p className={`text-xs capitalize ${
                        emi.status === 'paid' ? 'text-green-600' : 
                        emi.status === 'overdue' ? 'text-red-600' : 'text-orange-600'
                      }`}>
                        {emi.status}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white/95 backdrop-blur-xl rounded-xl p-4 shadow-lg border-2 border-orange-200/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center border-2 border-green-200">
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-gray-600 text-xs">Credit Score Impact</p>
                <p className="font-bold text-gray-800">+25 points</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white/95 backdrop-blur-xl rounded-xl p-4 shadow-lg border-2 border-orange-200/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center border-2 border-blue-200">
                <DollarSign className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-gray-600 text-xs">Total Interest</p>
                <p className="font-bold text-gray-800">{formatCurrency((parseFloat(loan.emi) * loan.tenure) - parseFloat(loan.amount))}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-4">
          {loan.status === "active" && (
            <Button
              onClick={() => navigate("/emi-schedule")}
              className="bg-orange-500 hover:bg-orange-600 text-white py-3 rounded-xl font-semibold border-2 border-black/20"
              data-testid="button-pay-emi"
            >
              <CreditCard className="h-4 w-4 mr-2" />
              Pay EMI
            </Button>
          )}
          
          <Button
            variant="outline"
            className="py-3 rounded-xl border-2 border-orange-200 text-orange-600 hover:bg-orange-50 font-semibold"
            data-testid="button-download-statement"
          >
            <Download className="h-4 w-4 mr-2" />
            Download Statement
          </Button>
        </div>
      </div>
    </div>
  );
}