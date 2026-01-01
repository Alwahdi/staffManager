import { 
  type User, type InsertUser,
  type Employee, type InsertEmployee,
  type TimeEntry, type InsertTimeEntry,
  type Expense, type InsertExpense,
  type PTORequest, type InsertPTORequest,
  type FundraisingEvent, type InsertFundraisingEvent,
  type AnnualPlanItem, type InsertAnnualPlanItem,
  type FormSubmission, type InsertFormSubmission,
  type OrganizationContact, type InsertOrganizationContact,
  type OutreachContact, type InsertOutreachContact,
  type OutreachVisit, type InsertOutreachVisit,
  type PlanEventDetail, type InsertPlanEventDetail,
  type CashCount, type InsertCashCount,
  type CashCountVersion, type InsertCashCountVersion,
  type Organization, type InsertOrganization,
  users, employees, timeEntries, expenses, ptoRequests, fundraisingEvents, annualPlanItems, formSubmissions, organizationContactsList, outreachContacts, outreachVisits, planEventDetails, cashCounts, cashCountVersions, organizations
} from "@shared/schema";
import { db } from "./db";
import { eq, and, asc, desc } from "drizzle-orm";

export interface IStorage {
  getOrganizations(): Promise<Organization[]>;
  getOrganizationBySlug(slug: string): Promise<Organization | undefined>;
  createOrganization(org: InsertOrganization): Promise<Organization>;
  
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined>;
  
  getEmployees(): Promise<Employee[]>;
  getEmployee(id: string): Promise<Employee | undefined>;
  getEmployeesByRegion(region: string): Promise<Employee[]>;
  createEmployee(employee: InsertEmployee): Promise<Employee>;
  updateEmployee(id: string, employee: Partial<InsertEmployee>): Promise<Employee | undefined>;
  
  getTimeEntries(): Promise<TimeEntry[]>;
  getTimeEntriesByEmployee(employeeId: string): Promise<TimeEntry[]>;
  getTimeEntriesByStatus(status: string): Promise<TimeEntry[]>;
  createTimeEntry(entry: InsertTimeEntry): Promise<TimeEntry>;
  updateTimeEntry(id: string, entry: Partial<InsertTimeEntry>): Promise<TimeEntry | undefined>;
  
  getExpenses(): Promise<Expense[]>;
  getExpensesByEmployee(employeeId: string): Promise<Expense[]>;
  getExpensesByStatus(status: string): Promise<Expense[]>;
  createExpense(expense: InsertExpense): Promise<Expense>;
  updateExpense(id: string, expense: Partial<InsertExpense>): Promise<Expense | undefined>;
  
  getPTORequests(): Promise<PTORequest[]>;
  getPTORequestsByEmployee(employeeId: string): Promise<PTORequest[]>;
  getPTORequestsByStatus(status: string): Promise<PTORequest[]>;
  createPTORequest(request: InsertPTORequest): Promise<PTORequest>;
  updatePTORequest(id: string, request: Partial<InsertPTORequest>): Promise<PTORequest | undefined>;
  
  getFundraisingEvents(): Promise<FundraisingEvent[]>;
  getFundraisingEventsByStatus(status: string): Promise<FundraisingEvent[]>;
  createFundraisingEvent(event: InsertFundraisingEvent): Promise<FundraisingEvent>;
  updateFundraisingEvent(id: string, event: Partial<InsertFundraisingEvent>): Promise<FundraisingEvent | undefined>;
  
  getAnnualPlanItems(region: string, year: number): Promise<AnnualPlanItem[]>;
  getAllAnnualPlanItems(year: number): Promise<AnnualPlanItem[]>;
  createAnnualPlanItem(item: InsertAnnualPlanItem): Promise<AnnualPlanItem>;
  updateAnnualPlanItem(id: string, item: Partial<InsertAnnualPlanItem>): Promise<AnnualPlanItem | undefined>;
  deleteAnnualPlanItem(id: string): Promise<boolean>;
  initializeAnnualPlan(region: string, year: number): Promise<AnnualPlanItem[]>;
  
  getFormSubmissions(): Promise<FormSubmission[]>;
  getFormSubmissionsByStatus(status: string): Promise<FormSubmission[]>;
  getFormSubmissionsByEmployee(employeeId: string): Promise<FormSubmission[]>;
  getFormSubmission(id: string): Promise<FormSubmission | undefined>;
  createFormSubmission(submission: InsertFormSubmission): Promise<FormSubmission>;
  updateFormSubmission(id: string, submission: Partial<InsertFormSubmission>): Promise<FormSubmission | undefined>;
  
