import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { BottomNavigation } from "@/components/ui/bottom-navigation";
import { getAuthHeaders } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import type { LoanApplication } from "@shared/schema";
import { 
  ArrowLeft, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  TrendingUp,
  Calendar,
  CreditCard,
  DollarSign,
  FileText,
  Target,
  Zap,
  Plus
} from "lucide-react";

export default function MyLoans() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState('active');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, navigate]);

  const { data: loans = [], isLoading } = useQuery<LoanApplication[]>({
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

  // Filter loans by status
  const activeLoans = loans.filter(loan => loan.status === 'active');
  const pendingLoans = loans.filter(loan => loan.status === 'pending' || loan.status === 'approved');
  const completedLoans = loans.filter(loan => loan.status === 'completed');
  const rejectedLoans = loans.filter(loan => loan.status === 'rejected');
  
  // Calculate totals
  const totalActiveAmount = activeLoans.reduce((sum, loan) => sum + parseFloat(loan.amount), 0);
  const totalEMI = activeLoans.reduce((sum, loan) => sum + parseFloat(loan.emi || '0'), 0);
  const totalOutstanding = activeLoans.reduce((sum, loan) => sum + parseFloat(loan.outstandingAmount || loan.amount), 0);
  
  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(num);
  };

  const getDisplayLoans = () => {
    switch (activeTab) {
      case 'active': return activeLoans;
      case 'pending': return pendingLoans;
      case 'completed': return completedLoans;
      case 'rejected': return rejectedLoans;
      default: return activeLoans;
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50 pb-20">
      {/* Enhanced Header with Glassmorphic Design */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500 via-orange-600 to-red-500"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/10 to-transparent"></div>
        <div className="absolute top-0 left-0 w-96 h-96 bg-white/10 rounded-full -translate-x-48 -translate-y-48 blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-72 h-72 bg-yellow-400/20 rounded-full translate-x-36 translate-y-36 blur-3xl"></div>
        
        <div className="relative z-10 pt-12 pb-8 px-4 sm:px-6">
          <div className="flex items-center gap-4 mb-6">
            <Button
              onClick={() => navigate('/home')}
              variant="ghost"
              size="sm"
              className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-2xl backdrop-blur-sm shadow-lg transition-all duration-300 transform hover:scale-110"
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-white font-bold text-2xl sm:text-3xl">Loan History</h1>
              <p className="text-white/80 text-sm sm:text-base">Track your financial journey</p>
            </div>
          </div>
          
          {/* Enhanced Stats Dashboard with Glassmorphic Cards */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-6">
            <div className="bg-white/20 backdrop-blur-xl rounded-2xl p-4 border border-white/30 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center border border-white/30">
                  <TrendingUp className="h-4 w-4 text-white" />
                </div>
                <span className="text-white text-xs font-semibold">Total Active</span>
              </div>
              <p className="text-white text-lg sm:text-xl font-bold">{formatCurrency(totalActiveAmount)}</p>
              <p className="text-white/80 text-xs font-medium">{activeLoans.length} active loans</p>
            </div>
            
            <div className="bg-white/20 backdrop-blur-xl rounded-2xl p-4 border border-white/30 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center border border-white/30">
                  <Calendar className="h-4 w-4 text-white" />
                </div>
                <span className="text-white text-xs font-semibold">Monthly EMI</span>
              </div>
              <p className="text-white text-lg sm:text-xl font-bold">{formatCurrency(totalEMI)}</p>
              <p className="text-white/80 text-xs font-medium">Next due in 3 days</p>
            </div>
          </div>
          
          <div className="bg-white/25 backdrop-blur-xl rounded-2xl p-4 sm:p-6 border border-white/40 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <CreditCard className="h-4 w-4 text-white" />
                  <span className="text-white text-xs font-semibold">Outstanding Amount</span>
                </div>
                <p className="text-white text-2xl sm:text-3xl font-bold">{formatCurrency(totalOutstanding)}</p>
                <p className="text-white/80 text-xs font-medium">Across all active loans</p>
              </div>
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-white/20 rounded-2xl flex items-center justify-center border-2 border-white/30 shadow-lg backdrop-blur-sm">
                <DollarSign className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Enhanced Tab Navigation with Glassmorphic Design */}
      <div className="px-4 sm:px-6 -mt-4 sm:-mt-6 relative z-20 mb-6">
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-3 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.1)] border border-white/60">
          <div className="grid grid-cols-4 gap-1">
            {[
              { key: 'active', label: 'Active', icon: CheckCircle, count: activeLoans.length, color: 'emerald' },
              { key: 'pending', label: 'Pending', icon: Clock, count: pendingLoans.length, color: 'orange' },
              { key: 'completed', label: 'Completed', icon: Target, count: completedLoans.length, color: 'blue' },
              { key: 'rejected', label: 'Rejected', icon: AlertCircle, count: rejectedLoans.length, color: 'red' }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              
              const getActiveClasses = (color: string) => {
                switch (color) {
                  case 'emerald': return 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-lg border border-emerald-400';
                  case 'orange': return 'bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-lg border border-orange-400';
                  case 'blue': return 'bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg border border-blue-400';
                  case 'red': return 'bg-gradient-to-br from-red-500 to-red-600 text-white shadow-lg border border-red-400';
                  default: return 'bg-gradient-to-br from-gray-500 to-gray-600 text-white shadow-lg border border-gray-400';
                }
              };

              const getBadgeClasses = (color: string, isActive: boolean) => {
                if (isActive) return 'bg-white text-gray-800';
                switch (color) {
                  case 'emerald': return 'bg-emerald-500 text-white';
                  case 'orange': return 'bg-orange-500 text-white';
                  case 'blue': return 'bg-blue-500 text-white';
                  case 'red': return 'bg-red-500 text-white';
                  default: return 'bg-gray-500 text-white';
                }
              };
              
              return (
                <Button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  variant="ghost"
                  className={`relative flex flex-col items-center gap-1 py-3 px-1 sm:px-2 rounded-2xl transition-all duration-300 transform hover:scale-105 ${
                    isActive 
                      ? getActiveClasses(tab.color)
                      : 'text-gray-600 hover:bg-gray-50 border border-transparent hover:border-gray-200'
                  }`}
                  data-testid={`tab-${tab.key}`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="text-xs font-semibold">{tab.label}</span>
                  {tab.count > 0 && (
                    <span className={`absolute -top-1 -right-1 min-w-[20px] h-5 rounded-full text-xs flex items-center justify-center font-bold px-1 ${
                      getBadgeClasses(tab.color, isActive)
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </Button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-6">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="bg-white rounded-lg p-6 animate-pulse border-2 border-orange-200">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-orange-200 rounded-lg"></div>
                  <div>
                    <div className="h-4 bg-orange-200 rounded w-32 mb-2"></div>
                    <div className="h-3 bg-orange-200 rounded w-24"></div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="h-12 bg-orange-200 rounded-lg"></div>
                  <div className="h-12 bg-orange-200 rounded-lg"></div>
                  <div className="h-12 bg-orange-200 rounded-lg"></div>
                </div>
              </div>
            ))}
          </div>
        ) : getDisplayLoans().length === 0 ? (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-6 border-2 border-orange-200">
              <FileText className="h-10 w-10 text-orange-500" />
            </div>
            <h3 className="text-gray-800 font-bold text-xl mb-2">
              No {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Loans
            </h3>
            <p className="text-gray-600 text-sm mb-8 max-w-sm mx-auto leading-relaxed">
              {activeTab === 'active' && "You don't have any active loans currently. Ready to start your financial journey?"}
              {activeTab === 'pending' && "No loans are pending approval at the moment."}
              {activeTab === 'completed' && "You haven't completed any loans yet."}
              {activeTab === 'rejected' && "No rejected applications to display."}
            </p>
            {(activeTab === 'active' || activeTab === 'completed') && (
              <Button
                onClick={() => navigate('/loan-application')}
                className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-lg font-semibold shadow-lg border-2 border-orange-600"
                data-testid="button-apply-loan"
              >
                <Plus className="h-4 w-4 mr-2" />
                Apply for New Loan
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {getDisplayLoans().map((loan) => {
              const getStatusConfig = (status: string) => {
                switch (status) {
                  case 'active':
                    return { 
                      bgColor: 'bg-orange-500', 
                      icon: CheckCircle, 
                      title: 'Active Loan',
                      description: 'Loan is active and running'
                    };
                  case 'pending':
                  case 'approved':
                    return { 
                      bgColor: 'bg-orange-400', 
                      icon: Clock, 
                      title: 'Under Review',
                      description: 'Application is being processed'
                    };
                  case 'completed':
                    return { 
                      bgColor: 'bg-orange-600', 
                      icon: Target, 
                      title: 'Loan Completed',
                      description: 'Successfully completed'
                    };
                  case 'rejected':
                    return { 
                      bgColor: 'bg-orange-300', 
                      icon: AlertCircle, 
                      title: 'Application Declined',
                      description: 'Incomplete documentation'
                    };
                  default:
                    return { 
                      bgColor: 'bg-orange-400', 
                      icon: FileText, 
                      title: status,
                      description: 'Status unknown'
                    };
                }
              };
              
              const config = getStatusConfig(loan.status);
              const StatusIcon = config.icon;
              
              return (
                <div 
                  key={loan.id} 
                  className="group bg-white/95 backdrop-blur-xl rounded-3xl shadow-[0_15px_50px_-15px_rgba(0,0,0,0.1)] border border-white/60 hover:border-white/80 overflow-hidden hover:shadow-[0_25px_60px_-15px_rgba(0,0,0,0.15)] transition-all duration-500 transform hover:-translate-y-1 cursor-pointer"
                  data-testid={`loan-item-${loan.id}`}
                  onClick={() => navigate(`/loan/${loan.id}`)}
                >
                  {/* Enhanced Header with 3D Glassmorphic Design */}
                  <div className="relative overflow-hidden">
                    <div className={`absolute inset-0 ${config.bgColor}`}></div>
                    <div className="absolute inset-0 bg-gradient-to-r from-black/10 to-transparent"></div>
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full translate-x-16 -translate-y-16 blur-2xl"></div>
                    
                    <div className="relative z-10 p-6">
                      <div className="flex items-center justify-between text-white">
                        <div className="flex items-center gap-4 flex-1">
                          <div className="w-12 h-12 bg-white/25 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/30 shadow-lg">
                            <StatusIcon className="h-6 w-6 text-white" />
                          </div>
                          <div>
                            <h3 className="font-bold text-lg">{config.title}</h3>
                            <p className="text-white/90 text-sm">{config.description}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-2xl">{formatCurrency(loan.amount)}</p>
                          <p className="text-white/90 text-sm capitalize">{loan.loanType} Loan</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Enhanced Content */}
                  <div className="p-6 space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="bg-gradient-to-br from-gray-50 to-white p-4 rounded-2xl border border-gray-200 flex-1 mr-3">
                        <p className="text-gray-600 text-xs mb-1 font-medium">Application ID</p>
                        <p className="font-bold text-sm text-gray-800">{loan.applicationNumber || `#${loan.id.slice(-8).toUpperCase()}`}</p>
                      </div>
                      <div className="bg-gradient-to-br from-gray-50 to-white p-4 rounded-2xl border border-gray-200 flex-1 ml-3">
                        <p className="text-gray-600 text-xs mb-1 font-medium">Applied On</p>
                        <p className="font-bold text-sm text-gray-800">
                          {loan.createdAt ? new Date(loan.createdAt).toLocaleDateString('en-IN') : 'Recently'}
                        </p>
                      </div>
                    </div>
                    
                    {loan.status === 'active' && (
                      <>
                        <div className="grid grid-cols-3 gap-3">
                          <div className="text-center p-4 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-2xl border border-emerald-200 shadow-sm">
                            <p className="text-emerald-600 font-bold text-lg">{formatCurrency(loan.emi || '0')}</p>
                            <p className="text-emerald-600 text-xs font-semibold">Monthly EMI</p>
                          </div>
                          <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl border border-blue-200 shadow-sm">
                            <p className="text-blue-600 font-bold text-lg">{formatCurrency(loan.outstandingAmount || loan.amount)}</p>
                            <p className="text-blue-600 text-xs font-semibold">Outstanding</p>
                          </div>
                          <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl border border-purple-200 shadow-sm">
                            <p className="text-purple-600 font-bold text-lg">
                              {loan.nextEmiDate ? new Date(loan.nextEmiDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '15 Feb'}
                            </p>
                            <p className="text-purple-600 text-xs font-semibold">Next EMI</p>
                          </div>
                        </div>
                        <Button
                          onClick={() => navigate('/emi-schedule')}
                          className="w-full h-12 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-semibold rounded-2xl shadow-[0_8px_25px_-8px_rgba(16,185,129,0.4)] hover:shadow-[0_12px_30px_-8px_rgba(16,185,129,0.5)] transform hover:scale-[1.02] transition-all duration-300"
                          data-testid="button-view-schedule"
                        >
                          <Zap className="h-4 w-4 mr-2" />
                          View Payment Schedule
                        </Button>
                      </>
                    )}
                    
                    {loan.status === 'pending' && (
                      <div className="bg-gradient-to-br from-orange-50 to-yellow-50 rounded-2xl p-4 border border-orange-200 shadow-sm">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-8 h-8 bg-orange-100 rounded-xl flex items-center justify-center">
                            <Clock className="h-4 w-4 text-orange-600" />
                          </div>
                          <p className="text-orange-800 font-bold text-sm">Processing Application</p>
                        </div>
                        <p className="text-orange-700 text-sm">Your application is under review. We'll notify you once approved.</p>
                        <div className="mt-3 bg-orange-100 rounded-lg p-2">
                          <div className="text-xs text-orange-700 font-medium">Expected Decision: 2-3 business days</div>
                        </div>
                      </div>
                    )}
                    
                    {loan.status === 'completed' && (
                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-4 border border-green-200 shadow-sm">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-8 h-8 bg-green-100 rounded-xl flex items-center justify-center">
                            <Target className="h-4 w-4 text-green-600" />
                          </div>
                          <p className="text-green-800 font-bold text-sm">Loan Successfully Completed</p>
                        </div>
                        <p className="text-green-700 text-sm">Congratulations! Loan completed on {new Date().toLocaleDateString('en-IN')}.</p>
                        <div className="mt-3 bg-green-100 rounded-lg p-2">
                          <div className="text-xs text-green-700 font-medium">Total Interest Saved: ₹2,450</div>
                        </div>
                      </div>
                    )}
                    
                    {loan.status === 'rejected' && (
                      <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-2xl p-4 border border-red-200 shadow-sm">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-8 h-8 bg-red-100 rounded-xl flex items-center justify-center">
                            <AlertCircle className="h-4 w-4 text-red-600" />
                          </div>
                          <p className="text-red-800 font-bold text-sm">Action Required</p>
                        </div>
                        <p className="text-red-700 text-sm mb-3">Application declined due to incomplete documentation.</p>
                        <Button
                          onClick={() => navigate('/loan-application')}
                          className="w-full bg-red-500 hover:bg-red-600 text-white py-3 rounded-2xl text-sm font-semibold transform hover:scale-105 transition-all duration-300"
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Reapply Now
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <BottomNavigation />
    </div>
  );
}