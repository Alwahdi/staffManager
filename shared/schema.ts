import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, date, timestamp, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const organizations = pgTable("organizations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  regions: text("regions").array(),
  logoUrl: text("logo_url"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("employee"),
  employeeId: varchar("employee_id"),
});

export const employees = pgTable("employees", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  position: text("position").notNull(),
  department: text("department"),
  region: text("region").notNull(),
  hireDate: date("hire_date"),
  status: text("status").notNull().default("active"),
  avatar: text("avatar"),
  ptoDaysTotal: integer("pto_days_total").notNull().default(20),
  ptoDaysUsed: integer("pto_days_used").notNull().default(0),
});

export const timeEntries = pgTable("time_entries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: varchar("employee_id").notNull(),
  date: date("date").notNull(),
  hours: real("hours").notNull(),
  location: text("location").notNull(),
  project: text("project").notNull(),
  description: text("description"),
  priority: text("priority").notNull().default("medium"),
  status: text("status").notNull().default("pending"),
  submittedBy: varchar("submitted_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const expenses = pgTable("expenses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: varchar("employee_id").notNull(),
  date: date("date").notNull(),
  amount: real("amount").notNull(),
  description: text("description").notNull(),
  category: text("category"),
  paymentMethod: text("payment_method").notNull(),
  hasAttachments: boolean("has_attachments").default(false),
  status: text("status").notNull().default("pending"),
  submittedBy: varchar("submitted_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const ptoRequests = pgTable("pto_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: varchar("employee_id").notNull(),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  leaveType: text("leave_type").notNull(),
  hours: real("hours"),
  duration: integer("duration").notNull(),
  reason: text("reason"),
  status: text("status").notNull().default("pending"),
  submittedBy: varchar("submitted_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const fundraisingEvents = pgTable("fundraising_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(),
  date: date("date").notNull(),
  guest: text("guest"),
  venue: text("venue").notNull(),
  speaker: text("speaker"),
  goal: real("goal").notNull(),
  collected: real("collected").default(0),
  comment: text("comment"),
  hasDocuments: boolean("has_documents").default(false),
  status: text("status").notNull().default("pending"),
  submittedBy: varchar("submitted_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const annualPlanItems = pgTable("annual_plan_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  region: text("region").notNull(),
  year: integer("year").notNull(),
  eventType: text("event_type").notNull(),
  eventsOrPeople: integer("events_or_people").default(0),
  expectedPerEventPerson: real("expected_per_event_person").default(0),
  goal: real("goal").default(0),
  jan: real("jan").default(0),
  feb: real("feb").default(0),
  mar: real("mar").default(0),
  apr: real("apr").default(0),
  may: real("may").default(0),
  jun: real("jun").default(0),
  jul: real("jul").default(0),
  aug: real("aug").default(0),
  sep: real("sep").default(0),
  oct: real("oct").default(0),
  nov: real("nov").default(0),
  dec: real("dec").default(0),
  sortOrder: integer("sort_order").default(0),
  employeeId: varchar("employee_id"),
});

export const formSubmissions = pgTable("form_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  formType: text("form_type").notNull(),
  employeeId: varchar("employee_id"),
  employeeName: text("employee_name").notNull(),
  formData: jsonb("form_data").notNull(),
  status: text("status").notNull().default("pending"),
  decisionNote: text("decision_note"),
  reviewedBy: varchar("reviewed_by"),
  submittedAt: timestamp("submitted_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const cashCounts = pgTable("cash_counts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: varchar("employee_id").notNull(),
  fundraisingEventId: varchar("fundraising_event_id"),
  date: date("date").notNull(),
  formData: jsonb("form_data").notNull(),
  version: integer("version").notNull().default(1),
  editReason: text("edit_reason"),
  status: text("status").notNull().default("pending"),
  submittedBy: varchar("submitted_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const cashCountVersions = pgTable("cash_count_versions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  cashCountId: varchar("cash_count_id").notNull(),
  version: integer("version").notNull(),
  formData: jsonb("form_data").notNull(),
  editReason: text("edit_reason"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const organizationContactsList = pgTable("organization_contacts_list", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id"),
  name: text("name").notNull(),
  street1: text("street1"),
  street2: text("street2"),
  city: text("city"),
  state: text("state"),
  postalCode: text("postal_code"),
  country: text("country"),
  email: text("email"),
  phone: text("phone"),
  donationAmount: real("donation_amount").default(0),
  region: text("region").notNull().default("West"),
  organizationType: text("organization_type").default("masjid"),
  notes: text("notes"),
  createdBy: varchar("created_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const outreachContacts = pgTable("outreach_contacts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").notNull(),
  contactName: text("contact_name").notNull(),
  identityType: text("identity_type").notNull().default("primary"),
  email: text("email"),
  phone: text("phone"),
  title: text("title"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const outreachVisits = pgTable("outreach_visits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").notNull(),
  visitDate: date("visit_date").notNull(),
  collectedAmount: real("collected_amount").default(0),
  visitedBy: text("visited_by"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const planEventDetails = pgTable("plan_event_details", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  planItemId: varchar("plan_item_id").notNull(),
  month: text("month").notNull(),
  location: text("location").notNull(),
  expectedAmount: real("expected_amount").default(0),
  actualAmount: real("actual_amount").default(0),
  eventDate: date("event_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const employeesRelations = relations(employees, ({ many }) => ({
  timeEntries: many(timeEntries),
  expenses: many(expenses),
  ptoRequests: many(ptoRequests),
}));

export const timeEntriesRelations = relations(timeEntries, ({ one }) => ({
  employee: one(employees, {
    fields: [timeEntries.employeeId],
    references: [employees.id],
  }),
}));

export const expensesRelations = relations(expenses, ({ one }) => ({
  employee: one(employees, {
    fields: [expenses.employeeId],
    references: [employees.id],
  }),
}));

export const ptoRequestsRelations = relations(ptoRequests, ({ one }) => ({
  employee: one(employees, {
    fields: [ptoRequests.employeeId],
    references: [employees.id],
  }),
}));

export const insertOrganizationSchema = createInsertSchema(organizations).omit({
  id: true,
  createdAt: true,
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  role: true,
  employeeId: true,
});

export const insertEmployeeSchema = createInsertSchema(employees).omit({
  id: true,
});

export const insertTimeEntrySchema = createInsertSchema(timeEntries).omit({
  id: true,
  createdAt: true,
});

export const insertExpenseSchema = createInsertSchema(expenses).omit({
  id: true,
  createdAt: true,
});

export const insertPTORequestSchema = createInsertSchema(ptoRequests).omit({
  id: true,
  createdAt: true,
});

export const insertFundraisingEventSchema = createInsertSchema(fundraisingEvents).omit({
  id: true,
  createdAt: true,
});

export const insertAnnualPlanItemSchema = createInsertSchema(annualPlanItems).omit({
  id: true,
});

export const insertFormSubmissionSchema = createInsertSchema(formSubmissions).omit({
  id: true,
  submittedAt: true,
  updatedAt: true,
});

export const insertOrganizationContactsListSchema = createInsertSchema(organizationContactsList).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOutreachContactSchema = createInsertSchema(outreachContacts).omit({
  id: true,
  createdAt: true,
});

export const insertOutreachVisitSchema = createInsertSchema(outreachVisits).omit({
  id: true,
  createdAt: true,
});

export const insertPlanEventDetailSchema = createInsertSchema(planEventDetails).omit({
  id: true,
  createdAt: true,
});

export const insertCashCountSchema = createInsertSchema(cashCounts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCashCountVersionSchema = createInsertSchema(cashCountVersions).omit({
  id: true,
  createdAt: true,
});

export const formTypeEnum = z.enum([
  "vacation_leave",
  "travel_expenses",
  "travel_authorization",
  "public_assistance",
  "volunteer_application",
  "cash_count"
]);

export type InsertOrganization = z.infer<typeof insertOrganizationSchema>;
export type Organization = typeof organizations.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;
export type Employee = typeof employees.$inferSelect;

export type InsertTimeEntry = z.infer<typeof insertTimeEntrySchema>;
export type TimeEntry = typeof timeEntries.$inferSelect;

export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type Expense = typeof expenses.$inferSelect;

export type InsertPTORequest = z.infer<typeof insertPTORequestSchema>;
export type PTORequest = typeof ptoRequests.$inferSelect;

export type InsertFundraisingEvent = z.infer<typeof insertFundraisingEventSchema>;
export type FundraisingEvent = typeof fundraisingEvents.$inferSelect;

export type InsertAnnualPlanItem = z.infer<typeof insertAnnualPlanItemSchema>;
export type AnnualPlanItem = typeof annualPlanItems.$inferSelect;

export type InsertFormSubmission = z.infer<typeof insertFormSubmissionSchema>;
export type FormSubmission = typeof formSubmissions.$inferSelect;
export type FormType = z.infer<typeof formTypeEnum>;

export type InsertOrganizationContact = z.infer<typeof insertOrganizationContactsListSchema>;
export type OrganizationContact = typeof organizationContactsList.$inferSelect;

export type InsertOutreachContact = z.infer<typeof insertOutreachContactSchema>;
export type OutreachContact = typeof outreachContacts.$inferSelect;

export type InsertOutreachVisit = z.infer<typeof insertOutreachVisitSchema>;
export type OutreachVisit = typeof outreachVisits.$inferSelect;

export type InsertPlanEventDetail = z.infer<typeof insertPlanEventDetailSchema>;
export type PlanEventDetail = typeof planEventDetails.$inferSelect;

export type InsertCashCount = z.infer<typeof insertCashCountSchema>;
export type CashCount = typeof cashCounts.$inferSelect;

export type InsertCashCountVersion = z.infer<typeof insertCashCountVersionSchema>;
export type CashCountVersion = typeof cashCountVersions.$inferSelect;
