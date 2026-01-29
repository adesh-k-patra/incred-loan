import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, decimal, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  phone: text("phone").notNull().unique(),
  name: text("name"),
  email: text("email"),
  dateOfBirth: text("date_of_birth"),
  gender: text("gender"),
  maritalStatus: text("marital_status"),
  pincode: text("pincode"),
  panCard: text("pan_card"),
  residenceType: text("residence_type"),
  creditScore: integer("credit_score").default(750),
  isVerified: integer("is_verified").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const loanApplications = pgTable("loan_applications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  loanType: text("loan_type").notNull(), // 'personal', 'vehicle', 'home'
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  tenure: integer("tenure").notNull(), // months
  interestRate: decimal("interest_rate", { precision: 5, scale: 2 }).notNull(),
  emi: decimal("emi", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("pending"), // 'pending', 'approved', 'active', 'rejected', 'completed'
  purpose: text("purpose"),
  applicationNumber: text("application_number").notNull().unique(),
  approvedAmount: decimal("approved_amount", { precision: 12, scale: 2 }),
  disbursedAmount: decimal("disbursed_amount", { precision: 12, scale: 2 }),
  outstandingAmount: decimal("outstanding_amount", { precision: 12, scale: 2 }),
  totalPaid: decimal("total_paid", { precision: 12, scale: 2 }).default("0"),
  nextEmiDate: timestamp("next_emi_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const emiPayments = pgTable("emi_payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  loanId: varchar("loan_id").references(() => loanApplications.id).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  paymentDate: timestamp("payment_date").defaultNow(),
  status: text("status").notNull().default("success"), // 'success', 'failed', 'pending'
  transactionId: text("transaction_id"),
});

export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type").notNull(), // 'payment', 'document', 'approval', 'reminder'
  isRead: integer("is_read").default(0),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertLoanApplicationSchema = createInsertSchema(loanApplications).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  applicationNumber: true,
});

