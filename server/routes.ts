import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

const MAX_ACTIVE_TEMPLATES_PER_MODULE = 10;
const MAX_CUSTOM_MODULES_BASIC = 10;
import bcrypt from "bcryptjs";
import {
  insertUserSchema,
  insertProfileSchema,
  insertAccessScopeSchema,
  insertTicketSchema,
  insertTicketMessageSchema,
  insertUnitSchema,
  insertDeviceSchema,
  insertWebhookEndpointSchema,
  insertNotificationTemplateSchema,
  insertEventRuleSchema,
  insertNotificationSchema,
  insertNotificationStateSchema,
  insertDeliveryAttemptSchema,
  insertRuleSchema,
  insertCustomModuleSchema,
  insertTagDefinitionSchema,
  insertModuleTemplateSchema,
  insertModuleRecordSchema,
  insertProfileModulePermissionSchema,
  insertAccessRuleModuleConfigSchema,
} from "@shared/schema";
import { z } from "zod";
import type { IStorage } from "./storage";
import type { ModuleTemplate } from "@shared/schema";

function extractFieldKeysFromTemplate(template: ModuleTemplate): string[] {
  const keys = new Set<string>();
  const sections = template.sections as any[] | null;
  if (sections && Array.isArray(sections)) {
    for (const section of sections) {
      if (section.fields && Array.isArray(section.fields)) {
        for (const field of section.fields) {
          if (field.key) keys.add(field.key);
        }
      }
    }
  }
  const fields = template.fields as any[] | null;
  if (fields && Array.isArray(fields)) {
    for (const field of fields) {
      if (field.key) keys.add(field.key);
    }
  }
  return Array.from(keys);
}

async function syncFieldDefinitionsFromTemplate(
  storage: IStorage,
  moduleId: string,
  templateId: string,
  fieldKeys: string[],
  createdBy: string,
): Promise<void> {
  const existingDefs = await storage.listModuleFieldDefinitions(moduleId);
  const existingKeys = new Set(existingDefs.map(d => d.key));

  const sections = (await storage.getModuleTemplate(templateId))?.sections as any[] | null;
  const fieldsJson = (await storage.getModuleTemplate(templateId))?.fields as any[] | null;

  const allFields: any[] = [];
  if (sections && Array.isArray(sections)) {
    for (const section of sections) {
      if (section.fields && Array.isArray(section.fields)) {
        allFields.push(...section.fields);
      }
    }
  }
  if (fieldsJson && Array.isArray(fieldsJson)) {
    allFields.push(...fieldsJson);
  }

  for (const field of allFields) {
    if (field.key && !existingKeys.has(field.key)) {
      await storage.createModuleFieldDefinition({
        moduleId,
        key: field.key,
        label: field.label || field.key,
        type: field.type || 'text',
        isActive: true,
        settings: field.settings || {},
        createdBy,
      });
      existingKeys.add(field.key);
    }
  }

  await storage.syncTemplateFieldRefs(moduleId, templateId, fieldKeys);
}

