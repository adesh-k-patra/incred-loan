import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { BottomNavigation } from "@/components/ui/bottom-navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { 
  ArrowRight,
  Crown,
  Sparkles,
  Check,
  Star,
  Zap
} from "lucide-react";
import { FEATURES_CONFIG, SUBSCRIPTION_PLANS, type FeatureConfig } from "../../../shared/features-config";

// Use FeatureConfig interface from shared config

export default function ProTools() {
  const { isAuthenticated, isLoading } = useAuth();
  const [, navigate] = useLocation();
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [subscriptionType, setSubscriptionType] = useState<'monthly' | 'yearly' | null>(null);
  
  // Mock subscription status
  const [userSubscription] = useState({
    isSubscribed: true,
    plan: 'monthly' as 'monthly' | 'yearly',
    daysLeft: 17,
    features: ['myreport', 'coach', 'repayment-calculator']
  });

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, isLoading, navigate]);

  const tools = FEATURES_CONFIG;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "premium":
        return (
          <Badge className="bg-gradient-to-r from-purple-500 to-purple-600 text-white border-0 text-xs">
            <Crown className="h-3 w-3 mr-1" />
            Premium
          </Badge>
        );
      case "new":
        return (
          <Badge className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0 text-xs">
            <Sparkles className="h-3 w-3 mr-1" />
            New
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="text-xs text-gray-600 border-gray-300">
            Free
          </Badge>
        );
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 pb-20">
      {/* Modern Header */}
      <div className="bg-gradient-to-r from-orange-500 via-orange-600 to-red-600 pt-12 pb-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative z-10 max-w-6xl mx-auto">
          
          {/* Header Title */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-3">InCred Pro Tools</h1>
            <p className="text-white/90 text-lg">Advanced financial tools for smart decisions</p>
          </div>

          {/* Subscription Status Card */}
          <div className="max-w-md mx-auto mb-8">
            {userSubscription.isSubscribed ? (
              <div className="bg-white/20 backdrop-blur-md rounded-2xl p-6 border border-white/30 shadow-2xl">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-white font-bold text-lg">Pro Active</h3>
                    <p className="text-white/80 text-sm">{userSubscription.daysLeft} days remaining</p>
                  </div>
                  <div className="text-right">
                    <div className="text-white text-2xl font-bold">₹599</div>
                    <div className="text-white/80 text-sm">per month</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-400" />
                  <span className="text-white/90 text-sm">All 9 features unlocked</span>
                </div>
              </div>
            ) : (
              <div className="bg-white/20 backdrop-blur-md rounded-2xl p-6 border border-white/30 shadow-2xl text-center">
                <h3 className="text-white font-bold text-lg mb-2">Unlock All Features</h3>
                <p className="text-white/80 text-sm mb-4">Get unlimited access to all professional tools</p>
                <Button 
                  onClick={() => setShowSubscriptionModal(true)}
                  className="bg-white text-blue-600 hover:bg-white/90 font-bold px-8 py-2 rounded-xl"
                >
                  <Crown className="h-4 w-4 mr-2" />
                  Upgrade to Pro
                </Button>
              </div>
            )}
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto">
            <div className="text-center bg-white/15 backdrop-blur-md rounded-xl p-3 border border-white/20">
              <div className="text-white text-2xl font-bold">9</div>
              <div className="text-white/80 text-sm">Pro Tools</div>
            </div>
            <div className="text-center bg-white/15 backdrop-blur-md rounded-xl p-3 border border-white/20">
              <div className="text-white text-2xl font-bold">₹15</div>
              <div className="text-white/80 text-sm">Per Feature</div>
            </div>
            <div className="text-center bg-white/15 backdrop-blur-md rounded-xl p-3 border border-white/20">
              <div className="text-white text-2xl font-bold">₹599</div>
              <div className="text-white/80 text-sm">All Access</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tools Grid */}
      <div className="px-6 -mt-12 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tools.map((tool) => {
            const ToolIcon = tool.icon;
            const hasAccess = userSubscription.features.includes(tool.id) || tool.status === "free";
            
            return (
              <div
                key={tool.id}
                className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-white/40 shadow-lg hover:shadow-xl transition-all duration-300 group hover:scale-105"
                style={{ 
                  boxShadow: '0 8px 32px rgba(31, 38, 135, 0.15), 0 2px 8px rgba(0, 0, 0, 0.1)' 
                }}
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-14 h-14 bg-gradient-to-br ${tool.color} rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <ToolIcon className="h-7 w-7 text-white" />
                  </div>
                  {getStatusBadge(tool.status)}
                </div>

                {/* Content */}
                <div className="mb-4">
                  <h3 className="font-bold text-gray-800 text-lg mb-2 group-hover:text-blue-600 transition-colors">
                    {tool.name}
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    {tool.description}
                  </p>
                </div>

                {/* Features */}
                <div className="space-y-2 mb-6">
                  {tool.advantages.slice(0, 3).map((advantage, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                      <span className="text-gray-600 text-xs">{advantage}</span>
                    </div>
                  ))}
                </div>

                {/* Action */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="text-sm">
                    {tool.status === "free" ? (
                      <span className="text-green-600 font-medium">Free</span>
                    ) : hasAccess ? (
                      <span className="text-blue-600 font-medium">Unlocked</span>
                    ) : (
                      <span className="text-gray-600">₹15 one-time</span>
                    )}
                  </div>
                  
                  <Button
                    onClick={() => navigate(tool.route)}
                    size="sm"
                    className={`
                      ${hasAccess 
                        ? "bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white" 
                        : "bg-gray-100 hover:bg-gray-200 text-gray-700"
                      } 
                      rounded-xl px-4 py-2 font-medium transition-all duration-200
                    `}
                  >
                    {hasAccess ? "Use Now" : "Try \u20b915"}
                    <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Pricing Section */}
        <div className="mt-16 max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-3">Choose Your Plan</h2>
            <p className="text-gray-600">Unlock unlimited access to all professional tools</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Monthly Plan */}
            <div className="bg-white/80 backdrop-blur-md rounded-2xl p-8 border border-white/40 shadow-lg">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Crown className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">Monthly Pro</h3>
                <div className="text-4xl font-bold text-purple-600 mb-1">{SUBSCRIPTION_PLANS.monthly.price}</div>
                <div className="text-gray-600 text-sm">per month</div>
              </div>
              
              <div className="space-y-3 mb-8">
                {SUBSCRIPTION_PLANS.monthly.features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <Check className="h-4 w-4 text-green-500" />
                    <span className="text-gray-700 text-sm">{feature}</span>
                  </div>
                ))}
              </div>
              
              <Button className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white py-3 rounded-xl font-bold">
                Start Monthly Plan
              </Button>
            </div>

            {/* Yearly Plan */}
            <div className="bg-white/80 backdrop-blur-md rounded-2xl p-8 border border-green-400/40 shadow-lg relative">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <Badge className="bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-1">
                  <Star className="h-3 w-3 mr-1" />
                  Best Value
                </Badge>
              </div>
              
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Zap className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">Yearly Pro</h3>
                <div className="text-4xl font-bold text-green-600 mb-1">{SUBSCRIPTION_PLANS.yearly.price}</div>
                <div className="text-gray-600 text-sm">per year</div>
                <div className="text-green-600 text-xs font-medium mt-1">Save {SUBSCRIPTION_PLANS.yearly.savings}</div>
              </div>
              
              <div className="space-y-3 mb-8">
                {SUBSCRIPTION_PLANS.yearly.features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <Check className="h-4 w-4 text-green-500" />
                    <span className="text-gray-700 text-sm">{feature}</span>
                  </div>
                ))}
              </div>
              
              <Button className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white py-3 rounded-xl font-bold">
                Start Yearly Plan
              </Button>
            </div>
          </div>

          {/* Value Proposition */}
          <div className="mt-8 text-center">
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-200/50">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="flex items-center justify-center gap-2">
                  <span className="text-gray-600">Individual features:</span>
                  <span className="font-bold text-red-600 line-through">₹150</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-gray-600">Monthly package:</span>
                  <span className="font-bold text-purple-600">{SUBSCRIPTION_PLANS.monthly.price}/month</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-gray-600">Yearly package:</span>
                  <span className="font-bold text-green-600">{SUBSCRIPTION_PLANS.yearly.price}/year</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <BottomNavigation />

      {/* Subscription Modal */}
      <Dialog open={showSubscriptionModal} onOpenChange={setShowSubscriptionModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Choose Your Plan</DialogTitle>
            <DialogDescription>
              Get unlimited access to all Pro features
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Monthly Plan */}
            <div 
              className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                subscriptionType === 'monthly' ? 'border-purple-500 bg-purple-50' : 'border-gray-200'
              }`}
              onClick={() => setSubscriptionType('monthly')}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-800">Monthly Plan</h3>
                  <p className="text-sm text-gray-600">Cancel anytime</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-purple-600">₹599</div>
                  <div className="text-sm text-gray-500">per month</div>
                </div>
              </div>
            </div>

            {/* Yearly Plan */}
            <div 
              className={`p-4 rounded-xl border-2 cursor-pointer transition-all relative ${
                subscriptionType === 'yearly' ? 'border-green-500 bg-green-50' : 'border-gray-200'
              }`}
              onClick={() => setSubscriptionType('yearly')}
            >
              <Badge className="absolute -top-2 left-4 bg-green-500 text-white text-xs">
                Save 17%
              </Badge>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-800">Yearly Plan</h3>
                  <p className="text-sm text-gray-600">2 months free</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-green-600">₹5,999</div>
                  <div className="text-sm text-gray-500">per year</div>
                </div>
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <Button 
                variant="outline" 
                className="flex-1" 
                onClick={() => setShowSubscriptionModal(false)}
              >
                Cancel
              </Button>
              <Button 
                className={`flex-1 ${
                  subscriptionType === 'yearly' 
                    ? 'bg-green-600 hover:bg-green-700' 
                    : 'bg-purple-600 hover:bg-purple-700'
                } text-white`}
                disabled={!subscriptionType}
              >
                Subscribe
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}