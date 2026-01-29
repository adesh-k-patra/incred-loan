import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { BottomNavigation } from "@/components/ui/bottom-navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { getAuthHeaders } from "@/lib/auth";
import { 
  ArrowLeft,
  Search,
  Filter,
  Star,
  Clock,
  Shield,
  TrendingUp,
  CheckCircle,
  ExternalLink,
  Plus,
  X,
  SlidersHorizontal,
  Calculator,
  DollarSign,
  Building,
  Award,
  Percent,
  Calendar,
  Users,
  FileText,
  Phone,
  ChevronDown,
  ArrowUpDown,
  Car,
  BookOpen,
  Crown,
  ThumbsUp,
  Eye,
  Zap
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
  views: number;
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

export default function Marketplace() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedLoans, setSelectedLoans] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [sortBy, setSortBy] = useState("popularity");
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, authLoading, navigate]);

  // Mock loan data with updated views instead of reviews
  const mockLoans: LoanOffer[] = [
    {
      id: "hdfc-personal",
      lenderName: "HDFC Bank",
      lenderLogo: "🏦",
      productName: "Personal Loan Plus",
      interestRate: 10.5,
      maxAmount: 4000000,
      minAmount: 100000,
      tenure: "12-60 months",
      processingFee: "2.50%",
      rating: 4.5,
      views: 12450,
      features: ["Instant approval", "No collateral", "Flexible tenure", "Digital process"],
      eligibility: { minAge: 21, maxAge: 60, minSalary: 25000, employmentType: "Salaried" },
      benefits: ["Quick disbursement", "Competitive rates", "24/7 support"],
      tags: ["Popular", "Fast"],
      category: "personal",
      emi: 4299,
      approvalTime: "30 mins",
      documentsRequired: ["ID Proof", "Income Proof"],
      lenderUrl: "https://hdfc.com"
    },
    {
      id: "sbi-home",
      lenderName: "SBI",
      lenderLogo: "🏛️",
      productName: "Home Loan Supreme",
      interestRate: 8.65,
      maxAmount: 10000000,
      minAmount: 500000,
      tenure: "10-30 years",
      processingFee: "0.35%",
      rating: 4.2,
      views: 8900,
      features: ["Low interest", "Tax benefits", "Long tenure", "Govt. bank"],
      eligibility: { minAge: 25, maxAge: 65, minSalary: 40000, employmentType: "Salaried" },
      benefits: ["Lowest rates", "Government backed", "Tax savings"],
      tags: ["Lowest Rate", "Trusted"],
      category: "home",
      emi: 14560,
      approvalTime: "5-7 days",
      documentsRequired: ["ID Proof", "Income Proof", "Property Papers"],
      lenderUrl: "https://sbi.co.in"
    },
    {
      id: "axis-business",
      lenderName: "Axis Bank",
      lenderLogo: "🏪",
      productName: "Business Growth Loan",
      interestRate: 12.0,
      maxAmount: 7500000,
      minAmount: 200000,
      tenure: "12-84 months",
      processingFee: "2.00%",
      rating: 4.3,
      views: 5670,
      features: ["Working capital", "Equipment finance", "Quick approval", "Business support"],
      eligibility: { minAge: 25, maxAge: 65, minSalary: 0, employmentType: "Business" },
      benefits: ["Business insights", "Dedicated RM", "Flexible repayment"],
      tags: ["Business", "Growth"],
      category: "business",
      emi: 8945,
      approvalTime: "3-5 days",
      documentsRequired: ["Business Registration", "Financial Statements", "Bank Statements"],
      lenderUrl: "https://axisbank.com"
    },
    {
      id: "icici-car",
      lenderName: "ICICI Bank",
      lenderLogo: "🚗",
      productName: "Car Loan Express",
      interestRate: 8.95,
      maxAmount: 2000000,
      minAmount: 100000,
      tenure: "12-84 months",
      processingFee: "Nil",
      rating: 4.4,
      views: 9876,
      features: ["Zero processing fee", "85% financing", "Pre-approved", "Insurance assistance"],
      eligibility: { minAge: 21, maxAge: 65, minSalary: 20000, employmentType: "Salaried" },
      benefits: ["No processing fee", "Quick disbursal", "Insurance support"],
      tags: ["Zero Fee", "Popular"],
      category: "auto",
      emi: 3456,
      approvalTime: "24 hours",
      documentsRequired: ["ID Proof", "Income Proof", "Vehicle Quote"],
      lenderUrl: "https://icicibank.com"
    },
    {
      id: "kotak-education",
      lenderName: "Kotak Mahindra",
      lenderLogo: "🎓",
      productName: "Education Loan Pro",
      interestRate: 9.5,
      maxAmount: 2500000,
      minAmount: 50000,
      tenure: "5-15 years",
      processingFee: "1.00%",
      rating: 4.1,
      views: 3245,
      features: ["Study abroad", "Moratorium period", "Subsidized rates", "Co-applicant support"],
      eligibility: { minAge: 18, maxAge: 35, minSalary: 0, employmentType: "Student" },
      benefits: ["Study abroad coverage", "Flexible repayment", "Interest subsidy"],
      tags: ["Study Abroad", "Flexible"],
      category: "education",
      emi: 2789,
      approvalTime: "2-3 days",
      documentsRequired: ["ID Proof", "Admission Letter", "Course Details"],
      lenderUrl: "https://kotak.com"
    },
    {
      id: "bajaj-gold",
      lenderName: "Bajaj Finserv",
      lenderLogo: "🥇",
      productName: "Gold Loan Plus",
      interestRate: 11.5,
      maxAmount: 1000000,
      minAmount: 25000,
      tenure: "6-36 months",
      processingFee: "1.50%",
      rating: 4.0,
      views: 6789,
      features: ["Against gold", "Quick approval", "Doorstep service", "Part payment"],
      eligibility: { minAge: 18, maxAge: 70, minSalary: 0, employmentType: "Any" },
      benefits: ["Doorstep service", "Quick processing", "Flexible tenure"],
      tags: ["Doorstep", "Quick"],
      category: "gold",
      emi: 4567,
      approvalTime: "1 hour",
      documentsRequired: ["ID Proof", "Gold Ornaments"],
      lenderUrl: "https://bajajfinserv.in"
    }
  ];

  const { data: loans = mockLoans, isLoading } = useQuery({
    queryKey: ["/api/marketplace/loans", selectedCategory, priceRange.min, priceRange.max, sortBy],
    enabled: isAuthenticated,
    queryFn: async () => {
      return mockLoans;
    },
  });

  const categories = [
    { id: "all", name: "All Loans", icon: DollarSign, count: loans.length },
    { id: "personal", name: "Personal", icon: Users, count: loans.filter((l: LoanOffer) => l.category === 'personal').length },
    { id: "home", name: "Home", icon: Building, count: loans.filter((l: LoanOffer) => l.category === 'home').length },
    { id: "business", name: "Business", icon: TrendingUp, count: loans.filter((l: LoanOffer) => l.category === 'business').length },
    { id: "auto", name: "Car", icon: Car, count: loans.filter((l: LoanOffer) => l.category === 'auto').length },
    { id: "education", name: "Education", icon: BookOpen, count: loans.filter((l: LoanOffer) => l.category === 'education').length },
    { id: "gold", name: "Gold", icon: Award, count: loans.filter((l: LoanOffer) => l.category === 'gold').length }
  ];

  const filteredLoans = loans.filter((loan: LoanOffer) => {
    const matchesSearch = loan.lenderName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loan.productName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || loan.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleApplyNow = (loan: LoanOffer) => {
    console.log("Applying for loan:", loan.productName);
  };

  const toggleCompare = (loanId: string) => {
    setSelectedLoans(prev => 
      prev.includes(loanId) 
        ? prev.filter(id => id !== loanId)
        : prev.length < 3 ? [...prev, loanId] : prev
    );
  };

  if (!isAuthenticated) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading loan offers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20 lg:pb-4">
      <div className="max-w-7xl mx-auto lg:px-8">
      {/* Modern Header with Search */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 pt-8 pb-4 px-4 sticky top-0 z-40 shadow-lg">
        <div className="flex items-center gap-3 mb-4">
          <Button
            onClick={() => navigate("/")}
            variant="ghost"
            size="sm"
            className="text-white p-2 hover:bg-white/20"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-white text-xl font-bold">Loan Marketplace</h1>
            <p className="text-white/80 text-sm">Compare & Apply for Best Loans</p>
          </div>
          <Badge className="bg-white/20 text-white border-0">
            {filteredLoans.length} loans
          </Badge>
        </div>

        {/* Search Bar */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search loans, banks, or products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-3 rounded-xl bg-white/95 backdrop-blur border-0 focus:ring-2 focus:ring-white/50"
            data-testid="input-search-loans"
          />
        </div>

        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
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
                <Icon className="h-3 w-3 mr-1" />
                {category.name}
                {category.count > 0 && (
                  <Badge variant="secondary" className="ml-1 text-xs h-4 px-1">
                    {category.count}
                  </Badge>
                )}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Compare Bar */}
      {selectedLoans.length > 0 && (
        <div className="sticky top-[140px] z-30 bg-orange-600 px-4 py-2 text-white text-sm">
          <div className="flex items-center justify-between">
            <span>{selectedLoans.length} loans selected for comparison</span>
            <div className="flex items-center gap-2">
              {selectedLoans.length > 1 && (
                <Button 
                  size="sm" 
                  onClick={() => setShowCompare(true)}
                  className="bg-white text-orange-600 hover:bg-gray-100 text-xs"
                >
                  Compare Now
                </Button>
              )}
              <Button 
                size="sm" 
                variant="ghost" 
                onClick={() => setSelectedLoans([])}
                className="text-white hover:bg-white/20 text-xs"
              >
                Clear
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modern Loan Cards */}
      <div className="px-4 py-6">
        <div className="space-y-6">
          {filteredLoans.map((loan) => (
            <div key={loan.id} className="bg-white/95 backdrop-blur-lg rounded-3xl p-6 shadow-xl border border-gray-200/50 hover:shadow-2xl transition-all duration-300">
              
              {/* Loan Header */}
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-orange-100 to-orange-200 rounded-2xl flex items-center justify-center text-2xl shadow-lg">
                    {loan.lenderLogo}
                  </div>
                  <div>
                    <h3 className="font-bold text-xl text-gray-900 mb-1">{loan.productName}</h3>
                    <p className="text-gray-600 text-sm font-medium">{loan.lenderName}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-3 w-3 ${
                              star <= loan.rating
                                ? 'text-yellow-400 fill-current'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-gray-500">{loan.rating}</span>
                      <span className="text-xs text-gray-400">• {loan.views.toLocaleString()} views</span>
                    </div>
                  </div>
                </div>
                
                {/* Interest Rate Badge */}
                <div className="text-right">
                  <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2 rounded-xl shadow-lg">
                    <div className="text-2xl font-bold">{loan.interestRate}%</div>
                    <p className="text-xs text-green-100">Interest Rate</p>
                  </div>
                </div>
              </div>

              {/* Glassmorphic Key Details Cards */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                {/* Max Amount Card */}
                <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 backdrop-blur-sm rounded-2xl p-4 border border-blue-200/30 text-center">
                  <DollarSign className="h-5 w-5 text-blue-600 mx-auto mb-2" />
                  <div className="font-bold text-gray-900 text-lg">₹{(loan.maxAmount/100000).toFixed(0)}L</div>
                  <div className="text-xs text-gray-600">Max Amount</div>
                </div>
                
                {/* Approval Time Card */}
                <div className="bg-gradient-to-br from-orange-500/10 to-red-500/10 backdrop-blur-sm rounded-2xl p-4 border border-orange-200/30 text-center">
                  <Clock className="h-5 w-5 text-orange-600 mx-auto mb-2" />
                  <div className="font-bold text-gray-900 text-lg">{loan.approvalTime}</div>
                  <div className="text-xs text-gray-600">Approval Time</div>
                </div>
                
                {/* Processing Fee Card */}
                <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 backdrop-blur-sm rounded-2xl p-4 border border-purple-200/30 text-center">
                  <Percent className="h-5 w-5 text-purple-600 mx-auto mb-2" />
                  <div className="font-bold text-gray-900 text-lg">{loan.processingFee}</div>
                  <div className="text-xs text-gray-600">Processing Fee</div>
                </div>
              </div>

              {/* Features Tags */}
              <div className="mb-6">
                <div className="flex flex-wrap gap-2">
                  {loan.features.slice(0, 4).map((feature, index) => (
                    <span key={index} className="inline-flex items-center gap-1 text-xs bg-green-50 text-green-700 px-3 py-1 rounded-full border border-green-200">
                      <CheckCircle className="h-3 w-3" />
                      {feature}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="flex gap-3">
                {/* Main Apply Button - Orange */}
                <Button
                  onClick={() => handleApplyNow(loan)}
                  className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                  data-testid={`button-apply-${loan.id}`}
                >
                  <Zap className="h-4 w-4 mr-2" />
                  Apply Now
                </Button>

                {/* Calculator Button - Orange Outline */}
                <Button
                  variant="outline"
                  onClick={() => console.log("Calculate EMI for", loan.productName)}
                  className="border-2 border-orange-500 text-orange-600 hover:bg-orange-50 px-4 py-3 rounded-xl font-semibold"
                  data-testid={`button-calculate-${loan.id}`}
                >
                  <Calculator className="h-4 w-4" />
                </Button>

                {/* View Details Button - Orange Outline */}
                <Button
                  variant="outline"
                  onClick={() => console.log("View details for", loan.productName)}
                  className="border-2 border-orange-500 text-orange-600 hover:bg-orange-50 px-4 py-3 rounded-xl font-semibold"
                  data-testid={`button-details-${loan.id}`}
                >
                  <Eye className="h-4 w-4" />
                </Button>

                {/* Compare Toggle Button - Orange Outline */}
                <Button
                  variant="outline"
                  onClick={() => toggleCompare(loan.id)}
                  className={`border-2 px-4 py-3 rounded-xl font-semibold transition-all ${
                    selectedLoans.includes(loan.id)
                      ? "bg-orange-500 text-white border-orange-500"
                      : "border-orange-500 text-orange-600 hover:bg-orange-50"
                  }`}
                  data-testid={`button-compare-${loan.id}`}
                >
                  {selectedLoans.includes(loan.id) ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                </Button>
              </div>

              {/* Special Offers */}
              {(loan.processingFee === "Nil" || loan.tags.includes("Popular")) && (
                <div className="mt-4 p-3 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl border border-orange-200">
                  <div className="flex items-center gap-2 text-sm font-medium text-orange-700">
                    {loan.processingFee === "Nil" && (
                      <>
                        <Award className="h-4 w-4" />
                        <span>🎉 Special: Zero Processing Fee!</span>
                      </>
                    )}
                    {loan.tags.includes("Popular") && loan.processingFee !== "Nil" && (
                      <>
                        <ThumbsUp className="h-4 w-4" />
                        <span>🔥 Most Popular Choice!</span>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* No Results */}
        {filteredLoans.length === 0 && (
          <div className="text-center py-12">
            <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">No loans found</h3>
            <p className="text-gray-600 mb-4">Try adjusting your search or filters</p>
            <Button 
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("all");
                setPriceRange({ min: "", max: "" });
              }}
              className="bg-orange-500 hover:bg-orange-600 text-white"
            >
              Clear all filters
            </Button>
          </div>
        )}
      </div>

      {/* Comparison Modal */}
      {showCompare && selectedLoans.length > 1 && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Compare Loans</h2>
              <Button
                variant="ghost"
                onClick={() => setShowCompare(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="h-6 w-6" />
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {selectedLoans.map(loanId => {
                const loan = loans.find(l => l.id === loanId);
                if (!loan) return null;
                
                return (
                  <div key={loan.id} className="border border-gray-200 rounded-xl p-4">
                    <div className="text-center mb-4">
                      <div className="text-xl">{loan.lenderLogo}</div>
                      <h3 className="font-bold text-lg">{loan.productName}</h3>
                      <p className="text-gray-600 text-sm">{loan.lenderName}</p>
                    </div>
                    
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span>Interest Rate:</span>
                        <span className="font-semibold">{loan.interestRate}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Max Amount:</span>
                        <span className="font-semibold">₹{(loan.maxAmount/100000).toFixed(0)}L</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Approval Time:</span>
                        <span className="font-semibold">{loan.approvalTime}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Processing Fee:</span>
                        <span className="font-semibold">{loan.processingFee}</span>
                      </div>
                    </div>
                    
                    <Button
                      onClick={() => handleApplyNow(loan)}
                      className="w-full mt-4 bg-orange-500 hover:bg-orange-600 text-white"
                    >
                      Apply Now
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <BottomNavigation />
      </div>
    </div>
  );
}