export const insertEmiPaymentSchema = createInsertSchema(emiPayments).omit({
  id: true,
  paymentDate: true,
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

// OTP verification schema
export const otpVerificationSchema = z.object({
  phone: z.string().min(10).max(10),
  otp: z.string().length(4),
});

// Loan eligibility check schema
export const loanEligibilitySchema = z.object({
  maritalStatus: z.string(),
  residenceType: z.string(),
  dateOfBirth: z.string(),
  gender: z.string(),
  pincode: z.string(),
  panCard: z.string(),
  purpose: z.string(),
});

// New tables for marketplace features
export const loanOffers = pgTable("loan_offers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  lenderId: varchar("lender_id").notNull(),
  lenderName: text("lender_name").notNull(),
  loanType: text("loan_type").notNull(),
  minAmount: decimal("min_amount", { precision: 12, scale: 2 }).notNull(),
  maxAmount: decimal("max_amount", { precision: 12, scale: 2 }).notNull(),
  interestRate: decimal("interest_rate", { precision: 5, scale: 2 }).notNull(),
  processingFee: decimal("processing_fee", { precision: 5, scale: 2 }),
  maxTenure: integer("max_tenure").notNull(),
  trustBadge: text("trust_badge").notNull().default("bronze"), // diamond, gold, silver, bronze
  approvalSpeed: text("approval_speed").default("24 hours"),
  requiredDocs: jsonb("required_docs"),
  isSponsored: integer("is_sponsored").default(0),
  isInCredBacked: integer("is_incred_backed").default(0),
  eligibilityCriteria: jsonb("eligibility_criteria"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userFinancialReports = pgTable("user_financial_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  subscriptionTier: text("subscription_tier").notNull().default("free"), // free, basic, pro
  creditScore: integer("credit_score"),
  eligibilityScore: integer("eligibility_score"),
  debtToIncomeRatio: decimal("debt_to_income_ratio", { precision: 5, scale: 2 }),
  totalDebt: decimal("total_debt", { precision: 12, scale: 2 }),
  monthlyIncome: decimal("monthly_income", { precision: 12, scale: 2 }),
  improvementActions: jsonb("improvement_actions"),
  projectedScoreChanges: jsonb("projected_score_changes"),
  lastUpdated: timestamp("last_updated").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const securityScans = pgTable("security_scans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  scanType: text("scan_type").notNull(), // url, message, screenshot
  inputData: text("input_data").notNull(),
  authenticityScore: integer("authenticity_score").notNull(), // 0-10
  riskLevel: text("risk_level").notNull(), // safe, caution, danger
  evidenceFound: jsonb("evidence_found"),
  recommendedAction: text("recommended_action"),
  isReported: integer("is_reported").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const coachInteractions = pgTable("coach_interactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  question: text("question").notNull(),
  response: text("response").notNull(),
  context: jsonb("context"),
  confidenceLevel: text("confidence_level").default("medium"),
  actionsSuggested: jsonb("actions_suggested"),
  isSaved: integer("is_saved").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const learningContent = pgTable("learning_content", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  creatorId: varchar("creator_id").notNull(),
  creatorName: text("creator_name").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  contentType: text("content_type").notNull(), // video, article, course
  thumbnailUrl: text("thumbnail_url"),
  contentUrl: text("content_url"),
  duration: integer("duration"), // in minutes
  tags: jsonb("tags"),
  difficulty: text("difficulty").default("beginner"),
  isSponsored: integer("is_sponsored").default(0),
  price: decimal("price", { precision: 10, scale: 2 }).default("0"),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  viewCount: integer("view_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const fitnessActivities = pgTable("fitness_activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  activityType: text("activity_type").notNull(), // steps, workout, run
  value: integer("value").notNull(), // steps count, minutes, distance
  pointsEarned: integer("points_earned").default(0),
  challengeId: varchar("challenge_id"),
  deviceSource: text("device_source"), // google_fit, apple_health
  recordedAt: timestamp("recorded_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userPoints = pgTable("user_points", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  totalPoints: integer("total_points").default(0),
  availablePoints: integer("available_points").default(0),
  pointsEarned: integer("points_earned").default(0),
  pointsSpent: integer("points_spent").default(0),
  lastActivity: timestamp("last_activity").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas for new tables
export const insertLoanOfferSchema = createInsertSchema(loanOffers).omit({
  id: true,
  createdAt: true,
});

export const insertUserFinancialReportSchema = createInsertSchema(userFinancialReports).omit({
  id: true,
  createdAt: true,
  lastUpdated: true,
});

export const insertSecurityScanSchema = createInsertSchema(securityScans).omit({
  id: true,
  createdAt: true,
});

export const insertCoachInteractionSchema = createInsertSchema(coachInteractions).omit({
  id: true,
  createdAt: true,
});

export const insertLearningContentSchema = createInsertSchema(learningContent).omit({
  id: true,
  createdAt: true,
});

export const insertFitnessActivitySchema = createInsertSchema(fitnessActivities).omit({
  id: true,
  createdAt: true,
  recordedAt: true,
});

export const insertUserPointsSchema = createInsertSchema(userPoints).omit({
  id: true,
  createdAt: true,
  lastActivity: true,
});

// Additional schemas for marketplace features
export const loanMatchRequestSchema = z.object({
  purpose: z.string(),
  amount: z.number().min(10000),
  tenure: z.number().min(6).max(360),
  useMyReport: z.boolean().default(false),
});

export const fraudScanRequestSchema = z.object({
  scanType: z.enum(["url", "message", "screenshot", "phone"]),
  inputData: z.string(),
  phoneNumber: z.string().optional(),
});

export const coachQuerySchema = z.object({
  question: z.string().min(5),
  context: z.object({}).optional(),
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type LoanApplication = typeof loanApplications.$inferSelect;
export type InsertLoanApplication = z.infer<typeof insertLoanApplicationSchema>;
export type EmiPayment = typeof emiPayments.$inferSelect;
export type InsertEmiPayment = z.infer<typeof insertEmiPaymentSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type LoanOffer = typeof loanOffers.$inferSelect;
export type InsertLoanOffer = z.infer<typeof insertLoanOfferSchema>;
export type UserFinancialReport = typeof userFinancialReports.$inferSelect;
export type InsertUserFinancialReport = z.infer<typeof insertUserFinancialReportSchema>;
export type SecurityScan = typeof securityScans.$inferSelect;
export type InsertSecurityScan = z.infer<typeof insertSecurityScanSchema>;
export type CoachInteraction = typeof coachInteractions.$inferSelect;
export type InsertCoachInteraction = z.infer<typeof insertCoachInteractionSchema>;
export type LearningContent = typeof learningContent.$inferSelect;
export type InsertLearningContent = z.infer<typeof insertLearningContentSchema>;
export type FitnessActivity = typeof fitnessActivities.$inferSelect;
export type InsertFitnessActivity = z.infer<typeof insertFitnessActivitySchema>;
export type UserPoints = typeof userPoints.$inferSelect;
export type InsertUserPoints = z.infer<typeof insertUserPointsSchema>;
export type OtpVerification = z.infer<typeof otpVerificationSchema>;
export type LoanEligibility = z.infer<typeof loanEligibilitySchema>;
export type LoanMatchRequest = z.infer<typeof loanMatchRequestSchema>;
export type FraudScanRequest = z.infer<typeof fraudScanRequestSchema>;
export type CoachQuery = z.infer<typeof coachQuerySchema>;