  getAllOrganizationContact(): Promise<OrganizationContact[]>;
  getOrganizationContactByRegion(region: string): Promise<OrganizationContact[]>;
  getOrganizationContact(id: string): Promise<OrganizationContact | undefined>;
  createOrganizationContact(entry: InsertOrganizationContact): Promise<OrganizationContact>;
  updateOrganizationContact(id: string, entry: Partial<InsertOrganizationContact>): Promise<OrganizationContact | undefined>;
  deleteOrganizationContact(id: string): Promise<boolean>;
  
  getContactsByOrganization(organizationId: string): Promise<OutreachContact[]>;
  createOutreachContact(contact: InsertOutreachContact): Promise<OutreachContact>;
  updateOutreachContact(id: string, contact: Partial<InsertOutreachContact>): Promise<OutreachContact | undefined>;
  deleteOutreachContact(id: string): Promise<boolean>;
  
  getVisitsByOrganization(organizationId: string): Promise<OutreachVisit[]>;
  createOutreachVisit(visit: InsertOutreachVisit): Promise<OutreachVisit>;
  updateOutreachVisit(id: string, visit: Partial<InsertOutreachVisit>): Promise<OutreachVisit | undefined>;
  deleteOutreachVisit(id: string): Promise<boolean>;
  
  getPlanEventDetails(planItemId?: string, month?: string): Promise<PlanEventDetail[]>;
  createPlanEventDetail(detail: InsertPlanEventDetail): Promise<PlanEventDetail>;
  updatePlanEventDetail(id: string, detail: Partial<InsertPlanEventDetail>): Promise<PlanEventDetail | undefined>;
  deletePlanEventDetail(id: string): Promise<boolean>;
  
  getCashCounts(): Promise<CashCount[]>;
  getCashCountsByEmployee(employeeId: string): Promise<CashCount[]>;
  getCashCount(id: string): Promise<CashCount | undefined>;
  createCashCount(cashCount: InsertCashCount): Promise<CashCount>;
  updateCashCount(id: string, cashCount: Partial<InsertCashCount>, editReason: string): Promise<CashCount | undefined>;
  
  getCashCountVersions(cashCountId: string): Promise<CashCountVersion[]>;
  createCashCountVersion(version: InsertCashCountVersion): Promise<CashCountVersion>;
}

export class DatabaseStorage implements IStorage {
  async getOrganizations(): Promise<Organization[]> {
    return db.select().from(organizations).where(eq(organizations.isActive, true));
  }

  async getOrganizationBySlug(slug: string): Promise<Organization | undefined> {
    const [org] = await db.select().from(organizations).where(eq(organizations.slug, slug));
    return org;
  }

  async createOrganization(org: InsertOrganization): Promise<Organization> {
    const [newOrg] = await db.insert(organizations).values(org).returning();
    return newOrg;
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return user;
  }

  async getEmployees(): Promise<Employee[]> {
    return db.select().from(employees);
  }

  async getEmployee(id: string): Promise<Employee | undefined> {
    const [employee] = await db.select().from(employees).where(eq(employees.id, id));
    return employee;
  }

  async getEmployeesByRegion(region: string): Promise<Employee[]> {
    return db.select().from(employees).where(eq(employees.region, region));
  }

  async createEmployee(employee: InsertEmployee): Promise<Employee> {
    const [newEmployee] = await db.insert(employees).values(employee).returning();
    return newEmployee;
  }

  async updateEmployee(id: string, employee: Partial<InsertEmployee>): Promise<Employee | undefined> {
    const [updated] = await db.update(employees).set(employee).where(eq(employees.id, id)).returning();
    return updated;
  }

  async getTimeEntries(): Promise<TimeEntry[]> {
    return db.select().from(timeEntries);
  }

  async getTimeEntriesByEmployee(employeeId: string): Promise<TimeEntry[]> {
    return db.select().from(timeEntries).where(eq(timeEntries.employeeId, employeeId));
  }

  async getTimeEntriesByStatus(status: string): Promise<TimeEntry[]> {
    return db.select().from(timeEntries).where(eq(timeEntries.status, status));
  }

  async createTimeEntry(entry: InsertTimeEntry): Promise<TimeEntry> {
    const [newEntry] = await db.insert(timeEntries).values(entry).returning();
    return newEntry;
  }

  async updateTimeEntry(id: string, entry: Partial<InsertTimeEntry>): Promise<TimeEntry | undefined> {
    const [updated] = await db.update(timeEntries).set(entry).where(eq(timeEntries.id, id)).returning();
    return updated;
  }

  async getExpenses(): Promise<Expense[]> {
    return db.select().from(expenses);
  }

