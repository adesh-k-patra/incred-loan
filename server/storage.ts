import { 
  type User, 
  type InsertUser, 
  type LoanApplication, 
  type InsertLoanApplication,
  type EmiPayment,
  type InsertEmiPayment,
  type Notification,
  type InsertNotification,
  type LoanOffer,
  type InsertLoanOffer,
  type UserFinancialReport,
  type InsertUserFinancialReport,
  type SecurityScan,
  type InsertSecurityScan,
  type CoachInteraction,
  type InsertCoachInteraction,
  type LearningContent,
  type InsertLearningContent,
  type FitnessActivity,
  type InsertFitnessActivity,
  type UserPoints,
  type InsertUserPoints
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByPhone(phone: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<User>): Promise<User | undefined>;
  
  // Loan application operations
  getLoanApplication(id: string): Promise<LoanApplication | undefined>;
  getLoanApplicationsByUser(userId: string): Promise<LoanApplication[]>;
  createLoanApplication(application: InsertLoanApplication): Promise<LoanApplication>;
  updateLoanApplication(id: string, application: Partial<LoanApplication>): Promise<LoanApplication | undefined>;
  
  // EMI payment operations
  getEmiPaymentsByLoan(loanId: string): Promise<EmiPayment[]>;
  createEmiPayment(payment: InsertEmiPayment): Promise<EmiPayment>;
  
  // Notification operations
  getNotificationsByUser(userId: string): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(id: string): Promise<void>;
  
  // Loan marketplace operations
  getLoanOffers(filters?: { loanType?: string; minAmount?: number; maxAmount?: number }): Promise<LoanOffer[]>;
  getLoanOffer(id: string): Promise<LoanOffer | undefined>;
  createLoanOffer(offer: InsertLoanOffer): Promise<LoanOffer>;
  
  // Financial report operations
  getUserFinancialReport(userId: string): Promise<UserFinancialReport | undefined>;
  createUserFinancialReport(report: InsertUserFinancialReport): Promise<UserFinancialReport>;
  updateUserFinancialReport(userId: string, report: Partial<UserFinancialReport>): Promise<UserFinancialReport | undefined>;
  
  // Security scan operations
  getSecurityScansByUser(userId: string): Promise<SecurityScan[]>;
  createSecurityScan(scan: InsertSecurityScan): Promise<SecurityScan>;
  
  // Coach interaction operations
  getCoachInteractionsByUser(userId: string): Promise<CoachInteraction[]>;
  createCoachInteraction(interaction: InsertCoachInteraction): Promise<CoachInteraction>;
  
  // Learning content operations
  getLearningContent(filters?: { contentType?: string; tags?: string[] }): Promise<LearningContent[]>;
  getLearningContentById(id: string): Promise<LearningContent | undefined>;
  
  // Fitness and points operations
  getUserPoints(userId: string): Promise<UserPoints | undefined>;
  createUserPoints(points: InsertUserPoints): Promise<UserPoints>;
  updateUserPoints(userId: string, points: Partial<UserPoints>): Promise<UserPoints | undefined>;
  getFitnessActivitiesByUser(userId: string): Promise<FitnessActivity[]>;
  createFitnessActivity(activity: InsertFitnessActivity): Promise<FitnessActivity>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private loanApplications: Map<string, LoanApplication>;
  private emiPayments: Map<string, EmiPayment>;
  private notifications: Map<string, Notification>;
  private loanOffers: Map<string, LoanOffer>;
  private userFinancialReports: Map<string, UserFinancialReport>;
  private securityScans: Map<string, SecurityScan>;
  private coachInteractions: Map<string, CoachInteraction>;
  private learningContent: Map<string, LearningContent>;
  private fitnessActivities: Map<string, FitnessActivity>;
  private userPoints: Map<string, UserPoints>;

  constructor() {
    this.users = new Map();
    this.loanApplications = new Map();
    this.emiPayments = new Map();
    this.notifications = new Map();
    this.loanOffers = new Map();
    this.userFinancialReports = new Map();
    this.securityScans = new Map();
    this.coachInteractions = new Map();
    this.learningContent = new Map();
    this.fitnessActivities = new Map();
    this.userPoints = new Map();
    
    // Initialize with sample data
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Sample user
    const sampleUser: User = {
      id: "user-1",
      phone: "8547258015",
      name: "Joshua J Kanatt",
      email: "joshua@example.com",
      dateOfBirth: "03/09/1997",
      gender: "Male",
      maritalStatus: "Single",
      pincode: "678004",
      panCard: "ABCDE1234F",
      residenceType: "Owned by parents",
      creditScore: 750,
      isVerified: 1,
      createdAt: new Date(),
    };
    this.users.set(sampleUser.id, sampleUser);

    // Sample active loan
    const sampleLoan: LoanApplication = {
      id: "loan-1",
      userId: "user-1",
      loanType: "personal",
      amount: "500000",
      tenure: 36,
      interestRate: "12.00",
      emi: "15420",
      status: "active",
      purpose: "General Purpose",
      applicationNumber: "PL-2024-001",
      approvedAmount: "500000",
      disbursedAmount: "500000",
      outstandingAmount: "325000",
      totalPaid: "175000",
      nextEmiDate: new Date("2025-01-15"),
      createdAt: new Date("2024-12-28"),
      updatedAt: new Date(),
    };
    this.loanApplications.set(sampleLoan.id, sampleLoan);
    
    // Add the same loan with numeric ID for easier access
    const sampleLoanNumeric: LoanApplication = {
      ...sampleLoan,
      id: "1"
    };
    this.loanApplications.set(sampleLoanNumeric.id, sampleLoanNumeric);

    // Sample processing loan
    const sampleLoan2: LoanApplication = {
      id: "loan-2",
      userId: "user-1",
      loanType: "vehicle",
      amount: "800000",
      tenure: 60,
      interestRate: "10.50",
      emi: "17200",
      status: "pending",
      purpose: "Vehicle Purchase",
      applicationNumber: "VL-2024-002",
      approvedAmount: null,
      disbursedAmount: null,
      outstandingAmount: null,
      totalPaid: "0",
      nextEmiDate: null,
      createdAt: new Date("2025-01-20"),
      updatedAt: new Date(),
    };
    this.loanApplications.set(sampleLoan2.id, sampleLoan2);
    
    // Add loan 2 with numeric ID for easier access
    const sampleLoanNumeric2: LoanApplication = {
      ...sampleLoan2,
      id: "2"
    };
    this.loanApplications.set(sampleLoanNumeric2.id, sampleLoanNumeric2);

    // Sample completed loan
    const sampleLoan3: LoanApplication = {
      id: "loan-3",
      userId: "user-1",
      loanType: "home",
      amount: "2500000",
      tenure: 240,
      interestRate: "8.50",
      emi: "21800",
      status: "completed",
      purpose: "Home Purchase",
      applicationNumber: "HL-2023-001",
      approvedAmount: "2500000",
      disbursedAmount: "2500000",
      outstandingAmount: "0",
      totalPaid: "2500000",
      nextEmiDate: null,
      createdAt: new Date("2023-03-15"),
      updatedAt: new Date(),
    };
    this.loanApplications.set(sampleLoan3.id, sampleLoan3);

    // Sample rejected loan
    const sampleLoan4: LoanApplication = {
      id: "loan-4",
      userId: "user-1",
      loanType: "personal",
      amount: "1000000",
      tenure: 48,
      interestRate: "14.00",
      emi: "27500",
      status: "rejected",
      purpose: "Business Expansion",
      applicationNumber: "PL-2024-003",
      approvedAmount: null,
      disbursedAmount: null,
      outstandingAmount: null,
      totalPaid: "0",
      nextEmiDate: null,
      createdAt: new Date("2024-11-20"),
      updatedAt: new Date(),
    };
    this.loanApplications.set(sampleLoan4.id, sampleLoan4);

    // Sample approved loan (not disbursed yet)
    const sampleLoan5: LoanApplication = {
      id: "loan-5",
      userId: "user-1",
      loanType: "vehicle",
      amount: "650000",
      tenure: 48,
      interestRate: "9.75",
      emi: "16800",
      status: "approved",
      purpose: "Car Purchase",
      applicationNumber: "VL-2025-001",
      approvedAmount: "650000",
      disbursedAmount: null,
      outstandingAmount: "650000",
      totalPaid: "0",
      nextEmiDate: new Date("2025-02-15"),
      createdAt: new Date("2025-01-10"),
      updatedAt: new Date(),
    };
    this.loanApplications.set(sampleLoan5.id, sampleLoan5);

    // Additional active loan for variety
    const sampleLoan6: LoanApplication = {
      id: "loan-6",
      userId: "user-1",
      loanType: "home",
      amount: "3500000",
      tenure: 240,
      interestRate: "8.75",
      emi: "31200",
      status: "active",
      purpose: "Home Purchase",
      applicationNumber: "HL-2024-006",
      approvedAmount: "3500000",
      disbursedAmount: "3500000",
      outstandingAmount: "3200000",
      totalPaid: "300000",
      nextEmiDate: new Date("2025-02-12"),
      createdAt: new Date("2024-10-15"),
      updatedAt: new Date(),
    };
    this.loanApplications.set(sampleLoan6.id, sampleLoan6);

    // Additional pending loan
    const sampleLoan7: LoanApplication = {
      id: "loan-7",
      userId: "user-1",
      loanType: "personal",
      amount: "250000",
      tenure: 24,
      interestRate: "13.25",
      emi: "12100",
      status: "pending",
      purpose: "Education",
      applicationNumber: "PL-2025-007",
      approvedAmount: null,
      disbursedAmount: null,
      outstandingAmount: null,
      totalPaid: "0",
      nextEmiDate: null,
      createdAt: new Date("2025-01-28"),
      updatedAt: new Date(),
    };
    this.loanApplications.set(sampleLoan7.id, sampleLoan7);

    // Additional completed loan
    const sampleLoan8: LoanApplication = {
      id: "loan-8",
      userId: "user-1",
      loanType: "vehicle",
      amount: "900000",
      tenure: 36,
      interestRate: "10.25",
      emi: "29200",
      status: "completed",
      purpose: "Motorcycle Purchase",
      applicationNumber: "VL-2022-008",
      approvedAmount: "900000",
      disbursedAmount: "900000",
      outstandingAmount: "0",
      totalPaid: "1051200",
      nextEmiDate: null,
      createdAt: new Date("2022-05-20"),
      updatedAt: new Date(),
    };
    this.loanApplications.set(sampleLoan8.id, sampleLoan8);

    // Additional rejected loan
    const sampleLoan9: LoanApplication = {
      id: "loan-9",
      userId: "user-1",
      loanType: "personal",
      amount: "750000",
      tenure: 60,
      interestRate: "16.50",
      emi: "18900",
      status: "rejected",
      purpose: "Debt Consolidation",
      applicationNumber: "PL-2024-009",
      approvedAmount: null,
      disbursedAmount: null,
      outstandingAmount: null,
      totalPaid: "0",
      nextEmiDate: null,
      createdAt: new Date("2024-12-05"),
      updatedAt: new Date(),
    };
    this.loanApplications.set(sampleLoan9.id, sampleLoan9);

    // Sample EMI Payments for loan history
    const emiPayments = [
      {
        id: "emi-1",
        loanId: "loan-1",
        amount: "15420.00",
        paymentDate: new Date("2024-12-14"),
        status: "success",
        transactionId: "TXN123456789",
      },
      {
        id: "emi-2",
        loanId: "loan-1", 
        amount: "15420.00",
        paymentDate: new Date("2024-11-14"),
        status: "success",
        transactionId: "TXN123456788",
      },
      {
        id: "emi-3",
        loanId: "loan-1",
        amount: "15420.00", 
        paymentDate: new Date("2024-10-14"),
        status: "success",
        transactionId: "TXN123456787",
      },
      {
        id: "emi-4",
        loanId: "loan-3",
        amount: "21800.00",
        paymentDate: new Date("2023-04-15"),
        status: "success",
        transactionId: "TXN987654321",
      },
      {
        id: "emi-5",
        loanId: "loan-3",
        amount: "21800.00",
        paymentDate: new Date("2023-03-15"),
        status: "success",
        transactionId: "TXN987654320",
      }
    ];

    emiPayments.forEach(payment => {
      this.emiPayments.set(payment.id, payment);
    });

    // Sample notifications
    const notifications: Notification[] = [
      {
        id: "notif-1",
        userId: "user-1",
        title: "EMI Payment Successful",
        message: "Your EMI of ₹15,420 has been successfully processed for loan PL-2024-001",
        type: "payment",
        isRead: 0,
        metadata: { loanId: "loan-1", amount: "15420" },
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      },
      {
        id: "notif-2",
        userId: "user-1",
        title: "Document Verification",
        message: "Your documents for vehicle loan application have been verified successfully",
        type: "document",
        isRead: 0,
        metadata: { loanId: "loan-2" },
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
      },
      {
        id: "notif-3",
        userId: "user-1",
        title: "EMI Due Reminder",
        message: "Your next EMI of ₹15,420 is due on January 15, 2025",
        type: "reminder",
        isRead: 0,
        metadata: { loanId: "loan-1", dueDate: "2025-01-15" },
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      },
    ];

    notifications.forEach(notif => this.notifications.set(notif.id, notif));

    // Sample loan offers
    const sampleOffers: LoanOffer[] = [
      {
        id: "offer-1",
        lenderId: "lender-1",
        lenderName: "HDFC Bank",
        loanType: "personal",
        minAmount: "50000",
        maxAmount: "5000000",
        interestRate: "10.50",
        processingFee: "2.50",
        maxTenure: 60,
        trustBadge: "diamond",
        approvalSpeed: "2 hours",
        requiredDocs: ["pan", "aadhaar", "salary_slip"],
        isSponsored: 1,
        isInCredBacked: 1,
        eligibilityCriteria: { minSalary: 25000, minAge: 21 },
        createdAt: new Date(),
      },
      {
        id: "offer-2", 
        lenderId: "lender-2",
        lenderName: "ICICI Bank",
        loanType: "personal",
        minAmount: "30000",
        maxAmount: "3000000", 
        interestRate: "12.00",
        processingFee: "1.50",
        maxTenure: 48,
        trustBadge: "gold",
        approvalSpeed: "24 hours",
        requiredDocs: ["pan", "aadhaar", "bank_statement"],
        isSponsored: 0,
        isInCredBacked: 1,
        eligibilityCriteria: { minSalary: 20000, minAge: 23 },
        createdAt: new Date(),
      },
    ];
    sampleOffers.forEach(offer => this.loanOffers.set(offer.id, offer));

    // Sample financial report
    const sampleReport: UserFinancialReport = {
      id: "report-1",
      userId: "user-1", 
      subscriptionTier: "pro",
      creditScore: 750,
      eligibilityScore: 85,
      debtToIncomeRatio: "0.35",
      totalDebt: "200000",
      monthlyIncome: "75000",
      improvementActions: [
        { action: "Reduce credit utilization to below 30%", impact: "+15 points", timeframe: "2 months" },
        { action: "Pay off personal loan", impact: "+25 points", timeframe: "6 months" }
      ],
      projectedScoreChanges: { sixMonths: 780, oneYear: 810 },
      lastUpdated: new Date(),
      createdAt: new Date(),
    };
    this.userFinancialReports.set("user-1", sampleReport);

    // Sample learning content  
    const sampleContent: LearningContent[] = [
      {
        id: "content-1",
        creatorId: "creator-1",
        creatorName: "Rahul Jain",
        title: "Understanding Credit Score - Basics",
        description: "Learn how credit scores work in India",
        contentType: "course",
        thumbnailUrl: "/thumbnails/credit-basics.jpg",
        contentUrl: "/videos/credit-basics.mp4",
        duration: 12,
        tags: ["credit", "beginner", "finance"],
        difficulty: "beginner",
        isSponsored: 0,
        price: "0",
        rating: "4.5",
        viewCount: 1250,
        createdAt: new Date(),
      },
      {
        id: "content-2",
        creatorId: "creator-2",
        creatorName: "Priya Sharma",
        title: "Smart Loan Selection Guide",
        description: "Complete guide to choosing the right loan for your needs",
        contentType: "course",
        thumbnailUrl: "/thumbnails/loan-guide.jpg",
        contentUrl: "/videos/loan-guide.mp4",
        duration: 25,
        tags: ["loans", "intermediate", "finance"],
        difficulty: "intermediate",
        isSponsored: 0,
        price: "199",
        rating: "4.7",
        viewCount: 2150,
        createdAt: new Date(),
      },
      {
        id: "content-3",
        creatorId: "creator-3",
        creatorName: "Arjun Malhotra",
        title: "Investment Basics for Beginners",
        description: "Start your investment journey with confidence",
        contentType: "course",
        thumbnailUrl: "/thumbnails/investment-basics.jpg",
        contentUrl: "/videos/investment-basics.mp4",
        duration: 18,
        tags: ["investment", "beginner", "finance"],
        difficulty: "beginner",
        isSponsored: 0,
        price: "299",
        rating: "4.6",
        viewCount: 3200,
        createdAt: new Date(),
      },
    ];
    sampleContent.forEach(content => this.learningContent.set(content.id, content));

    // Sample user points
    const samplePoints: UserPoints = {
      id: "points-1",
      userId: "user-1",
      totalPoints: 1250,
      availablePoints: 850,
      pointsEarned: 1250,
      pointsSpent: 400,
      lastActivity: new Date(),
      createdAt: new Date(),
    };
    this.userPoints.set("user-1", samplePoints);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByPhone(phone: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.phone === phone);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      name: null,
      email: null,
      dateOfBirth: null,
      gender: null,
      maritalStatus: null,
      pincode: null,
      panCard: null,
      residenceType: null,
      ...insertUser, 
      id, 
      creditScore: 750,
      isVerified: 1,
      createdAt: new Date() 
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const existingUser = this.users.get(id);
    if (!existingUser) return undefined;
    
    const updatedUser = { ...existingUser, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getLoanApplication(id: string): Promise<LoanApplication | undefined> {
    return this.loanApplications.get(id);
  }

  async getLoanApplicationsByUser(userId: string): Promise<LoanApplication[]> {
    return Array.from(this.loanApplications.values())
      .filter(loan => loan.userId === userId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async createLoanApplication(insertApplication: InsertLoanApplication): Promise<LoanApplication> {
    const id = randomUUID();
    const applicationNumber = `PL-${Date.now()}`;
    const application: LoanApplication = {
      purpose: null,
      approvedAmount: null,
      disbursedAmount: null,
      outstandingAmount: null,
      nextEmiDate: null,
      ...insertApplication,
      id,
      applicationNumber,
      status: "pending",
      totalPaid: "0",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.loanApplications.set(id, application);
    return application;
  }

  async updateLoanApplication(id: string, updates: Partial<LoanApplication>): Promise<LoanApplication | undefined> {
    const existing = this.loanApplications.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updates, updatedAt: new Date() };
    this.loanApplications.set(id, updated);
    return updated;
  }

  async getEmiPaymentsByLoan(loanId: string): Promise<EmiPayment[]> {
    return Array.from(this.emiPayments.values())
      .filter(payment => payment.loanId === loanId)
      .sort((a, b) => new Date(b.paymentDate!).getTime() - new Date(a.paymentDate!).getTime());
  }

  async createEmiPayment(insertPayment: InsertEmiPayment): Promise<EmiPayment> {
    const id = randomUUID();
    const payment: EmiPayment = {
      status: "completed",
      ...insertPayment,
      id,
      paymentDate: new Date(),
      transactionId: `TXN${Date.now()}`,
    };
    this.emiPayments.set(id, payment);
    return payment;
  }

  async getNotificationsByUser(userId: string): Promise<Notification[]> {
    return Array.from(this.notifications.values())
      .filter(notif => notif.userId === userId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const id = randomUUID();
    const notification: Notification = {
      metadata: {},
      ...insertNotification,
      id,
      isRead: 0,
      createdAt: new Date(),
    };
    this.notifications.set(id, notification);
    return notification;
  }

  async markNotificationAsRead(id: string): Promise<void> {
    const notification = this.notifications.get(id);
    if (notification) {
      notification.isRead = 1;
      this.notifications.set(id, notification);
    }
  }

  // Loan marketplace operations
  async getLoanOffers(filters?: { loanType?: string; minAmount?: number; maxAmount?: number }): Promise<LoanOffer[]> {
    let offers = Array.from(this.loanOffers.values());
    
    if (filters?.loanType) {
      offers = offers.filter(offer => offer.loanType === filters.loanType);
    }
    if (filters?.minAmount) {
      offers = offers.filter(offer => parseFloat(offer.maxAmount) >= filters.minAmount!);
    }
    if (filters?.maxAmount) {
      offers = offers.filter(offer => parseFloat(offer.minAmount) <= filters.maxAmount!);
    }

    // Sort by trust badge priority (diamond > gold > silver > bronze), then by interest rate
    const badgePriority = { diamond: 4, gold: 3, silver: 2, bronze: 1 };
    return offers.sort((a, b) => {
      const priorityDiff = (badgePriority[b.trustBadge as keyof typeof badgePriority] || 0) - 
                          (badgePriority[a.trustBadge as keyof typeof badgePriority] || 0);
      if (priorityDiff !== 0) return priorityDiff;
      return parseFloat(a.interestRate) - parseFloat(b.interestRate);
    });
  }

  async getLoanOffer(id: string): Promise<LoanOffer | undefined> {
    return this.loanOffers.get(id);
  }

  async createLoanOffer(insertOffer: InsertLoanOffer): Promise<LoanOffer> {
    const id = randomUUID();
    const offer: LoanOffer = {
      processingFee: null,
      approvalSpeed: "24 hours",
      requiredDocs: null,
      eligibilityCriteria: null,
      trustBadge: "bronze",
      isSponsored: 0,
      isInCredBacked: 0,
      ...insertOffer,
      id,
      createdAt: new Date(),
    };
    this.loanOffers.set(id, offer);
    return offer;
  }

  // Financial report operations
  async getUserFinancialReport(userId: string): Promise<UserFinancialReport | undefined> {
    return Array.from(this.userFinancialReports.values()).find(report => report.userId === userId);
  }

  async createUserFinancialReport(insertReport: InsertUserFinancialReport): Promise<UserFinancialReport> {
    const id = randomUUID();
    const report: UserFinancialReport = {
      subscriptionTier: "free",
      creditScore: null,
      eligibilityScore: null,
      debtToIncomeRatio: null,
      totalDebt: null,
      monthlyIncome: null,
      improvementActions: null,
      projectedScoreChanges: null,
      ...insertReport,
      id,
      lastUpdated: new Date(),
      createdAt: new Date(),
    };
    this.userFinancialReports.set(insertReport.userId, report);
    return report;
  }

  async updateUserFinancialReport(userId: string, updates: Partial<UserFinancialReport>): Promise<UserFinancialReport | undefined> {
    const existing = Array.from(this.userFinancialReports.values()).find(report => report.userId === userId);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updates, lastUpdated: new Date() };
    this.userFinancialReports.set(userId, updated);
    return updated;
  }

  // Security scan operations
  async getSecurityScansByUser(userId: string): Promise<SecurityScan[]> {
    return Array.from(this.securityScans.values())
      .filter(scan => scan.userId === userId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async createSecurityScan(insertScan: InsertSecurityScan): Promise<SecurityScan> {
    const id = randomUUID();
    const scan: SecurityScan = {
      evidenceFound: null,
      recommendedAction: null,
      isReported: 0,
      ...insertScan,
      id,
      createdAt: new Date(),
    };
    this.securityScans.set(id, scan);
    return scan;
  }

  // Coach interaction operations
  async getCoachInteractionsByUser(userId: string): Promise<CoachInteraction[]> {
    return Array.from(this.coachInteractions.values())
      .filter(interaction => interaction.userId === userId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async createCoachInteraction(insertInteraction: InsertCoachInteraction): Promise<CoachInteraction> {
    const id = randomUUID();
    const interaction: CoachInteraction = {
      context: null,
      confidenceLevel: "medium",
      actionsSuggested: null,
      isSaved: 0,
      ...insertInteraction,
      id,
      createdAt: new Date(),
    };
    this.coachInteractions.set(id, interaction);
    return interaction;
  }

  // Learning content operations
  async getLearningContent(filters?: { contentType?: string; tags?: string[] }): Promise<LearningContent[]> {
    let content = Array.from(this.learningContent.values());
    
    if (filters?.contentType) {
      content = content.filter(item => item.contentType === filters.contentType);
    }
    if (filters?.tags && filters.tags.length > 0) {
      content = content.filter(item => {
        const itemTags = item.tags as string[] || [];
        return filters.tags!.some(tag => itemTags.includes(tag));
      });
    }

    return content.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async getLearningContentById(id: string): Promise<LearningContent | undefined> {
    return this.learningContent.get(id);
  }

  // Fitness and points operations
  async getUserPoints(userId: string): Promise<UserPoints | undefined> {
    return Array.from(this.userPoints.values()).find(points => points.userId === userId);
  }

  async createUserPoints(insertPoints: InsertUserPoints): Promise<UserPoints> {
    const id = randomUUID();
    const points: UserPoints = {
      totalPoints: 0,
      availablePoints: 0,
      pointsEarned: 0,
      pointsSpent: 0,
      ...insertPoints,
      id,
      lastActivity: new Date(),
      createdAt: new Date(),
    };
    this.userPoints.set(insertPoints.userId, points);
    return points;
  }

  async updateUserPoints(userId: string, updates: Partial<UserPoints>): Promise<UserPoints | undefined> {
    const existing = Array.from(this.userPoints.values()).find(points => points.userId === userId);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updates, lastActivity: new Date() };
    this.userPoints.set(userId, updated);
    return updated;
  }

  async getFitnessActivitiesByUser(userId: string): Promise<FitnessActivity[]> {
    return Array.from(this.fitnessActivities.values())
      .filter(activity => activity.userId === userId)
      .sort((a, b) => new Date(b.recordedAt!).getTime() - new Date(a.recordedAt!).getTime());
  }

  async createFitnessActivity(insertActivity: InsertFitnessActivity): Promise<FitnessActivity> {
    const id = randomUUID();
    const activity: FitnessActivity = {
      pointsEarned: 0,
      challengeId: null,
      deviceSource: null,
      ...insertActivity,
      id,
      recordedAt: new Date(),
      createdAt: new Date(),
    };
    this.fitnessActivities.set(id, activity);
    return activity;
  }
}

export const storage = new MemStorage();
