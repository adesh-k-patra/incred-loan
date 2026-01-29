import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { GlassmorphicCard } from "@/components/ui/glassmorphic-card";
import { ArrowLeft, CheckCircle, Calculator, Zap } from "lucide-react";

export default function EligibilityCheck() {
  const [monthlyIncome, setMonthlyIncome] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [creditScore, setCreditScore] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const handleQuickCheck = async () => {
    if (!monthlyIncome || !employmentType) {
      toast({
        title: "Missing Information",
        description: "Please fill all required fields",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    // Simulate API call
    setTimeout(() => {
      const income = parseFloat(monthlyIncome);
      const eligible = income >= 25000;
      const maxAmount = eligible ? Math.min(income * 50, 1000000) : 0;
      
      setResult({
        eligible,
        maxAmount,
        interestRate: eligible ? "13.99" : null,
        processingTime: "2-3 hours",
        creditScore: creditScore || "750",
      });
      
      setIsLoading(false);
      
      if (eligible) {
        toast({
          title: "Great News! 🎉",
          description: `You're eligible for up to ₹${(maxAmount / 100000).toFixed(1)}L`,
        });
      }
    }, 2000);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gray-50 animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 pt-12 pb-6 px-4">
        <div className="flex items-center gap-4 mb-4">
          <Button
            onClick={() => navigate("/home")}
            variant="ghost"
            size="sm"
            className="text-white p-2"
            data-testid="button-back"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h2 className="text-white font-semibold text-xl">Quick Eligibility Check</h2>
            <p className="text-emerald-100 text-sm">Check your loan eligibility in seconds</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2 text-white/80 text-sm">
          <Zap className="h-4 w-4" />
          <span>Instant Results • No Credit Score Impact</span>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {!result && (
          <GlassmorphicCard className="bg-white/90 backdrop-blur-lg border border-white/50 card-hover">
            <div className="space-y-5">
              <div>
                <Label className="block text-gray-700 text-sm font-medium mb-2">
                  Monthly Income *
                </Label>
                <Input
                  type="number"
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(e.target.value)}
                  placeholder="Enter your monthly income"
                  className="text-lg"
                  data-testid="input-monthly-income"
                />
              </div>

              <div>
                <Label className="block text-gray-700 text-sm font-medium mb-2">
                  Employment Type *
                </Label>
                <Select onValueChange={setEmploymentType}>
                  <SelectTrigger data-testid="select-employment">
                    <SelectValue placeholder="Select employment type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="salaried">Salaried</SelectItem>
                    <SelectItem value="self-employed">Self Employed</SelectItem>
                    <SelectItem value="business">Business Owner</SelectItem>
                    <SelectItem value="professional">Professional</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="block text-gray-700 text-sm font-medium mb-2">
                  Credit Score (Optional)
                </Label>
                <Input
                  type="number"
                  value={creditScore}
                  onChange={(e) => setCreditScore(e.target.value)}
                  placeholder="Enter if known"
                  max="900"
                  min="300"
                  data-testid="input-credit-score"
                />
                <p className="text-gray-500 text-xs mt-1">
                  Don't worry if you don't know - we'll check for you
                </p>
              </div>

              <Button
                onClick={handleQuickCheck}
                disabled={isLoading}
                className="w-full bg-emerald-600 text-white py-4 rounded-lg font-semibold btn-3d"
                data-testid="button-check-eligibility"
              >
                {isLoading ? "Checking Eligibility..." : "Check Eligibility"}
              </Button>
            </div>
          </GlassmorphicCard>
        )}

        {result && (
          <div className="space-y-4">
            {result.eligible ? (
              <GlassmorphicCard className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
                <div className="text-center py-4">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  </div>
                  <h3 className="text-xl font-bold text-green-800 mb-2">
                    Congratulations! You're Eligible 🎉
                  </h3>
                  <p className="text-green-700 mb-4">
                    You can get a loan up to
                  </p>
                  <p className="text-3xl font-bold text-green-600 mb-2" data-testid="max-loan-amount">
                    {formatCurrency(result.maxAmount)}
                  </p>
                  <p className="text-green-600 text-sm">
                    Starting from {result.interestRate}% p.a.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-6 p-4 bg-white/50 rounded-lg">
                  <div className="text-center">
                    <p className="text-gray-600 text-xs">Processing Time</p>
                    <p className="font-semibold text-gray-800">{result.processingTime}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-600 text-xs">Your Credit Score</p>
                    <p className="font-semibold text-gray-800">{result.creditScore}</p>
                  </div>
                </div>
              </GlassmorphicCard>
            ) : (
              <GlassmorphicCard className="bg-gradient-to-br from-red-50 to-orange-50 border-red-200">
                <div className="text-center py-6">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-red-600 text-2xl">😔</span>
                  </div>
                  <h3 className="text-xl font-bold text-red-800 mb-2">
                    Not Eligible Right Now
                  </h3>
                  <p className="text-red-700 mb-4">
                    Based on your current income, you're not eligible for a loan at this time.
                  </p>
                  <p className="text-red-600 text-sm">
                    Minimum income requirement: ₹25,000/month
                  </p>
                </div>
              </GlassmorphicCard>
            )}

            <div className="grid grid-cols-1 gap-3">
              {result.eligible && (
                <Button
                  onClick={() => navigate("/loan-application")}
                  className="bg-emerald-600 text-white py-4 rounded-lg font-semibold btn-3d"
                  data-testid="button-apply-now"
                >
                  Apply Now
                </Button>
              )}
              
              <Button
                onClick={() => navigate("/emi-calculator")}
                variant="outline"
                className="py-4 rounded-lg font-semibold"
                data-testid="button-calculate-emi"
              >
                <Calculator className="h-4 w-4 mr-2" />
                Calculate EMI
              </Button>
              
              <Button
                onClick={() => setResult(null)}
                variant="ghost"
                className="py-3 text-gray-600"
                data-testid="button-check-again"
              >
                Check Again
              </Button>
            </div>
          </div>
        )}

        {/* Features */}
        <div className="grid grid-cols-3 gap-3">
          <GlassmorphicCard className="text-center p-3 bg-white/80">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
              <Zap className="h-5 w-5 text-blue-600" />
            </div>
            <p className="text-gray-800 font-medium text-xs">Instant</p>
            <p className="text-gray-600 text-xs">Results</p>
          </GlassmorphicCard>

          <GlassmorphicCard className="text-center p-3 bg-white/80">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-2">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <p className="text-gray-800 font-medium text-xs">No Impact</p>
            <p className="text-gray-600 text-xs">On Credit Score</p>
          </GlassmorphicCard>

          <GlassmorphicCard className="text-center p-3 bg-white/80">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-2">
              <span className="text-orange-600 text-sm font-bold">₹</span>
            </div>
            <p className="text-gray-800 font-medium text-xs">Up to</p>
            <p className="text-gray-600 text-xs">₹10 Lakh</p>
          </GlassmorphicCard>
        </div>
      </div>
    </div>
  );
}