  async getExpensesByEmployee(employeeId: string): Promise<Expense[]> {
    return db.select().from(expenses).where(eq(expenses.employeeId, employeeId));
  }

  async getExpensesByStatus(status: string): Promise<Expense[]> {
    return db.select().from(expenses).where(eq(expenses.status, status));
  }

  async createExpense(expense: InsertExpense): Promise<Expense> {
    const [newExpense] = await db.insert(expenses).values(expense).returning();
    return newExpense;
  }

  async updateExpense(id: string, expense: Partial<InsertExpense>): Promise<Expense | undefined> {
    const [updated] = await db.update(expenses).set(expense).where(eq(expenses.id, id)).returning();
    return updated;
  }

  async getPTORequests(): Promise<PTORequest[]> {
    return db.select().from(ptoRequests);
  }

  async getPTORequestsByEmployee(employeeId: string): Promise<PTORequest[]> {
    return db.select().from(ptoRequests).where(eq(ptoRequests.employeeId, employeeId));
  }

  async getPTORequestsByStatus(status: string): Promise<PTORequest[]> {
    return db.select().from(ptoRequests).where(eq(ptoRequests.status, status));
  }

  async createPTORequest(request: InsertPTORequest): Promise<PTORequest> {
    const [newRequest] = await db.insert(ptoRequests).values(request).returning();
    return newRequest;
  }

  async updatePTORequest(id: string, request: Partial<InsertPTORequest>): Promise<PTORequest | undefined> {
    const [updated] = await db.update(ptoRequests).set(request).where(eq(ptoRequests.id, id)).returning();
    return updated;
  }

  async getFundraisingEvents(): Promise<FundraisingEvent[]> {
    return db.select().from(fundraisingEvents);
  }

  async getFundraisingEventsByStatus(status: string): Promise<FundraisingEvent[]> {
    return db.select().from(fundraisingEvents).where(eq(fundraisingEvents.status, status));
  }

  async createFundraisingEvent(event: InsertFundraisingEvent): Promise<FundraisingEvent> {
    const [newEvent] = await db.insert(fundraisingEvents).values(event).returning();
    return newEvent;
  }

  async updateFundraisingEvent(id: string, event: Partial<InsertFundraisingEvent>): Promise<FundraisingEvent | undefined> {
    const [updated] = await db.update(fundraisingEvents).set(event).where(eq(fundraisingEvents.id, id)).returning();
    return updated;
  }

  async getAnnualPlanItems(region: string, year: number): Promise<AnnualPlanItem[]> {
    return db.select().from(annualPlanItems)
      .where(and(eq(annualPlanItems.region, region), eq(annualPlanItems.year, year)))
      .orderBy(asc(annualPlanItems.sortOrder));
  }

  async getAllAnnualPlanItems(year: number): Promise<AnnualPlanItem[]> {
    return db.select().from(annualPlanItems)
      .where(eq(annualPlanItems.year, year))
      .orderBy(asc(annualPlanItems.region), asc(annualPlanItems.sortOrder));
  }

  async createAnnualPlanItem(item: InsertAnnualPlanItem): Promise<AnnualPlanItem> {
    const [newItem] = await db.insert(annualPlanItems).values(item).returning();
    return newItem;
  }

  async updateAnnualPlanItem(id: string, item: Partial<InsertAnnualPlanItem>): Promise<AnnualPlanItem | undefined> {
    const [updated] = await db.update(annualPlanItems).set(item).where(eq(annualPlanItems.id, id)).returning();
    return updated;
  }

  async deleteAnnualPlanItem(id: string): Promise<boolean> {
    const [deleted] = await db.delete(annualPlanItems).where(eq(annualPlanItems.id, id)).returning();
    return !!deleted;
  }

