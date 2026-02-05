import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, boolean, integer, serial } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  profileId: varchar("profile_id").notNull(),
  status: varchar("status").notNull().default('pending'), // 'active', 'pending', 'inactive'
  lastAccess: timestamp("last_access").defaultNow(),
  visibilityScope: varchar("visibility_scope").notNull().default('full'), // 'full' or 'restricted'
  tags: jsonb("tags").default(sql`'[]'::jsonb`), // Array of tag strings for visibility
  moduleAccessConfig: jsonb("module_access_config").default(sql`'[]'::jsonb`), // Per-module access configuration
  isOwner: boolean("is_owner").default(false),
  avatar: text("avatar"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastAccess: true,
});

export const selectUserSchema = createSelectSchema(users);

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Profiles table
export const profiles = pgTable("profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  type: varchar("type").notNull(), // 'system' or 'custom'
  status: varchar("status").notNull().default('active'), // 'active' or 'inactive'
  permissions: jsonb("permissions").notNull().default(sql`'[]'::jsonb`), // Array of Permission objects
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertProfileSchema = createInsertSchema(profiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const selectProfileSchema = createSelectSchema(profiles);

export type InsertProfile = z.infer<typeof insertProfileSchema>;
export type Profile = typeof profiles.$inferSelect;

// Access Control Scopes/Rules
export const accessScopes = pgTable("access_scopes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  type: varchar("type").notNull(), // 'limit' (deprecated but keeping for compatibility)
  strategy: varchar("strategy").notNull(), // 'inclusion' or 'exclusion'
  tags: jsonb("tags").notNull().default(sql`'[]'::jsonb`), // Array of tag strings
  modules: jsonb("modules").notNull().default(sql`'[]'::jsonb`), // Array of module configs
  color: varchar("color"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertAccessScopeSchema = createInsertSchema(accessScopes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const selectAccessScopeSchema = createSelectSchema(accessScopes);

export type InsertAccessScope = z.infer<typeof insertAccessScopeSchema>;
export type AccessScope = typeof accessScopes.$inferSelect;

// Support Tickets
export const tickets = pgTable("tickets", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: varchar("category").notNull(), // 'technical', 'billing', 'feature', 'general'
  priority: varchar("priority").notNull().default('medium'), // 'low', 'medium', 'high', 'urgent'
  status: varchar("status").notNull().default('open'), // 'open', 'in_progress', 'resolved', 'closed'
  createdBy: varchar("created_by").notNull(), // User ID
  assignedTo: varchar("assigned_to"), // User ID (nullable)
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});

export const insertTicketSchema = createInsertSchema(tickets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  resolvedAt: true,
});

export const selectTicketSchema = createSelectSchema(tickets);

export type InsertTicket = z.infer<typeof insertTicketSchema>;
export type Ticket = typeof tickets.$inferSelect;

// Ticket Messages
export const ticketMessages = pgTable("ticket_messages", {
  id: serial("id").primaryKey(),
  ticketId: integer("ticket_id").notNull(),
  userId: varchar("user_id").notNull(), // User ID
  message: text("message").notNull(),
  isInternal: boolean("is_internal").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTicketMessageSchema = createInsertSchema(ticketMessages).omit({
  id: true,
  createdAt: true,
});

export const selectTicketMessageSchema = createSelectSchema(ticketMessages);

export type InsertTicketMessage = z.infer<typeof insertTicketMessageSchema>;
export type TicketMessage = typeof ticketMessages.$inferSelect;

// Activity Log (for audit trail)
export const activityLog = pgTable("activity_log", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  action: varchar("action").notNull(), // e.g., 'user.created', 'profile.updated'
  entity: varchar("entity").notNull(), // e.g., 'user', 'profile', 'ticket'
  entityId: varchar("entity_id").notNull(),
  changes: jsonb("changes"), // JSON of what changed
  timestamp: timestamp("timestamp").defaultNow(),
});

export const insertActivityLogSchema = createInsertSchema(activityLog).omit({
  id: true,
  timestamp: true,
});

export type InsertActivityLog = z.infer<typeof insertActivityLogSchema>;
export type ActivityLog = typeof activityLog.$inferSelect;

// Units table (Unidades)
export const units = pgTable("units", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  type: varchar("type").notNull().default('vehicle'), // 'vehicle', 'asset', etc.
  plates: varchar("plates"),
  vin: varchar("vin"),
  deviceId: varchar("device_id"), // Reference to device
  tags: jsonb("tags").default(sql`'[]'::jsonb`),
  createdBy: text("created_by").notNull(),
  modifiedBy: text("modified_by").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertUnitSchema = createInsertSchema(units).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const selectUnitSchema = createSelectSchema(units);

export type InsertUnit = z.infer<typeof insertUnitSchema>;
export type Unit = typeof units.$inferSelect;

// Devices table (Dispositivos)
export const devices = pgTable("devices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  identifier: varchar("identifier").notNull(), // IMEI or serial number
  name: text("name"),
  description: text("description"),
  manufacturer: varchar("manufacturer"),
  model: varchar("model"),
  phone: varchar("phone"),
  password: varchar("password"),
  status: varchar("status").notNull().default('active'), // 'active', 'inactive'
  tags: jsonb("tags").default(sql`'[]'::jsonb`),
  createdBy: text("created_by").notNull(),
  modifiedBy: text("modified_by").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertDeviceSchema = createInsertSchema(devices).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const selectDeviceSchema = createSelectSchema(devices);

export type InsertDevice = z.infer<typeof insertDeviceSchema>;
export type Device = typeof devices.$inferSelect;

// Zones table (Zonas)
export const zones = pgTable("zones", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  coordinates: jsonb("coordinates").notNull(), // Array of {lat, lng} points or circle data
  zoneType: varchar("zone_type").notNull().default('polygon'), // 'polygon', 'circle'
  radius: integer("radius"), // For circle zones
  centerLat: text("center_lat"), // For circle zones
  centerLng: text("center_lng"), // For circle zones
  tags: jsonb("tags").default(sql`'[]'::jsonb`),
  createdBy: text("created_by").notNull(),
  modifiedBy: text("modified_by").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertZoneSchema = createInsertSchema(zones).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const selectZoneSchema = createSelectSchema(zones);

export type InsertZone = z.infer<typeof insertZoneSchema>;
export type Zone = typeof zones.$inferSelect;