// Middleware to check if user is authenticated
// NOTE: Disabled for prototype demo - all routes are public
function requireAuth(req: Request, res: Response, next: NextFunction) {
  // Authentication disabled for demo purposes
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // ============ AUTHENTICATION ROUTES ============
  
  // Register (for first user setup or invite)
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }
      
      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      // Create user
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });
      
      // Log activity
      await storage.createActivityLog({
        userId: user.id,
        action: "user.created",
        entity: "user",
        entityId: user.id,
        changes: { email: user.email, profileId: user.profileId },
      });
      
      // Don't return password
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // Login
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      // Check if user is active
      if (user.status !== "active") {
        return res.status(403).json({ message: "Account is not active" });
      }
      
      // Set session
      req.session.userId = user.id;
      
      // Don't return password
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // Logout
  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Error logging out" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });
  
  // Get current user
  app.get("/api/auth/me", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // ============ USER ROUTES ============
  
  // Get first user by profile ID (for persona resolution)
  app.get("/api/users/by-profile/:profileId", requireAuth, async (req, res) => {
    try {
      const users = await storage.listUsers();
      const user = users.find(u => u.profileId === req.params.profileId);
      if (!user) {
        return res.status(404).json({ message: "No user found for profile" });
      }
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // List all users
  app.get("/api/users", requireAuth, async (req, res) => {
    try {
      const users = await storage.listUsers();
      // Remove passwords from response
      const usersWithoutPasswords = users.map(({ password, ...user }) => user);
      res.json(usersWithoutPasswords);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // Get user by ID
  app.get("/api/users/:id", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // Update user
  app.patch("/api/users/:id", requireAuth, async (req, res) => {
    try {
      const { password, ...updates } = req.body;
      
      // If updating password, hash it
      const updateData: any = updates;
      if (password) {
        updateData.password = await bcrypt.hash(password, 10);
      }
      
      const user = await storage.updateUser(req.params.id, updateData);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Log activity (only if user is authenticated)
      if (req.session.userId) {
        await storage.createActivityLog({
          userId: req.session.userId,
          action: "user.updated",
          entity: "user",
          entityId: req.params.id,
          changes: updates,
        });
      }
      
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // Delete user
  app.delete("/api/users/:id", requireAuth, async (req, res) => {
    try {
      const success = await storage.deleteUser(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Log activity (only if user is authenticated)
      if (req.session.userId) {
        await storage.createActivityLog({
          userId: req.session.userId,
          action: "user.deleted",
          entity: "user",
          entityId: req.params.id,
          changes: null,
        });
      }
      
      res.json({ message: "User deleted successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // ============ PROFILE ROUTES ============
  
  // List all profiles
  app.get("/api/profiles", requireAuth, async (req, res) => {
    try {
      const profiles = await storage.listProfiles();
      res.json(profiles);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // Get profile by ID
  app.get("/api/profiles/:id", requireAuth, async (req, res) => {
    try {
      const profile = await storage.getProfile(req.params.id);
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      res.json(profile);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // Create profile
  app.post("/api/profiles", requireAuth, async (req, res) => {
    try {
      const profileData = insertProfileSchema.parse(req.body);
      const profile = await storage.createProfile(profileData);
      
      // Log activity (only if user is authenticated)
      if (req.session.userId) {
        await storage.createActivityLog({
          userId: req.session.userId,
          action: "profile.created",
          entity: "profile",
          entityId: profile.id,
          changes: { name: profile.name },
        });
      }
      
      res.json(profile);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // Update profile
  app.patch("/api/profiles/:id", requireAuth, async (req, res) => {
    try {
      const profile = await storage.updateProfile(req.params.id, req.body);
      if (!profile) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      // Log activity (only if user is authenticated)
      if (req.session.userId) {
        await storage.createActivityLog({
          userId: req.session.userId,
          action: "profile.updated",
          entity: "profile",
          entityId: req.params.id,
          changes: req.body,
        });
      }
      
      res.json(profile);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // Delete profile
  app.delete("/api/profiles/:id", requireAuth, async (req, res) => {
    try {
      const success = await storage.deleteProfile(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Profile not found" });
      }
      
      // Log activity (only if user is authenticated)
      if (req.session.userId) {
        await storage.createActivityLog({
          userId: req.session.userId,
          action: "profile.deleted",
          entity: "profile",
          entityId: req.params.id,
          changes: null,
        });
      }
      
      res.json({ message: "Profile deleted successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // ============ ACCESS SCOPE ROUTES ============
  
  // List all access scopes
  app.get("/api/access-scopes", requireAuth, async (req, res) => {
    try {
      const scopes = await storage.listAccessScopes();
      res.json(scopes);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // Get access scope by ID
  app.get("/api/access-scopes/:id", requireAuth, async (req, res) => {
    try {
      const scope = await storage.getAccessScope(req.params.id);
      if (!scope) {
        return res.status(404).json({ message: "Access scope not found" });
      }
      res.json(scope);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // Create access scope
  app.post("/api/access-scopes", requireAuth, async (req, res) => {
    try {
      const scopeData = insertAccessScopeSchema.parse(req.body);
      const scope = await storage.createAccessScope(scopeData);
      
      // Log activity (only if user is authenticated)
      if (req.session.userId) {
        await storage.createActivityLog({
          userId: req.session.userId,
          action: "access_scope.created",
          entity: "access_scope",
          entityId: scope.id,
          changes: { name: scope.name },
        });
      }
      
      res.json(scope);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // Update access scope
  app.patch("/api/access-scopes/:id", requireAuth, async (req, res) => {
    try {
      const scope = await storage.updateAccessScope(req.params.id, req.body);
      if (!scope) {
        return res.status(404).json({ message: "Access scope not found" });
      }
      
      // Log activity (only if user is authenticated)
      if (req.session.userId) {
        await storage.createActivityLog({
          userId: req.session.userId,
          action: "access_scope.updated",
          entity: "access_scope",
          entityId: req.params.id,
          changes: req.body,
        });
      }
      
      res.json(scope);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // Delete access scope
  app.delete("/api/access-scopes/:id", requireAuth, async (req, res) => {
    try {
      const success = await storage.deleteAccessScope(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Access scope not found" });
      }
      
      // Log activity (only if user is authenticated)
      if (req.session.userId) {
        await storage.createActivityLog({
          userId: req.session.userId,
          action: "access_scope.deleted",
          entity: "access_scope",
          entityId: req.params.id,
          changes: null,
        });
      }
      
      res.json({ message: "Access scope deleted successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // ============ TICKET ROUTES ============
  
  // List all tickets
  app.get("/api/tickets", requireAuth, async (req, res) => {
    try {
      const { status, assignedTo, createdBy } = req.query;
      const tickets = await storage.listTickets({
        status: status as string,
        assignedTo: assignedTo as string,
        createdBy: createdBy as string,
      });
      res.json(tickets);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // Get ticket by ID
  app.get("/api/tickets/:id", requireAuth, async (req, res) => {
    try {
      const ticket = await storage.getTicket(parseInt(req.params.id));
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }
      res.json(ticket);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // Create ticket
  app.post("/api/tickets", requireAuth, async (req, res) => {
    try {
      const ticketData = insertTicketSchema.parse({
        ...req.body,
        createdBy: req.session.userId,
      });
      const ticket = await storage.createTicket(ticketData);
      
      // Log activity (only if user is authenticated)
      if (req.session.userId) {
        await storage.createActivityLog({
          userId: req.session.userId,
          action: "ticket.created",
          entity: "ticket",
          entityId: ticket.id.toString(),
          changes: { title: ticket.title },
        });
      }
      
      res.json(ticket);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // Update ticket
  app.patch("/api/tickets/:id", requireAuth, async (req, res) => {
    try {
      const ticket = await storage.updateTicket(parseInt(req.params.id), req.body);
      if (!ticket) {
        return res.status(404).json({ message: "Ticket not found" });
      }
      
      // Log activity (only if user is authenticated)
      if (req.session.userId) {
        await storage.createActivityLog({
          userId: req.session.userId,
          action: "ticket.updated",
          entity: "ticket",
          entityId: req.params.id,
          changes: req.body,
        });
      }
      
      res.json(ticket);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // Delete ticket
  app.delete("/api/tickets/:id", requireAuth, async (req, res) => {
    try {
      const success = await storage.deleteTicket(parseInt(req.params.id));
      if (!success) {
        return res.status(404).json({ message: "Ticket not found" });
      }
      
      // Log activity (only if user is authenticated)
      if (req.session.userId) {
        await storage.createActivityLog({
          userId: req.session.userId,
          action: "ticket.deleted",
          entity: "ticket",
          entityId: req.params.id,
          changes: null,
        });
      }
      
      res.json({ message: "Ticket deleted successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // Get ticket messages
  app.get("/api/tickets/:id/messages", requireAuth, async (req, res) => {
    try {
      const messages = await storage.getTicketMessages(parseInt(req.params.id));
      res.json(messages);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // Create ticket message
  app.post("/api/tickets/:id/messages", requireAuth, async (req, res) => {
    try {
      const messageData = insertTicketMessageSchema.parse({
        ...req.body,
        ticketId: parseInt(req.params.id),
        userId: req.session.userId,
      });
      const message = await storage.createTicketMessage(messageData);
      
      // Update ticket's updatedAt
      await storage.updateTicket(parseInt(req.params.id), {});
      
      res.json(message);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });
  
  // ============ ACTIVITY LOG ROUTES ============
  
  // Get activity log
  app.get("/api/activity-log", requireAuth, async (req, res) => {
    try {
      const { userId, entity, entityId } = req.query;
      const logs = await storage.getActivityLog({
        userId: userId as string,
        entity: entity as string,
        entityId: entityId as string,
      });
      res.json(logs);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // ============ UNITS ROUTES ============
  
  // List all units
  app.get("/api/units", requireAuth, async (req, res) => {
    try {
      const units = await storage.listUnits();
      res.json(units);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Get single unit
  app.get("/api/units/:id", requireAuth, async (req, res) => {
    try {
      const unit = await storage.getUnit(req.params.id);
      if (!unit) {
        return res.status(404).json({ message: "Unit not found" });
      }
      res.json(unit);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Create single unit
  app.post("/api/units", requireAuth, async (req, res) => {
    try {
      const unitData = insertUnitSchema.parse(req.body);
      const unit = await storage.createUnit(unitData);
      res.json(unit);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Check for duplicate unit names
  app.post("/api/units/check-duplicates", requireAuth, async (req, res) => {
    try {
      const { names } = req.body as { names: string[] };
      const duplicates: string[] = [];
      
      for (const name of names) {
        const existingUnit = await storage.getUnitByName(name);
        if (existingUnit) {
          duplicates.push(name);
        }
      }
      
      res.json({ duplicates });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Bulk create units
  app.post("/api/units/bulk", requireAuth, async (req, res) => {
    try {
      const unitsArray = z.array(insertUnitSchema).parse(req.body);
      
      // Check for duplicates
      const toCreate: typeof unitsArray = [];
      const duplicates: { name: string; reason: string }[] = [];
      
      for (const unit of unitsArray) {
        const existingUnit = await storage.getUnitByName(unit.name);
        if (existingUnit) {
          duplicates.push({ name: unit.name, reason: 'La unidad ya existe en la plataforma' });
        } else {
          toCreate.push(unit);
        }
      }
      
      const units = await storage.createUnits(toCreate);
      res.json({ 
        created: units.length, 
        units,
        duplicates: duplicates.length,
        duplicateDetails: duplicates
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Update unit
  app.put("/api/units/:id", requireAuth, async (req, res) => {
    try {
      const unit = await storage.updateUnit(req.params.id, req.body);
      if (!unit) {
        return res.status(404).json({ message: "Unit not found" });
      }
      res.json(unit);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Delete unit
  app.delete("/api/units/:id", requireAuth, async (req, res) => {
    try {
      const deleted = await storage.deleteUnit(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Unit not found" });
      }
      res.json({ message: "Unit deleted successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // ============ DEVICES ROUTES ============
  
  // List all devices
  app.get("/api/devices", requireAuth, async (req, res) => {
    try {
      const devices = await storage.listDevices();
      res.json(devices);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Get single device
  app.get("/api/devices/:id", requireAuth, async (req, res) => {
    try {
      const device = await storage.getDevice(req.params.id);
      if (!device) {
        return res.status(404).json({ message: "Device not found" });
      }
      res.json(device);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Create single device
  app.post("/api/devices", requireAuth, async (req, res) => {
    try {
      const deviceData = insertDeviceSchema.parse(req.body);
      const device = await storage.createDevice(deviceData);
      res.json(device);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Bulk create devices
  app.post("/api/devices/bulk", requireAuth, async (req, res) => {
    try {
      const devicesArray = z.array(insertDeviceSchema).parse(req.body);
      
      // Check for duplicates
      const toCreate: typeof devicesArray = [];
      const duplicates: { identifier: string; reason: string }[] = [];
      
      for (const device of devicesArray) {
        const existingDevice = await storage.getDeviceByIdentifier(device.identifier);
        if (existingDevice) {
          duplicates.push({ identifier: device.identifier, reason: 'El dispositivo ya existe en la plataforma' });
        } else {
          toCreate.push(device);
        }
      }
      
      const devices = await storage.createDevices(toCreate);
      res.json({ 
        created: devices.length, 
        devices,
        duplicates: duplicates.length,
        duplicateDetails: duplicates
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Update device
  app.put("/api/devices/:id", requireAuth, async (req, res) => {
    try {
      const device = await storage.updateDevice(req.params.id, req.body);
      if (!device) {
        return res.status(404).json({ message: "Device not found" });
      }
      res.json(device);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Delete device
  app.delete("/api/devices/:id", requireAuth, async (req, res) => {
    try {
      const deleted = await storage.deleteDevice(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Device not found" });
      }
      res.json({ message: "Device deleted successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // ============ ZONES ============

  // List all zones
  app.get("/api/zones", requireAuth, async (req, res) => {
    try {
      const zones = await storage.listZones();
      res.json(zones);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get single zone
  app.get("/api/zones/:id", requireAuth, async (req, res) => {
    try {
      const zone = await storage.getZone(req.params.id);
      if (!zone) {
        return res.status(404).json({ message: "Zone not found" });
      }
      res.json(zone);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Create zone
  app.post("/api/zones", requireAuth, async (req, res) => {
    try {
      const zone = await storage.createZone(req.body);
      res.status(201).json(zone);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Create multiple zones
  app.post("/api/zones/bulk", requireAuth, async (req, res) => {
    try {
      const zones = await storage.createZones(req.body.zones);
      res.status(201).json(zones);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Check for duplicate zones
  app.post("/api/zones/check-duplicates", requireAuth, async (req, res) => {
    try {
      const { names } = req.body;
      const duplicates: string[] = [];
      for (const name of names) {
        const existing = await storage.getZoneByName(name);
        if (existing) {
          duplicates.push(name);
        }
      }
      res.json({ duplicates });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Update zone
  app.put("/api/zones/:id", requireAuth, async (req, res) => {
    try {
      const zone = await storage.updateZone(req.params.id, req.body);
      if (!zone) {
        return res.status(404).json({ message: "Zone not found" });
      }
      res.json(zone);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Delete zone
  app.delete("/api/zones/:id", requireAuth, async (req, res) => {
    try {
      const deleted = await storage.deleteZone(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Zone not found" });
      }
      res.json({ message: "Zone deleted successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // ============ WEBHOOK ENDPOINTS ============

  app.get("/api/webhook-endpoints", requireAuth, async (req, res) => {
    try {
      const endpoints = await storage.listWebhookEndpoints();
      res.json(endpoints);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/webhook-endpoints/:id", requireAuth, async (req, res) => {
    try {
      const endpoint = await storage.getWebhookEndpoint(req.params.id);
      if (!endpoint) return res.status(404).json({ message: "Webhook endpoint not found" });
      res.json(endpoint);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/webhook-endpoints", requireAuth, async (req, res) => {
    try {
      const data = insertWebhookEndpointSchema.parse(req.body);
      const endpoint = await storage.createWebhookEndpoint(data);
      res.json(endpoint);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/webhook-endpoints/:id", requireAuth, async (req, res) => {
    try {
      const endpoint = await storage.updateWebhookEndpoint(req.params.id, req.body);
      if (!endpoint) return res.status(404).json({ message: "Webhook endpoint not found" });
      res.json(endpoint);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/webhook-endpoints/:id", requireAuth, async (req, res) => {
    try {
      const success = await storage.deleteWebhookEndpoint(req.params.id);
      if (!success) return res.status(404).json({ message: "Webhook endpoint not found" });
      res.json({ message: "Webhook endpoint deleted" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // ============ NOTIFICATION TEMPLATES ============

  app.get("/api/notification-templates", requireAuth, async (req, res) => {
    try {
      const templates = await storage.listNotificationTemplates();
      res.json(templates);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/notification-templates/:id", requireAuth, async (req, res) => {
    try {
      const template = await storage.getNotificationTemplate(req.params.id);
      if (!template) return res.status(404).json({ message: "Template not found" });
      res.json(template);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/notification-templates", requireAuth, async (req, res) => {
    try {
      const data = insertNotificationTemplateSchema.parse(req.body);
      const template = await storage.createNotificationTemplate(data);
      res.json(template);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/notification-templates/:id", requireAuth, async (req, res) => {
    try {
      const template = await storage.updateNotificationTemplate(req.params.id, req.body);
      if (!template) return res.status(404).json({ message: "Template not found" });
      res.json(template);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/notification-templates/:id", requireAuth, async (req, res) => {
    try {
      const success = await storage.deleteNotificationTemplate(req.params.id);
      if (!success) return res.status(404).json({ message: "Template not found" });
      res.json({ message: "Template deleted" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // ============ EVENT RULES ============

  app.get("/api/event-rules", requireAuth, async (req, res) => {
    try {
      const rules = await storage.listEventRules();
      res.json(rules);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/event-rules/:id", requireAuth, async (req, res) => {
    try {
      const rule = await storage.getEventRule(req.params.id);
      if (!rule) return res.status(404).json({ message: "Event rule not found" });
      res.json(rule);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/event-rules", requireAuth, async (req, res) => {
    try {
      const data = insertEventRuleSchema.parse(req.body);
      const rule = await storage.createEventRule(data);
      res.json(rule);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/event-rules/:id", requireAuth, async (req, res) => {
    try {
      const rule = await storage.updateEventRule(req.params.id, req.body);
      if (!rule) return res.status(404).json({ message: "Event rule not found" });
      res.json(rule);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/event-rules/:id", requireAuth, async (req, res) => {
    try {
      const success = await storage.deleteEventRule(req.params.id);
      if (!success) return res.status(404).json({ message: "Event rule not found" });
      res.json({ message: "Event rule deleted" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Simulate fire event rule
  app.post("/api/event-rules/:id/fire", requireAuth, async (req, res) => {
    try {
      const rule = await storage.getEventRule(req.params.id);
      if (!rule) return res.status(404).json({ message: "Event rule not found" });

      const fingerprint = `rule:${rule.id}:${Date.now()}`;
      const notification = await storage.createNotification({
        type: "operativa",
        subtype: rule.module === "unidades" ? "telemetria" : rule.module === "zonas" ? "zona" : "sistema",
        severity: rule.severity,
        title: `[Simulado] ${rule.name}`,
        body: rule.description || `Regla de evento disparada: ${rule.name}`,
        metadata: { ruleId: rule.id, simulated: true },
        context: rule.conditionConfig as Record<string, unknown> || {},
        fingerprint,
      });

      const users = await storage.listUsers();
      for (const user of users) {
        await storage.createNotificationState({
          notificationId: notification.id,
          userId: user.id,
        });
      }

      const actions = rule.notificationActions as any;
      const channels: string[] = [];
      if (actions?.in_app) channels.push("in_app");
      if (actions?.email) channels.push("email");
      if (actions?.push) channels.push("push");
      if (actions?.webhook) channels.push("webhook");
      if (channels.length === 0) channels.push("in_app");

      for (const channel of channels) {
        await storage.createDeliveryAttempt({
          notificationId: notification.id,
          channel,
          status: "delivered",
          providerResponse: `Simulated delivery via ${channel}`,
        });
      }

      res.json({ notification, channels });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // ============ NOTIFICATIONS ============

  app.get("/api/notifications", requireAuth, async (req, res) => {
    try {
      const notifications = await storage.listNotifications();
      res.json(notifications);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/notifications/:id", requireAuth, async (req, res) => {
    try {
      const notification = await storage.getNotification(req.params.id);
      if (!notification) return res.status(404).json({ message: "Notification not found" });
      const deliveryAttempts = await storage.getDeliveryAttempts(notification.id);
      res.json({ ...notification, deliveryAttempts });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // ============ NOTIFICATION STATE (per-user) ============

  app.get("/api/notifications/user/:userId", requireAuth, async (req, res) => {
    try {
      const { unreadOnly, archivedOnly } = req.query;
      const states = await storage.getNotificationStates(req.params.userId, {
        unreadOnly: unreadOnly === "true",
        archivedOnly: archivedOnly === "true",
      });
      res.json(states);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/notifications/user/:userId/unread-count", requireAuth, async (req, res) => {
    try {
      const count = await storage.getUnreadCount(req.params.userId);
      res.json({ count });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/notifications/:id/read", requireAuth, async (req, res) => {
    try {
      const { userId } = req.body;
      const state = await storage.markRead(req.params.id, userId);
      if (!state) return res.status(404).json({ message: "Notification state not found" });
      res.json(state);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/notifications/:id/unread", requireAuth, async (req, res) => {
    try {
      const { userId } = req.body;
      const state = await storage.markUnread(req.params.id, userId);
      if (!state) return res.status(404).json({ message: "Notification state not found" });
      res.json(state);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/notifications/:id/archive", requireAuth, async (req, res) => {
    try {
      const { userId } = req.body;
      const state = await storage.markArchived(req.params.id, userId);
      if (!state) return res.status(404).json({ message: "Notification state not found" });
      res.json(state);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/notifications/:id/unarchive", requireAuth, async (req, res) => {
    try {
      const { userId } = req.body;
      const state = await storage.markUnarchived(req.params.id, userId);
      if (!state) return res.status(404).json({ message: "Notification state not found" });
      res.json(state);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/notifications/mark-all-read", requireAuth, async (req, res) => {
    try {
      const { userId } = req.body;
      await storage.markAllRead(userId);
      res.json({ message: "All notifications marked as read" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Create a random demo notification for a specific user
  app.post("/api/notifications/demo", requireAuth, async (req, res) => {
    try {
      const { userId } = req.body;
      if (!userId) {
        return res.status(400).json({ message: "userId is required" });
      }

      const demoOptions = [
        { type: "operativa", subtype: "telemetria", severity: "Alta", title: "Exceso de velocidad detectado", body: "La unidad TRK-{N} registró {S} km/h superando el límite permitido." },
        { type: "operativa", subtype: "zona", severity: "Media", title: "Salida de geocerca", body: "La unidad VAN-{N} salió de la zona asignada a las {T}." },
        { type: "operativa", subtype: "telemetria", severity: "Baja", title: "Batería baja en dispositivo", body: "El dispositivo GPS-{N} reporta batería al {B}%." },
        { type: "operativa", subtype: "telemetria", severity: "Alta", title: "Motor sobrecalentado", body: "El sensor de temperatura de la unidad TRK-{N} registró {S}°C." },
        { type: "operativa", subtype: "telemetria", severity: "Media", title: "Frenado brusco detectado", body: "Se detectó un evento de frenado brusco en la unidad CAR-{N}." },
        { type: "operativa", subtype: "zona", severity: "Media", title: "Ingreso a zona restringida", body: "La unidad VAN-{N} ingresó a una zona restringida sin autorización." },
        { type: "sistema", subtype: "sistema", severity: "Media", title: "Conexión intermitente", body: "El dispositivo GPS-{N} ha perdido conexión {B} veces en las últimas 2 horas." },
        { type: "operativa", subtype: "telemetria", severity: "Baja", title: "Nivel de combustible bajo", body: "La unidad TRK-{N} reporta nivel de combustible al {B}%." },
      ];

      const pick = demoOptions[Math.floor(Math.random() * demoOptions.length)];
      const n = Math.floor(Math.random() * 999) + 1;
      const s = Math.floor(Math.random() * 50) + 120;
      const b = Math.floor(Math.random() * 20) + 3;
      const t = `${String(Math.floor(Math.random() * 24)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`;

      const notification = await storage.createNotification({
        type: pick.type,
        subtype: pick.subtype,
        severity: pick.severity,
        title: pick.title,
        body: pick.body
          .replace('{N}', String(n).padStart(3, '0'))
          .replace('{S}', String(s))
          .replace('{B}', String(b))
          .replace('{T}', t),
        metadata: {},
        context: {},
        fingerprint: `demo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      });

      await storage.createNotificationState({
        notificationId: notification.id,
        userId,
      });

      res.json({ notification });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // ============ RULES ROUTES ============

  app.get("/api/rules", requireAuth, async (req, res) => {
    try {
      const rules = await storage.listRules();
      res.json(rules);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/rules/:id", requireAuth, async (req, res) => {
    try {
      const rule = await storage.getRule(req.params.id);
      if (!rule) {
        return res.status(404).json({ message: "Rule not found" });
      }
      res.json(rule);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/rules", requireAuth, async (req, res) => {
    try {
      const ruleData = insertRuleSchema.parse(req.body);
      const rule = await storage.createRule(ruleData);
      res.json(rule);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/rules/:id", requireAuth, async (req, res) => {
    try {
      const rule = await storage.updateRule(req.params.id, req.body);
      if (!rule) {
        return res.status(404).json({ message: "Rule not found" });
      }
      res.json(rule);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/rules/:id", requireAuth, async (req, res) => {
    try {
      const deleted = await storage.deleteRule(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Rule not found" });
      }
      res.json({ message: "Rule deleted successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // ============ CUSTOM MODULES ROUTES ============

  app.get("/api/custom-modules", requireAuth, async (req, res) => {
    try {
      const modules = await storage.listCustomModules();
      res.json(modules);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/custom-modules/stats", requireAuth, async (req, res) => {
    try {
      const modules = await storage.listCustomModules();
      const stats: Record<string, { templates: number; activeTemplates: number; records: number }> = {};
      for (const m of modules) {
        const templates = await storage.listModuleTemplates(m.id);
        const activeTemplates = templates.filter(t => t.isActive);
        const records = await storage.listModuleRecords(m.id);
        stats[m.id] = { templates: templates.length, activeTemplates: activeTemplates.length, records: records.length };
      }
      const unitCount = await storage.listUnits();
      const deviceCount = await storage.listDevices();
      const zoneCount = await storage.listZones();
      stats['sys_units'] = { templates: 1, activeTemplates: 1, records: unitCount.length };
      stats['sys_devices'] = { templates: 1, activeTemplates: 1, records: deviceCount.length };
      stats['sys_zones'] = { templates: 1, activeTemplates: 1, records: zoneCount.length };
      res.json(stats);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/custom-modules/count", requireAuth, async (req, res) => {
    try {
      const modules = await storage.listCustomModules();
      res.json({ count: modules.length, limit: MAX_CUSTOM_MODULES_BASIC });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/custom-modules/:id", requireAuth, async (req, res) => {
    try {
      const module = await storage.getCustomModule(req.params.id);
      if (!module) return res.status(404).json({ message: "Module not found" });
      res.json(module);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/custom-modules", requireAuth, async (req, res) => {
    try {
      const data = insertCustomModuleSchema.parse(req.body);
      const trimmedName = (data.moduleName || '').trim();
      if (trimmedName.length < 2 || trimmedName.length > 50) {
        return res.status(400).json({ message: "El nombre del módulo debe tener entre 2 y 50 caracteres" });
      }
      const allModules = await storage.listCustomModules();
      if (allModules.length >= MAX_CUSTOM_MODULES_BASIC) {
        return res.status(409).json({
          message: `Tu cuenta permite hasta ${MAX_CUSTOM_MODULES_BASIC} módulos personalizados. Actualmente tienes ${allModules.length}.`,
          code: 'MODULE_LIMIT_REACHED',
          count: allModules.length,
          limit: MAX_CUSTOM_MODULES_BASIC,
        });
      }
      const duplicate = allModules.find(m => m.moduleName.toLowerCase() === trimmedName.toLowerCase());
      if (duplicate) {
        return res.status(400).json({ message: "Ya existe un módulo con ese nombre" });
      }
      data.moduleName = trimmedName;
      const module = await storage.createCustomModule(data);

      const profiles = await storage.listProfiles();
      for (const profile of profiles) {
        await storage.upsertProfileModulePermission({
          profileId: profile.id,
          moduleId: module.id,
          enabled: true,
          read: true,
          create: false,
          edit: false,
          delete: false,
          manageTemplates: false,
        });
      }

      const scopes = await storage.listAccessScopes();
      for (const scope of scopes) {
        await storage.upsertAccessRuleModuleConfig({
          accessRuleId: scope.id,
          moduleId: module.id,
          mode: "VIEW_ALL",
          tagIds: [],
          recordIds: [],
        });
      }

      res.json(module);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/custom-modules/:id", requireAuth, async (req, res) => {
    try {
      const { moduleName, recordName, icon, description } = req.body;

      if (moduleName !== undefined) {
        const trimmed = (moduleName || '').trim();
        if (trimmed.length < 2 || trimmed.length > 50) {
          return res.status(400).json({ message: "El nombre del módulo debe tener entre 2 y 50 caracteres" });
        }
        const allModules = await storage.listCustomModules();
        const duplicate = allModules.find(m => m.id !== req.params.id && m.moduleName.toLowerCase() === trimmed.toLowerCase());
        if (duplicate) {
          return res.status(400).json({ message: "Ya existe un módulo con ese nombre" });
        }
      }

      if (recordName !== undefined && recordName !== null && recordName !== '') {
        if (recordName.length > 50) {
          return res.status(400).json({ message: "El nombre del registro no puede exceder 50 caracteres" });
        }
      }

      const updates: any = {};
      if (moduleName !== undefined) updates.moduleName = moduleName.trim();
      if (recordName !== undefined) updates.recordName = recordName || null;
      if (icon !== undefined) updates.icon = icon;
      if (description !== undefined) updates.description = description;

      const module = await storage.updateCustomModule(req.params.id, updates);
      if (!module) return res.status(404).json({ message: "Module not found" });
      res.json(module);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/custom-modules/:id", requireAuth, async (req, res) => {
    try {
      await storage.deleteProfileModulePermissions(req.params.id);
      await storage.deleteAccessRuleModuleConfigs(req.params.id);
      const deleted = await storage.deleteCustomModule(req.params.id);
      if (!deleted) return res.status(404).json({ message: "Module not found" });
      res.json({ message: "Module deleted successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/custom-modules/:id/deactivate", requireAuth, async (req, res) => {
    try {
      const module = await storage.getCustomModule(req.params.id);
      if (!module) return res.status(404).json({ message: "Module not found" });
      if (module.status === 'INACTIVE') return res.status(400).json({ message: "Module is already inactive" });
      const inactivatedBy = (req as any).user?.name || 'Sistema';
      const updated = await storage.deactivateCustomModule(req.params.id, inactivatedBy);
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/custom-modules/:id/activate", requireAuth, async (req, res) => {
    try {
      const module = await storage.getCustomModule(req.params.id);
      if (!module) return res.status(404).json({ message: "Module not found" });
      if (module.status !== 'INACTIVE') return res.status(400).json({ message: "Module is not inactive" });
      const updated = await storage.activateCustomModule(req.params.id);
      res.json(updated);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/custom-modules/:id/permanent", requireAuth, async (req, res) => {
    try {
      const module = await storage.getCustomModule(req.params.id);
      if (!module) return res.status(404).json({ message: "Module not found" });
      if (module.status !== 'INACTIVE') return res.status(400).json({ message: "Module must be inactive before it can be deleted" });
      const result = await storage.permanentDeleteCustomModule(req.params.id);
      if (!result.deleted) return res.status(404).json({ message: "Module not found" });
      res.json({ message: "Module permanently deleted", counts: result.counts });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Tag Definitions
  app.get("/api/custom-modules/:moduleId/tags", requireAuth, async (req, res) => {
    try {
      const tags = await storage.listTagDefinitions(req.params.moduleId);
      res.json(tags);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/custom-modules/:moduleId/tags", requireAuth, async (req, res) => {
    try {
      const data = insertTagDefinitionSchema.parse({ ...req.body, moduleId: req.params.moduleId });
      const tag = await storage.createTagDefinition(data);
      res.json(tag);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/tags/:id", requireAuth, async (req, res) => {
    try {
      const tag = await storage.updateTagDefinition(req.params.id, req.body);
      if (!tag) return res.status(404).json({ message: "Tag not found" });
      res.json(tag);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/tags/:id", requireAuth, async (req, res) => {
    try {
      const deleted = await storage.deleteTagDefinition(req.params.id);
      if (!deleted) return res.status(404).json({ message: "Tag not found" });
      res.json({ message: "Tag deleted successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Module Templates
  app.get("/api/custom-modules/:moduleId/templates", requireAuth, async (req, res) => {
    try {
      const templates = await storage.listModuleTemplates(req.params.moduleId);
      res.json(templates);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/templates/:id", requireAuth, async (req, res) => {
    try {
      const template = await storage.getModuleTemplate(req.params.id);
      if (!template) return res.status(404).json({ message: "Template not found" });
      res.json(template);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/custom-modules/:moduleId/active-template-count", requireAuth, async (req, res) => {
    try {
      const count = await storage.countActiveTemplates(req.params.moduleId);
      res.json({ count, limit: MAX_ACTIVE_TEMPLATES_PER_MODULE });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/custom-modules/:moduleId/templates", requireAuth, async (req, res) => {
    try {
      const isActive = req.body.isActive !== false;
      if (isActive) {
        const activeCount = await storage.countActiveTemplates(req.params.moduleId);
        if (activeCount >= MAX_ACTIVE_TEMPLATES_PER_MODULE) {
          return res.status(409).json({ message: `Este módulo ya tiene ${MAX_ACTIVE_TEMPLATES_PER_MODULE} plantillas activas. Desactiva una plantilla existente para crear una nueva.`, code: 'TEMPLATE_LIMIT_REACHED' });
        }
      }
      const data = insertModuleTemplateSchema.parse({ ...req.body, moduleId: req.params.moduleId });
      const template = await storage.createModuleTemplate(data);

      const fieldKeys = extractFieldKeysFromTemplate(template);
      await syncFieldDefinitionsFromTemplate(storage, req.params.moduleId, template.id, fieldKeys, (req as any).user?.email || 'system');

      res.json(template);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/templates/:id", requireAuth, async (req, res) => {
    try {
      if (req.body.isActive === true) {
        const existing = await storage.getModuleTemplate(req.params.id);
        if (existing && !existing.isActive) {
          const activeCount = await storage.countActiveTemplates(existing.moduleId);
          if (activeCount >= MAX_ACTIVE_TEMPLATES_PER_MODULE) {
            return res.status(409).json({ message: `Este módulo ya tiene ${MAX_ACTIVE_TEMPLATES_PER_MODULE} plantillas activas. Desactiva una plantilla existente para activar esta.`, code: 'TEMPLATE_LIMIT_REACHED' });
          }
        }
      }
      const template = await storage.updateModuleTemplate(req.params.id, req.body);
      if (!template) return res.status(404).json({ message: "Template not found" });

      const fieldKeys = extractFieldKeysFromTemplate(template);
      await syncFieldDefinitionsFromTemplate(storage, template.moduleId, template.id, fieldKeys, (req as any).user?.email || 'system');

      res.json(template);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/templates/:id", requireAuth, async (req, res) => {
    try {
      const deleted = await storage.deleteModuleTemplate(req.params.id);
      if (!deleted) return res.status(404).json({ message: "Template not found" });
      res.json({ message: "Template deleted successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Module Records
  app.get("/api/custom-modules/:moduleId/records", requireAuth, async (req, res) => {
    try {
      const records = await storage.listModuleRecords(req.params.moduleId);
      res.json(records);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/records/:id", requireAuth, async (req, res) => {
    try {
      const record = await storage.getModuleRecord(req.params.id);
      if (!record) return res.status(404).json({ message: "Record not found" });
      res.json(record);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/custom-modules/:moduleId/records", requireAuth, async (req, res) => {
    try {
      const data = insertModuleRecordSchema.parse({ ...req.body, moduleId: req.params.moduleId });
      const record = await storage.createModuleRecord(data);
      if (data.templateId) {
        await storage.incrementTemplateUsage(data.templateId);
      }
      res.json(record);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/records/:id", requireAuth, async (req, res) => {
    try {
      const record = await storage.updateModuleRecord(req.params.id, req.body);
      if (!record) return res.status(404).json({ message: "Record not found" });
      res.json(record);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/records/:id", requireAuth, async (req, res) => {
    try {
      const deleted = await storage.deleteModuleRecord(req.params.id);
      if (!deleted) return res.status(404).json({ message: "Record not found" });
      res.json({ message: "Record deleted successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Profile Module Permissions
  app.get("/api/profile-module-permissions/:profileId", requireAuth, async (req, res) => {
    try {
      const perms = await storage.getProfileModulePermissions(req.params.profileId);
      res.json(perms);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/profile-module-permissions", requireAuth, async (req, res) => {
    try {
      const data = insertProfileModulePermissionSchema.parse(req.body);
      const perm = await storage.upsertProfileModulePermission(data);
      res.json(perm);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Access Rule Module Configs
  app.get("/api/access-rule-module-configs/:accessRuleId", requireAuth, async (req, res) => {
    try {
      const configs = await storage.getAccessRuleModuleConfigs(req.params.accessRuleId);
      res.json(configs);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/access-rule-module-configs", requireAuth, async (req, res) => {
    try {
      const data = insertAccessRuleModuleConfigSchema.parse(req.body);
      const config = await storage.upsertAccessRuleModuleConfig(data);
      res.json(config);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // ============ MODULE FIELD DEFINITIONS ============

  app.get("/api/custom-modules/:moduleId/fields", requireAuth, async (req, res) => {
    try {
      const templates = await storage.listModuleTemplates(req.params.moduleId);
      for (const template of templates) {
        const fieldKeys = extractFieldKeysFromTemplate(template);
        if (fieldKeys.length > 0) {
          await syncFieldDefinitionsFromTemplate(storage, req.params.moduleId, template.id, fieldKeys, 'system');
        }
      }

      const fields = await storage.listModuleFieldDefinitions(req.params.moduleId);
      const fieldsWithUsage = await Promise.all(fields.map(async (field) => {
        const usage = await storage.getFieldUsageSummary(field.id);
        return { ...field, usage };
      }));
      res.json(fieldsWithUsage);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/custom-modules/:moduleId/fields", requireAuth, async (req, res) => {
    try {
      const field = await storage.createModuleFieldDefinition({
        ...req.body,
        moduleId: req.params.moduleId,
        createdBy: (req as any).user?.email || 'system',
      });
      res.json(field);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/module-fields/:id", requireAuth, async (req, res) => {
    try {
      const field = await storage.updateModuleFieldDefinition(req.params.id, req.body);
      if (!field) return res.status(404).json({ message: "Field not found" });
      res.json(field);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/module-fields/:id", requireAuth, async (req, res) => {
    try {
      const field = await storage.getModuleFieldDefinition(req.params.id);
      if (!field) return res.status(404).json({ message: "Field not found" });
      if (field.isSystem) {
        return res.status(400).json({ message: "No se puede eliminar un campo del sistema" });
      }
      const usage = await storage.getFieldUsageSummary(req.params.id);
      if (usage.templates > 0 || usage.reportTemplates > 0 || usage.relations > 0) {
        return res.status(400).json({
          message: "No se puede eliminar un campo que está en uso. Primero quítalo de las plantillas y reportes.",
          usage,
        });
      }
      const deleted = await storage.deleteModuleFieldDefinition(req.params.id);
      if (!deleted) return res.status(404).json({ message: "Field not found" });
      res.json({ message: "Field deleted successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/module-fields/:id/usage", requireAuth, async (req, res) => {
    try {
      const details = await storage.getFieldUsageDetails(req.params.id);
      res.json(details);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/custom-modules/:moduleId/fields/bulk-delete-unused", requireAuth, async (req, res) => {
    try {
      const result = await storage.bulkDeleteUnusedFields(req.params.moduleId);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // ============ PROTOTYPE RESET ============
  
  // Reset all prototype data
  app.post("/api/prototype/reset", async (req, res) => {
    try {
      await storage.resetPrototypeData();
      res.json({ message: "Prototype data reset successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  return httpServer;
}