  async initializeAnnualPlan(region: string, year: number): Promise<AnnualPlanItem[]> {
    const existing = await this.getAnnualPlanItems(region, year);
    if (existing.length > 0) {
      return existing;
    }

    const defaultEventTypes = [
      "Major Donors, Personal visit, Drs, Professionals etc",
      "Fundraising Dinner events",
      "Quran Night Fundraising",
      "Masjids Friday fundraising",
      "Ramadan Friday",
      "Ramadan Taraweeh",
      "Ramadan Iftar Fundraising",
      "Orphans Sponsorship",
      "Emergency fundraising for others",
      "Zakah, & Sadaqah from Mosques",
      "Zakatul Fitr from Mosques",
      "Online Donations",
      "Special Projects Hamilah",
      "Solicit sponsorship for events",
      "Reach out to masjids via call, email, text etc",
      "Personal Visit to Masjids",
      "Recruit new volunteers",
      "reach out to key people",
      "Create team to help in Fundraising",
      "Attend Workshop",
      "Donors appreciation and updates",
      "Conduct event to attract volunteers",
      "Imams Meeting, Amja, Convention, conference, events",
      "Sisters campaign",
      "Youth, MSA, student Camping",
      "Visit with companies",
      "Deliver Khutbah for other region",
      "Perform Fundraisin events for other regions",
      "Conduct trainin workshop",
      "Establish and expand new offices",
      "Others"
    ];

    const items: AnnualPlanItem[] = [];
    for (let i = 0; i < defaultEventTypes.length; i++) {
      const item = await this.createAnnualPlanItem({
        region,
        year,
        eventType: defaultEventTypes[i],
        sortOrder: i,
        eventsOrPeople: 0,
        expectedPerEventPerson: 0,
        goal: 0,
        jan: 0, feb: 0, mar: 0, apr: 0, may: 0, jun: 0,
        jul: 0, aug: 0, sep: 0, oct: 0, nov: 0, dec: 0
      });
      items.push(item);
    }
    return items;
  }

  async getFormSubmissions(): Promise<FormSubmission[]> {
    return db.select().from(formSubmissions).orderBy(desc(formSubmissions.submittedAt));
  }

  async getFormSubmissionsByStatus(status: string): Promise<FormSubmission[]> {
    return db.select().from(formSubmissions)
      .where(eq(formSubmissions.status, status))
      .orderBy(desc(formSubmissions.submittedAt));
  }

  async getFormSubmissionsByEmployee(employeeId: string): Promise<FormSubmission[]> {
    return db.select().from(formSubmissions)
      .where(eq(formSubmissions.employeeId, employeeId))
      .orderBy(desc(formSubmissions.submittedAt));
  }

  async getFormSubmission(id: string): Promise<FormSubmission | undefined> {
    const [submission] = await db.select().from(formSubmissions).where(eq(formSubmissions.id, id));
    return submission;
  }

  async createFormSubmission(submission: InsertFormSubmission): Promise<FormSubmission> {
    const [newSubmission] = await db.insert(formSubmissions).values(submission).returning();
    return newSubmission;
  }

  async updateFormSubmission(id: string, submission: Partial<InsertFormSubmission>): Promise<FormSubmission | undefined> {
    const [updated] = await db.update(formSubmissions)
      .set({ ...submission, updatedAt: new Date() })
      .where(eq(formSubmissions.id, id))
      .returning();
    return updated;
  }

  async getAllOrganizationContact(): Promise<OrganizationContact[]> {
    return db.select().from(organizationContactsList).orderBy(asc(organizationContactsList.name));
  }

  async getOrganizationContactByRegion(region: string): Promise<OrganizationContact[]> {
    return db.select().from(organizationContactsList)
      .where(eq(organizationContactsList.region, region))
      .orderBy(asc(organizationContactsList.name));
  }

  async getOrganizationContact(id: string): Promise<OrganizationContact | undefined> {
    const [entry] = await db.select().from(organizationContactsList).where(eq(organizationContactsList.id, id));
    return entry;
  }

  async createOrganizationContact(entry: InsertOrganizationContact): Promise<OrganizationContact> {
    const [newEntry] = await db.insert(organizationContactsList).values(entry).returning();
    return newEntry;
  }

  async updateOrganizationContact(id: string, entry: Partial<InsertOrganizationContact>): Promise<OrganizationContact | undefined> {
    const [updated] = await db.update(organizationContactsList)
      .set({ ...entry, updatedAt: new Date() })
      .where(eq(organizationContactsList.id, id))
      .returning();
    return updated;
  }

  async deleteOrganizationContact(id: string): Promise<boolean> {
    const result = await db.delete(organizationContactsList).where(eq(organizationContactsList.id, id));
    return true;
  }

  async getContactsByOrganization(organizationId: string): Promise<OutreachContact[]> {
    return db.select().from(outreachContacts)
      .where(eq(outreachContacts.organizationId, organizationId))
      .orderBy(asc(outreachContacts.contactName));
  }

  async createOutreachContact(contact: InsertOutreachContact): Promise<OutreachContact> {
    const [newContact] = await db.insert(outreachContacts).values(contact).returning();
    return newContact;
  }

  async updateOutreachContact(id: string, contact: Partial<InsertOutreachContact>): Promise<OutreachContact | undefined> {
    const [updated] = await db.update(outreachContacts)
      .set(contact)
      .where(eq(outreachContacts.id, id))
      .returning();
    return updated;
  }

