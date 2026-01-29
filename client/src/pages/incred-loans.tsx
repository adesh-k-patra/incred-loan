import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getAuthHeaders } from "@/lib/auth";
import { 
  ArrowLeft,
  Shield,
  TrendingUp,
  CheckCircle,
  Star,
  Clock,
  Award,
  Zap,
  CreditCard,
  Building,
  Car,
  GraduationCap,
  Briefcase,
  ArrowRight,
  Percent,
  DollarSign,
  Calendar,
  Target,
  Home
} from "lucide-react";

interface LoanOffer {
  id: string;
  lenderName: string;
  lenderLogo: string;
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
}

const incredLoans = [
  {
    id: "incred-personal-1",
    productName: "InCred Personal Loan",
    lenderName: "InCred Finance",
    category: "personal",
    interestRate: 10.5,
    maxAmount: 5000000,
    minAmount: 100000,
    tenure: "12-60 months",
    processingFee: "1.5% + GST",
    rating: 4.8,
    reviews: 15420,
    features: ["Instant approval", "Flexible tenure", "Minimal documentation"],
    benefits: ["No prepayment charges", "Quick disbursal", "Competitive rates"],
    approvalTime: "2 minutes",
    tags: ["Popular", "Quick approval"],
    emi: 8500,
    eligibility: {
      minAge: 21,
      maxAge: 60,
      minSalary: 25000,
      employmentType: "Salaried/Self-employed"
    },
    documentsRequired: ["PAN Card", "Aadhaar", "Salary slips"],
    color: "from-blue-500 to-indigo-600",
    lenderLogo: "IC"
  },
  {
    id: "incred-home-1",
    productName: "InCred Home Loan",
    category: "home",
    interestRate: 8.75,
    maxAmount: 50000000,
    minAmount: 1000000,
    tenure: "10-30 years",
    processingFee: "0.5% + GST",
    rating: 4.9,
    reviews: 8920,
    features: ["Special rates for women", "Balance transfer option", "Top-up facility"],
    benefits: ["Zero prepayment charges", "Quick approval", "Doorstep service"],
    approvalTime: "48 hours",
    tags: ["Best rates", "Women special"],
    emi: 7250,
    eligibility: {
      minAge: 21,
      maxAge: 65,
      minSalary: 40000,
      employmentType: "Salaried/Self-employed"
    },
    documentsRequired: ["Property papers", "Income proof", "Identity proof"]
  },
  {
    id: "incred-auto-1",
    productName: "InCred Car Loan",
    category: "auto",
    interestRate: 9.25,
    maxAmount: 2000000,
    minAmount: 200000,
    tenure: "1-7 years",
    processingFee: "1% + GST",
    rating: 4.7,
    reviews: 12340,
    features: ["Up to 90% financing", "New & used cars", "Insurance included"],
    benefits: ["Quick approval", "Doorstep delivery", "Flexible EMI"],
    approvalTime: "4 hours",
    tags: ["Fast approval", "90% funding"],
    emi: 15200,
    eligibility: {
      minAge: 21,
      maxAge: 60,
      minSalary: 30000,
      employmentType: "Salaried/Self-employed"
    },
    documentsRequired: ["RC copy", "Insurance", "Income proof"]
  },
  {
    id: "incred-education-1",
    productName: "InCred Education Loan",
    category: "education",
    interestRate: 9.5,
    maxAmount: 7500000,
    minAmount: 100000,
    tenure: "5-15 years",
    processingFee: "1% + GST",
    rating: 4.8,
    reviews: 6780,
    features: ["Study abroad coverage", "Moratorium period", "No collateral for <7.5L"],
    benefits: ["Tax benefits", "Flexible repayment", "Career guidance"],
    approvalTime: "24 hours",
    tags: ["Study abroad", "No collateral"],
    emi: 9800,
    eligibility: {
      minAge: 16,
      maxAge: 35,
      minSalary: 20000,
      employmentType: "Student/Parent"
    },
    documentsRequired: ["Admission letter", "Academic records", "Income proof"]
  },
  {
    id: "incred-business-1",
    productName: "InCred Business Loan",
    category: "business",
    interestRate: 11.5,
    maxAmount: 10000000,
    minAmount: 500000,
    tenure: "1-5 years",
    processingFee: "2% + GST",
    rating: 4.6,
    reviews: 4560,
    features: ["Working capital", "Business expansion", "Equipment financing"],
    benefits: ["Quick disbursal", "Minimal collateral", "Business support"],
    approvalTime: "3 days",
    tags: ["SME friendly", "Growth funding"],
    emi: 22000,
    eligibility: {
      minAge: 21,
      maxAge: 65,
      minSalary: 0,
      employmentType: "Business owner"
    },
    documentsRequired: ["Business proof", "GST returns", "Bank statements"]
  }
];

