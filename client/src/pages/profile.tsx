import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { BottomNavigation } from "@/components/ui/bottom-navigation";
import { GlassmorphicCard } from "@/components/ui/glassmorphic-card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { 
  User, 
  Bookmark, 
  MessageCircle, 
  Globe, 
  Lock, 
  Key, 
  FileText, 
  Shield, 
  Headphones, 
  LogOut,
  ChevronRight,
  ShieldCheck,
  Crown,
  Calendar,
  Settings,
  CreditCard,
  RefreshCw,
  X
} from "lucide-react";

export default function Profile() {
  const { user, isAuthenticated, logout } = useAuth();
  const [, navigate] = useLocation();
  
  // Mock subscription data
  const [subscription] = useState({
    isActive: true,
    plan: 'Pro Monthly',
    daysLeft: 17,
    nextBilling: '2024-09-20',
    amount: 399,
    features: ['All Pro Tools', 'Priority Support', 'Advanced Analytics', 'Custom Reports']
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, navigate]);

  const handleLogout = () => {
    logout();
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20 animate-fade-in">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-red-600 pt-12 pb-8 px-4">
        <div className="text-center">
          <div className="w-20 h-20 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-2xl" data-testid="profile-avatar">
              {user?.name?.substring(0, 2).toUpperCase() || "U"}
            </span>
          </div>
          <h2 className="text-white font-semibold text-xl" data-testid="profile-name">
            {user?.name || "User"}
          </h2>
          <p className="text-blue-100 text-sm" data-testid="profile-phone">
            +91-{user?.phone}
          </p>
          <div className="flex items-center justify-center gap-2 mt-2">
            <ShieldCheck className="h-4 w-4 text-green-400" />
            <span className="text-green-300 text-xs">Verified Customer</span>
          </div>
        </div>
      </div>

      <div className="px-4 py-6 space-y-4">
        {/* Pro Subscription Section */}
        {subscription.isActive ? (
          <GlassmorphicCard hover className="bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-200">
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
                    <Crown className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 text-lg">Pro Active</h3>
                    <p className="text-gray-600 text-sm">{subscription.plan}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-orange-600">₹{subscription.amount}</div>
                  <div className="text-gray-500 text-sm">per month</div>
                </div>
              </div>

              {/* Days Left */}
              <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 border border-orange-200/50">
                <div className="flex items-center gap-3 mb-3">
                  <Calendar className="h-5 w-5 text-orange-600" />
                  <div>
                    <p className="font-semibold text-gray-800">{subscription.daysLeft} days remaining</p>
                    <p className="text-gray-600 text-sm">Next billing: {subscription.nextBilling}</p>
                  </div>
                </div>
                
                {/* Progress bar */}
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-orange-500 to-red-500 h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${(subscription.daysLeft / 30) * 100}%` }}
                  ></div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-3 gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex flex-col items-center gap-1 h-auto py-3 border-red-200 text-red-600 hover:bg-red-50"
                  data-testid="button-cancel-subscription"
                >
                  <X className="h-4 w-4" />
                  <span className="text-xs">Cancel</span>
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  className="flex flex-col items-center gap-1 h-auto py-3 border-orange-200 text-orange-600 hover:bg-orange-50"
                  data-testid="button-renew-subscription"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span className="text-xs">Renew</span>
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  className="flex flex-col items-center gap-1 h-auto py-3 border-green-200 text-green-600 hover:bg-green-50"
                  onClick={() => navigate("/pro-tools")}
                  data-testid="button-extend-subscription"
                >
                  <CreditCard className="h-4 w-4" />
                  <span className="text-xs">Extend</span>
                </Button>
              </div>
            </div>
          </GlassmorphicCard>
        ) : (
          <GlassmorphicCard hover className="bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200">
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Crown className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-bold text-gray-800 text-lg mb-2">Upgrade to Pro</h3>
              <p className="text-gray-600 text-sm mb-4">Unlock all premium features and tools</p>
              <Button
                onClick={() => navigate("/pro-tools")}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8"
                data-testid="button-upgrade-to-pro"
              >
                <Crown className="h-4 w-4 mr-2" />
                Get Pro Access
              </Button>
            </div>
          </GlassmorphicCard>
        )}

        {/* Account Section */}
        <GlassmorphicCard hover className="bg-white">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <User className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="font-medium text-gray-800">InCred user</p>
                <p className="text-gray-600 text-sm" data-testid="user-id">
                  {user?.phone}
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-gray-400" />
          </div>
        </GlassmorphicCard>

        {/* Bookmarks Section */}
        <GlassmorphicCard hover className="bg-white">
          <h3 className="font-semibold text-gray-800 mb-4">Bookmarks</h3>
          <Button
            variant="ghost"
            className="w-full justify-between p-0 h-auto"
            data-testid="button-bookmarks"
          >
            <div className="flex items-center gap-3 py-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Bookmark className="h-5 w-5 text-blue-600" />
              </div>
              <p className="font-medium text-gray-800">Read bookmarked articles</p>
            </div>
            <ChevronRight className="h-4 w-4 text-gray-400" />
          </Button>
        </GlassmorphicCard>

        {/* General Settings */}
        <GlassmorphicCard hover className="bg-white">
          <h3 className="font-semibold text-gray-800 mb-4">General Settings</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <MessageCircle className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-800">WhatsApp notification</p>
                  <p className="text-gray-600 text-sm">Get notification on WhatsApp</p>
                </div>
              </div>
              <Switch defaultChecked data-testid="switch-whatsapp" />
            </div>

            <Button
              variant="ghost"
              className="w-full justify-between p-0 h-auto"
              data-testid="button-language"
            >
              <div className="flex items-center gap-3 py-2">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Globe className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-800">Language</p>
                  <p className="text-gray-600 text-sm">Change app language</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-gray-400" />
            </Button>
          </div>
        </GlassmorphicCard>

        {/* Security Section */}
        <GlassmorphicCard hover className="bg-white">
          <h3 className="font-semibold text-gray-800 mb-4">Security</h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <Lock className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-800">Pin login</p>
                  <p className="text-gray-600 text-sm">Enable/Disable pin</p>
                </div>
              </div>
              <Switch defaultChecked data-testid="switch-pin-login" />
            </div>

            <Button
              variant="ghost"
              className="w-full justify-between p-0 h-auto"
              data-testid="button-change-pin"
            >
              <div className="flex items-center gap-3 py-2">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Key className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-800">Change security pin</p>
                  <p className="text-gray-600 text-sm">Change the 4 digit security pin</p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-gray-400" />
            </Button>
          </div>
        </GlassmorphicCard>

        {/* Others Section */}
        <GlassmorphicCard hover className="bg-white">
          <h3 className="font-semibold text-gray-800 mb-4">Others</h3>
          
          <div className="space-y-1">
            <Button
              variant="ghost"
              className="w-full justify-between p-0 h-auto"
              data-testid="button-terms"
            >
              <div className="flex items-center gap-3 py-3">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <FileText className="h-5 w-5 text-gray-600" />
                </div>
                <p className="font-medium text-gray-800">Terms & Conditions</p>
              </div>
              <ChevronRight className="h-4 w-4 text-gray-400" />
            </Button>

            <Button
              variant="ghost"
              className="w-full justify-between p-0 h-auto"
              data-testid="button-privacy"
            >
              <div className="flex items-center gap-3 py-3">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <Shield className="h-5 w-5 text-gray-600" />
                </div>
                <p className="font-medium text-gray-800">Privacy Policy</p>
              </div>
              <ChevronRight className="h-4 w-4 text-gray-400" />
            </Button>

            <Button
              variant="ghost"
              className="w-full justify-between p-0 h-auto"
              data-testid="button-support"
            >
              <div className="flex items-center gap-3 py-3">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <Headphones className="h-5 w-5 text-gray-600" />
                </div>
                <p className="font-medium text-gray-800">Customer Support</p>
              </div>
              <ChevronRight className="h-4 w-4 text-gray-400" />
            </Button>

            <Button
              onClick={() => navigate("/support")}
              variant="ghost"
              className="w-full justify-between p-0 h-auto"
              data-testid="button-customer-support"
            >
              <div className="flex items-center gap-3 py-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Headphones className="h-5 w-5 text-blue-600" />
                </div>
                <p className="font-medium text-gray-800">Customer Support</p>
              </div>
              <ChevronRight className="h-4 w-4 text-gray-400" />
            </Button>

            <Button
              onClick={handleLogout}
              variant="ghost"
              className="w-full justify-between p-0 h-auto"
              data-testid="button-logout"
            >
              <div className="flex items-center gap-3 py-3">
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <LogOut className="h-5 w-5 text-red-600" />
                </div>
                <p className="font-medium text-gray-800">Logout</p>
              </div>
              <ChevronRight className="h-4 w-4 text-gray-400" />
            </Button>
          </div>
        </GlassmorphicCard>
      </div>

      <BottomNavigation />
    </div>
  );
}
