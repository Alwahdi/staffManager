import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertEmployeeSchema, 
  insertTimeEntrySchema, 
  insertExpenseSchema, 
  insertPTORequestSchema, 
  insertFundraisingEventSchema,
  insertAnnualPlanItemSchema,
  insertFormSubmissionSchema,
  insertOrganizationContactsListSchema,
  insertOutreachContactSchema,
  insertOutreachVisitSchema,
  insertPlanEventDetailSchema,
  insertCashCountSchema
} from "@shared/schema";
import { z } from "zod";
import { requireAuth, requireManager } from "./auth";
import bcrypt from "bcrypt";
import { generateCashCountPDF, sendCashCountEmail } from "./emailService";

async function initializeDefaultUsers() {
  if (process.env.NODE_ENV === "production" && !process.env.SEED_DEFAULT_USERS) {
    console.log("Skipping default user creation in production (set SEED_DEFAULT_USERS=true to enable)");
    return;
  }
  
  try {
    const existingAdmin = await storage.getUserByUsername("admin@purehands.org");
    if (!existingAdmin) {
      const hashedAdminPassword = await bcrypt.hash("admin123", 10);
      await storage.createUser({
        username: "admin@purehands.org",
        password: hashedAdminPassword,
        role: "manager",
      });
      console.log("Created default admin user: admin@purehands.org");
    }

    const existingEmployee = await storage.getUserByUsername("employee@purehands.org");
    if (!existingEmployee) {
      // Get the first employee to link with, or create one
      const employees = await storage.getEmployees();
      let employeeId: string | undefined;
      
      if (employees.length > 0) {
        employeeId = employees[0].id;
      }
      
      const hashedEmployeePassword = await bcrypt.hash("employee123", 10);
      await storage.createUser({
        username: "employee@purehands.org",
        password: hashedEmployeePassword,
        role: "employee",
        employeeId: employeeId,
      });
      console.log("Created default employee user: employee@purehands.org", employeeId ? `linked to employee ${employeeId}` : "");
    } else if (!existingEmployee.employeeId) {
      // If user exists but has no employeeId, link to first employee
      const employees = await storage.getEmployees();
      if (employees.length > 0) {
        await storage.updateUser(existingEmployee.id, { employeeId: employees[0].id });
        console.log("Linked existing employee user to employee:", employees[0].id);
      }
    }
  } catch (error) {
    console.error("Error initializing default users:", error);
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  await initializeDefaultUsers();
  
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password, nonprofit } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ error: "Username and password are required" });
      }
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      req.session.userId = user.id;
      req.session.role = user.role as "employee" | "manager";
      req.session.employeeId = user.employeeId || undefined;
      req.session.orgSlug = nonprofit || undefined;
      
      let employeeRegion: string | undefined;
      if (user.employeeId) {
        const employee = await storage.getEmployee(user.employeeId);
        employeeRegion = employee?.region;
      }
      
      res.json({ 
        success: true, 
        user: { 
          role: req.session.role,
          employeeId: req.session.employeeId,
          region: employeeRegion,
          orgSlug: req.session.orgSlug
        } 
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const { username, password, role, adminCode } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ error: "Username and password are required", success: false });
      }

      const validAdminCode = process.env.ADMIN_REGISTRATION_CODE;
      if (!validAdminCode) {
        return res.status(503).json({ error: "Registration unavailable", success: false, message: "Admin registration is not configured. Please contact your system administrator." });
      }
      if (adminCode !== validAdminCode) {
        return res.status(403).json({ error: "Invalid admin code", success: false, message: "Invalid registration code. Please contact your organization for the correct admin registration code." });
      }

      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ error: "Username already exists", success: false, message: "An account with this email already exists." });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = await storage.createUser({
        username,
        password: hashedPassword,
        role: role || "manager",
      });

      res.json({ success: true, user: { id: newUser.id, role: newUser.role } });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ error: "Registration failed", success: false, message: "Failed to create account." });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Logout failed" });
      }
      res.clearCookie("connect.sid");
      res.json({ success: true });
    });
  });

  app.get("/api/auth/session", async (req, res) => {
    if (req.session.userId) {
      let employeeRegion: string | undefined;
      let employeeName: string | undefined;
      if (req.session.employeeId) {
        const employee = await storage.getEmployee(req.session.employeeId);
        employeeRegion = employee?.region;
        employeeName = employee?.name;
      }
      res.json({ 
        authenticated: true, 
        user: { 
          role: req.session.role,
          employeeId: req.session.employeeId,
          region: employeeRegion,
          name: employeeName,
          orgSlug: req.session.orgSlug
        } 
      });
    } else {
      res.json({ authenticated: false });
    }
  });

  app.get("/api/organizations", async (_req, res) => {
    try {
      const orgs = await storage.getOrganizations();
      res.json(orgs);
    } catch (error) {
      console.error("Error fetching organizations:", error);
      res.status(500).json({ error: "Failed to fetch organizations" });
    }
  });

  app.get("/api/organizations/:slug", async (req, res) => {
    try {
      const org = await storage.getOrganizationBySlug(req.params.slug);
      if (!org) {
        return res.status(404).json({ error: "Organization not found" });
      }
      res.json(org);
    } catch (error) {
      console.error("Error fetching organization:", error);
      res.status(500).json({ error: "Failed to fetch organization" });
    }
  });

  app.get("/api/employees", requireAuth, async (_req, res) => {
    try {
      const employees = await storage.getEmployees();
      res.json(employees);
    } catch (error) {
      console.error("Error fetching employees:", error);
      res.status(500).json({ error: "Failed to fetch employees" });
    }
  });

  app.get("/api/employees/region/:region", requireAuth, async (req, res) => {
    try {
      const employees = await storage.getEmployeesByRegion(req.params.region);
      res.json(employees);
    } catch (error) {
      console.error("Error fetching employees by region:", error);
      res.status(500).json({ error: "Failed to fetch employees" });
    }
  });

  app.get("/api/employees/:id", requireAuth, async (req, res) => {
    try {
      const employee = await storage.getEmployee(req.params.id);
      if (!employee) {
        return res.status(404).json({ error: "Employee not found" });
      }
      res.json(employee);
    } catch (error) {
      console.error("Error fetching employee:", error);
      res.status(500).json({ error: "Failed to fetch employee" });
    }
  });

  app.post("/api/employees", requireManager, async (req, res) => {
    try {
      const validatedData = insertEmployeeSchema.parse(req.body);
      const employee = await storage.createEmployee(validatedData);
      res.status(201).json(employee);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error creating employee:", error);
      res.status(500).json({ error: "Failed to create employee" });
    }
  });

  app.patch("/api/employees/:id", requireManager, async (req, res) => {
    try {
      const updateSchema = insertEmployeeSchema.partial();
      const validatedData = updateSchema.parse(req.body);
      const employee = await storage.updateEmployee(req.params.id, validatedData);
      if (!employee) {
        return res.status(404).json({ error: "Employee not found" });
      }
      res.json(employee);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error updating employee:", error);
      res.status(500).json({ error: "Failed to update employee" });
    }
  });

  app.get("/api/time-entries", requireAuth, async (req, res) => {
    try {
      const { status, employeeId } = req.query;
      let entries;
      if (status) {
        entries = await storage.getTimeEntriesByStatus(status as string);
      } else if (employeeId) {
        entries = await storage.getTimeEntriesByEmployee(employeeId as string);
      } else {
        entries = await storage.getTimeEntries();
      }
      res.json(entries);
    } catch (error) {
      console.error("Error fetching time entries:", error);
      res.status(500).json({ error: "Failed to fetch time entries" });
    }
  });

  app.post("/api/time-entries", requireAuth, async (req, res) => {
    try {
      const validatedData = insertTimeEntrySchema.parse(req.body);
      const entry = await storage.createTimeEntry(validatedData);
      res.status(201).json(entry);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error creating time entry:", error);
      res.status(500).json({ error: "Failed to create time entry" });
    }
  });

  app.patch("/api/time-entries/:id", requireAuth, async (req, res) => {
    try {
      const updateSchema = insertTimeEntrySchema.partial();
      const validatedData = updateSchema.parse(req.body);
      const entry = await storage.updateTimeEntry(req.params.id, validatedData);
      if (!entry) {
        return res.status(404).json({ error: "Time entry not found" });
      }
      res.json(entry);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error updating time entry:", error);
      res.status(500).json({ error: "Failed to update time entry" });
    }
  });

  app.get("/api/expenses", requireAuth, async (req, res) => {
    try {
      const { status, employeeId } = req.query;
      let expensesList;
      if (status) {
        expensesList = await storage.getExpensesByStatus(status as string);
      } else if (employeeId) {
        expensesList = await storage.getExpensesByEmployee(employeeId as string);
      } else {
        expensesList = await storage.getExpenses();
      }
      res.json(expensesList);
    } catch (error) {
      console.error("Error fetching expenses:", error);
      res.status(500).json({ error: "Failed to fetch expenses" });
    }
  });

  app.post("/api/expenses", requireAuth, async (req, res) => {
    try {
      const validatedData = insertExpenseSchema.parse(req.body);
      const expense = await storage.createExpense(validatedData);
      res.status(201).json(expense);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error creating expense:", error);
      res.status(500).json({ error: "Failed to create expense" });
    }
  });

  app.patch("/api/expenses/:id", requireAuth, async (req, res) => {
    try {
      const updateSchema = insertExpenseSchema.partial();
      const validatedData = updateSchema.parse(req.body);
      const expense = await storage.updateExpense(req.params.id, validatedData);
      if (!expense) {
        return res.status(404).json({ error: "Expense not found" });
      }
      res.json(expense);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error updating expense:", error);
      res.status(500).json({ error: "Failed to update expense" });
    }
  });

  app.get("/api/pto-requests", requireAuth, async (req, res) => {
    try {
      const { status, employeeId } = req.query;
      let requests;
      if (status) {
        requests = await storage.getPTORequestsByStatus(status as string);
      } else if (employeeId) {
        requests = await storage.getPTORequestsByEmployee(employeeId as string);
      } else {
        requests = await storage.getPTORequests();
      }
      res.json(requests);
    } catch (error) {
      console.error("Error fetching PTO requests:", error);
      res.status(500).json({ error: "Failed to fetch PTO requests" });
    }
  });

  app.post("/api/pto-requests", requireAuth, async (req, res) => {
    try {
      const validatedData = insertPTORequestSchema.parse(req.body);
      const request = await storage.createPTORequest(validatedData);
      res.status(201).json(request);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error creating PTO request:", error);
      res.status(500).json({ error: "Failed to create PTO request" });
    }
  });

  app.patch("/api/pto-requests/:id", requireAuth, async (req, res) => {
    try {
      const updateSchema = insertPTORequestSchema.partial();
      const validatedData = updateSchema.parse(req.body);
      const request = await storage.updatePTORequest(req.params.id, validatedData);
      if (!request) {
        return res.status(404).json({ error: "PTO request not found" });
      }
      res.json(request);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error updating PTO request:", error);
      res.status(500).json({ error: "Failed to update PTO request" });
    }
  });

  app.get("/api/fundraising-events", requireAuth, async (req, res) => {
    try {
      const { status } = req.query;
      let events;
      if (status) {
        events = await storage.getFundraisingEventsByStatus(status as string);
      } else {
        events = await storage.getFundraisingEvents();
      }
      res.json(events);
    } catch (error) {
      console.error("Error fetching fundraising events:", error);
      res.status(500).json({ error: "Failed to fetch fundraising events" });
    }
  });

  app.post("/api/fundraising-events", requireAuth, async (req, res) => {
    try {
      const validatedData = insertFundraisingEventSchema.parse(req.body);
      const event = await storage.createFundraisingEvent(validatedData);
      res.status(201).json(event);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error creating fundraising event:", error);
      res.status(500).json({ error: "Failed to create fundraising event" });
    }
  });

  app.patch("/api/fundraising-events/:id", requireAuth, async (req, res) => {
    try {
      const updateSchema = insertFundraisingEventSchema.partial();
      const validatedData = updateSchema.parse(req.body);
      const event = await storage.updateFundraisingEvent(req.params.id, validatedData);
      if (!event) {
        return res.status(404).json({ error: "Fundraising event not found" });
      }
      res.json(event);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error updating fundraising event:", error);
      res.status(500).json({ error: "Failed to update fundraising event" });
    }
  });

  app.get("/api/annual-plan/:region/:year", requireAuth, async (req, res) => {
    try {
      const region = req.params.region;
      const year = parseInt(req.params.year);
      
      if (region === "all") {
        const items = await storage.getAllAnnualPlanItems(year);
        res.json(items);
      } else {
        const items = await storage.getAnnualPlanItems(region, year);
        res.json(items);
      }
    } catch (error) {
      console.error("Error fetching annual plan:", error);
      res.status(500).json({ error: "Failed to fetch annual plan" });
    }
  });

  app.post("/api/annual-plan/initialize", requireManager, async (req, res) => {
    try {
      const { region, year } = req.body;
      if (!region || !year) {
        return res.status(400).json({ error: "Region and year are required" });
      }
      const items = await storage.initializeAnnualPlan(region, parseInt(year));
      res.json(items);
    } catch (error) {
      console.error("Error initializing annual plan:", error);
      res.status(500).json({ error: "Failed to initialize annual plan" });
    }
  });

  app.post("/api/annual-plan", requireManager, async (req, res) => {
    try {
      const validatedData = insertAnnualPlanItemSchema.parse(req.body);
      const item = await storage.createAnnualPlanItem(validatedData);
      res.status(201).json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error creating annual plan item:", error);
      res.status(500).json({ error: "Failed to create annual plan item" });
    }
  });

  app.patch("/api/annual-plan/:id", requireManager, async (req, res) => {
    try {
      const updateSchema = insertAnnualPlanItemSchema.partial();
      const validatedData = updateSchema.parse(req.body);
      const item = await storage.updateAnnualPlanItem(req.params.id, validatedData);
      if (!item) {
        return res.status(404).json({ error: "Annual plan item not found" });
      }
      res.json(item);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error updating annual plan item:", error);
      res.status(500).json({ error: "Failed to update annual plan item" });
    }
  });

  app.delete("/api/annual-plan/:id", requireManager, async (req, res) => {
    try {
      const deleted = await storage.deleteAnnualPlanItem(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Annual plan item not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting annual plan item:", error);
      res.status(500).json({ error: "Failed to delete annual plan item" });
    }
  });

  app.get("/api/plan-event-details/:planItemId", requireAuth, async (req, res) => {
    try {
      const { month } = req.query;
      const planItemId = req.params.planItemId === "all" ? undefined : req.params.planItemId;
      const details = await storage.getPlanEventDetails(planItemId, month as string | undefined);
      res.json(details);
    } catch (error) {
      console.error("Error fetching plan event details:", error);
      res.status(500).json({ error: "Failed to fetch plan event details" });
    }
  });

  app.post("/api/plan-event-details", requireAuth, async (req, res) => {
    try {
      const validatedData = insertPlanEventDetailSchema.parse(req.body);
      const detail = await storage.createPlanEventDetail(validatedData);
      res.status(201).json(detail);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error creating plan event detail:", error);
      res.status(500).json({ error: "Failed to create plan event detail" });
    }
  });

  app.patch("/api/plan-event-details/:id", requireAuth, async (req, res) => {
    try {
      const updateSchema = insertPlanEventDetailSchema.partial();
      const validatedData = updateSchema.parse(req.body);
      const detail = await storage.updatePlanEventDetail(req.params.id, validatedData);
      if (!detail) {
        return res.status(404).json({ error: "Plan event detail not found" });
      }
      res.json(detail);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error updating plan event detail:", error);
      res.status(500).json({ error: "Failed to update plan event detail" });
    }
  });

  app.delete("/api/plan-event-details/:id", requireAuth, async (req, res) => {
    try {
      const deleted = await storage.deletePlanEventDetail(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Plan event detail not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting plan event detail:", error);
      res.status(500).json({ error: "Failed to delete plan event detail" });
    }
  });

  app.get("/api/form-submissions", requireAuth, async (req, res) => {
    try {
      const { status, employeeId } = req.query;
      let submissions;
      if (status) {
        submissions = await storage.getFormSubmissionsByStatus(status as string);
      } else if (employeeId) {
        submissions = await storage.getFormSubmissionsByEmployee(employeeId as string);
      } else {
        submissions = await storage.getFormSubmissions();
      }
      res.json(submissions);
    } catch (error) {
      console.error("Error fetching form submissions:", error);
      res.status(500).json({ error: "Failed to fetch form submissions" });
    }
  });

  app.get("/api/form-submissions/:id", requireAuth, async (req, res) => {
    try {
      const submission = await storage.getFormSubmission(req.params.id);
      if (!submission) {
        return res.status(404).json({ error: "Form submission not found" });
      }
      res.json(submission);
    } catch (error) {
      console.error("Error fetching form submission:", error);
      res.status(500).json({ error: "Failed to fetch form submission" });
    }
  });

  app.post("/api/form-submissions", requireAuth, async (req, res) => {
    try {
      const validatedData = insertFormSubmissionSchema.parse(req.body);
      const submission = await storage.createFormSubmission(validatedData);
      res.status(201).json(submission);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error creating form submission:", error);
      res.status(500).json({ error: "Failed to create form submission" });
    }
  });

  app.patch("/api/form-submissions/:id", requireAuth, async (req, res) => {
    try {
      const updateSchema = insertFormSubmissionSchema.partial();
      const validatedData = updateSchema.parse(req.body);
      const submission = await storage.updateFormSubmission(req.params.id, validatedData);
      if (!submission) {
        return res.status(404).json({ error: "Form submission not found" });
      }
      res.json(submission);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error updating form submission:", error);
      res.status(500).json({ error: "Failed to update form submission" });
    }
  });

  // Cash Count routes
  app.get("/api/cash-counts", requireAuth, async (req, res) => {
    try {
      const isManager = req.session.role === "manager";
      const employeeId = req.session.employeeId;
      
      if (isManager) {
        const cashCounts = await storage.getCashCounts();
        return res.json(cashCounts);
      } else if (employeeId) {
        const cashCounts = await storage.getCashCountsByEmployee(employeeId);
        return res.json(cashCounts);
      } else {
        return res.json([]);
      }
    } catch (error) {
      console.error("Error fetching cash counts:", error);
      res.status(500).json({ error: "Failed to fetch cash counts" });
    }
  });

  app.get("/api/cash-counts/:id", requireAuth, async (req, res) => {
    try {
      const cashCount = await storage.getCashCount(req.params.id);
      if (!cashCount) {
        return res.status(404).json({ error: "Cash count not found" });
      }
      res.json(cashCount);
    } catch (error) {
      console.error("Error fetching cash count:", error);
      res.status(500).json({ error: "Failed to fetch cash count" });
    }
  });

  app.get("/api/cash-counts/:id/versions", requireAuth, async (req, res) => {
    try {
      const versions = await storage.getCashCountVersions(req.params.id);
      res.json(versions);
    } catch (error) {
      console.error("Error fetching cash count versions:", error);
      res.status(500).json({ error: "Failed to fetch cash count versions" });
    }
  });

  app.post("/api/cash-counts", requireAuth, async (req, res) => {
    try {
      const employeeId = req.session.employeeId;
      if (!employeeId) {
        return res.status(400).json({ error: "Employee ID not found in session" });
      }
      const validatedData = insertCashCountSchema.parse({
        ...req.body,
        employeeId: employeeId,
      });
      const cashCount = await storage.createCashCount(validatedData);
      
      // Get employee name for PDF and email
      const employee = await storage.getEmployee(employeeId);
      const employeeName = employee?.name || "Unknown Employee";
      
      // Generate PDF and send email to HR (async, don't wait)
      generateCashCountPDF(cashCount, employeeName)
        .then(pdfBuffer => sendCashCountEmail(cashCount, employeeName, pdfBuffer))
        .then(sent => {
          if (sent) {
            console.log("Cash count PDF sent to HR successfully");
          }
        })
        .catch(err => console.error("Error sending cash count email:", err));
      
      res.status(201).json(cashCount);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error creating cash count:", error);
      res.status(500).json({ error: "Failed to create cash count" });
    }
  });

  app.patch("/api/cash-counts/:id", requireAuth, async (req, res) => {
    try {
      const { editReason, ...updateData } = req.body;
      if (!editReason || typeof editReason !== 'string') {
        return res.status(400).json({ error: "Edit reason is required" });
      }
      const updateSchema = insertCashCountSchema.partial();
      const validatedData = updateSchema.parse(updateData);
      const cashCount = await storage.updateCashCount(req.params.id, validatedData, editReason);
      if (!cashCount) {
        return res.status(404).json({ error: "Cash count not found" });
      }
      res.json(cashCount);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error updating cash count:", error);
      res.status(500).json({ error: "Failed to update cash count" });
    }
  });

  // Masjid Outreach routes
  app.get("/api/masjid-outreach", requireAuth, async (req, res) => {
    try {
      const entries = await storage.getAllOrganizationContact();
      res.json(entries);
    } catch (error) {
      console.error("Error fetching all masjid outreach:", error);
      res.status(500).json({ error: "Failed to fetch masjid outreach data" });
    }
  });

  app.get("/api/masjid-outreach/region/:region", requireAuth, async (req, res) => {
    try {
      const entries = await storage.getOrganizationContactByRegion(req.params.region);
      res.json(entries);
    } catch (error) {
      console.error("Error fetching masjid outreach:", error);
      res.status(500).json({ error: "Failed to fetch masjid outreach data" });
    }
  });

  app.get("/api/masjid-outreach/:id", requireAuth, async (req, res) => {
    try {
      const entry = await storage.getOrganizationContact(req.params.id);
      if (!entry) {
        return res.status(404).json({ error: "Entry not found" });
      }
      res.json(entry);
    } catch (error) {
      console.error("Error fetching masjid outreach entry:", error);
      res.status(500).json({ error: "Failed to fetch entry" });
    }
  });

  app.post("/api/masjid-outreach", requireAuth, async (req, res) => {
    try {
      const validatedData = insertOrganizationContactsListSchema.parse(req.body);
      const entry = await storage.createOrganizationContact(validatedData);
      res.status(201).json(entry);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error creating masjid outreach entry:", error);
      res.status(500).json({ error: "Failed to create entry" });
    }
  });

  app.patch("/api/masjid-outreach/:id", requireAuth, async (req, res) => {
    try {
      const updateSchema = insertOrganizationContactsListSchema.partial();
      const validatedData = updateSchema.parse(req.body);
      const entry = await storage.updateOrganizationContact(req.params.id, validatedData);
      if (!entry) {
        return res.status(404).json({ error: "Entry not found" });
      }
      res.json(entry);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error updating masjid outreach entry:", error);
      res.status(500).json({ error: "Failed to update entry" });
    }
  });

  app.delete("/api/masjid-outreach/:id", requireManager, async (req, res) => {
    try {
      const deleted = await storage.deleteOrganizationContact(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Entry not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting masjid outreach entry:", error);
      res.status(500).json({ error: "Failed to delete entry" });
    }
  });

  // Outreach Contacts routes
  app.get("/api/outreach-contacts/organization/:organizationId", requireAuth, async (req, res) => {
    try {
      const contacts = await storage.getContactsByOrganization(req.params.organizationId);
      res.json(contacts);
    } catch (error) {
      console.error("Error fetching contacts:", error);
      res.status(500).json({ error: "Failed to fetch contacts" });
    }
  });

  app.post("/api/outreach-contacts", requireAuth, async (req, res) => {
    try {
      const validatedData = insertOutreachContactSchema.parse(req.body);
      const contact = await storage.createOutreachContact(validatedData);
      res.status(201).json(contact);
    } catch (error) {
      console.error("Error creating contact:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create contact" });
    }
  });

  app.patch("/api/outreach-contacts/:id", requireAuth, async (req, res) => {
    try {
      const contact = await storage.updateOutreachContact(req.params.id, req.body);
      if (!contact) {
        return res.status(404).json({ error: "Contact not found" });
      }
      res.json(contact);
    } catch (error) {
      console.error("Error updating contact:", error);
      res.status(500).json({ error: "Failed to update contact" });
    }
  });

  app.delete("/api/outreach-contacts/:id", requireAuth, async (req, res) => {
    try {
      await storage.deleteOutreachContact(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting contact:", error);
      res.status(500).json({ error: "Failed to delete contact" });
    }
  });

  app.get("/api/outreach-visits/organization/:organizationId", requireAuth, async (req, res) => {
    try {
      const visits = await storage.getVisitsByOrganization(req.params.organizationId);
      res.json(visits);
    } catch (error) {
      console.error("Error fetching visits:", error);
      res.status(500).json({ error: "Failed to fetch visits" });
    }
  });

  app.post("/api/outreach-visits", requireAuth, async (req, res) => {
    try {
      const validatedData = insertOutreachVisitSchema.parse(req.body);
      const visit = await storage.createOutreachVisit(validatedData);
      res.status(201).json(visit);
    } catch (error) {
      console.error("Error creating visit:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create visit" });
    }
  });

  app.patch("/api/outreach-visits/:id", requireAuth, async (req, res) => {
    try {
      const visit = await storage.updateOutreachVisit(req.params.id, req.body);
      if (!visit) {
        return res.status(404).json({ error: "Visit not found" });
      }
      res.json(visit);
    } catch (error) {
      console.error("Error updating visit:", error);
      res.status(500).json({ error: "Failed to update visit" });
    }
  });

  app.delete("/api/outreach-visits/:id", requireAuth, async (req, res) => {
    try {
      await storage.deleteOutreachVisit(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting visit:", error);
      res.status(500).json({ error: "Failed to delete visit" });
    }
  });

  app.post("/api/seed", requireManager, async (_req, res) => {
    try {
      const existingAdmin = await storage.getUserByUsername("admin@purehands.org");
      if (!existingAdmin) {
        const hashedAdminPassword = await bcrypt.hash("admin123", 10);
        await storage.createUser({
          username: "admin@purehands.org",
          password: hashedAdminPassword,
          role: "manager",
        });
      }

      const existingEmployee = await storage.getUserByUsername("employee@purehands.org");
      if (!existingEmployee) {
        const hashedEmployeePassword = await bcrypt.hash("employee123", 10);
        await storage.createUser({
          username: "employee@purehands.org",
          password: hashedEmployeePassword,
          role: "employee",
        });
      }

      const existingEmployees = await storage.getEmployees();
      if (existingEmployees.length > 0) {
        return res.json({ message: "Users created, employee data already seeded", seeded: false, usersCreated: true });
      }

      const employeeData = [
        { name: "Ahmed Hassan", email: "ahmed.hassan@purehands.org", position: "Field Coordinator", department: "Operations", region: "Northeast", status: "active", phone: "(212) 555-0101", ptoDaysTotal: 20, ptoDaysUsed: 8 },
        { name: "Fatima Ahmed", email: "fatima.ahmed@purehands.org", position: "Program Manager", department: "Programs", region: "Southwest", status: "active", phone: "(602) 555-0102", ptoDaysTotal: 20, ptoDaysUsed: 5 },
        { name: "Omar Ibrahim", email: "omar.ibrahim@purehands.org", position: "Community Outreach", department: "Community", region: "West", status: "active", phone: "(310) 555-0103", ptoDaysTotal: 20, ptoDaysUsed: 12 },
        { name: "Sarah Abdullah", email: "sarah.abdullah@purehands.org", position: "Finance Associate", department: "Finance", region: "Southeast", status: "active", phone: "(404) 555-0104", ptoDaysTotal: 20, ptoDaysUsed: 3 },
        { name: "Yusuf Khan", email: "yusuf.khan@purehands.org", position: "Event Coordinator", department: "Events", region: "Midwest", status: "active", phone: "(312) 555-0105", ptoDaysTotal: 20, ptoDaysUsed: 10 },
        { name: "Maryam Rashid", email: "maryam.rashid@purehands.org", position: "HR Specialist", department: "Human Resources", region: "Northeast", status: "active", phone: "(718) 555-0106", ptoDaysTotal: 20, ptoDaysUsed: 2 },
        { name: "Khalid Ali", email: "khalid.ali@purehands.org", position: "IT Support", department: "IT", region: "West", status: "active", phone: "(415) 555-0107", ptoDaysTotal: 20, ptoDaysUsed: 7 },
        { name: "Aisha Patel", email: "aisha.patel@purehands.org", position: "Marketing Lead", department: "Marketing", region: "Southwest", status: "active", phone: "(480) 555-0108", ptoDaysTotal: 20, ptoDaysUsed: 4 },
      ];

      const createdEmployees: any[] = [];
      for (const emp of employeeData) {
        const created = await storage.createEmployee(emp);
        createdEmployees.push(created);
      }

      const ahmed = createdEmployees[0];
      const fatima = createdEmployees[1];
      const omar = createdEmployees[2];
      const sarah = createdEmployees[3];

      await storage.createTimeEntry({
        employeeId: ahmed.id,
        date: "2025-11-25",
        hours: 8,
        location: "Downtown Office",
        project: "Community Outreach",
        description: "Door-to-door community engagement and survey collection.",
        priority: "high",
        status: "pending",
      });

      await storage.createTimeEntry({
        employeeId: fatima.id,
        date: "2025-11-24",
        hours: 6.5,
        location: "Remote",
        project: "Fundraising Campaign",
        description: "Virtual donor outreach calls and follow-up emails.",
        priority: "medium",
        status: "pending",
      });

      await storage.createExpense({
        employeeId: sarah.id,
        date: "2025-11-24",
        amount: 245.50,
        description: "Marketing materials for charity event",
        category: "Marketing",
        paymentMethod: "Cash",
        hasAttachments: true,
        status: "pending",
      });

      await storage.createExpense({
        employeeId: omar.id,
        date: "2025-11-22",
        amount: 89.99,
        description: "Office supplies for volunteer training",
        category: "Office Supplies",
        paymentMethod: "Credit Card",
        hasAttachments: false,
        status: "pending",
      });

      await storage.createPTORequest({
        employeeId: omar.id,
        startDate: "2025-12-15",
        endDate: "2025-12-20",
        leaveType: "Vacation",
        duration: 5,
        reason: "Family vacation during winter break.",
        status: "pending",
      });

      await storage.createPTORequest({
        employeeId: createdEmployees[5].id,
        startDate: "2025-12-02",
        endDate: "2025-12-02",
        leaveType: "Personal",
        duration: 1,
        reason: "Personal appointment.",
        status: "pending",
      });

      await storage.createFundraisingEvent({
        type: "dinner",
        date: "2025-12-20",
        guest: "Community Leaders",
        venue: "Downtown Convention Center",
        speaker: "Sheikh Ahmad",
        goal: 75000,
        comment: "Annual fundraising gala",
        hasDocuments: true,
        status: "pending",
        submittedBy: ahmed.name,
      });

      await storage.createFundraisingEvent({
        type: "emergency",
        date: "2025-12-05",
        venue: "Online / Virtual",
        goal: 50000,
        comment: "Emergency relief campaign",
        hasDocuments: false,
        status: "pending",
        submittedBy: fatima.name,
      });

      await storage.createFundraisingEvent({
        type: "ramadan_iftar",
        date: "2025-03-15",
        venue: "Islamic Center",
        speaker: "Imam Mohammed",
        goal: 30000,
        status: "pending",
        submittedBy: omar.name,
      });

      // Seed Organization Contacts (OrganizationContact) for different regions
      const organizationData = [
        {
          name: "Islamic Center of New York",
          region: "Northeast",
          street1: "123 Main Street",
          city: "New York",
          state: "NY",
          postalCode: "10001",
          country: "USA",
          phone: "(212) 555-1234",
          email: "info@icny.org",
          organizationType: "masjid",
          donationAmount: 15000,
          notes: "Large community center with regular programs",
        },
        {
          name: "Brooklyn Muslim Center",
          region: "Northeast",
          street1: "456 Atlantic Ave",
          city: "Brooklyn",
          state: "NY",
          postalCode: "11217",
          country: "USA",
          phone: "(718) 555-5678",
          email: "contact@brooklynmc.org",
          organizationType: "masjid",
          donationAmount: 8500,
          notes: "Active youth programs",
        },
        {
          name: "Al-Noor Foundation",
          region: "Northeast",
          street1: "789 Community Blvd",
          city: "Jersey City",
          state: "NJ",
          postalCode: "07302",
          country: "USA",
          phone: "(201) 555-9012",
          email: "admin@alnoor.org",
          organizationType: "nonprofit",
          donationAmount: 12000,
          notes: "Charity and social services organization",
        },
        {
          name: "Los Angeles Islamic Center",
          region: "West",
          street1: "1000 Wilshire Blvd",
          city: "Los Angeles",
          state: "CA",
          postalCode: "90017",
          country: "USA",
          phone: "(213) 555-3456",
          email: "info@laic.org",
          organizationType: "masjid",
          donationAmount: 22000,
          notes: "Major West Coast Islamic center",
        },
        {
          name: "San Francisco Muslim Community Center",
          region: "West",
          street1: "500 Mission St",
          city: "San Francisco",
          state: "CA",
          postalCode: "94105",
          country: "USA",
          phone: "(415) 555-7890",
          email: "info@sfmcc.org",
          organizationType: "masjid",
          donationAmount: 18000,
          notes: "Diverse community center",
        },
        {
          name: "Phoenix Islamic Center",
          region: "Southwest",
          street1: "200 Desert View Dr",
          city: "Phoenix",
          state: "AZ",
          postalCode: "85001",
          country: "USA",
          phone: "(602) 555-2345",
          email: "admin@phxislamic.org",
          organizationType: "masjid",
          donationAmount: 9500,
          notes: "Growing community",
        },
        {
          name: "Atlanta Masjid",
          region: "Southeast",
          street1: "300 Peachtree St",
          city: "Atlanta",
          state: "GA",
          postalCode: "30303",
          country: "USA",
          phone: "(404) 555-6789",
          email: "info@atlantamasjid.org",
          organizationType: "masjid",
          donationAmount: 11000,
          notes: "Historic masjid in downtown Atlanta",
        },
        {
          name: "Chicago Islamic Foundation",
          region: "Midwest",
          street1: "400 Michigan Ave",
          city: "Chicago",
          state: "IL",
          postalCode: "60611",
          country: "USA",
          phone: "(312) 555-0123",
          email: "contact@chicagoif.org",
          organizationType: "nonprofit",
          donationAmount: 16500,
          notes: "Multi-service Islamic organization",
        },
      ];

      for (const org of organizationData) {
        await storage.createOrganizationContact(org);
      }

      res.json({ message: "Data seeded successfully", seeded: true, employeesCreated: createdEmployees.length, organizationsCreated: organizationData.length });
    } catch (error) {
      console.error("Error seeding data:", error);
      res.status(500).json({ error: "Failed to seed data" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