const categoryIcons = {
  personal: CreditCard,
  home: Building,
  auto: Car,
  education: GraduationCap,
  business: Briefcase
};

export default function InCredLoans() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState("all");

  const categories = [
    { id: "all", name: "All Products", count: incredLoans.length },
    { id: "personal", name: "Personal", count: incredLoans.filter(l => l.category === 'personal').length },
    { id: "home", name: "Home", count: incredLoans.filter(l => l.category === 'home').length },
    { id: "auto", name: "Auto", count: incredLoans.filter(l => l.category === 'auto').length },
    { id: "education", name: "Education", count: incredLoans.filter(l => l.category === 'education').length },
    { id: "business", name: "Business", count: incredLoans.filter(l => l.category === 'business').length }
  ];

  const filteredLoans = selectedCategory === "all" 
    ? incredLoans 
    : incredLoans.filter(loan => loan.category === selectedCategory);

  const formatAmount = (amount: number) => {
    if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
    return `₹${(amount / 1000).toFixed(0)}K`;
  };

  const handleApplyLoan = (loan: any) => {
    // Navigate to loan application with the loan type pre-selected
    navigate(`/loan-application?loanType=${loan.category}&productId=${loan.id}`);
  };

  if (!isAuthenticated) {
    navigate("/");
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 pt-8 pb-6 px-4">
        <div className="flex items-center gap-3 mb-4">
          <Button
            onClick={() => navigate("/")}
            variant="ghost"
            size="sm"
            className="text-white p-2 hover:bg-white/20 rounded-full"
            data-testid="button-back-home"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-white text-2xl font-bold">InCred Loan Products</h1>
            <p className="text-white/80 text-sm">Exclusively designed for your needs</p>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {categories.map((category) => (
            <Button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              variant={selectedCategory === category.id ? "default" : "outline"}
              size="sm"
              className={`flex-shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-all ${
                selectedCategory === category.id 
                  ? "bg-white text-orange-600 shadow-lg" 
                  : "bg-white/20 text-white border-white/30 hover:bg-white/30"
              }`}
              data-testid={`button-category-${category.id}`}
            >
              {category.name}
              <Badge variant="secondary" className="ml-1 text-xs h-4 px-1">
                {category.count}
              </Badge>
            </Button>
          ))}
        </div>
      </div>

      {/* InCred Benefits Banner */}
      <div className="px-4 pt-4 pb-2">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-100 rounded-xl p-4 border border-blue-200 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-gray-800 text-lg">Why Choose InCred?</h3>
              <p className="text-gray-600 text-sm">Direct lender • No hidden charges • RBI registered</p>
            </div>
          </div>
          
          <div className="grid grid-cols-3 gap-3 mt-4">
            <div className="text-center">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-1">
                <Zap className="h-4 w-4 text-green-600" />
              </div>
              <p className="text-xs text-gray-700 font-medium">2-min approval</p>
            </div>
            <div className="text-center">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-1">
                <Percent className="h-4 w-4 text-blue-600" />
              </div>
              <p className="text-xs text-gray-700 font-medium">Best rates</p>
            </div>
            <div className="text-center">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-1">
                <Shield className="h-4 w-4 text-purple-600" />
              </div>
              <p className="text-xs text-gray-700 font-medium">100% secure</p>
            </div>
          </div>
        </div>
      </div>

      {/* Loan Products List */}
      <div className="px-4 space-y-4">
        {filteredLoans.map((loan) => {
          const CategoryIcon = categoryIcons[loan.category as keyof typeof categoryIcons] || CreditCard;
          
          // Assign colors based on loan type for multi-color design
          const loanColors = {
            personal: "from-blue-500 to-indigo-600",
            home: "from-green-500 to-emerald-600", 
            auto: "from-orange-500 to-red-600",
            education: "from-purple-500 to-pink-600",
            business: "from-yellow-500 to-orange-600"
          };
          const cardColor = loanColors[loan.category as keyof typeof loanColors] || "from-gray-500 to-gray-600";
          
          return (
            <div 
              key={loan.id}
              className="relative group"
              data-testid={`loan-card-${loan.id}`}
            >
              {/* Glassmorphic background with 3D effect */}
              <div className="absolute -inset-0.5 bg-gradient-to-r opacity-75 rounded-2xl blur group-hover:opacity-100 transition duration-300"
                   style={{ background: `linear-gradient(135deg, ${cardColor.replace('from-', '').replace(' to-', ', ')})` }}>
              </div>
              
              <div 
                className="relative bg-white/90 backdrop-blur-lg rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 border border-white/30"
                style={{
                  transform: 'translateZ(0)',
                  backdropFilter: 'blur(20px)',
                  boxShadow: '0 8px 32px rgba(31, 38, 135, 0.15), 0 2px 8px rgba(0, 0, 0, 0.1)'
                }}
              >
                {/* Header with Logo and Badge */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    {/* Company Logo with Multi-color Gradient */}
                    <div className={`w-14 h-14 bg-gradient-to-br ${cardColor} rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      <div className="text-white font-bold text-sm">IC</div>
                    </div>
                    
                    <div>
                      <h3 className="font-bold text-gray-800 text-lg">{loan.productName}</h3>
                      <p className="text-sm text-gray-600 font-medium">InCred Finance</p>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 text-yellow-500 fill-current" />
                          <span className="text-sm font-medium text-gray-700">{loan.rating}</span>
                        </div>
                        <span className="text-gray-400">•</span>
                        <span className="text-sm text-gray-600">{loan.reviews.toLocaleString()} reviews</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Status Badge */}
                  {loan.tags.includes("Popular") && (
                    <Badge className="bg-gradient-to-r from-orange-500 to-orange-600 text-white border-0 text-xs">
                      <Zap className="h-3 w-3 mr-1" />
                      Popular
                    </Badge>
                  )}
                  {loan.tags.includes("Best rates") && (
                    <Badge className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0 text-xs">
                      <Target className="h-3 w-3 mr-1" />
                      Best Rate
                    </Badge>
                  )}
                  {loan.tags.includes("Fast approval") && (
                    <Badge className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0 text-xs">
                      <Zap className="h-3 w-3 mr-1" />
                      Fast
                    </Badge>
                  )}
                </div>

                {/* Interest Rate Highlight */}
                <div className="mb-4 text-center">
                  <div className={`inline-flex items-center gap-2 bg-gradient-to-r ${cardColor} px-4 py-2 rounded-xl shadow-lg`}>
                    <Percent className="h-4 w-4 text-white" />
                    <span className="text-2xl font-bold text-white">{loan.interestRate}%</span>
                    <span className="text-white/80 text-sm">interest rate</span>
                  </div>
                </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Loan Amount</p>
                  <p className="font-semibold text-gray-800">{formatAmount(loan.minAmount)} - {formatAmount(loan.maxAmount)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Tenure</p>
                  <p className="font-semibold text-gray-800">{loan.tenure}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Processing Fee</p>
                  <p className="font-semibold text-gray-800">{loan.processingFee}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Approval Time</p>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3 text-green-500" />
                    <p className="font-semibold text-green-600">{loan.approvalTime}</p>
                  </div>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-xs text-gray-500 mb-2">Key Features</p>
                <div className="flex flex-wrap gap-1">
                  {loan.features.map((feature, index) => (
                    <span 
                      key={index}
                      className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <p className="text-xs text-gray-500 mb-2">Benefits</p>
                <div className="space-y-1">
                  {loan.benefits.slice(0, 2).map((benefit, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <CheckCircle className="h-3 w-3 text-green-500 flex-shrink-0" />
                      <span className="text-xs text-gray-600">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={() => handleApplyLoan(loan)}
                  className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold py-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300"
                  data-testid={`button-apply-${loan.id}`}
                >
                  Apply Now
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
                <Button
                  variant="outline"
                  onClick={() => navigate(`/loan-calculator?type=${loan.category}&rate=${loan.interestRate}`)}
                  className="px-4 py-3 border-gray-300 hover:border-orange-500 hover:bg-orange-50 transition-all duration-300"
                  data-testid={`button-calculate-${loan.id}`}
                >
                  <DollarSign className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
          );
        })}
      </div>

      {/* Trust Footer */}
      <div className="px-4 pt-6 pb-4">
        <div className="bg-green-50 rounded-xl p-4 border border-green-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-green-800 font-semibold">RBI Registered NBFC</p>
              <p className="text-green-700 text-sm">License: N-14.01999 • ISO 27001 Certified</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

}