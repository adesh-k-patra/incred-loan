import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { GlassmorphicCard } from "@/components/ui/glassmorphic-card";
import { ArrowLeft, Calculator } from "lucide-react";

interface EMIResult {
  emi: number;
  totalAmount: number;
  totalInterest: number;
  principal: number;
}

export default function EmiCalculator() {
  const [loanAmount, setLoanAmount] = useState([500000]);
  const [interestRate, setInterestRate] = useState([12]);
  const [tenure, setTenure] = useState([3]);
  const [emiResult, setEmiResult] = useState<EMIResult | null>(null);
  const [, navigate] = useLocation();

  useEffect(() => {
    calculateEMI();
  }, [loanAmount, interestRate, tenure]);

  const calculateEMI = () => {
    const principal = loanAmount[0];
    const rate = interestRate[0] / 100 / 12;
    const months = tenure[0] * 12;

    if (rate === 0) {
      const emi = principal / months;
      setEmiResult({
        emi: Math.round(emi),
        totalAmount: principal,
        totalInterest: 0,
        principal,
      });
      return;
    }

    const emi = principal * rate * Math.pow(1 + rate, months) / (Math.pow(1 + rate, months) - 1);
    const totalAmount = emi * months;
    const totalInterest = totalAmount - principal;

    setEmiResult({
      emi: Math.round(emi),
      totalAmount: Math.round(totalAmount),
      totalInterest: Math.round(totalInterest),
      principal,
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatAmount = (amount: number) => {
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)}L`;
    }
    return `₹${(amount / 1000).toFixed(0)}K`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/10 to-transparent"></div>
        <div className="absolute top-0 left-0 w-96 h-96 bg-white/10 rounded-full -translate-x-48 -translate-y-48 blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-72 h-72 bg-pink-400/20 rounded-full translate-x-36 translate-y-36 blur-3xl"></div>
        
        <div className="relative z-10 pt-12 pb-8 px-6">
          <div className="flex items-center gap-4 mb-4">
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
              <h2 className="text-white font-bold text-2xl">EMI Calculator</h2>
              <p className="text-white/80 text-sm">Calculate your monthly payments</p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 -mt-4 relative z-20 pb-20 space-y-6">
        {/* Calculator Form */}
        <GlassmorphicCard className="bg-white/90 backdrop-blur-lg border border-white/50 card-hover">
          <div className="space-y-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-gray-700 text-sm font-medium">
                  Loan Amount
                </label>
                <span className="font-bold text-orange-600" data-testid="loan-amount-display">
                  {formatAmount(loanAmount[0])}
                </span>
              </div>
              <Slider
                value={loanAmount}
                onValueChange={setLoanAmount}
                max={5000000}
                min={50000}
                step={10000}
                className="w-full"
                data-testid="slider-loan-amount"
              />
              <div className="flex justify-between text-sm text-gray-600 mt-1">
                <span>₹50K</span>
                <span>₹50L</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-gray-700 text-sm font-medium">
                  Interest Rate (%)
                </label>
                <span className="font-bold text-orange-600" data-testid="interest-rate-display">
                  {interestRate[0]}%
                </span>
              </div>
              <Slider
                value={interestRate}
                onValueChange={setInterestRate}
                max={25}
                min={8}
                step={0.1}
                className="w-full"
                data-testid="slider-interest-rate"
              />
              <div className="flex justify-between text-sm text-gray-600 mt-1">
                <span>8%</span>
                <span>25%</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-gray-700 text-sm font-medium">
                  Loan Tenure
                </label>
                <span className="font-bold text-orange-600" data-testid="tenure-display">
                  {tenure[0]} Year{tenure[0] > 1 ? 's' : ''}
                </span>
              </div>
              <Slider
                value={tenure}
                onValueChange={setTenure}
                max={7}
                min={1}
                step={1}
                className="w-full"
                data-testid="slider-tenure"
              />
              <div className="flex justify-between text-sm text-gray-600 mt-1">
                <span>1 Yr</span>
                <span>7 Yrs</span>
              </div>
            </div>
          </div>
        </GlassmorphicCard>

        {/* EMI Results */}
        {emiResult && (
          <GlassmorphicCard variant="orange" className="text-center">
            <div className="mb-4">
              <p className="text-gray-700 text-sm mb-2">Monthly EMI</p>
              <p className="text-3xl font-bold text-orange-600" data-testid="emi-amount">
                {formatCurrency(emiResult.emi)}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <p className="text-gray-600 text-xs">Total Interest</p>
                <p className="font-bold text-gray-800" data-testid="total-interest">
                  {formatCurrency(emiResult.totalInterest)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-gray-600 text-xs">Total Amount</p>
                <p className="font-bold text-gray-800" data-testid="total-amount">
                  {formatCurrency(emiResult.totalAmount)}
                </p>
              </div>
            </div>
          </GlassmorphicCard>
        )}

        {/* EMI Breakdown Chart */}
        <GlassmorphicCard className="bg-white/90 backdrop-blur-lg border border-white/50 card-hover">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            EMI Breakdown
          </h3>
          
          {emiResult && (
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Principal Amount</span>
                <span className="font-medium text-gray-800">
                  {formatCurrency(emiResult.principal)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Interest</span>
                <span className="font-medium text-gray-800">
                  {formatCurrency(emiResult.totalInterest)}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t">
                <span className="font-semibold text-gray-800">Total Payable</span>
                <span className="font-bold text-orange-600">
                  {formatCurrency(emiResult.totalAmount)}
                </span>
              </div>
            </div>
          )}
        </GlassmorphicCard>

        <Button
          onClick={() => navigate("/loan-application")}
          className="w-full bg-primary text-primary-foreground py-4 rounded-lg font-semibold btn-3d"
          data-testid="button-apply-loan"
        >
          Apply for This Loan
        </Button>
      </div>
    </div>
  );
}
