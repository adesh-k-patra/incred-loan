import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import Home from "@/pages/home";
import Marketplace from "@/pages/marketplace";
import MyReport from "@/pages/myreport";
import Security from "@/pages/security";
import Coach from "@/pages/coach";
import Fitness from "@/pages/fitness";
import Learn from "@/pages/learn";
import MyPath from "@/pages/mypath";
import ProTools from "@/pages/pro-tools";
import LoanApplication from "@/pages/loan-application";
import EmiCalculator from "@/pages/emi-calculator";
import MyLoans from "@/pages/my-loans";
import Profile from "@/pages/profile";
import Notifications from "@/pages/notifications";
import EligibilityCheck from "@/pages/eligibility-check";
import CibilChecker from "@/pages/cibil-checker";
import Support from "@/pages/support";
import EmiSchedule from "@/pages/emi-schedule";
import LoanDetails from "@/pages/loan-details";
import LoanDetail from "@/pages/loan-detail";
import MarketplaceLoanDetail from "@/pages/marketplace-loan-detail";
import InCredLoans from "@/pages/incred-loans";
import LoanConfirmation from "@/pages/loan-confirmation";
import CourseDetail from "@/pages/course-detail";
import RepaymentCalculator from "@/pages/repayment-calculator";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/home" component={Home} />
      <Route path="/marketplace" component={Marketplace} />
      <Route path="/myreport" component={MyReport} />
      <Route path="/security" component={Security} />
      <Route path="/coach" component={Coach} />
      <Route path="/fitness" component={Fitness} />
      <Route path="/learn" component={Learn} />
      <Route path="/mypath" component={MyPath} />
      <Route path="/pro-tools" component={ProTools} />
      <Route path="/loan-application" component={LoanApplication} />
      <Route path="/emi-calculator" component={EmiCalculator} />
      <Route path="/my-loans" component={MyLoans} />
      <Route path="/profile" component={Profile} />
      <Route path="/notifications" component={Notifications} />
      <Route path="/eligibility-check" component={EligibilityCheck} />
      <Route path="/cibil-checker" component={CibilChecker} />
      <Route path="/support" component={Support} />
      <Route path="/emi-schedule" component={EmiSchedule} />
      <Route path="/loan-details" component={LoanDetails} />
      <Route path="/loan/:loanId" component={LoanDetail} />
      <Route path="/marketplace/loan/:id" component={MarketplaceLoanDetail} />
      <Route path="/incred-loans" component={InCredLoans} />
      <Route path="/loan-confirmation" component={LoanConfirmation} />
      <Route path="/course/:id" component={CourseDetail} />
      <Route path="/repayment-calculator" component={RepaymentCalculator} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <div className="mobile-container">
            <Toaster />
            <Router />
          </div>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
