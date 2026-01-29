import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  otpVerificationSchema, 
  loanEligibilitySchema,
  insertLoanApplicationSchema,
  loanMatchRequestSchema,
  fraudScanRequestSchema,
  coachQuerySchema,
  insertSecurityScanSchema,
  insertCoachInteractionSchema
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // OTP verification (accepts any phone/OTP for MVP)
  app.post("/api/auth/verify-otp", async (req, res) => {
    try {
      const { phone, otp } = otpVerificationSchema.parse(req.body);
      
      // Validate OTP format (4 digits for MVP - in production, verify actual OTP)
      if (!otp || otp.length !== 4 || !/^\d{4}$/.test(otp)) {
        return res.status(400).json({ 
          success: false, 
          message: "Invalid OTP format. Please enter a 4-digit code." 
        });
      }
      
      // Find or create user with better error handling
      let user = await storage.getUserByPhone(phone);
      if (!user) {
        try {
          user = await storage.createUser({ 
            phone,
            name: `User ${phone}`,
            isVerified: 1 
          });
        } catch (createError) {
          console.error("User creation failed:", createError);
          return res.status(500).json({ 
            success: false, 
            message: "Failed to create user account. Please try again." 
          });
        }
      }

      // Ensure user object is complete before returning
      if (!user || !user.id || !user.phone) {
        return res.status(500).json({ 
          success: false, 
          message: "User data incomplete. Please try again." 
        });
      }

      res.json({ 
        success: true, 
        user: {
          id: user.id,
          phone: user.phone,
          name: user.name || `User ${phone}`,
          isVerified: user.isVerified || 1
        }
      });
    } catch (error) {
      console.error("OTP verification error:", error);
      res.status(400).json({ 
        success: false, 
        message: error instanceof Error && error.message.includes("parse") 
          ? "Invalid phone number or OTP format" 
          : "Verification failed. Please try again."
      });
    }
  });

  // Get current user
  app.get("/api/auth/me", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  });

  // Update user profile
  app.patch("/api/users/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const user = await storage.updateUser(id, updates);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(user);
    } catch (error) {
      res.status(400).json({ message: "Invalid user data" });
    }
  });

  // Check loan eligibility
  app.post("/api/loans/eligibility", async (req, res) => {
    try {
      const eligibilityData = loanEligibilitySchema.parse(req.body);
      const userId = req.headers['x-user-id'] as string;
      
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Update user with eligibility data
      await storage.updateUser(userId, {
        dateOfBirth: eligibilityData.dateOfBirth,
        gender: eligibilityData.gender,
        maritalStatus: eligibilityData.maritalStatus,
        pincode: eligibilityData.pincode,
        panCard: eligibilityData.panCard,
        residenceType: eligibilityData.residenceType,
      });

      // Mock eligibility response
      res.json({
        eligible: true,
        maxAmount: 1000000,
        minInterestRate: 10.5,
        maxTenure: 84,
        creditScore: 750,
        message: "You are eligible for a personal loan"
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid eligibility data" });
    }
  });

  // Create loan application
  app.post("/api/loans/apply", async (req, res) => {
    try {
      const applicationData = insertLoanApplicationSchema.parse(req.body);
      const userId = req.headers['x-user-id'] as string;
      
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const application = await storage.createLoanApplication({
        ...applicationData,
        userId,
      });

      // Create notification
      await storage.createNotification({
        userId,
        title: "Loan Application Submitted",
        message: `Your ${applicationData.loanType} loan application for ₹${applicationData.amount} has been submitted successfully.`,
        type: "approval",
        metadata: { loanId: application.id }
      });

      res.json(application);
    } catch (error) {
      res.status(400).json({ message: "Invalid application data" });
    }
  });

  // Get user's loan applications
  app.get("/api/loans", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const loans = await storage.getLoanApplicationsByUser(userId);
    res.json(loans);
  });

  // Marketplace loans with comprehensive data
  app.get("/api/marketplace/loans", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { category, minAmount, maxAmount, sortBy } = req.query;

    const allLoans = [
      {
        id: "loan-1",
        lenderName: "HDFC Bank",
        lenderLogo: "/api/placeholder/80/40",
        productName: "Personal Loan",
        interestRate: 10.5,
        maxAmount: 4000000,
        minAmount: 50000,
        tenure: "12-84 months",
        processingFee: "0.5% to 2%",
        rating: 4.5,
        reviews: 12450,
        features: ["Quick approval", "No collateral", "Flexible tenure"],
        eligibility: {
          minAge: 21,
          maxAge: 60,
          minSalary: 25000,
          employmentType: "Salaried/Self-employed"
        },
        benefits: ["24-hour approval", "Zero pre-payment charges", "Doorstep service"],
        tags: ["popular", "quickApproval"],
        category: "personal",
        emi: 9567,
        approvalTime: "24 hours",
        documentsRequired: ["PAN", "Aadhar", "Salary slips"],
        lenderUrl: "https://hdfc.com/loans/personal-loan"
      },
      {
        id: "loan-2",
        lenderName: "SBI",
        lenderLogo: "/api/placeholder/80/40",
        productName: "Home Loan",
        interestRate: 8.5,
        maxAmount: 10000000,
        minAmount: 100000,
        tenure: "5-30 years",
        processingFee: "0.35% to 1%",
        rating: 4.3,
        reviews: 8920,
        features: ["Low interest rate", "Long tenure", "Tax benefits"],
        eligibility: {
          minAge: 18,
          maxAge: 65,
          minSalary: 35000,
          employmentType: "Salaried/Self-employed"
        },
        benefits: ["Lowest rates", "Quick processing", "Online application"],
        tags: ["bestRate", "homeLoan"],
        category: "home",
        emi: 7648,
        approvalTime: "7-10 days",
        documentsRequired: ["Income proof", "Property papers", "Bank statements"],
        lenderUrl: "https://sbi.co.in/web/personal-banking/loans/home-loans"
      },
      {
        id: "loan-3",
        lenderName: "ICICI Bank",
        lenderLogo: "/api/placeholder/80/40",
        productName: "Business Loan",
        interestRate: 12.0,
        maxAmount: 5000000,
        minAmount: 100000,
        tenure: "12-60 months",
        processingFee: "1% to 3%",
        rating: 4.2,
        reviews: 6780,
        features: ["Collateral-free", "Quick disbursement", "Flexible repayment"],
        eligibility: {
          minAge: 25,
          maxAge: 65,
          minSalary: 50000,
          employmentType: "Self-employed/Business"
        },
        benefits: ["No collateral up to ₹50L", "Same-day approval", "Minimal documentation"],
        tags: ["business", "collateralFree"],
        category: "business",
        emi: 12789,
        approvalTime: "48 hours",
        documentsRequired: ["Business registration", "ITR", "Bank statements"],
        lenderUrl: "https://icicibank.com/business-banking/loans"
      },
      {
        id: "loan-4",
        lenderName: "Axis Bank",
        lenderLogo: "/api/placeholder/80/40",
        productName: "Car Loan",
        interestRate: 9.5,
        maxAmount: 2000000,
        minAmount: 100000,
        tenure: "12-84 months",
        processingFee: "0.5% to 2.5%",
        rating: 4.4,
        reviews: 5670,
        features: ["Up to 100% financing", "Quick approval", "Attractive rates"],
        eligibility: {
          minAge: 21,
          maxAge: 65,
          minSalary: 20000,
          employmentType: "Salaried/Self-employed"
        },
        benefits: ["100% financing", "Zero down payment", "Insurance coverage"],
        tags: ["autoLoan", "zeroDownPayment"],
        category: "auto",
        emi: 8956,
        approvalTime: "2-3 days",
        documentsRequired: ["Income proof", "Vehicle registration", "Insurance"],
        lenderUrl: "https://axisbank.com/retail/loans/car-loan"
      },
      {
        id: "loan-5",
        lenderName: "Kotak Mahindra",
        lenderLogo: "/api/placeholder/80/40",
        productName: "Education Loan",
        interestRate: 11.5,
        maxAmount: 2000000,
        minAmount: 50000,
        tenure: "5-15 years",
        processingFee: "0% to 1%",
        rating: 4.1,
        reviews: 3450,
        features: ["Study abroad support", "Moratorium period", "Co-applicant allowed"],
        eligibility: {
          minAge: 18,
          maxAge: 35,
          minSalary: 0,
          employmentType: "Student"
        },
        benefits: ["Tax benefits", "Flexible repayment", "Covers all expenses"],
        tags: ["education", "studyAbroad"],
        category: "education",
        emi: 6789,
        approvalTime: "5-7 days",
        documentsRequired: ["Admission letter", "Course fee structure", "Guarantor documents"],
        lenderUrl: "https://kotak.com/en/personal-banking/loans/education-loan.html"
      },
      {
        id: "loan-6",
        lenderName: "Yes Bank",
        lenderLogo: "/api/placeholder/80/40",
        productName: "Gold Loan",
        interestRate: 7.5,
        maxAmount: 1000000,
        minAmount: 10000,
        tenure: "6-36 months",
        processingFee: "0% to 1%",
        rating: 4.0,
        reviews: 2890,
        features: ["Against gold jewelry", "Quick disbursement", "Flexible tenure"],
        eligibility: {
          minAge: 18,
          maxAge: 75,
          minSalary: 0,
          employmentType: "Any"
        },
        benefits: ["Instant approval", "Lowest rates", "Part payment allowed"],
        tags: ["goldLoan", "instantApproval"],
        category: "gold",
        emi: 5234,
        approvalTime: "30 minutes",
        documentsRequired: ["Gold jewelry", "ID proof", "Address proof"],
        lenderUrl: "https://yesbank.in/personal-banking/yes-individual/borrow/gold-loan"
      },
      {
        id: "loan-7",
        lenderName: "IndusInd Bank",
        lenderLogo: "/api/placeholder/80/40",
        productName: "Instant Personal Loan",
        interestRate: 11.49,
        maxAmount: 3000000,
        minAmount: 30000,
        tenure: "12-60 months",
        processingFee: "0% to 3%",
        rating: 4.3,
        reviews: 7820,
        features: ["Instant approval", "Digital process", "No physical documents"],
        eligibility: {
          minAge: 23,
          maxAge: 58,
          minSalary: 30000,
          employmentType: "Salaried"
        },
        benefits: ["2-minute approval", "Digital KYC", "Instant disbursement"],
        tags: ["instant", "digital"],
        category: "personal",
        emi: 9234,
        approvalTime: "2 minutes",
        documentsRequired: ["PAN", "Aadhar", "Selfie"],
        lenderUrl: "https://indusind.com/in/en/personal/loans/personal-loan.html"
      },
      {
        id: "loan-8",
        lenderName: "Bajaj Finserv",
        lenderLogo: "/api/placeholder/80/40",
        productName: "Business Term Loan",
        interestRate: 13.0,
        maxAmount: 8000000,
        minAmount: 100000,
        tenure: "12-96 months",
        processingFee: "1% to 4%",
        rating: 4.2,
        reviews: 4560,
        features: ["High loan amount", "Flexible tenure", "Working capital support"],
        eligibility: {
          minAge: 25,
          maxAge: 65,
          minSalary: 40000,
          employmentType: "Business owner"
        },
        benefits: ["High approval rate", "Quick processing", "Relationship benefits"],
        tags: ["business", "highAmount"],
        category: "business",
        emi: 14567,
        approvalTime: "3-5 days",
        documentsRequired: ["Business registration", "Financial statements", "Tax returns"],
        lenderUrl: "https://bajajfinserv.in/business-loans"
      }
    ];

    // Apply filters
    let filteredLoans = allLoans;
    
    if (category && category !== 'all') {
      filteredLoans = filteredLoans.filter(loan => loan.category === category);
    }
    
    if (minAmount) {
      filteredLoans = filteredLoans.filter(loan => loan.maxAmount >= parseInt(minAmount as string));
    }
    
    if (maxAmount) {
      filteredLoans = filteredLoans.filter(loan => loan.minAmount <= parseInt(maxAmount as string));
    }
    
    // Apply sorting
    if (sortBy === 'interestRate') {
      filteredLoans.sort((a, b) => a.interestRate - b.interestRate);
    } else if (sortBy === 'rating') {
      filteredLoans.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'popularity') {
      filteredLoans.sort((a, b) => b.reviews - a.reviews);
    }

    res.json(filteredLoans);
  });

  // Get specific loan application with full details
  app.get("/api/loans/:id", async (req, res) => {
    const { id } = req.params;
    const userId = req.headers['x-user-id'] as string;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const loan = await storage.getLoanApplication(id);
    
    if (!loan || loan.userId !== userId) {
      return res.status(404).json({ message: "Loan not found" });
    }

    // Get EMI payments for this loan
    const emiPayments = await storage.getEmiPaymentsByLoan(id);

    // Calculate KPIs
    const onTimePayments = emiPayments.filter(p => p.status === 'success').length;
    const totalPayments = emiPayments.length;
    const onTimePaymentRate = totalPayments > 0 ? Math.round((onTimePayments / totalPayments) * 100) : 100;
    
    // Mock lender information (in real app, this would come from lender database)
    const lenderInfo = {
      name: loan.loanType === 'personal' ? 'HDFC Bank' : 
            loan.loanType === 'vehicle' ? 'ICICI Bank' : 'SBI Bank',
      phone: '1800-266-4332',
      email: 'support@hdfc.com',
      address: 'MG Road, Kochi, Kerala 682001',
      certifications: ['RBI Licensed', 'ISO 27001', 'PCI DSS', 'NBFC Registered']
    };

    // Calculate KPIs based on loan performance
    const kpis = {
      creditScoreImpact: onTimePaymentRate >= 95 ? 25 : onTimePaymentRate >= 85 ? 15 : onTimePaymentRate >= 70 ? 5 : -10,
      onTimePaymentRate,
      totalInterestSaved: Math.max(0, Math.round(parseFloat(loan.amount) * 0.02)), // 2% savings estimate
      creditUtilization: Math.round(Math.random() * 30) + 15 // Mock credit utilization 15-45%
    };

    const responseData = {
      loan,
      emiPayments,
      lenderInfo,
      kpis
    };
    
    res.json(responseData);
  });

  // Process EMI payment
  app.post("/api/loans/:id/pay-emi", async (req, res) => {
    try {
      const { id } = req.params;
      const { amount } = req.body;
      const userId = req.headers['x-user-id'] as string;

      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const loan = await storage.getLoanApplication(id);
      if (!loan || loan.userId !== userId) {
        return res.status(404).json({ message: "Loan not found" });
      }

      // Create EMI payment record
      const payment = await storage.createEmiPayment({
        loanId: id,
        amount: amount.toString(),
        status: "success"
      });

      // Update loan totals
      const currentTotalPaid = parseFloat(loan.totalPaid || "0");
      const currentOutstanding = parseFloat(loan.outstandingAmount || "0");
      const newTotalPaid = currentTotalPaid + parseFloat(amount);
      const newOutstanding = Math.max(0, currentOutstanding - parseFloat(amount));

      // Calculate next EMI date (add 30 days)
      const nextEmiDate = new Date();
      nextEmiDate.setDate(nextEmiDate.getDate() + 30);

      await storage.updateLoanApplication(id, {
        totalPaid: newTotalPaid.toString(),
        outstandingAmount: newOutstanding.toString(),
        nextEmiDate,
        status: newOutstanding <= 0 ? "completed" : "active"
      });

      // Create notification
      await storage.createNotification({
        userId,
        title: "EMI Payment Successful",
        message: `Your EMI of ₹${amount} has been successfully processed for loan ${loan.applicationNumber}`,
        type: "payment",
        metadata: { loanId: id, amount }
      });

      res.json({ success: true, payment });
    } catch (error) {
      res.status(400).json({ message: "Payment processing failed" });
    }
  });

  // Get notifications
  app.get("/api/notifications", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const notifications = await storage.getNotificationsByUser(userId);
    res.json(notifications);
  });

  // Mark notification as read
  app.patch("/api/notifications/:id/read", async (req, res) => {
    const { id } = req.params;
    await storage.markNotificationAsRead(id);
    res.json({ success: true });
  });

  // EMI Calculator
  app.post("/api/calculate-emi", async (req, res) => {
    try {
      const { amount, interestRate, tenure } = req.body;
      
      const principal = parseFloat(amount);
      const rate = parseFloat(interestRate) / 100 / 12;
      const months = parseInt(tenure);
      
      const emi = principal * rate * Math.pow(1 + rate, months) / (Math.pow(1 + rate, months) - 1);
      const totalAmount = emi * months;
      const totalInterest = totalAmount - principal;
      
      res.json({
        emi: Math.round(emi),
        totalAmount: Math.round(totalAmount),
        totalInterest: Math.round(totalInterest),
        principal
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid calculation parameters" });
    }
  });

  // ============ NEW MARKETPLACE FEATURES API ROUTES ============
  
  // Find Your Loan - Marketplace Routes
  app.post("/api/marketplace/find-loans", async (req, res) => {
    try {
      const userId = req.headers['x-user-id'] as string;
      if (!userId) return res.status(401).json({ message: "Unauthorized" });

      const { purpose, amount, tenure, useMyReport } = loanMatchRequestSchema.parse(req.body);
      
      // Get personalized offers based on user profile
      const offers = await storage.getLoanOffers({
        loanType: "personal", // Infer from purpose
        minAmount: amount,
        maxAmount: amount * 1.5
      });

      // Simulate personalization with MyReport data if requested
      let personalizedOffers = offers;
      if (useMyReport) {
        const report = await storage.getUserFinancialReport(userId);
        if (report && report.creditScore) {
          // Better offers for higher credit scores
          personalizedOffers = offers.map(offer => ({
            ...offer,
            interestRate: report.creditScore! > 750 
              ? (parseFloat(offer.interestRate) - 0.5).toString()
              : offer.interestRate,
            approvalProbability: report.creditScore! > 700 ? 95 : 75,
            bestForYouReason: report.creditScore! > 750 
              ? "Excellent credit score - premium rate eligible"
              : "Good fit based on your profile"
          }));
        }
      }

      res.json(personalizedOffers.slice(0, 10)); // Return array directly
    } catch (error) {
      res.status(400).json({ message: "Invalid loan search parameters" });
    }
  });

  app.get("/api/marketplace/offers/:id", async (req, res) => {
    const { id } = req.params;
    const offer = await storage.getLoanOffer(id);
    
    if (!offer) {
      return res.status(404).json({ message: "Loan offer not found" });
    }
    
    res.json(offer);
  });

  // Get individual marketplace loan details
  app.get("/api/marketplace/loans/:id", async (req, res) => {
    const { id } = req.params;
    const userId = req.headers['x-user-id'] as string;

    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // For marketplace loans, we need to fetch from sample data or loan offers
    // Since we're using the loan offers as marketplace loans
    const offer = await storage.getLoanOffer(id);
    
    if (!offer) {
      return res.status(404).json({ message: "Marketplace loan not found" });
    }
    
    // Transform loan offer to marketplace loan format with additional fields
    const marketplaceLoan = {
      id: offer.id,
      lenderName: offer.lenderName,
      productName: `${offer.loanType.charAt(0).toUpperCase() + offer.loanType.slice(1)} Loan`,
      interestRate: parseFloat(offer.interestRate),
      maxAmount: parseFloat(offer.maxAmount),
      minAmount: parseFloat(offer.minAmount),
      tenure: `${offer.maxTenure} months`,
      processingFee: offer.processingFee ? `${offer.processingFee}%` : "1.5%",
      rating: 4.2 + Math.random() * 0.6, // Random rating between 4.2-4.8
      reviews: Math.floor(Math.random() * 5000) + 1000, // Random reviews 1000-6000
      features: [
        "Quick approval",
        "No collateral required", 
        "Flexible repayment",
        "Online application",
        "Minimal documentation"
      ],
      eligibility: {
        minAge: 21,
        maxAge: 65,
        minSalary: 25000,
        employmentType: "Salaried / Self-employed"
      },
      benefits: [
        "No prepayment penalty",
        "Easy EMI options",
        "Doorstep service available",
        "24/7 customer support"
      ],
      tags: [offer.trustBadge, "Featured"],
      category: offer.loanType,
      emi: Math.round((parseFloat(offer.minAmount) * 0.045)), // Rough EMI calculation
      approvalTime: offer.approvalSpeed || "24 hours",
      documentsRequired: ["pan_card", "aadhaar_card", "salary_slip", "bank_statement"],
      lenderUrl: `https://${offer.lenderName.toLowerCase().replace(' ', '')}.com`
    };
    
    res.json(marketplaceLoan);
  });

  // MyReport - Premium Financial Roadmap Routes
  app.get("/api/myreport", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const user = await storage.getUser(userId);
    const userLoans = await storage.getLoanApplicationsByUser(userId);
    
    // Generate comprehensive MyCredit Report data
    const comprehensiveReport = {
      subscriptionTier: "premium",
      creditScore: user?.creditScore || 750,
      lastUpdated: new Date().toISOString(),
      userId,
      overallHealth: 85,
      improvements: {
        thisMonth: 12,
        lastMonth: 8
      },
      profile: {
        name: user?.name || "Rajesh Kumar",
        phone: user?.phone || "+91 9876543210",
        email: user?.email || "rajesh.kumar@email.com",
        panNumber: user?.panCard || "ABCDE1234F",
        address: "123 MG Road, Bangalore, Karnataka 560001",
        employmentType: "Salaried",
        monthlyIncome: 85000,
        isVerified: true
      },
      creditSummary: {
        totalAccounts: 8,
        activeLoans: userLoans.filter(loan => loan.status === 'active').length,
        creditCards: 3,
        totalCreditLimit: 450000,
        usedCredit: 135000,
        creditUtilization: 30,
        paymentHistory: 95,
        creditAge: "4.2 years",
        hardInquiries: 3
      },
      spending: {
        thisMonth: 45600,
        lastMonth: 42300,
        categories: [
          { name: "Food & Dining", amount: 12500, percentage: 27, color: "bg-red-500" },
          { name: "Shopping", amount: 9800, percentage: 22, color: "bg-blue-500" },
          { name: "Transportation", amount: 8200, percentage: 18, color: "bg-green-500" },
          { name: "Bills & Utilities", amount: 7600, percentage: 17, color: "bg-yellow-500" },
          { name: "Entertainment", amount: 4200, percentage: 9, color: "bg-purple-500" },
          { name: "Others", amount: 3300, percentage: 7, color: "bg-gray-500" }
        ]
      },
      recommendations: [
        {
          id: "1",
          type: "critical",
          title: "Reduce Credit Utilization",
          description: "Your credit utilization is at 30%. Reduce it below 20% for better score.",
          impact: "+15 to +25 points",
          actionRequired: "Pay down ₹45,000 on credit cards"
        },
        {
          id: "2",
          type: "warning",
          title: "Recent Hard Inquiry",
          description: "You have 3 hard inquiries in the last 6 months. Avoid new applications.",
          impact: "Prevent -5 to -10 points",
          actionRequired: "Wait 6 months before next application"
        },
        {
          id: "3",
          type: "improvement",
          title: "Set Up Auto-Pay",
          description: "Enable auto-pay for all bills to maintain perfect payment history.",
          impact: "+5 to +10 points",
          actionRequired: "Enable auto-pay in bank accounts"
        }
      ],
      scoreHistory: [
        { month: "Jan", score: 720, change: 0 },
        { month: "Feb", score: 725, change: 5 },
        { month: "Mar", score: 735, change: 10 },
        { month: "Apr", score: 742, change: 7 },
        { month: "May", score: 745, change: 3 },
        { month: "Jun", score: 750, change: 5 }
      ],
      detailedScoreTimeline: [
        {
          date: "2024-01-15",
          score: 720,
          change: -5,
          reason: "Hard inquiry from new credit card application",
          category: "inquiry",
          impact: "negative",
          details: "Applied for HDFC Millennia Credit Card - temporary impact"
        },
        {
          date: "2024-02-28",
          score: 725,
          change: +5,
          reason: "Reduced credit utilization",
          category: "utilization",
          impact: "positive",
          details: "Paid down credit card balances, utilization dropped to 28%"
        },
        {
          date: "2024-03-31",
          score: 735,
          change: +10,
          reason: "Perfect payment history maintained",
          category: "payment",
          impact: "positive",
          details: "All EMIs and credit card bills paid on time for 6 months"
        }
      ],
      loansList: userLoans.map(loan => ({
        id: loan.id,
        lenderName: "HDFC Bank", // Default for demo
        loanType: loan.loanType,
        principalAmount: parseFloat(loan.amount || "0"),
        currentBalance: parseFloat(loan.outstandingAmount || loan.amount || "0"),
        interestRate: parseFloat(loan.interestRate || "12.5"),
        tenure: loan.tenure,
        emiAmount: parseFloat(loan.emi || "0"),
        startDate: loan.createdAt?.toISOString() || new Date().toISOString(),
        nextDueDate: loan.nextEmiDate?.toISOString() || new Date().toISOString(),
        totalInterestPaid: parseFloat(loan.totalPaid || "0") - (parseFloat(loan.amount || "0") - parseFloat(loan.outstandingAmount || "0")),
        totalInstallments: loan.tenure,
        missedInstallments: 0,
        paymentHistory: [
          {
            date: "2024-05-15",
            amount: parseFloat(loan.emi || "0"),
            status: "paid",
            daysLate: 0
          },
          {
            date: "2024-04-15", 
            amount: parseFloat(loan.emi || "0"),
            status: "paid",
            daysLate: 0
          }
        ]
      })),
      futurePredictions: [
        {
          month: "Jul 2024",
          predictedScore: 755,
          confidence: 85,
          basedOnActions: ["Continue low utilization", "Maintain payment history"]
        },
        {
          month: "Aug 2024",
          predictedScore: 762,
          confidence: 80,
          basedOnActions: ["Pay off small loan", "Increase credit limit"]
        },
        {
          month: "Sep 2024",
          predictedScore: 770,
          confidence: 75,
          basedOnActions: ["Complete debt consolidation", "Reduce inquiries"]
        }
      ],
      loans: userLoans.map(loan => ({
        id: loan.id,
        lenderName: loan.loanType === 'personal' ? 'HDFC Bank' : loan.loanType === 'vehicle' ? 'Bajaj Finance' : 'SBI Bank',
        loanType: loan.loanType.charAt(0).toUpperCase() + loan.loanType.slice(1) + ' Loan',
        principalAmount: parseFloat(loan.amount),
        currentBalance: parseFloat(loan.outstandingAmount || loan.amount),
        interestRate: parseFloat(loan.interestRate),
        tenure: loan.tenure,
        emiAmount: parseFloat(loan.emi),
        startDate: loan.createdAt?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0],
        nextDueDate: loan.nextEmiDate?.toISOString().split('T')[0] || new Date().toISOString().split('T')[0],
        totalInterestPaid: parseFloat(loan.totalPaid || '0') * 0.2, // Estimate 20% of total paid as interest
        totalInstallments: loan.tenure,
        missedInstallments: 0,
        paymentHistory: [
          { date: new Date(Date.now() - 30*24*60*60*1000).toISOString().split('T')[0], amount: parseFloat(loan.emi), status: "paid" },
          { date: new Date(Date.now() - 60*24*60*60*1000).toISOString().split('T')[0], amount: parseFloat(loan.emi), status: "paid" },
          { date: new Date(Date.now() - 90*24*60*60*1000).toISOString().split('T')[0], amount: parseFloat(loan.emi), status: "paid" }
        ]
      })),
      eligibilityProjections: [
        {
          loanType: "Home Loan",
          currentEligibility: 3500000,
          projectedEligibility: 4200000,
          timeframe: "6 months"
        },
        {
          loanType: "Personal Loan",
          currentEligibility: 800000,
          projectedEligibility: 1200000,
          timeframe: "3 months"
        },
        {
          loanType: "Credit Card",
          currentEligibility: 250000,
          projectedEligibility: 400000,
          timeframe: "4 months"
        }
      ]
    };
    
    res.json(comprehensiveReport);
  });

  app.post("/api/myreport/subscribe", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { tier } = req.body; // basic or pro
    
    const updated = await storage.updateUserFinancialReport(userId, {
      subscriptionTier: tier,
      improvementActions: [
        { action: "Reduce credit utilization to below 30%", impact: "+15 points", timeframe: "2 months" },
        { action: "Pay off personal loan", impact: "+25 points", timeframe: "6 months" },
        { action: "Add new credit account", impact: "+10 points", timeframe: "3 months" }
      ],
      projectedScoreChanges: { sixMonths: 780, oneYear: 810 }
    });

    res.json(updated);
  });

  app.post("/api/myreport/simulate", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { action, amount } = req.body;
    
    // Simulate score impact
    let scoreImpact = 0;
    let timeframe = "3 months";
    
    switch (action) {
      case "pay_debt":
        scoreImpact = Math.min(30, Math.floor(amount / 10000) * 5);
        timeframe = "2 months";
        break;
      case "reduce_utilization":
        scoreImpact = 15;
        timeframe = "1 month";
        break;
      case "close_account":
        scoreImpact = -5;
        timeframe = "3 months";
        break;
      default:
        scoreImpact = 5;
    }

    res.json({
      action,
      amount,
      scoreImpact,
      timeframe,
      confidence: "medium"
    });
  });

  // InCredSecure - Fraud Detection Routes
  app.post("/api/security/scan", async (req, res) => {
    try {
      const userId = req.headers['x-user-id'] as string;
      if (!userId) return res.status(401).json({ message: "Unauthorized" });

      const { scanType, inputData, phoneNumber } = fraudScanRequestSchema.parse(req.body);
      
      // Simulate fraud detection logic
      let authenticityScore = 8; // Default safe score
      let riskLevel = "safe";
      let evidenceFound: string[] = [];
      let recommendedAction = "Safe to proceed";

      // Enhanced loan spam detection patterns
      const loanSpamPatterns = [
        /instant.loan|quick.loan|guaranteed.approval/i,
        /no.credit.check|bad.credit.ok|pre.approved/i,
        /urgent.loan|emergency.cash|money.now/i,
        /100%.approval|loan.without.documents/i,
        /loan.in.5.minutes|fastest.loan|immediate.money/i,
        /personal.loan.rs|loan.rs.\d+|cash.rs.\d+/i,
        /whatsapp.for.loan|call.for.loan|sms.for.loan/i
      ];

      const suspiciousLoanUrls = [
        /bit\.ly|tinyurl|t\.co|goo\.gl/,
        /[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+/, // IP addresses
        /loan[0-9]+\.com|quickloan.*\.in|instantcash.*\.com/i,
        /[a-z]+-loan-[a-z]+\.com/ // Suspicious loan domain patterns
      ];

      // Phone number spam patterns (for known scam numbers)
      const spamPhonePatterns = [
        /^(\+91)?[6-9]\d{9}$/, // Valid Indian mobile format check
        /^(\+91)?(99|98|97|96|95|94|93|92|91|90|89|88|87|86|85|84|83|82|81|80|79|78|77|76|75|74|73|72|71|70|69|68|67|66|65|64|63|62|61|60)\d{8}$/ // Indian mobile ranges
      ];

      // Enhanced loan spam detection logic
      let loaner = null;
      let kpis = null;
      
      if (scanType === "phone") {
        // Phone number verification
        const isValidFormat = /^(\+91)?[6-9]\d{9}$/.test(inputData.replace(/\s+/g, ''));
        const phoneDigits = inputData.replace(/\D/g, '');
        
        if (!isValidFormat || phoneDigits.length !== 10) {
          authenticityScore = 2;
          riskLevel = "danger";
          evidenceFound = ["Invalid phone number format", "Potential fake number"];
          recommendedAction = "Do not proceed - invalid phone number";
        } else {
          // Simulate phone verification results
          const isSpamNumber = Math.random() < 0.3; // 30% chance of spam
          if (isSpamNumber) {
            authenticityScore = 4;
            riskLevel = "caution";
            evidenceFound = ["Reported by multiple users", "Associated with loan spam"];
            recommendedAction = "Exercise caution - verify through official channels";
          }
        }
        
        // Generate mock loaner details for phone verification
        loaner = {
          name: isValidFormat ? "Verified Lender" : "Unknown Caller",
          company: isValidFormat ? "Licensed Finance Company" : "Unverified Source",
          location: isValidFormat ? "Mumbai, Maharashtra" : "Unknown Location",
          verified: isValidFormat && authenticityScore >= 6
        };
      } else if (scanType === "url" || scanType === "message") {
        const hasSuspiciousLoanText = loanSpamPatterns.some(pattern => pattern.test(inputData));
        const hasSuspiciousUrl = suspiciousLoanUrls.some(pattern => pattern.test(inputData));
        
        if (hasSuspiciousLoanText || hasSuspiciousUrl) {
          authenticityScore = Math.floor(Math.random() * 3) + 2; // 2-4 score for suspicious content
          riskLevel = "danger";
          evidenceFound = [
            "Loan spam patterns detected",
            "Unrealistic loan promises",
            "Suspicious domain/language"
          ];
          recommendedAction = "Block and report - likely loan scam";
        } else {
          // Check for legitimate loan indicators
          const legitimatePatterns = /rbi.licensed|nbfc.registered|official.website|bank/i;
          if (legitimatePatterns.test(inputData)) {
            authenticityScore = 8;
            evidenceFound = ["Licensed financial institution", "Regulatory compliance indicators"];
            recommendedAction = "Appears legitimate - verify through official channels";
          }
        }
        
        // Generate mock loaner details based on content analysis
        loaner = {
          name: authenticityScore >= 7 ? "Legitimate Lender Ltd" : "Quick Loan Provider",
          company: authenticityScore >= 7 ? "RBI Licensed NBFC" : "Unregistered Entity",
          location: authenticityScore >= 7 ? "New Delhi, India" : "Location Unverified",
          verified: authenticityScore >= 7
        };
      }
      
      // Generate KPIs for all scan types
      kpis = {
        trustScore: Math.max(10, Math.min(95, authenticityScore * 10 + Math.floor(Math.random() * 10))),
        popularity: Math.floor(Math.random() * 40) + 60,
        threatLevel: riskLevel === "safe" ? "low" : riskLevel === "danger" ? "high" : "medium",
        reportCount: riskLevel === "danger" ? Math.floor(Math.random() * 50) + 10 : Math.floor(Math.random() * 5)
      };

      const scan = await storage.createSecurityScan({
        userId,
        scanType,
        inputData,
        authenticityScore,
        riskLevel,
        evidenceFound,
        recommendedAction
      });
      
      // Return enhanced response with loan spam details
      const enhancedResponse = {
        ...scan,
        loaner,
        kpis
      };

      res.json(enhancedResponse);
    } catch (error) {
      res.status(400).json({ message: "Invalid scan request" });
    }
  });

  app.get("/api/security/history", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const scans = await storage.getSecurityScansByUser(userId);
    res.json(scans);
  });

  // InCred Coach - AI Assistant Routes  
  app.post("/api/coach/ask", async (req, res) => {
    try {
      const userId = req.headers['x-user-id'] as string;
      if (!userId) return res.status(401).json({ message: "Unauthorized" });

      const { question, context } = coachQuerySchema.parse(req.body);
      
      // Simulate AI coach responses based on question patterns
      let response = "I understand your question about finances. Let me help you with that.";
      let actionsSuggested: any[] = [];
      let confidenceLevel = "medium";

      if (/credit.score|cibil/i.test(question)) {
        response = "Your credit score is influenced by payment history, credit utilization, length of credit history, and types of credit accounts. Based on your current score of 750, you're in good standing. To improve further, focus on keeping utilization below 30% and making all payments on time.";
        actionsSuggested = [
          { action: "Check credit utilization", link: "/myreport" },
          { action: "View improvement plan", link: "/mypath" }
        ];
        confidenceLevel = "high";
      } else if (/loan|borrow|interest/i.test(question)) {
        response = "For your financial profile, personal loans at 10-12% APR would be suitable. Consider your debt-to-income ratio before taking additional loans. I can help you find the best offers.";
        actionsSuggested = [
          { action: "Find loan offers", link: "/marketplace" },
          { action: "Calculate EMI", link: "/calculator" }
        ];
        confidenceLevel = "high";
      } else if (/budget|expense|saving/i.test(question)) {
        response = "Budgeting is key to financial health. Follow the 50/30/20 rule: 50% for needs, 30% for wants, 20% for savings and debt repayment. Track your expenses to identify areas for improvement.";
        actionsSuggested = [
          { action: "View financial insights", link: "/myreport" },
          { action: "Learn budgeting", link: "/learn" }
        ];
      }

      const interaction = await storage.createCoachInteraction({
        userId,
        question,
        response,
        context,
        confidenceLevel,
        actionsSuggested
      });

      res.json(interaction);
    } catch (error) {
      res.status(400).json({ message: "Invalid coach query" });
    }
  });

  app.get("/api/coach/history", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const interactions = await storage.getCoachInteractionsByUser(userId);
    res.json(interactions);
  });

  // Learning Platform Routes
  app.get("/api/learn/content", async (req, res) => {
    const { category } = req.query;
    
    // Mock learning content - in real app would come from database
    const allContent = [
      {
        id: "content-1",
        title: "Understanding Credit Scores",
        description: "Learn how credit scores work and what factors affect them",
        contentType: "video",
        category: "credit",
        duration: "15 minutes",
        creator: "Finance Expert",
        thumbnail: "/api/placeholder/300/200",
        isPremium: false,
        views: 1245,
        rating: 4.8
      },
      {
        id: "content-2", 
        title: "Smart Loan Selection Guide",
        description: "How to choose the right loan for your needs",
        contentType: "article",
        category: "loans",
        duration: "8 minutes",
        creator: "Loan Advisor",
        thumbnail: "/api/placeholder/300/200",
        isPremium: false,
        views: 892,
        rating: 4.6
      },
      {
        id: "content-3",
        title: "Investment Basics for Beginners",
        description: "Start your investment journey with these fundamentals",
        contentType: "course",
        category: "investment",
        duration: "45 minutes",
        creator: "Investment Guru",
        thumbnail: "/api/placeholder/300/200",
        isPremium: true,
        views: 2156,
        rating: 4.9
      },
      {
        id: "content-4",
        title: "Budgeting Made Simple",
        description: "Practical tips for managing your monthly budget",
        contentType: "video",
        category: "budget",
        duration: "12 minutes",
        creator: "Budget Coach",
        thumbnail: "/api/placeholder/300/200",
        isPremium: false,
        views: 756,
        rating: 4.5
      },
      {
        id: "content-5",
        title: "Building Emergency Fund",
        description: "Why you need an emergency fund and how to build one",
        contentType: "article",
        category: "savings",
        duration: "6 minutes",
        creator: "Savings Expert",
        thumbnail: "/api/placeholder/300/200",
        isPremium: false,
        views: 1089,
        rating: 4.7
      }
    ];
    
    let content = allContent;
    if (category && category !== 'all') {
      content = allContent.filter(item => item.category === category);
    }
    
    res.json(content);
  });

  app.get("/api/learn/content/:id", async (req, res) => {
    const { id } = req.params;
    const content = await storage.getLearningContentById(id);
    
    if (!content) {
      return res.status(404).json({ message: "Content not found" });
    }
    
    res.json(content);
  });

  // Fitness and Points Routes
  app.get("/api/points", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    let points = await storage.getUserPoints(userId);
    if (!points) {
      points = await storage.createUserPoints({ userId });
    }
    
    res.json(points);
  });

  app.post("/api/fitness/activity", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { activityType, value, deviceSource } = req.body;
    
    // Calculate points based on activity
    let pointsEarned = 0;
    switch (activityType) {
      case "steps":
        pointsEarned = Math.floor(value / 1000); // 1 point per 1000 steps
        break;
      case "workout":
        pointsEarned = value * 2; // 2 points per minute
        break;
      case "run":
        pointsEarned = value * 5; // 5 points per km
        break;
    }

    const activity = await storage.createFitnessActivity({
      userId,
      activityType,
      value,
      pointsEarned,
      deviceSource
    });

    // Update user points
    const currentPoints = await storage.getUserPoints(userId);
    if (currentPoints) {
      await storage.updateUserPoints(userId, {
        totalPoints: (currentPoints.totalPoints || 0) + pointsEarned,
        availablePoints: (currentPoints.availablePoints || 0) + pointsEarned,
        pointsEarned: (currentPoints.pointsEarned || 0) + pointsEarned
      });
    }

    res.json(activity);
  });

  app.get("/api/fitness/activities", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const activities = await storage.getFitnessActivitiesByUser(userId);
    res.json(activities);
  });

  // MyPath main endpoint
  app.get("/api/mypath", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const pathData = {
      recentRejection: false, // Mock data - in real app would check for recent loan rejections
      readinessScore: 78,
      lastUpdated: new Date(),
      overallProgress: 65,
      targetScore: 750,
      currentScore: 682,
      recommendedActions: [
        {
          id: "action-1",
          title: "Pay down credit cards",
          description: "Focus on cards with high utilization",
          priority: "high",
          estimatedImpact: "+25 points"
        },
        {
          id: "action-2", 
          title: "Check credit report",
          description: "Look for errors or inaccuracies",
          priority: "medium",
          estimatedImpact: "+10 points"
        }
      ]
    };
    
    res.json(pathData);
  });

  // MyPath improvements endpoint
  app.get("/api/mypath/improvements", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const improvements = [
      {
        id: "improve-1",
        title: "Reduce Credit Utilization",
        description: "Lower your credit card usage to below 30% of the limit",
        impact: "high",
        estimatedPoints: 25,
        timeframe: "2 months",
        status: "pending",
        steps: [
          { title: "Calculate current utilization", description: "Review all credit card balances", completed: false },
          { title: "Pay down high balances", description: "Focus on cards above 30% usage", completed: false },
          { title: "Monitor monthly usage", description: "Keep utilization low going forward", completed: false }
        ]
      },
      {
        id: "improve-2", 
        title: "Add Credit History",
        description: "Open a new credit account to diversify your credit mix",
        impact: "medium",
        estimatedPoints: 15,
        timeframe: "3 months",
        status: "pending",
        steps: [
          { title: "Research credit options", description: "Compare secured vs unsecured cards", completed: false },
          { title: "Apply for new account", description: "Choose best option for your profile", completed: false },
          { title: "Use new account responsibly", description: "Make small purchases and pay on time", completed: false }
        ]
      }
    ];
    res.json(improvements);
  });

  app.get("/api/mypath/milestones", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const milestones = [
      {
        id: "milestone-1",
        title: "Credit Score 780+",
        description: "Achieve excellent credit score range",
        targetDate: new Date(Date.now() + 6 * 30 * 24 * 60 * 60 * 1000).toISOString(), // 6 months
        progress: 65,
        rewards: ["Lower interest rates", "Premium credit cards", "Better loan terms"]
      },
      {
        id: "milestone-2",
        title: "Debt-Free Journey",
        description: "Pay off all high-interest debt",
        targetDate: new Date(Date.now() + 12 * 30 * 24 * 60 * 60 * 1000).toISOString(), // 12 months
        progress: 30,
        rewards: ["Improved cash flow", "Higher savings rate", "Financial freedom"]
      }
    ];
    res.json(milestones);
  });

  // Missing route for Coach chat
  app.post("/api/coach/chat", async (req, res) => {
    try {
      const userId = req.headers['x-user-id'] as string;
      if (!userId) return res.status(401).json({ message: "Unauthorized" });

      const { message } = req.body;
      
      // Simulate AI coach responses 
      let response = "I understand your question. Let me help you with personalized financial advice.";
      
      if (/hello|hi|start/i.test(message)) {
        response = "Hello! I'm your AI Financial Coach. I can help with budgeting, credit improvement, loan advice, and investment planning. What would you like to discuss today?";
      } else if (/credit.score|improve.credit/i.test(message)) {
        response = "Based on your current credit score of 750, you're in good standing! To improve further: 1) Keep credit utilization below 30%, 2) Pay all bills on time, 3) Don't close old accounts. Would you like a personalized improvement plan?";
      } else if (/loan|borrow|personal.loan/i.test(message)) {
        response = "For your profile, I recommend personal loans in the 10-12% APR range. Your good credit score qualifies you for competitive rates. Shall I show you pre-approved offers from our partner lenders?";
      } else if (/budget|expenses|saving/i.test(message)) {
        response = "Great question! I recommend the 50/30/20 budgeting rule: 50% needs, 30% wants, 20% savings. Based on your spending patterns, you could save ₹5,000 more monthly by optimizing discretionary expenses.";
      }

      res.json({ response, timestamp: new Date() });
    } catch (error) {
      res.status(400).json({ message: "Invalid chat message" });
    }
  });

  // Missing routes for Fitness challenges
  app.get("/api/fitness", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const fitnessData = {
      totalPoints: 1250,
      currentStreak: 7,
      weeklyGoal: 10000,
      currentSteps: 7500,
      rank: 23,
      activeChallenges: 2
    };
    res.json(fitnessData);
  });

  app.get("/api/fitness/challenges", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const challenges = [
      {
        id: "challenge-1",
        title: "10K Steps Daily",
        description: "Walk 10,000 steps every day for a week",
        target: 70000,
        current: 45000,
        unit: "steps",
        duration: "7 days",
        reward: 100,
        type: "steps",
        status: "active"
      },
      {
        id: "challenge-2", 
        title: "Workout Warrior",
        description: "Complete 5 workouts this week",
        target: 5,
        current: 3,
        unit: "workouts",
        duration: "7 days", 
        reward: 150,
        type: "workout",
        status: "active"
      }
    ];
    res.json(challenges);
  });

  app.get("/api/fitness/leaderboard", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const leaderboard = [
      { rank: 1, name: "Fitness Pro", points: 2500, streak: 15, isCurrentUser: false },
      { rank: 2, name: "Health Hero", points: 2200, streak: 12, isCurrentUser: false },
      { rank: 3, name: "Step Master", points: 1900, streak: 10, isCurrentUser: false },
      { rank: 23, name: "You", points: 1250, streak: 7, isCurrentUser: true },
    ];
    res.json(leaderboard);
  });

  app.post("/api/fitness/challenges/join", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { challengeId } = req.body;
    
    res.json({ 
      success: true, 
      message: "Successfully joined challenge!",
      challengeId,
      startDate: new Date()
    });
  });

  app.post("/api/fitness/connect", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const { appType } = req.body;
    
    res.json({
      success: true,
      message: `Successfully connected to ${appType}`,
      appType,
      connectedAt: new Date()
    });
  });

  // Missing route for Learn sessions
  app.get("/api/learn/sessions", async (req, res) => {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const sessions = [
      {
        id: "session-1",
        title: "Credit Score Masterclass",
        creator: "Finance Expert",
        scheduledAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days from now
        duration: "60 minutes",
        participants: 45,
        maxParticipants: 100,
        isPremium: false
      },
      {
        id: "session-2",
        title: "Investment Strategies for Beginners", 
        creator: "Investment Advisor",
        scheduledAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days from now
        duration: "90 minutes",
        participants: 25,
        maxParticipants: 50,
        isPremium: true
      }
    ];
    res.json(sessions);
  });

  const httpServer = createServer(app);
  return httpServer;
}
