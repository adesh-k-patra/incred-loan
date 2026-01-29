import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { OtpInput } from "@/components/ui/otp-input";
import { verifyOtp } from "@/lib/auth";
import { Smartphone, Shield, CheckCircle, Zap, Award, ArrowLeft, Lock } from "lucide-react";

export default function Login() {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState<string[]>(Array(4).fill(""));
  const [step, setStep] = useState(1); // 1 = phone input, 2 = OTP verification
  const [isLoading, setIsLoading] = useState(false);
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { login } = useAuth();

  const handleSendOtp = async () => {
    if (!phone || phone.length !== 10) {
      toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid 10-digit mobile number",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    // Simulate OTP sending
    setTimeout(() => {
      setIsLoading(false);
      setStep(2);
      toast({
        title: "OTP Sent",
        description: `Verification code sent to +91-${phone}`,
      });
    }, 1000);
  };

  const handleVerifyOtp = async () => {
    const otpString = otp.join("");
    
    if (otpString.length !== 4) {
      toast({
        title: "Invalid OTP",
        description: "Please enter all 4 digits",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const response = await verifyOtp({ phone, otp: otpString });
      
      if (response.success && response.user) {
        // Add a small delay to ensure backend processing is complete
        await new Promise(resolve => setTimeout(resolve, 100));
        
        login(response.user);
        toast({
          title: "Login Successful",
          description: "Welcome to InCred Finance!",
        });
      } else {
        throw new Error(response.message || "Verification failed - invalid response");
      }
    } catch (error) {
      console.error("OTP verification error:", error);
      
      // More specific error handling
      const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
      
      toast({
        title: "Verification Failed",
        description: errorMessage.includes("Invalid phone number or OTP format") 
          ? "Please check your OTP and try again"
          : "Something went wrong. Please try again",
        variant: "destructive",
      });
      
      // Reset OTP input for retry
      setOtp(Array(4).fill(""));
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = () => {
    toast({
      title: "OTP Sent",
      description: "New OTP has been sent to your mobile number",
    });
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-orange-50 via-white to-orange-50 flex flex-col relative lg:flex-row lg:items-center lg:justify-center">
      {/* Decorative Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-72 h-72 bg-orange-200/30 rounded-full -translate-x-36 -translate-y-36 blur-3xl"></div>
        <div className="absolute top-1/3 right-0 w-64 h-64 bg-blue-200/20 rounded-full translate-x-32 blur-3xl"></div>
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-green-200/20 rounded-full translate-y-40 blur-3xl"></div>
      </div>

      {/* Header Section - Enhanced */}
      <div className="relative overflow-hidden flex-shrink-0 pt-12 pb-8 px-6 lg:hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500 via-orange-600 to-red-500 rounded-b-[3rem]"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/5 to-transparent rounded-b-[3rem]"></div>
        <div className="absolute top-0 left-0 w-48 h-48 bg-white/15 rounded-full -translate-x-24 -translate-y-24 blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-40 h-40 bg-yellow-400/25 rounded-full translate-x-20 translate-y-20 blur-3xl"></div>
        
        <div className="relative z-10">
          {step === 2 && (
            <div className="flex items-center gap-3 mb-8">
              <Button
                onClick={() => setStep(1)}
                variant="ghost"
                size="sm"
                className="p-3 text-white/80 hover:text-white hover:bg-white/20 rounded-full backdrop-blur-sm shadow-lg transition-all duration-300 border border-white/20"
                data-testid="button-back"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </div>
          )}
          
          <div className="text-center">
            {/* Logo Section */}
            <div className="inline-flex items-center gap-3 mb-8 justify-center">
              <div className="w-16 h-16 bg-white/25 backdrop-blur-sm rounded-2xl flex items-center justify-center border-2 border-white/40 shadow-xl">
                <span className="text-white text-2xl font-bold">I</span>
              </div>
              <div>
                <span className="text-white text-3xl font-bold tracking-tight">InCred</span>
                <span className="text-white/90 text-2xl font-light ml-1">Finance</span>
              </div>
            </div>
            
            <h1 className="text-white text-3xl font-bold mb-3 leading-tight">
              {step === 1 ? "Welcome Back" : "Verify Your Number"}
            </h1>
            <p className="text-white/85 text-base leading-relaxed max-w-md mx-auto">
              {step === 1 
                ? "Enter your mobile number to access your personalized dashboard" 
                : `We've sent a 4-digit code to +91-${phone}`
              }
            </p>
          </div>
        </div>
      </div>

      {/* Desktop Layout - Hidden on mobile */}
      <div className="hidden lg:flex lg:flex-1 lg:items-center lg:justify-center lg:px-8">
        <div className="w-full max-w-6xl grid lg:grid-cols-2 lg:gap-16 lg:items-center">
          {/* Left Column - Branding & Features */}
          <div className="space-y-8">
            {/* Logo Section */}
            <div className="flex items-center gap-4 mb-12">
              <div className="w-20 h-20 bg-gradient-to-r from-orange-500 to-orange-600 rounded-3xl flex items-center justify-center shadow-2xl">
                <span className="text-white text-3xl font-bold">I</span>
              </div>
              <div>
                <span className="text-gray-800 text-4xl font-bold tracking-tight">InCred</span>
                <span className="text-gray-600 text-3xl font-light ml-2">Finance</span>
              </div>
            </div>
            
            <div className="space-y-6">
              <h1 className="text-5xl font-bold text-gray-800 leading-tight">
                Welcome to the Future of Finance
              </h1>
              <p className="text-xl text-gray-600 leading-relaxed">
                Experience intelligent lending with AI-powered insights, instant approvals, and personalized financial guidance.
              </p>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-3 gap-6 mt-12">
              <div className="text-center p-6 bg-white/80 backdrop-blur-xl rounded-3xl shadow-lg border border-orange-200/40 hover:shadow-xl transition-all duration-300">
                <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Zap className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-gray-800 font-bold text-lg mb-2">Instant</h3>
                <p className="text-orange-600 font-semibold">Approval</p>
              </div>
              
              <div className="text-center p-6 bg-white/80 backdrop-blur-xl rounded-3xl shadow-lg border border-blue-200/40 hover:shadow-xl transition-all duration-300">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Shield className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-gray-800 font-bold text-lg mb-2">Secure</h3>
                <p className="text-blue-600 font-semibold">Banking</p>
              </div>
              
              <div className="text-center p-6 bg-white/80 backdrop-blur-xl rounded-3xl shadow-lg border border-green-200/40 hover:shadow-xl transition-all duration-300">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Award className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-gray-800 font-bold text-lg mb-2">Best</h3>
                <p className="text-green-600 font-semibold">Rates</p>
              </div>
            </div>

            {/* Trust Indicators */}
            <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-8 shadow-lg border border-gray-200/50">
              <div className="text-center mb-6">
                <h4 className="text-gray-800 font-bold text-2xl mb-3">Trusted by millions across India</h4>
                <p className="text-gray-600">Join over 50 lakh happy customers</p>
              </div>
              
              <div className="grid grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="bg-orange-100 rounded-2xl p-4 mb-3">
                    <p className="text-3xl font-bold text-orange-600">50L+</p>
                  </div>
                  <p className="text-gray-700 font-semibold">Loans Disbursed</p>
                </div>
                <div className="text-center">
                  <div className="bg-yellow-100 rounded-2xl p-4 mb-3">
                    <p className="text-3xl font-bold text-yellow-600">4.8★</p>
                  </div>
                  <p className="text-gray-700 font-semibold">Customer Rating</p>
                </div>
                <div className="text-center">
                  <div className="bg-green-100 rounded-2xl p-4 mb-3">
                    <p className="text-3xl font-bold text-green-600">100%</p>
                  </div>
                  <p className="text-gray-700 font-semibold">Trust Score</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Login Form */}
          <div className="w-full max-w-lg">
            <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-8 shadow-2xl border border-white/60">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-800 mb-3">
                  {step === 1 ? "Welcome Back" : "Verify Your Number"}
                </h2>
                <p className="text-gray-600 text-lg">
                  {step === 1 
                    ? "Enter your mobile number to access your account" 
                    : `We've sent a 4-digit code to +91-${phone}`
                  }
                </p>
              </div>

              {/* Form content will be inserted here */}
              <div className="space-y-6">
                {step === 1 ? (
                  <>
                    <div>
                      <Label className="block text-gray-700 text-lg font-semibold mb-4">
                        Mobile Number
                      </Label>
                      <div className="relative group">
                        <div className="absolute left-6 top-1/2 transform -translate-y-1/2 flex items-center z-10">
                          <span className="text-gray-500 text-lg font-medium">+91</span>
                          <div className="w-px h-6 bg-gray-300 mx-4"></div>
                        </div>
                        <Input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                          placeholder="Enter your mobile number"
                          maxLength={10}
                          className="h-16 pl-20 pr-16 text-xl border-2 border-gray-200 rounded-2xl focus:border-orange-500 focus:ring-0 font-medium shadow-sm transition-all duration-300 group-hover:border-orange-300"
                          data-testid="input-mobile"
                        />
                        <Smartphone className="absolute right-6 top-1/2 transform -translate-y-1/2 h-6 w-6 text-gray-400" />
                      </div>
                      {phone.length > 0 && phone.length < 10 && (
                        <p className="text-orange-500 text-sm mt-4 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 bg-orange-500 rounded-full"></span>
                          Enter a valid 10-digit mobile number
                        </p>
                      )}
                      {phone.length === 10 && (
                        <div className="flex items-center gap-2 mt-4">
                          <CheckCircle className="h-5 w-5 text-green-500" />
                          <p className="text-green-600 font-medium">Valid mobile number</p>
                        </div>
                      )}
                    </div>
                    
                    <Button
                      onClick={handleSendOtp}
                      disabled={isLoading || phone.length !== 10}
                      className="w-full h-16 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:bg-gray-300 disabled:from-gray-300 disabled:to-gray-300 text-white text-xl font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
                      data-testid="button-send-otp"
                    >
                      {isLoading ? (
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Sending OTP...
                        </div>
                      ) : (
                        <>
                          <Zap className="h-6 w-6 mr-3" />
                          Send OTP
                        </>
                      )}
                    </Button>
                  </>
                ) : (
                  <>
                    <div className="text-center">
                      <div className="flex items-center gap-4 mb-6">
                        <Button
                          onClick={() => setStep(1)}
                          variant="ghost"
                          size="sm"
                          className="p-3 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-all duration-300"
                          data-testid="button-back"
                        >
                          <ArrowLeft className="h-6 w-6" />
                        </Button>
                        <h3 className="text-2xl font-bold text-gray-800 flex-1 text-center">Enter 4-Digit Code</h3>
                        <div className="w-12"></div>
                      </div>
                      
                      <OtpInput
                        value={otp}
                        onChange={setOtp}
                        className="mb-6"
                      />
                    </div>
                    
                    <Button
                      onClick={handleVerifyOtp}
                      disabled={isLoading || otp.join("").length !== 4}
                      className="w-full h-16 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:bg-gray-300 disabled:from-gray-300 disabled:to-gray-300 text-white text-xl font-semibold rounded-2xl shadow-lg transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
                      data-testid="button-verify-otp"
                    >
                      {isLoading ? (
                        <div className="flex items-center gap-3">
                          <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Verifying...
                        </div>
                      ) : (
                        <>
                          <CheckCircle className="h-6 w-6 mr-3" />
                          Verify & Continue
                        </>
                      )}
                    </Button>

                    <div className="text-center">
                      <p className="text-gray-600 mb-3">
                        Didn't receive the code?
                      </p>
                      <Button
                        onClick={handleResendOtp}
                        variant="link"
                        className="text-orange-600 font-semibold p-0 h-auto text-lg hover:text-orange-700 underline"
                        data-testid="button-resend-otp"
                      >
                        Resend OTP
                      </Button>
                    </div>
                  </>
                )}
              </div>

              {/* Terms */}
              <div className="text-center mt-8 pt-6 border-t border-gray-200">
                <p className="text-gray-500 text-sm leading-relaxed">
                  By continuing, you agree to our{" "}
                  <button className="text-orange-600 font-semibold underline hover:text-orange-700 transition-colors">
                    Terms & Conditions
                  </button>
                  {" "}and{" "}
                  <button className="text-orange-600 font-semibold underline hover:text-orange-700 transition-colors">
                    Privacy Policy
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Layout - Original content */}
      <div className="flex-1 px-6 relative z-20 flex flex-col justify-between py-6 lg:hidden">
        
        {/* Features Section - Only on Step 1 */}
        {step === 1 && (
          <div className="mb-8">
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-white/95 backdrop-blur-xl rounded-2xl shadow-lg border border-orange-200/30 hover:shadow-xl transition-all duration-300">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg">
                  <Zap className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-gray-800 font-bold text-sm mb-1">Instant</h3>
                <p className="text-orange-600 font-semibold text-sm">Approval</p>
              </div>
              
              <div className="text-center p-4 bg-white/95 backdrop-blur-xl rounded-2xl shadow-lg border border-blue-200/30 hover:shadow-xl transition-all duration-300">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg">
                  <Shield className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-gray-800 font-bold text-sm mb-1">Secure</h3>
                <p className="text-blue-600 font-semibold text-sm">Banking</p>
              </div>
              
              <div className="text-center p-4 bg-white/95 backdrop-blur-xl rounded-2xl shadow-lg border border-green-200/30 hover:shadow-xl transition-all duration-300">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg">
                  <Award className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-gray-800 font-bold text-sm mb-1">Best</h3>
                <p className="text-green-600 font-semibold text-sm">Rates</p>
              </div>
            </div>
          </div>
        )}

        {/* Main Form Section */}
        <div className="bg-white/95 backdrop-blur-xl rounded-2xl p-6 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.15)] border border-white/60 mb-8 relative overflow-hidden">
          {/* Enhanced gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/50 via-transparent to-orange-50/30 pointer-events-none rounded-2xl"></div>
          
          <div className="relative z-10">
            <div className="mb-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-xl">
                  {step === 1 ? (
                    <Smartphone className="h-6 w-6 text-white" />
                  ) : (
                    <Lock className="h-6 w-6 text-white" />
                  )}
                </div>
                <div>
                  <h3 className="text-gray-800 font-bold text-xl mb-1">
                    {step === 1 ? "Enter Mobile Number" : "Enter Verification Code"}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    {step === 1 
                      ? "We'll send you an OTP to verify your identity" 
                      : "Check your SMS for the 4-digit code"
                    }
                  </p>
                </div>
              </div>
            </div>

            {step === 1 ? (
              <div className="space-y-6">
                <div>
                  <Label className="block text-gray-700 text-sm font-semibold mb-3">
                    Mobile Number
                  </Label>
                  <div className="relative group">
                    <div className="absolute left-4 top-1/2 transform -translate-y-1/2 flex items-center z-10">
                      <span className="text-gray-500 text-base font-medium">+91</span>
                      <div className="w-px h-5 bg-gray-300 mx-4"></div>
                    </div>
                    <Input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                      placeholder="Enter your mobile number"
                      maxLength={10}
                      className="h-14 pl-16 pr-14 text-lg border-2 border-gray-200 rounded-xl focus:border-orange-500 focus:ring-0 font-medium shadow-sm transition-all duration-300 group-hover:border-orange-300"
                      data-testid="input-mobile"
                    />
                    <Smartphone className="absolute right-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  </div>
                  {phone.length > 0 && phone.length < 10 && (
                    <p className="text-orange-500 text-sm mt-3 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-orange-500 rounded-full"></span>
                      Enter a valid 10-digit mobile number
                    </p>
                  )}
                  {phone.length === 10 && (
                    <div className="flex items-center gap-2 mt-3">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <p className="text-green-600 text-sm font-medium">Valid mobile number</p>
                    </div>
                  )}
                </div>
                
                <Button
                  onClick={handleSendOtp}
                  disabled={isLoading || phone.length !== 10}
                  className="w-full h-14 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:bg-gray-300 disabled:from-gray-300 disabled:to-gray-300 text-white text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
                  data-testid="button-send-otp"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Sending OTP...
                    </div>
                  ) : (
                    <>
                      <Zap className="h-5 w-5 mr-3" />
                      Send OTP
                    </>
                  )}
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-orange-100 to-orange-200 rounded-2xl flex items-center justify-center mx-auto mb-6 border-2 border-orange-300/50 shadow-lg">
                    <Lock className="h-10 w-10 text-orange-600" />
                  </div>
                  <Label className="block text-gray-700 text-lg font-semibold mb-6">
                    Enter 4-Digit Code
                  </Label>
                  <OtpInput
                    value={otp}
                    onChange={setOtp}
                    className="mb-6"
                  />
                </div>
                
                <Button
                  onClick={handleVerifyOtp}
                  disabled={isLoading || otp.join("").length !== 4}
                  className="w-full h-14 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 disabled:bg-gray-300 disabled:from-gray-300 disabled:to-gray-300 text-white text-lg font-semibold rounded-xl shadow-lg transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98]"
                  data-testid="button-verify-otp"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Verifying...
                    </div>
                  ) : (
                    <>
                      <CheckCircle className="h-5 w-5 mr-3" />
                      Verify & Continue
                    </>
                  )}
                </Button>

                <div className="text-center">
                  <p className="text-gray-600 text-sm mb-3">
                    Didn't receive the code?
                  </p>
                  <Button
                    onClick={handleResendOtp}
                    variant="link"
                    className="text-orange-600 font-semibold p-0 h-auto text-base hover:text-orange-700 underline"
                    data-testid="button-resend-otp"
                  >
                    Resend OTP
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Trust Indicators - Enhanced Design */}
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-5 border border-green-200/40 mb-6 shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-500 rounded-xl flex items-center justify-center shadow-md">
                <Shield className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="text-green-800 font-bold text-sm">100% Secure & Trusted</p>
                <p className="text-green-700 text-sm">RBI Registered NBFC • ISO 27001 Certified</p>
              </div>
            </div>
            <div className="text-green-600 text-sm font-bold bg-green-100 px-3 py-1 rounded-full">✓ Verified</div>
          </div>
        </div>

        {/* Enhanced Footer Section */}
        {step === 1 && (
          <div className="space-y-6">
            {/* Terms and Privacy */}
            <div className="text-center bg-white/50 backdrop-blur-sm rounded-xl p-4 border border-gray-200/50">
              <p className="text-gray-600 text-sm leading-relaxed">
                By continuing, you agree to our{" "}
                <button className="text-orange-600 font-semibold underline hover:text-orange-700 transition-colors">
                  Terms & Conditions
                </button>
                {" "}and{" "}
                <button className="text-orange-600 font-semibold underline hover:text-orange-700 transition-colors">
                  Privacy Policy
                </button>
              </p>
            </div>
            
            {/* Enhanced Stats Section */}
            <div className="bg-white/95 backdrop-blur-xl rounded-2xl p-6 shadow-lg border border-gray-200/50">
              <div className="text-center mb-4">
                <h4 className="text-gray-800 font-bold text-lg mb-2">Why Choose InCred?</h4>
                <p className="text-gray-600 text-sm">Trusted by millions across India</p>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="bg-orange-100 rounded-xl p-3 mb-2">
                    <p className="text-2xl font-bold text-orange-600">50L+</p>
                  </div>
                  <p className="text-gray-700 text-sm font-semibold">Loans Disbursed</p>
                </div>
                <div className="text-center">
                  <div className="bg-yellow-100 rounded-xl p-3 mb-2">
                    <p className="text-2xl font-bold text-yellow-600">4.8★</p>
                  </div>
                  <p className="text-gray-700 text-sm font-semibold">Customer Rating</p>
                </div>
                <div className="text-center">
                  <div className="bg-green-100 rounded-xl p-3 mb-2">
                    <p className="text-2xl font-bold text-green-600">100%</p>
                  </div>
                  <p className="text-gray-700 text-sm font-semibold">Trust Score</p>
                </div>
              </div>
            </div>
            
            {/* Additional Info Section */}
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="bg-blue-50 rounded-xl p-4 border border-blue-200/40">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                    <CheckCircle className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-blue-800 font-semibold text-sm">Quick Process</p>
                    <p className="text-blue-700 text-xs">2-minute application</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-purple-50 rounded-xl p-4 border border-purple-200/40">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                    <Zap className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-purple-800 font-semibold text-sm">Instant Disbursal</p>
                    <p className="text-purple-700 text-xs">Money in 5 minutes</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}