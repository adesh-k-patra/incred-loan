import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { getAuthHeaders } from "@/lib/auth";
import { GlassmorphicCard } from "@/components/ui/glassmorphic-card";
import { Button } from "@/components/ui/button";
import type { LoanApplication, EmiPayment } from "@shared/schema";
import { 
  ArrowLeft,
  Calendar,
  CheckCircle,
  Clock,
  AlertTriangle,
  Download,
  TrendingUp,
  Grid3X3,
  List
} from "lucide-react";

export default function EmiSchedule() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, navigate]);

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

  const activeLoan = loans.find(loan => loan.status === "active");

  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === "string" ? parseFloat(amount) : amount;
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(num);
  };

  const generateEmiSchedule = (loan: LoanApplication) => {
    if (!loan) return [];
    
    const startDate = new Date(loan.createdAt!);
    const totalEmis = loan.tenure;
    const emiAmount = parseFloat(loan.emi);
    const paidEmis = Math.floor((parseFloat(loan.totalPaid || "0") / emiAmount) || 0);
    
    return Array.from({ length: totalEmis }, (_, index) => {
      const emiDate = new Date(startDate);
      emiDate.setMonth(emiDate.getMonth() + index + 1);
      
      let status: "paid" | "upcoming" | "overdue" = "upcoming";
      if (index < paidEmis) {
        status = "paid";
      } else if (index === paidEmis && emiDate < new Date()) {
        status = "overdue";
      }
      
      return {
        emiNumber: index + 1,
        dueDate: emiDate,
        amount: emiAmount,
        status,
        principal: emiAmount * 0.7, // Rough calculation
        interest: emiAmount * 0.3,
      };
    });
  };

  const emiSchedule = activeLoan ? generateEmiSchedule(activeLoan) : [];
  const paidCount = emiSchedule.filter(emi => emi.status === "paid").length;
  const remainingCount = emiSchedule.filter(emi => emi.status === "upcoming").length;
  const overdueCount = emiSchedule.filter(emi => emi.status === "overdue").length;

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-700 pt-12 pb-6 px-4">
        <div className="flex items-center gap-4 mb-4">
          <Button
            onClick={() => navigate("/my-loans")}
            variant="ghost"
            size="sm"
            className="text-white p-2"
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h2 className="text-white font-semibold text-xl">EMI Schedule</h2>
            <p className="text-blue-100 text-sm">Track your payment history</p>
          </div>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {!activeLoan ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="text-gray-800 font-semibold text-lg mb-2">No Active Loans</h3>
            <p className="text-gray-600 text-sm mb-6">
              You don't have any active loans to show EMI schedule.
            </p>
            <Button
              onClick={() => navigate("/loan-application")}
              className="bg-primary text-white px-6 py-3 rounded-lg font-medium btn-3d"
              data-testid="button-apply-loan"
            >
              Apply for a Loan
            </Button>
          </div>
        ) : (
          <>
            {/* Loan Summary */}
            <GlassmorphicCard hover className="bg-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 capitalize">
                    {activeLoan.loanType} Loan - {activeLoan.applicationNumber}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    {formatCurrency(activeLoan.amount)} • {activeLoan.tenure} months
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-green-600 font-bold text-lg" data-testid="paid-emis">
                    {paidCount}
                  </p>
                  <p className="text-gray-600 text-xs">Paid EMIs</p>
                </div>
                <div className="text-center">
                  <p className="text-blue-600 font-bold text-lg" data-testid="remaining-emis">
                    {remainingCount}
                  </p>
                  <p className="text-gray-600 text-xs">Remaining</p>
                </div>
                <div className="text-center">
                  <p className="text-red-600 font-bold text-lg" data-testid="overdue-emis">
                    {overdueCount}
                  </p>
                  <p className="text-gray-600 text-xs">Overdue</p>
                </div>
              </div>
            </GlassmorphicCard>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-4">
              <Button
                variant="outline"
                className="p-4 h-auto flex-col gap-2"
                data-testid="button-download-schedule"
              >
                <Download className="h-5 w-5" />
                <span className="text-sm">Download Schedule</span>
              </Button>
              
              <Button
                onClick={() => navigate("/support")}
                variant="outline"
                className="p-4 h-auto flex-col gap-2"
                data-testid="button-contact-support"
              >
                <Calendar className="h-5 w-5" />
                <span className="text-sm">Contact Support</span>
              </Button>
            </div>

            {/* EMI Schedule List */}
            <div className="space-y-3">
              <h3 className="font-semibold text-gray-800 mb-4">Payment Schedule</h3>
              
              {emiSchedule.map((emi) => {
                const statusConfig = {
                  paid: {
                    bg: "bg-green-50 border-green-200",
                    icon: CheckCircle,
                    iconColor: "text-green-600",
                    textColor: "text-green-800",
                  },
                  upcoming: {
                    bg: "bg-blue-50 border-blue-200",
                    icon: Clock,
                    iconColor: "text-blue-600",
                    textColor: "text-blue-800",
                  },
                  overdue: {
                    bg: "bg-red-50 border-red-200",
                    icon: AlertTriangle,
                    iconColor: "text-red-600",
                    textColor: "text-red-800",
                  },
                };

                const config = statusConfig[emi.status];
                const Icon = config.icon;

                return (
                  <GlassmorphicCard
                    key={emi.emiNumber}
                    className={`${config.bg} border ${emi.status === "overdue" ? "ring-2 ring-red-100" : ""}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/50 rounded-lg flex items-center justify-center">
                          <Icon className={`h-5 w-5 ${config.iconColor}`} />
                        </div>
                        <div>
                          <p className={`font-semibold text-sm ${config.textColor}`}>
                            EMI #{emi.emiNumber}
                          </p>
                          <p className="text-gray-600 text-xs">
                            Due: {emi.dueDate.toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className="font-bold text-gray-800" data-testid={`emi-amount-${emi.emiNumber}`}>
                          {formatCurrency(emi.amount)}
                        </p>
                        <p className="text-gray-600 text-xs capitalize">
                          {emi.status}
                        </p>
                      </div>
                    </div>
                    
                    {/* Breakdown for paid EMIs */}
                    {emi.status === "paid" && (
                      <div className="grid grid-cols-2 gap-4 mt-3 pt-3 border-t border-green-200">
                        <div>
                          <p className="text-gray-600 text-xs">Principal</p>
                          <p className="font-medium text-gray-800 text-sm">
                            {formatCurrency(emi.principal)}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600 text-xs">Interest</p>
                          <p className="font-medium text-gray-800 text-sm">
                            {formatCurrency(emi.interest)}
                          </p>
                        </div>
                      </div>
                    )}
                    
                    {/* Pay button for overdue */}
                    {emi.status === "overdue" && (
                      <Button
                        className="w-full mt-3 bg-red-600 text-white py-2 rounded-lg text-sm"
                        data-testid={`button-pay-overdue-${emi.emiNumber}`}
                      >
                        Pay Now
                      </Button>
                    )}
                  </GlassmorphicCard>
                );
              })}
            </div>

            {/* Next EMI Reminder */}
            {emiSchedule.some(emi => emi.status === "upcoming") && (
              <GlassmorphicCard className="bg-gradient-to-r from-orange-50 to-yellow-50 border-orange-200">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Calendar className="h-6 w-6 text-orange-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-orange-800">Next EMI Reminder</h4>
                    <p className="text-orange-700 text-sm">
                      Your next EMI of {formatCurrency(activeLoan.emi)} is due on{" "}
                      {activeLoan.nextEmiDate && new Date(activeLoan.nextEmiDate).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              </GlassmorphicCard>
            )}
          </>
        )}
      </div>
    </div>
  );
}