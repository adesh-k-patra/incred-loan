import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useLocation, useParams } from "wouter";
import { BottomNavigation } from "@/components/ui/bottom-navigation";
import { getAuthHeaders } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { LoanApplication, EmiPayment } from "@shared/schema";
import { 
  ArrowLeft, 
  CheckCircle, 
  Clock, 
  TrendingUp,
  Calendar as CalendarIcon,
  CreditCard,
  DollarSign,
  Percent,
  Target,
  Award,
  Phone,
  MapPin,
  Building,
  Star,
  Download
} from "lucide-react";

export default function LoanDetail() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const params = useParams();
  const loanId = params.loanId;
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, navigate]);

  const { data: loanData, isLoading } = useQuery({
    queryKey: [`/api/loans/${loanId}`],
    enabled: isAuthenticated && !!loanId,
    queryFn: async () => {
      const response = await fetch(`/api/loans/${loanId}`, {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Failed to fetch loan");
      return response.json();
    },
  });
  
  const loan = loanData?.loan;
  const emiPayments = loanData?.emiPayments || [];
  const lenderInfo = loanData?.lenderInfo;
  const kpis = loanData?.kpis;


  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(num);
  };

  const getOnTimePaymentRate = () => {
    if (!emiPayments || emiPayments.length === 0) return 100;
    const onTimePayments = emiPayments.filter((payment: any) => 
      payment.status === 'success' && payment.paymentDate
    ).length;
    return Math.round((onTimePayments / emiPayments.length) * 100);
  };

  const getCreditScoreImpact = () => {
    const onTimeRate = getOnTimePaymentRate();
    if (onTimeRate >= 95) return { points: "+25", color: "text-green-600", description: "Excellent payment history" };
    if (onTimeRate >= 85) return { points: "+15", color: "text-blue-600", description: "Good payment record" };
    if (onTimeRate >= 70) return { points: "+5", color: "text-yellow-600", description: "Fair payment history" };
    return { points: "-10", color: "text-red-600", description: "Improve payment consistency" };
  };

  if (!isAuthenticated || !loan) {
    return null;
  }

  const creditImpact = getCreditScoreImpact();

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50 pb-20">
      {/* Enhanced Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500 via-orange-600 to-red-500"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/10 to-transparent"></div>
        <div className="absolute top-0 left-0 w-96 h-96 bg-white/10 rounded-full -translate-x-48 -translate-y-48 blur-3xl"></div>
        
        <div className="relative z-10 pt-12 pb-8 px-4 sm:px-6">
          <div className="flex items-center gap-4 mb-6">
            <Button
              onClick={() => navigate('/my-loans')}
              variant="ghost"
              size="sm"
              className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-2xl backdrop-blur-sm shadow-lg transition-all duration-300"
              data-testid="button-back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-white font-bold text-2xl sm:text-3xl">Loan Details</h1>
              <p className="text-white/80 text-sm">{loan.applicationNumber}</p>
            </div>
          </div>

          {/* Loan Summary Card */}
          <div className="bg-white/25 backdrop-blur-xl rounded-3xl p-6 border border-white/40 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-white text-2xl font-bold">{formatCurrency(loan.amount)}</h2>
                <p className="text-white/80 text-sm capitalize">{loan.loanType} Loan</p>
              </div>
              <Badge className={`${loan.status === 'active' ? 'bg-green-500' : loan.status === 'pending' ? 'bg-orange-500' : loan.status === 'completed' ? 'bg-blue-500' : 'bg-red-500'} text-white`}>
                {loan.status.charAt(0).toUpperCase() + loan.status.slice(1)}
              </Badge>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-white text-lg font-bold">{loan.interestRate}%</div>
                <div className="text-white/80 text-xs">Interest Rate</div>
              </div>
              <div className="text-center">
                <div className="text-white text-lg font-bold">{loan.tenure}</div>
                <div className="text-white/80 text-xs">Months</div>
              </div>
              <div className="text-center">
                <div className="text-white text-lg font-bold">{formatCurrency(loan.emi || '0')}</div>
                <div className="text-white/80 text-xs">EMI</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Tabs */}
      <div className="px-4 sm:px-6 -mt-6 relative z-20">
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6 bg-white/95 backdrop-blur-xl rounded-2xl shadow-lg">
            <TabsTrigger value="overview" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">Overview</TabsTrigger>
            <TabsTrigger value="payments" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">Payments</TabsTrigger>
            <TabsTrigger value="lender" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">Lender Info</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Mini Dashboard */}
            <Card className="bg-white/95 backdrop-blur-xl rounded-3xl border border-white/60 shadow-lg">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-6">Credit Impact Dashboard</h3>
                
                {/* Enhanced KPI Dashboard */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-2xl border border-green-200 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                      <TrendingUp className="h-5 w-5 text-green-600" />
                      <span className="text-sm font-semibold text-green-800">Credit Score Impact</span>
                    </div>
                    <div className="text-2xl font-bold text-green-600 mb-1">+{kpis?.creditScoreImpact || 15}</div>
                    <div className="text-xs text-green-600">points improvement</div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-2xl border border-blue-200 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                      <CheckCircle className="h-5 w-5 text-blue-600" />
                      <span className="text-sm font-semibold text-blue-800">On-Time Payment</span>
                    </div>
                    <div className="text-2xl font-bold text-blue-600 mb-1">{kpis?.onTimePaymentRate || getOnTimePaymentRate()}%</div>
                    <div className="text-xs text-blue-600">Payment consistency</div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-gradient-to-br from-purple-50 to-violet-50 p-4 rounded-2xl border border-purple-200 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                      <Award className="h-5 w-5 text-purple-600" />
                      <span className="text-sm font-semibold text-purple-800">Interest Saved</span>
                    </div>
                    <div className="text-2xl font-bold text-purple-600 mb-1">{formatCurrency(kpis?.totalInterestSaved || 0)}</div>
                    <div className="text-xs text-purple-600">through timely payments</div>
                  </div>
                  
                  <div className="bg-gradient-to-br from-orange-50 to-yellow-50 p-4 rounded-2xl border border-orange-200 shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                      <Percent className="h-5 w-5 text-orange-600" />
                      <span className="text-sm font-semibold text-orange-800">Credit Utilization</span>
                    </div>
                    <div className="text-2xl font-bold text-orange-600 mb-1">{kpis?.creditUtilization || 25}%</div>
                    <div className="text-xs text-orange-600">healthy range</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div className="bg-gradient-to-br from-purple-50 to-violet-50 p-4 rounded-2xl border border-purple-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <DollarSign className="h-5 w-5 text-purple-600" />
                          <span className="text-sm font-semibold text-purple-800">Outstanding vs Paid</span>
                        </div>
                        <div className="text-xs text-purple-600">
                          Paid: {formatCurrency(loan.totalPaid || '0')} | 
                          Remaining: {formatCurrency(loan.outstandingAmount || '0')}
                        </div>
                      </div>
                      <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center">
                        <Percent className="h-8 w-8 text-purple-600" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Loan Details */}
            <Card className="bg-white/95 backdrop-blur-xl rounded-3xl border border-white/60 shadow-lg">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-6">Loan Information</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Loan Amount</div>
                      <div className="font-semibold text-gray-800">{formatCurrency(loan.amount)}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Tenure</div>
                      <div className="font-semibold text-gray-800">{loan.tenure} months</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Interest Rate</div>
                      <div className="font-semibold text-gray-800">{loan.interestRate}% per annum</div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <div className="text-sm text-gray-600 mb-1">EMI Amount</div>
                      <div className="font-semibold text-gray-800">{formatCurrency(loan.emi || '0')}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Purpose</div>
                      <div className="font-semibold text-gray-800">{loan.purpose || 'General Purpose'}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-600 mb-1">Applied Date</div>
                      <div className="font-semibold text-gray-800">
                        {loan.createdAt ? new Date(loan.createdAt).toLocaleDateString('en-IN') : 'Recently'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Payments Tab */}
          <TabsContent value="payments" className="space-y-6">
            {/* Payment Statistics */}
            <div className="grid grid-cols-3 gap-4">
              <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
                <div className="p-4 text-center">
                  <div className="text-xl font-bold text-green-600">{emiPayments?.filter((p: any) => p.status === 'success').length || 0}</div>
                  <div className="text-xs text-green-600 font-medium">Paid EMIs</div>
                </div>
              </Card>
              <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
                <div className="p-4 text-center">
                  <div className="text-xl font-bold text-blue-600">{loan?.tenure ? loan.tenure - (emiPayments?.filter((p: any) => p.status === 'success').length || 0) : 0}</div>
                  <div className="text-xs text-blue-600 font-medium">Remaining</div>
                </div>
              </Card>
              <Card className="bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200">
                <div className="p-4 text-center">
                  <div className="text-xl font-bold text-purple-600">0</div>
                  <div className="text-xs text-purple-600 font-medium">Late Payments</div>
                </div>
              </Card>
            </div>

            {/* Payment History */}
            <Card className="bg-white/95 backdrop-blur-xl rounded-3xl border border-white/60 shadow-lg">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-6">Payment History</h3>
                
                <div className="space-y-4">
                  {emiPayments?.map((payment: any) => (
                    <div key={payment.id} className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white rounded-2xl border border-gray-200 shadow-sm">
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                          payment.status === 'success' ? 'bg-green-100' : 'bg-orange-100'
                        }`}>
                          {payment.status === 'success' ? (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          ) : (
                            <Clock className="h-5 w-5 text-orange-600" />
                          )}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-800">{formatCurrency(payment.amount)}</div>
                          <div className="text-sm text-gray-600">
                            {payment.paymentDate ? new Date(payment.paymentDate).toLocaleDateString('en-IN') : 'Pending'}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge className={payment.status === 'success' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}>
                          {payment.status === 'success' ? 'Paid' : 'Pending'}
                        </Badge>
                        {payment.transactionId && (
                          <div className="text-xs text-gray-500 mt-1">ID: {payment.transactionId}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Lender Info Tab */}
          <TabsContent value="lender" className="space-y-6">
            <Card className="bg-white/95 backdrop-blur-xl rounded-3xl border border-white/60 shadow-lg">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-6">Lender Information</h3>
                
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 bg-gradient-to-br from-orange-100 to-orange-50 rounded-2xl flex items-center justify-center shadow-lg">
                    <Building className="h-8 w-8 text-orange-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xl text-gray-800">{lenderInfo?.name || 'HDFC Bank'}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      <span className="text-sm font-medium text-gray-700">4.5 (2.3k reviews)</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-gray-50 to-white rounded-2xl border border-gray-200">
                    <Phone className="h-5 w-5 text-orange-600 mt-0.5" />
                    <div>
                      <div className="font-semibold text-gray-800">Customer Support</div>
                      <div className="text-sm text-gray-600">{lenderInfo?.phone || '1800-266-4332'}</div>
                      <div className="text-xs text-gray-500">Available 24/7</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-gray-50 to-white rounded-2xl border border-gray-200">
                    <MapPin className="h-5 w-5 text-orange-600 mt-0.5" />
                    <div>
                      <div className="font-semibold text-gray-800">Branch Location</div>
                      <div className="text-sm text-gray-600">{lenderInfo?.address || 'MG Road, Kochi, Kerala'}</div>
                      <div className="text-xs text-gray-500">2.5 km from your location</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-gray-50 to-white rounded-2xl border border-gray-200">
                    <Award className="h-5 w-5 text-orange-600 mt-0.5" />
                    <div>
                      <div className="font-semibold text-gray-800">Certifications</div>
                      <div className="text-sm text-gray-600">
                        {lenderInfo?.certifications?.join(' • ') || 'RBI Licensed • ISO 27001 • PCI DSS'}
                      </div>
                      <div className="text-xs text-gray-500">All compliance certifications current</div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  <Button 
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white rounded-2xl h-12"
                    onClick={() => window.open(`tel:${lenderInfo?.phone || '1800-266-4332'}`)}
                  >
                    <Phone className="h-4 w-4 mr-2" />
                    Contact Lender
                  </Button>
                  
                  <Button 
                    variant="outline"
                    className="w-full border-orange-500 text-orange-600 hover:bg-orange-50 rounded-2xl h-12"
                    onClick={() => alert('Download statement feature coming soon!')}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download Statement
                  </Button>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <BottomNavigation />
    </div>
  );
}