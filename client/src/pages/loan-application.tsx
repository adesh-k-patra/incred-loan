import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { loanEligibilitySchema } from "@shared/schema";
import { getAuthHeaders } from "@/lib/auth";
import { 
  ArrowLeft, 
  CheckCircle, 
  Upload, 
  CreditCard, 
  Shield, 
  Plus,
  Sparkles,
  Target,
  Zap,
  TrendingUp,
  Award,
  Star,
  Clock,
  FileText,
  Building,
  Home,
  User,
  Camera,
  ScanLine
} from "lucide-react";
import type { LoanEligibility } from "@shared/schema";

export default function LoanApplication() {
  const [step, setStep] = useState(1);
  const [selectedLoanType, setSelectedLoanType] = useState('personal');
  const [enableAutoDebit, setEnableAutoDebit] = useState(true);
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const form = useForm<LoanEligibility>({
    resolver: zodResolver(loanEligibilitySchema),
    defaultValues: {
      maritalStatus: "",
      residenceType: "",
      dateOfBirth: "",
      gender: "",
      pincode: "",
      panCard: "",
      purpose: "",
    },
  });

  const eligibilityMutation = useMutation({
    mutationFn: async (data: LoanEligibility) => {
      const response = await fetch("/api/loans/eligibility", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to check eligibility");
      return response.json();
    },
    onSuccess: () => {
      setStep(2);
      toast({
        title: "Eligibility Confirmed",
        description: "Great! You qualify for our best loan offers!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to check eligibility. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: LoanEligibility) => {
    eligibilityMutation.mutate(data);
  };

  const loanTypes = [
    {
      type: 'personal',
      name: 'Personal Loan',
      icon: User,
      maxAmount: '₹50 Lakh',
      rate: '10.99%',
      tenure: 'Up to 7 years',
      gradient: 'from-orange-500 to-orange-600',
      description: 'For any personal need'
    },
    {
      type: 'home',
      name: 'Home Loan',
      icon: Home,
      maxAmount: '₹5 Crore',
      rate: '8.50%',
      tenure: 'Up to 30 years',
      gradient: 'from-emerald-500 to-teal-600',
      description: 'Build your dream home'
    },
    {
      type: 'business',
      name: 'Business Loan',
      icon: Building,
      maxAmount: '₹2 Crore',
      rate: '12.50%',
      tenure: 'Up to 10 years',
      gradient: 'from-orange-500 to-red-500',
      description: 'Grow your business'
    }
  ];

  if (!isAuthenticated) {
    navigate("/");
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Hero Header */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/10 to-transparent"></div>
        <div className="absolute top-0 left-0 w-96 h-96 bg-white/10 rounded-full -translate-x-48 -translate-y-48 blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-72 h-72 bg-pink-400/20 rounded-full translate-x-36 translate-y-36 blur-3xl"></div>
        
        <div className="relative z-10 pt-12 pb-8 px-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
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
                <h1 className="text-white font-bold text-2xl">Loan Application</h1>
                <p className="text-white/80 text-sm">Get instant approval in minutes</p>
              </div>
            </div>
            
            {/* Camera Icon for Document Scanning */}
            <Button
              variant="ghost"
              size="sm"
              className="p-3 text-white/80 hover:text-white hover:bg-white/20 rounded-full backdrop-blur-sm shadow-lg border border-white/20"
              data-testid="button-document-scanner"
              onClick={() => {
                // In a real app, this would trigger camera/document scanner
                toast({
                  title: "Document Scanner",
                  description: "Camera will open to scan and auto-fill documents",
                });
              }}
            >
              <Camera className="h-5 w-5" />
            </Button>
          </div>
          
          {/* Progress Indicator */}
          <div className="flex items-center justify-between mb-4">
            {[1, 2, 3].map((stepNum) => (
              <div key={stepNum} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  step >= stepNum 
                    ? 'bg-white text-orange-600 border-2 border-black/20' 
                    : 'bg-white/20 text-white/60 border-2 border-white/30'
                }`}>
                  {step > stepNum ? <CheckCircle className="h-5 w-5" /> : stepNum}
                </div>
                {stepNum < 3 && (
                  <div className={`h-1 w-16 ml-2 rounded-full ${
                    step > stepNum ? 'bg-white' : 'bg-white/20'
                  }`} />
                )}
              </div>
            ))}
          </div>
          
          <div className="flex justify-between text-xs text-white/80">
            <span className={step >= 1 ? "text-white font-semibold" : ""}>Choose Loan</span>
            <span className={step >= 2 ? "text-white font-semibold" : ""}>Personal Details</span>
            <span className={step >= 3 ? "text-white font-semibold" : ""}>Get Approved</span>
          </div>
        </div>
      </div>

      <div className="px-6 -mt-4 relative z-20 pb-20">
        {/* Step 1: Loan Type Selection */}
        {step === 1 && (
          <div className="space-y-6">
            {/* Welcome Card */}
            <div className="bg-white/90 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-white/50 card-3d-premium">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-black/20">
                  <Sparkles className="h-8 w-8 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Choose Your Loan Type</h2>
                <p className="text-gray-600">Select the perfect loan solution for your needs</p>
              </div>
              
              {/* Loan Benefits */}
              <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-gradient-to-r from-orange-50 to-orange-100 rounded-xl border-2 border-orange-200/50">
                <div className="text-center">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <Zap className="h-5 w-5 text-green-600" />
                  </div>
                  <p className="font-semibold text-sm text-gray-800">Instant</p>
                  <p className="text-xs text-gray-600">Approval</p>
                </div>
                <div className="text-center">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <Shield className="h-5 w-5 text-blue-600" />
                  </div>
                  <p className="font-semibold text-sm text-gray-800">100% Online</p>
                  <p className="text-xs text-gray-600">Process</p>
                </div>
                <div className="text-center">
                  <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                    <Award className="h-5 w-5 text-orange-600" />
                  </div>
                  <p className="font-semibold text-sm text-gray-800">Best Rates</p>
                  <p className="text-xs text-gray-600">Guaranteed</p>
                </div>
              </div>
            </div>

            {/* Loan Type Cards */}
            <div className="space-y-4">
              {loanTypes.map((loan) => {
                const Icon = loan.icon;
                const isSelected = selectedLoanType === loan.type;
                
                return (
                  <div
                    key={loan.type}
                    onClick={() => setSelectedLoanType(loan.type)}
                    className={`relative overflow-hidden rounded-2xl cursor-pointer transition-all duration-300 card-3d-premium ${
                      isSelected ? 'ring-2 ring-orange-500 shadow-2xl' : 'shadow-lg'
                    }`}
                  >
                    <div className={`bg-gradient-to-r ${loan.gradient} p-6 text-white`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                            <Icon className="h-6 w-6 text-white" />
                          </div>
                          <div>
                            <h3 className="font-bold text-lg">{loan.name}</h3>
                            <p className="text-white/80 text-sm">{loan.description}</p>
                          </div>
                        </div>
                        <div className={`w-6 h-6 rounded-full border-2 border-white flex items-center justify-center ${
                          isSelected ? 'bg-white' : 'bg-transparent'
                        }`}>
                          {isSelected && <div className="w-3 h-3 bg-orange-600 rounded-full" />}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-white/20">
                        <div>
                          <p className="text-white/70 text-xs">Max Amount</p>
                          <p className="font-bold text-sm">{loan.maxAmount}</p>
                        </div>
                        <div>
                          <p className="text-white/70 text-xs">Starting Rate</p>
                          <p className="font-bold text-sm">{loan.rate} p.a.</p>
                        </div>
                        <div>
                          <p className="text-white/70 text-xs">Tenure</p>
                          <p className="font-bold text-sm">{loan.tenure}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <Button
              onClick={() => setStep(2)}
              className="w-full py-4 rounded-xl font-semibold shadow-lg card-3d-premium"
              data-testid="button-select-loan-type"
            >
              <Target className="h-4 w-4 mr-2" />
              Continue with {loanTypes.find(l => l.type === selectedLoanType)?.name}
            </Button>
          </div>
        )}

        {/* Step 2: Personal Details */}
        {step === 2 && (
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="bg-white/90 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-white/50 card-3d-premium">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                  <User className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-xl text-gray-800">Personal Information</h3>
                  <p className="text-gray-600 text-sm">Help us understand you better</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="block text-gray-700 text-sm font-semibold mb-2">
                      Marital Status
                    </Label>
                    <Select onValueChange={(value) => form.setValue("maritalStatus", value)}>
                      <SelectTrigger className="h-12 rounded-xl border-2 border-gray-200 focus:border-orange-500" data-testid="select-marital-status">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="single">Single</SelectItem>
                        <SelectItem value="married">Married</SelectItem>
                        <SelectItem value="divorced">Divorced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="block text-gray-700 text-sm font-semibold mb-2">
                      Gender
                    </Label>
                    <Select onValueChange={(value) => form.setValue("gender", value)}>
                      <SelectTrigger className="h-12 rounded-xl border-2 border-gray-200 focus:border-orange-500">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label className="block text-gray-700 text-sm font-semibold mb-2">
                    Date of Birth
                  </Label>
                  <Input
                    placeholder="DD/MM/YYYY (e.g., 15/08/1990)"
                    {...form.register("dateOfBirth")}
                    className="h-12 rounded-xl border-2 border-gray-200 focus:border-orange-500"
                    data-testid="input-date-of-birth"
                  />
                </div>

                <div>
                  <Label className="block text-gray-700 text-sm font-semibold mb-2">
                    Residence Type
                  </Label>
                  <Select onValueChange={(value) => form.setValue("residenceType", value)}>
                    <SelectTrigger className="h-12 rounded-xl border-2 border-gray-200 focus:border-orange-500" data-testid="select-residence-type">
                      <SelectValue placeholder="Select residence type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="owned-by-parents">Owned by Parents</SelectItem>
                      <SelectItem value="self-owned">Self Owned</SelectItem>
                      <SelectItem value="rented">Rented</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="block text-gray-700 text-sm font-semibold mb-2">
                      PAN Card Number
                    </Label>
                    <Input
                      placeholder="ABCDE1234F"
                      {...form.register("panCard")}
                      className="h-12 rounded-xl border-2 border-gray-200 focus:border-orange-500 uppercase"
                      data-testid="input-pan-card"
                    />
                  </div>
                  
                  <div>
                    <Label className="block text-gray-700 text-sm font-semibold mb-2">
                      Pincode
                    </Label>
                    <Input
                      placeholder="123456"
                      {...form.register("pincode")}
                      className="h-12 rounded-xl border-2 border-gray-200 focus:border-orange-500"
                      data-testid="input-pincode"
                    />
                  </div>
                </div>

                <div>
                  <Label className="block text-gray-700 text-sm font-semibold mb-2">
                    Loan Purpose
                  </Label>
                  <Select onValueChange={(value) => form.setValue("purpose", value)}>
                    <SelectTrigger className="h-12 rounded-xl border-2 border-gray-200 focus:border-orange-500" data-testid="select-purpose">
                      <SelectValue placeholder="Select loan purpose" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general-purpose">General Purpose</SelectItem>
                      <SelectItem value="debt-consolidation">Debt Consolidation</SelectItem>
                      <SelectItem value="medical-expenses">Medical Expenses</SelectItem>
                      <SelectItem value="home-renovation">Home Renovation</SelectItem>
                      <SelectItem value="education">Education</SelectItem>
                      <SelectItem value="travel">Travel & Vacation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Security Badge */}
              <div className="mt-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <Shield className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-green-800 text-sm">Bank-Grade Security</p>
                    <p className="text-green-700 text-xs">All data encrypted and processed securely</p>
                  </div>
                  <div className="ml-auto flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star key={star} className="h-3 w-3 text-yellow-500 fill-current" />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <Button
              type="submit"
              disabled={eligibilityMutation.isPending}
              className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white py-4 rounded-xl font-semibold shadow-lg card-3d-premium border-2 border-black/20"
              data-testid="button-check-eligibility"
            >
              {eligibilityMutation.isPending ? (
                <>
                  <Clock className="h-4 w-4 mr-2 animate-spin" />
                  Checking Eligibility...
                </>
              ) : (
                <>
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Check My Eligibility
                </>
              )}
            </Button>
          </form>
        )}

        {/* Step 3: Loan Approved */}
        {step === 3 && (
          <div className="space-y-6">
            {/* Congratulations Card */}
            <div className="bg-white/90 backdrop-blur-xl rounded-2xl p-8 shadow-xl border border-white/50 text-center card-3d-premium">
              <div className="relative mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-10 w-10 text-white" />
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
              </div>
              
              <h2 className="text-3xl font-bold text-gray-800 mb-2">Congratulations!</h2>
              <p className="text-gray-600 text-lg mb-6">Your loan application has been pre-approved</p>
              
              {/* Loan Offer */}
              <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-6 text-white mb-6 border-2 border-black/20">
                <div className="flex items-center justify-center gap-2 mb-4">
                  <Award className="h-5 w-5" />
                  <span className="font-semibold">Pre-Approved Offer</span>
                </div>
                
                <div className="text-4xl font-bold mb-2">₹10,00,000</div>
                <div className="text-orange-200 mb-6">Maximum loan amount available</div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/20 rounded-xl p-3">
                    <p className="text-orange-200 text-xs">Interest Rate</p>
                    <p className="font-bold text-lg">10.99% p.a.</p>
                  </div>
                  <div className="bg-white/20 rounded-xl p-3">
                    <p className="text-orange-200 text-xs">Processing Fee</p>
                    <p className="font-bold text-lg">₹5,000</p>
                  </div>
                </div>
              </div>
              
              {/* Next Steps */}
              <div className="bg-blue-50 rounded-xl p-4 mb-6">
                <h4 className="font-semibold text-blue-800 mb-3">Next Steps:</h4>
                <div className="space-y-2 text-left">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-blue-700 text-sm">Complete document verification</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-blue-700 text-sm">Set up EMI auto-debit</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-blue-700 text-sm">Receive funds within 24 hours</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Button
                onClick={() => navigate("/emi-calculator")}
                variant="outline"
                className="py-4 rounded-xl border-2 border-orange-200 text-orange-600 hover:bg-orange-50 font-semibold"
                data-testid="button-calculate-emi"
              >
                <FileText className="h-4 w-4 mr-2" />
                Calculate EMI
              </Button>
              
              <Button
                onClick={() => navigate("/loan-confirmation")}
                className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white py-4 rounded-xl font-semibold shadow-lg card-3d-premium border-2 border-black/20"
                data-testid="button-continue-application"
              >
                <Zap className="h-4 w-4 mr-2" />
                Continue
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}