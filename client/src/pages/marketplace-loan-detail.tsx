import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Calculator, CreditCard, Star, Building, Shield, CheckCircle, Phone, MapPin, Award, Clock, DollarSign, FileText, Percent, TrendingUp, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { getAuthHeaders } from "@/lib/auth";

interface LoanOffer {
  id: string;
  lenderName: string;
  productName: string;
  interestRate: number;
  maxAmount: number;
  minAmount: number;
  tenure: string;
  processingFee: string;
  rating: number;
  reviews: number;
  features: string[];
  eligibility: {
    minAge: number;
    maxAge: number;
    minSalary: number;
    employmentType: string;
  };
  benefits: string[];
  tags: string[];
  category: string;
  emi: number;
  approvalTime: string;
  documentsRequired: string[];
  lenderUrl: string;
  lenderDetails: {
    location: string;
    branches: number;
    establishedYear: number;
    customerRating: number;
    totalCustomers: string;
    specializations: string[];
  };
  loanBenefits: {
    keyHighlights: string[];
    specialOffers: string[];
    customerPerks: string[];
  };
  feeStructure: {
    processingFeeRange: string;
    prepaymentCharges: string;
    lateFeeCharges: string;
    otherCharges: string[];
  };
}

export default function MarketplaceLoanDetail() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { isAuthenticated } = useAuth();
  const [showCalculator, setShowCalculator] = useState(false);
  const [calculatorValues, setCalculatorValues] = useState({
    amount: "",
    tenure: "",
    interestRate: "",
  });
  const [calculatedEMI, setCalculatedEMI] = useState(0);

  // Check if calculator should be shown based on URL params
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('calculator') === 'true') {
      setShowCalculator(true);
    }
  }, []);

  const { data: loan, isLoading } = useQuery<LoanOffer>({
    queryKey: ["/api/marketplace/loans", id],
    enabled: isAuthenticated && !!id,
    queryFn: async () => {
      const response = await fetch(`/api/marketplace/loans/${id}`, {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error("Failed to fetch loan details");
      return response.json();
    },
  });

  const calculateEMI = () => {
    const P = parseFloat(calculatorValues.amount);
    const R = parseFloat(calculatorValues.interestRate) / 12 / 100;
    const N = parseFloat(calculatorValues.tenure);

    if (P && R && N) {
      const emi = (P * R * Math.pow(1 + R, N)) / (Math.pow(1 + R, N) - 1);
      setCalculatedEMI(Math.round(emi));
    }
  };

  useEffect(() => {
    if (calculatorValues.amount && calculatorValues.tenure && calculatorValues.interestRate) {
      calculateEMI();
    }
  }, [calculatorValues]);

  useEffect(() => {
    if (loan) {
      setCalculatorValues({
        amount: "500000",
        tenure: loan.tenure.split(" ")[0] || "24",
        interestRate: loan.interestRate.toString(),
      });
    }
  }, [loan]);

  if (!isAuthenticated) {
    navigate("/");
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading loan details...</p>
        </div>
      </div>
    );
  }

  if (!loan) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-800">Loan not found</h2>
          <Button onClick={() => navigate("/marketplace")} className="mt-4">
            Back to Marketplace
          </Button>
        </div>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleApply = () => {
    // In a real app, this would redirect to the lender's application page
    alert(`Redirecting to ${loan.lenderName} application page...`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 pt-8 pb-6 px-4">
        <div className="flex items-center gap-3 mb-4">
          <Button
            onClick={() => navigate("/marketplace")}
            variant="ghost"
            size="sm"
            className="text-white p-2 hover:bg-white/20"
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-white text-xl font-bold">{loan.productName}</h1>
            <p className="text-white/80 text-sm">by {loan.lenderName}</p>
          </div>
        </div>

        {/* Loan Summary Card */}
        <Card className="bg-white/10 backdrop-blur-lg border-white/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <Building className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-white font-bold text-lg">{loan.lenderName}</h2>
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                    <span className="text-white/90 text-sm">{loan.rating} ({loan.reviews.toLocaleString()} reviews)</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-white/80 text-sm">Interest Rate</p>
                <p className="text-white font-bold text-2xl">{loan.interestRate}%</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mt-4">
              <div className="text-center">
                <p className="text-white/80 text-xs">Amount Range</p>
                <p className="text-white font-bold text-sm">{formatCurrency(loan.minAmount)} - {formatCurrency(loan.maxAmount)}</p>
              </div>
              <div className="text-center">
                <p className="text-white/80 text-xs">Processing Fee</p>
                <p className="text-white font-bold text-sm">{loan.processingFee}</p>
              </div>
              <div className="text-center">
                <p className="text-white/80 text-xs">Approval Time</p>
                <p className="text-white font-bold text-sm">{loan.approvalTime}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="px-4 -mt-4 space-y-6">
        {/* EMI Calculator */}
        <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-white/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <Calculator className="h-5 w-5 text-orange-600" />
                EMI Calculator
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCalculator(!showCalculator)}
                data-testid="toggle-calculator"
              >
                {showCalculator ? "Hide" : "Show"}
              </Button>
            </div>
          </CardHeader>
          {showCalculator && (
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="amount">Loan Amount (₹)</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={calculatorValues.amount}
                    onChange={(e) => setCalculatorValues({...calculatorValues, amount: e.target.value})}
                    placeholder="500000"
                    data-testid="input-amount"
                  />
                </div>
                <div>
                  <Label htmlFor="tenure">Tenure (months)</Label>
                  <Input
                    id="tenure"
                    type="number"
                    value={calculatorValues.tenure}
                    onChange={(e) => setCalculatorValues({...calculatorValues, tenure: e.target.value})}
                    placeholder="24"
                    data-testid="input-tenure"
                  />
                </div>
                <div>
                  <Label htmlFor="rate">Interest Rate (%)</Label>
                  <Input
                    id="rate"
                    type="number"
                    step="0.1"
                    value={calculatorValues.interestRate}
                    onChange={(e) => setCalculatorValues({...calculatorValues, interestRate: e.target.value})}
                    placeholder="12.5"
                    data-testid="input-rate"
                  />
                </div>
              </div>
              
              {calculatedEMI > 0 && (
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl border border-green-200">
                  <div className="text-center">
                    <p className="text-green-600 text-sm font-medium">Monthly EMI</p>
                    <p className="text-3xl font-bold text-green-800" data-testid="calculated-emi">
                      {formatCurrency(calculatedEMI)}
                    </p>
                    <p className="text-green-600 text-xs mt-2">
                      Total Amount: {formatCurrency(calculatedEMI * parseFloat(calculatorValues.tenure || "0"))}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          )}
        </Card>

        {/* Key Features */}
        <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-white/50">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-gray-800">Key Features</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {loan.features.map((feature, index) => (
                <div key={index} className="flex items-center gap-2 p-3 bg-green-50 rounded-lg border border-green-200">
                  <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                  <span className="text-sm text-gray-800">{feature}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Eligibility Criteria */}
        <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-white/50">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-gray-800">Eligibility Criteria</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2 mb-1">
                  <Users className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-800">Age Range</span>
                </div>
                <p className="text-sm text-gray-800">{loan.eligibility.minAge} - {loan.eligibility.maxAge} years</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-2 mb-1">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium text-green-800">Min. Salary</span>
                </div>
                <p className="text-sm text-gray-800">{formatCurrency(loan.eligibility.minSalary)}/month</p>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg border border-purple-200 col-span-2">
                <div className="flex items-center gap-2 mb-1">
                  <Building className="h-4 w-4 text-purple-600" />
                  <span className="text-sm font-medium text-purple-800">Employment Type</span>
                </div>
                <p className="text-sm text-gray-800">{loan.eligibility.employmentType}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Required Documents */}
        <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-white/50">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-gray-800">Required Documents</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {loan.documentsRequired.map((doc, index) => (
                <div key={index} className="flex items-center gap-2 p-3 bg-orange-50 rounded-lg border border-orange-200">
                  <FileText className="h-4 w-4 text-orange-600 flex-shrink-0" />
                  <span className="text-sm text-gray-800 capitalize">{doc.replace('_', ' ')}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Benefits */}
        <Card className="bg-white/90 backdrop-blur-xl shadow-xl border-white/50">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-gray-800">Additional Benefits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {loan.benefits.map((benefit, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-indigo-50 rounded-lg border border-indigo-200">
                  <Award className="h-4 w-4 text-indigo-600 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-gray-800">{benefit}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Apply Now Section */}
        <Card className="bg-gradient-to-r from-orange-500 to-orange-600 border-0">
          <CardContent className="p-6 text-center">
            <div className="text-white mb-4">
              <h3 className="text-xl font-bold mb-2">Ready to Apply?</h3>
              <p className="text-orange-100">Get instant approval and funds in your account</p>
            </div>
            <Button
              onClick={handleApply}
              className="w-full h-12 bg-white text-orange-600 hover:bg-gray-100 font-bold rounded-2xl shadow-lg"
              data-testid="button-apply-now"
            >
              <CreditCard className="h-4 w-4 mr-2" />
              Apply Now - {loan.approvalTime}
            </Button>
            <p className="text-orange-100 text-xs mt-3">
              100% secure application • No hidden charges • Quick approval
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}