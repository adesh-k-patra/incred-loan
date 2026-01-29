import { LoanApplication } from "@shared/schema";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { 
  Home, 
  Car, 
  Building, 
  CreditCard, 
  FileText,
  Clock,
  CheckCircle,
  AlertCircle 
} from "lucide-react";

interface LoanCardProps {
  loan: LoanApplication;
  onPayEmi?: () => void;
  onViewDetails?: () => void;
  className?: string;
}

const loanIcons = {
  personal: Home,
  vehicle: Car,
  home: Building,
};

const statusConfig = {
  active: {
    color: "bg-green-100 text-green-800",
    icon: CheckCircle,
  },
  pending: {
    color: "bg-yellow-100 text-yellow-800",
    icon: Clock,
  },
  approved: {
    color: "bg-blue-100 text-blue-800",
    icon: CheckCircle,
  },
  rejected: {
    color: "bg-red-100 text-red-800",
    icon: AlertCircle,
  },
  completed: {
    color: "bg-gray-100 text-gray-800",
    icon: CheckCircle,
  },
};

export function LoanCard({ loan, onPayEmi, onViewDetails, className }: LoanCardProps) {
  const Icon = loanIcons[loan.loanType as keyof typeof loanIcons] || Home;
  const statusInfo = statusConfig[loan.status as keyof typeof statusConfig];
  const StatusIcon = statusInfo?.icon || Clock;

  const totalPaid = parseFloat(loan.totalPaid || "0");
  const totalAmount = parseFloat(loan.amount);
  const progressPercentage = totalAmount > 0 ? (totalPaid / totalAmount) * 100 : 0;

  const formatCurrency = (amount: string | number) => {
    const num = typeof amount === "string" ? parseFloat(amount) : amount;
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(num);
  };

  return (
    <div 
      className={cn(
        loan.status === "active" ? "loan-card" : "bg-white card-3d",
        "rounded-xl p-5",
        className
      )}
      data-testid={`loan-card-${loan.id}`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center">
            <Icon className="h-6 w-6 text-white" />
          </div>
          <div>
            <p className="font-semibold text-gray-800 capitalize" data-testid="loan-type">
              {loan.loanType} Loan
            </p>
            <p className="text-gray-600 text-sm" data-testid="application-number">
              {loan.applicationNumber}
            </p>
          </div>
        </div>
        <span 
          className={cn(
            "px-3 py-1 rounded-full text-xs font-medium capitalize",
            statusInfo?.color || "bg-gray-100 text-gray-800"
          )}
          data-testid="loan-status"
        >
          {loan.status}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-gray-600 text-xs">Loan Amount</p>
          <p className="font-bold text-gray-800 text-lg" data-testid="loan-amount">
            {formatCurrency(loan.amount)}
          </p>
        </div>
        {loan.status === "active" && (
          <div>
            <p className="text-gray-600 text-xs">Monthly EMI</p>
            <p className="font-bold text-gray-800 text-lg" data-testid="monthly-emi">
              {formatCurrency(loan.emi)}
            </p>
          </div>
        )}
        {loan.status === "pending" && (
          <div>
            <p className="text-gray-600 text-xs">Applied On</p>
            <p className="font-bold text-gray-800" data-testid="applied-date">
              {new Date(loan.createdAt!).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
              })}
            </p>
          </div>
        )}
      </div>

      {loan.status === "active" && (
        <>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-gray-600 text-xs">Interest Rate</p>
              <p className="font-bold text-gray-800" data-testid="interest-rate">
                {loan.interestRate}% p.a.
              </p>
            </div>
            <div>
              <p className="text-gray-600 text-xs">Tenure</p>
              <p className="font-bold text-gray-800" data-testid="tenure">
                {loan.tenure} months
              </p>
            </div>
          </div>

          <div 
            className="progress-bar rounded-full mb-2" 
            style={{ "--progress": `${progressPercentage}%` } as React.CSSProperties}
            data-testid="loan-progress"
          />
          <div className="flex justify-between text-xs mb-4">
            <span className="text-gray-600" data-testid="amount-paid">
              {formatCurrency(totalPaid)} paid
            </span>
            <span className="text-gray-600" data-testid="amount-remaining">
              {formatCurrency(loan.outstandingAmount || "0")} remaining
            </span>
          </div>

          <div className="flex gap-3">
            <Button
              onClick={onPayEmi}
              className="flex-1 bg-orange-100 text-orange-600 hover:bg-orange-200 py-3 rounded-lg font-medium text-sm btn-3d"
              data-testid="button-pay-emi"
            >
              <CreditCard className="h-4 w-4 mr-2" />
              Pay EMI
            </Button>
            <Button
              onClick={onViewDetails}
              className="flex-1 bg-blue-100 text-blue-600 hover:bg-blue-200 py-3 rounded-lg font-medium text-sm"
              data-testid="button-view-details"
            >
              <FileText className="h-4 w-4 mr-2" />
              View Details
            </Button>
          </div>
        </>
      )}

      {loan.status === "pending" && (
        <>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-yellow-600" />
              <p className="text-yellow-800 text-sm font-medium">
                Document verification in progress
              </p>
            </div>
            <p className="text-yellow-700 text-xs mt-1">
              Expected completion: 2-3 business days
            </p>
          </div>

          <Button
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium text-sm btn-3d"
            data-testid="button-upload-documents"
          >
            <FileText className="h-4 w-4 mr-2" />
            Upload Documents
          </Button>
        </>
      )}
    </div>
  );
}