  async deleteOutreachContact(id: string): Promise<boolean> {
    await db.delete(outreachContacts).where(eq(outreachContacts.id, id));
    return true;
  }

  async getVisitsByOrganization(organizationId: string): Promise<OutreachVisit[]> {
    return db.select().from(outreachVisits)
      .where(eq(outreachVisits.organizationId, organizationId))
      .orderBy(desc(outreachVisits.visitDate));
  }

  async createOutreachVisit(visit: InsertOutreachVisit): Promise<OutreachVisit> {
    const [newVisit] = await db.insert(outreachVisits).values(visit).returning();
    return newVisit;
  }

  async updateOutreachVisit(id: string, visit: Partial<InsertOutreachVisit>): Promise<OutreachVisit | undefined> {
    const [updated] = await db.update(outreachVisits)
      .set(visit)
      .where(eq(outreachVisits.id, id))
      .returning();
    return updated;
  }

  async deleteOutreachVisit(id: string): Promise<boolean> {
    await db.delete(outreachVisits).where(eq(outreachVisits.id, id));
    return true;
  }

  async getPlanEventDetails(planItemId?: string, month?: string): Promise<PlanEventDetail[]> {
    if (planItemId && month) {
      return db.select().from(planEventDetails)
        .where(and(
          eq(planEventDetails.planItemId, planItemId),
          eq(planEventDetails.month, month)
        ))
        .orderBy(asc(planEventDetails.createdAt));
    }
    if (planItemId) {
      return db.select().from(planEventDetails)
        .where(eq(planEventDetails.planItemId, planItemId))
        .orderBy(asc(planEventDetails.month), asc(planEventDetails.createdAt));
    }
    if (month) {
      return db.select().from(planEventDetails)
        .where(eq(planEventDetails.month, month))
        .orderBy(asc(planEventDetails.planItemId), asc(planEventDetails.createdAt));
    }
    return db.select().from(planEventDetails)
      .orderBy(asc(planEventDetails.month), asc(planEventDetails.createdAt));
  }

  async createPlanEventDetail(detail: InsertPlanEventDetail): Promise<PlanEventDetail> {
    const [newDetail] = await db.insert(planEventDetails).values(detail).returning();
    return newDetail;
  }

  async updatePlanEventDetail(id: string, detail: Partial<InsertPlanEventDetail>): Promise<PlanEventDetail | undefined> {
    const [updated] = await db.update(planEventDetails)
      .set(detail)
      .where(eq(planEventDetails.id, id))
      .returning();
    return updated;
  }

  async deletePlanEventDetail(id: string): Promise<boolean> {
    await db.delete(planEventDetails).where(eq(planEventDetails.id, id));
    return true;
  }

  async getCashCounts(): Promise<CashCount[]> {
    return db.select().from(cashCounts).orderBy(desc(cashCounts.createdAt));
  }

  async getCashCountsByEmployee(employeeId: string): Promise<CashCount[]> {
    return db.select().from(cashCounts)
      .where(eq(cashCounts.employeeId, employeeId))
      .orderBy(desc(cashCounts.createdAt));
  }

  async getCashCount(id: string): Promise<CashCount | undefined> {
    const [cashCount] = await db.select().from(cashCounts).where(eq(cashCounts.id, id));
    return cashCount;
  }

  async createCashCount(cashCount: InsertCashCount): Promise<CashCount> {
    const [newCashCount] = await db.insert(cashCounts).values(cashCount).returning();
    return newCashCount;
  }

  async updateCashCount(id: string, cashCountData: Partial<InsertCashCount>, editReason: string): Promise<CashCount | undefined> {
    const existing = await this.getCashCount(id);
    if (!existing) return undefined;

    await this.createCashCountVersion({
      cashCountId: id,
      version: existing.version,
      formData: existing.formData as Record<string, unknown>,
      editReason: existing.editReason,
    });

    const [updated] = await db.update(cashCounts)
      .set({
        ...cashCountData,
        version: existing.version + 1,
        editReason: editReason,
        updatedAt: new Date(),
      })
      .where(eq(cashCounts.id, id))
      .returning();
    return updated;
  }

  async getCashCountVersions(cashCountId: string): Promise<CashCountVersion[]> {
    return db.select().from(cashCountVersions)
      .where(eq(cashCountVersions.cashCountId, cashCountId))
      .orderBy(asc(cashCountVersions.version));
  }

  async createCashCountVersion(version: InsertCashCountVersion): Promise<CashCountVersion> {
    const [newVersion] = await db.insert(cashCountVersions).values(version).returning();
    return newVersion;
  }
}

export const storage = new DatabaseStorage();
