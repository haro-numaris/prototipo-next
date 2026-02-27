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

// Rules table (Reglas)
export const rules = pgTable("rules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  type: varchar("type").notNull(), // 'telemetria' | 'zonas' | 'entidades'
  enabled: boolean("enabled").notNull().default(true),
  severity: varchar("severity").notNull().default('Media'), // 'Alta' | 'Media' | 'Baja' | 'Informativo'
  responsibleEmail: text("responsible_email"),
  responsibleName: text("responsible_name"),
  responsibleAvatar: text("responsible_avatar"),
  lastEventAt: timestamp("last_event_at"),
  parameters: jsonb("parameters").default(sql`'{}'::jsonb`),
  configuration: jsonb("configuration").default(sql`'{}'::jsonb`),
  actions: jsonb("actions").default(sql`'{}'::jsonb`),
  history: jsonb("history").default(sql`'[]'::jsonb`),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertRuleSchema = createInsertSchema(rules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const selectRuleSchema = createSelectSchema(rules);

export type InsertRule = z.infer<typeof insertRuleSchema>;
export type Rule = typeof rules.$inferSelect;

// ============ NOTIFICATIONS MODULE V1 ============

// Webhook Endpoints
export const webhookEndpoints = pgTable("webhook_endpoints", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  url: text("url").notNull(),
  secret: text("secret"),
  enabled: boolean("enabled").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertWebhookEndpointSchema = createInsertSchema(webhookEndpoints).omit({
  id: true,
  createdAt: true,
});

export type InsertWebhookEndpoint = z.infer<typeof insertWebhookEndpointSchema>;
export type WebhookEndpoint = typeof webhookEndpoints.$inferSelect;

// Notification Templates (V1 "todo incluido" for email)
export const notificationTemplates = pgTable("notification_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  channel: varchar("channel").notNull(), // 'in_app' | 'email' | 'push' | 'webhook'
  name: text("name").notNull(),
  appliesTo: varchar("applies_to").notNull(), // 'operativa-zona' | 'operativa-telemetria' | 'sistema' | 'comunicacion'
  category: varchar("category"), // template category for grouping
  subject: text("subject"), // email only
  body: text("body").notNull(),
  payloadTemplate: text("payload_template"), // webhook only, JSON string
  fromName: text("from_name"), // email sender display name
  fromEmail: text("from_email"), // email sender address
  subjectTemplate: text("subject_template"), // email subject with {{variables}}
  bodyTemplate: text("body_template"), // email body with {{variables}}
  recipients: jsonb("recipients").default(sql`'[]'::jsonb`), // array of recipient emails
  status: varchar("status").notNull().default("active"), // 'active' | 'inactive'
  createdBy: text("created_by"),
  updatedBy: text("updated_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertNotificationTemplateSchema = createInsertSchema(notificationTemplates).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertNotificationTemplate = z.infer<typeof insertNotificationTemplateSchema>;
export type NotificationTemplate = typeof notificationTemplates.$inferSelect;

// Event Rules
export const eventRules = pgTable("event_rules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  module: varchar("module").notNull(), // 'unidades' | 'dispositivos' | 'zonas'
  conditionType: varchar("condition_type").notNull(), // 'speed' | 'geofence_enter' | 'geofence_exit' | 'sensor' | 'connection_lost'
  conditionConfig: jsonb("condition_config").default(sql`'{}'::jsonb`),
  severity: varchar("severity").notNull().default('Media'), // 'Alta' | 'Media' | 'Baja' | 'Informativo'
  enabled: boolean("enabled").notNull().default(true),
  notificationActions: jsonb("notification_actions").default(sql`'{}'::jsonb`),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertEventRuleSchema = createInsertSchema(eventRules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertEventRule = z.infer<typeof insertEventRuleSchema>;
export type EventRule = typeof eventRules.$inferSelect;

// Notifications
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: varchar("type").notNull(), // 'operativa' | 'comunicacion' | 'sistema'
  subtype: varchar("subtype").notNull(), // 'telemetria' | 'zona' | 'plantilla' | 'sistema'
  severity: varchar("severity").notNull(), // 'Alta' | 'Media' | 'Baja' | 'Informativo'
  title: text("title").notNull(),
  body: text("body").notNull(),
  metadata: jsonb("metadata").default(sql`'{}'::jsonb`), // { ruleId, unitId, deviceId, zoneId, eventId, tags[] }
  context: jsonb("context").default(sql`'{}'::jsonb`), // { module, entityId }
  fingerprint: varchar("fingerprint"),
  count: integer("count").notNull().default(1),
  firstSeenAt: timestamp("first_seen_at").defaultNow(),
  lastSeenAt: timestamp("last_seen_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;

// Notification State (per user)
export const notificationState = pgTable("notification_state", {
  id: serial("id").primaryKey(),
  notificationId: varchar("notification_id").notNull(),
  userId: varchar("user_id").notNull(),
  readAt: timestamp("read_at"),
  archivedAt: timestamp("archived_at"),
});

export const insertNotificationStateSchema = createInsertSchema(notificationState).omit({
  id: true,
});

export type InsertNotificationState = z.infer<typeof insertNotificationStateSchema>;
export type NotificationState = typeof notificationState.$inferSelect;

// Delivery Attempts (simulated)
export const deliveryAttempts = pgTable("delivery_attempts", {
  id: serial("id").primaryKey(),
  notificationId: varchar("notification_id").notNull(),
  channel: varchar("channel").notNull(), // 'in_app' | 'email' | 'push' | 'webhook'
  status: varchar("status").notNull().default('queued'), // 'queued' | 'sent' | 'failed'
  attempts: integer("attempts").notNull().default(1),
  providerResponse: text("provider_response"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertDeliveryAttemptSchema = createInsertSchema(deliveryAttempts).omit({
  id: true,
  createdAt: true,
});

export type InsertDeliveryAttempt = z.infer<typeof insertDeliveryAttemptSchema>;
export type DeliveryAttempt = typeof deliveryAttempts.$inferSelect;

// ============ CUSTOM MODULES ============

export const customModules = pgTable("custom_modules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  moduleName: text("module_name").notNull(),
  recordName: text("record_name"),
  icon: text("icon"),
  description: text("description"),
  active: boolean("active").notNull().default(true),
  status: varchar("status").notNull().default('ACTIVE'), // 'ACTIVE' | 'INACTIVE'
  inactivatedAt: timestamp("inactivated_at"),
  inactivatedBy: text("inactivated_by"),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertCustomModuleSchema = createInsertSchema(customModules).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertCustomModule = z.infer<typeof insertCustomModuleSchema>;
export type CustomModule = typeof customModules.$inferSelect;

export const tagDefinitions = pgTable("tag_definitions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  moduleId: varchar("module_id").notNull(),
  name: text("name").notNull(),
  color: varchar("color"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTagDefinitionSchema = createInsertSchema(tagDefinitions).omit({
  id: true,
  createdAt: true,
});

export type InsertTagDefinition = z.infer<typeof insertTagDefinitionSchema>;
export type TagDefinition = typeof tagDefinitions.$inferSelect;

export const moduleTemplates = pgTable("module_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  moduleId: varchar("module_id").notNull(),
  name: text("name").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  requiredTags: jsonb("required_tags").default(sql`'[]'::jsonb`),
  defaultTags: jsonb("default_tags").default(sql`'[]'::jsonb`),
  fields: jsonb("fields").default(sql`'[]'::jsonb`),
  sections: jsonb("sections").default(sql`'[]'::jsonb`),
  unusedFields: jsonb("unused_fields").default(sql`'[]'::jsonb`),
  relatedLists: jsonb("related_lists").default(sql`'[]'::jsonb`),
  recordsCreatedCount: integer("records_created_count").notNull().default(0),
  lastUsedAt: timestamp("last_used_at"),
  createdBy: text("created_by"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedBy: text("updated_by"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertModuleTemplateSchema = createInsertSchema(moduleTemplates).omit({
  id: true,
  recordsCreatedCount: true,
  lastUsedAt: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertModuleTemplate = z.infer<typeof insertModuleTemplateSchema>;
export type ModuleTemplate = typeof moduleTemplates.$inferSelect;

export const moduleRecords = pgTable("module_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  moduleId: varchar("module_id").notNull(),
  templateId: varchar("template_id").notNull(),
  values: jsonb("values").default(sql`'{}'::jsonb`),
  tags: jsonb("tags").default(sql`'[]'::jsonb`),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedBy: text("updated_by"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertModuleRecordSchema = createInsertSchema(moduleRecords).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertModuleRecord = z.infer<typeof insertModuleRecordSchema>;
export type ModuleRecord = typeof moduleRecords.$inferSelect;

export const profileModulePermissions = pgTable("profile_module_permissions", {
  id: serial("id").primaryKey(),
  profileId: varchar("profile_id").notNull(),
  moduleId: varchar("module_id").notNull(),
  enabled: boolean("enabled").notNull().default(true),
  read: boolean("read").notNull().default(true),
  create: boolean("create").notNull().default(false),
  edit: boolean("edit").notNull().default(false),
  delete: boolean("delete").notNull().default(false),
  manageTemplates: boolean("manage_templates").notNull().default(false),
});

export const insertProfileModulePermissionSchema = createInsertSchema(profileModulePermissions).omit({
  id: true,
});

export type InsertProfileModulePermission = z.infer<typeof insertProfileModulePermissionSchema>;
export type ProfileModulePermission = typeof profileModulePermissions.$inferSelect;

export const accessRuleModuleConfigs = pgTable("access_rule_module_configs", {
  id: serial("id").primaryKey(),
  accessRuleId: varchar("access_rule_id").notNull(),
  moduleId: varchar("module_id").notNull(),
  mode: varchar("mode").notNull().default("VIEW_ALL"),
  tagIds: jsonb("tag_ids").default(sql`'[]'::jsonb`),
  recordIds: jsonb("record_ids").default(sql`'[]'::jsonb`),
});

export const insertAccessRuleModuleConfigSchema = createInsertSchema(accessRuleModuleConfigs).omit({
  id: true,
});

export type InsertAccessRuleModuleConfig = z.infer<typeof insertAccessRuleModuleConfigSchema>;
export type AccessRuleModuleConfig = typeof accessRuleModuleConfigs.$inferSelect;

export const moduleFieldDefinitions = pgTable("module_field_definitions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  moduleId: varchar("module_id").notNull(),
  key: varchar("key").notNull(),
  label: text("label").notNull(),
  type: varchar("type").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  isSystem: boolean("is_system").notNull().default(false),
  settings: jsonb("settings").default(sql`'{}'::jsonb`),
  createdBy: text("created_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertModuleFieldDefinitionSchema = createInsertSchema(moduleFieldDefinitions).omit({
  id: true,
  createdAt: true,
});

export type InsertModuleFieldDefinition = z.infer<typeof insertModuleFieldDefinitionSchema>;
export type ModuleFieldDefinition = typeof moduleFieldDefinitions.$inferSelect;

export const templateFieldRefs = pgTable("template_field_refs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  moduleId: varchar("module_id").notNull(),
  templateId: varchar("template_id").notNull(),
  fieldDefinitionId: varchar("field_definition_id").notNull(),
  fieldKey: varchar("field_key").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTemplateFieldRefSchema = createInsertSchema(templateFieldRefs).omit({
  id: true,
  createdAt: true,
});

export type InsertTemplateFieldRef = z.infer<typeof insertTemplateFieldRefSchema>;
export type TemplateFieldRef = typeof templateFieldRefs.$inferSelect;

export const reportTemplateFieldRefs = pgTable("report_template_field_refs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  reportTemplateId: varchar("report_template_id").notNull(),
  moduleId: varchar("module_id").notNull(),
  fieldDefinitionId: varchar("field_definition_id").notNull(),
  fieldKey: varchar("field_key").notNull(),
  usageType: varchar("usage_type").notNull(), // 'COLUMN' | 'FILTER' | 'GROUP' | 'SORT'
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertReportTemplateFieldRefSchema = createInsertSchema(reportTemplateFieldRefs).omit({
  id: true,
  createdAt: true,
});

export type InsertReportTemplateFieldRef = z.infer<typeof insertReportTemplateFieldRefSchema>;
export type ReportTemplateFieldRef = typeof reportTemplateFieldRefs.$inferSelect;
