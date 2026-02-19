import { eq, and, desc, gte, isNull, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import pkg from "pg";
const { Pool } = pkg;
import * as schema from "@shared/schema";
import type {
  User,
  InsertUser,
  Profile,
  InsertProfile,
  AccessScope,
  InsertAccessScope,
  Ticket,
  InsertTicket,
  TicketMessage,
  InsertTicketMessage,
  InsertActivityLog,
  ActivityLog,
  Unit,
  InsertUnit,
  Device,
  InsertDevice,
  Zone,
  InsertZone,
  WebhookEndpoint,
  InsertWebhookEndpoint,
  NotificationTemplate,
  InsertNotificationTemplate,
  EventRule,
  InsertEventRule,
  Notification,
  InsertNotification,
  NotificationState,
  InsertNotificationState,
  DeliveryAttempt,
  InsertDeliveryAttempt,
  Rule,
  InsertRule,
  CustomModule,
  InsertCustomModule,
  TagDefinition,
  InsertTagDefinition,
  ModuleTemplate,
  InsertModuleTemplate,
  ModuleRecord,
  InsertModuleRecord,
  ProfileModulePermission,
  InsertProfileModulePermission,
  AccessRuleModuleConfig,
  InsertAccessRuleModuleConfig,
  ModuleFieldDefinition,
  InsertModuleFieldDefinition,
  TemplateFieldRef,
  InsertTemplateFieldRef,
  ReportTemplateFieldRef,
  InsertReportTemplateFieldRef,
} from "@shared/schema";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const db = drizzle({ client: pool, schema });

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;
  listUsers(): Promise<User[]>;

  // Profiles
  getProfile(id: string): Promise<Profile | undefined>;
  listProfiles(): Promise<Profile[]>;
  createProfile(profile: InsertProfile): Promise<Profile>;
  updateProfile(id: string, updates: Partial<InsertProfile>): Promise<Profile | undefined>;
  deleteProfile(id: string): Promise<boolean>;

  // Access Scopes
  getAccessScope(id: string): Promise<AccessScope | undefined>;
  listAccessScopes(): Promise<AccessScope[]>;
  createAccessScope(scope: InsertAccessScope): Promise<AccessScope>;
  updateAccessScope(id: string, updates: Partial<InsertAccessScope>): Promise<AccessScope | undefined>;
  deleteAccessScope(id: string): Promise<boolean>;

  // Tickets
  getTicket(id: number): Promise<Ticket | undefined>;
  listTickets(filters?: { status?: string; assignedTo?: string; createdBy?: string }): Promise<Ticket[]>;
  createTicket(ticket: InsertTicket): Promise<Ticket>;
  updateTicket(id: number, updates: Partial<InsertTicket>): Promise<Ticket | undefined>;
  deleteTicket(id: number): Promise<boolean>;

  // Ticket Messages
  getTicketMessages(ticketId: number): Promise<TicketMessage[]>;
  createTicketMessage(message: InsertTicketMessage): Promise<TicketMessage>;

  // Activity Log
  createActivityLog(log: InsertActivityLog): Promise<ActivityLog>;
  getActivityLog(filters?: { userId?: string; entity?: string; entityId?: string }): Promise<ActivityLog[]>;

  // Units
  getUnit(id: string): Promise<Unit | undefined>;
  getUnitByName(name: string): Promise<Unit | undefined>;
  listUnits(): Promise<Unit[]>;
  createUnit(unit: InsertUnit): Promise<Unit>;
  createUnits(units: InsertUnit[]): Promise<Unit[]>;
  updateUnit(id: string, updates: Partial<InsertUnit>): Promise<Unit | undefined>;
  deleteUnit(id: string): Promise<boolean>;

  // Devices
  getDevice(id: string): Promise<Device | undefined>;
  getDeviceByIdentifier(identifier: string): Promise<Device | undefined>;
  listDevices(): Promise<Device[]>;
  createDevice(device: InsertDevice): Promise<Device>;
  createDevices(devices: InsertDevice[]): Promise<Device[]>;
  updateDevice(id: string, updates: Partial<InsertDevice>): Promise<Device | undefined>;
  deleteDevice(id: string): Promise<boolean>;

  // Zones
  getZone(id: string): Promise<Zone | undefined>;
  getZoneByName(name: string): Promise<Zone | undefined>;
  listZones(): Promise<Zone[]>;
  createZone(zone: InsertZone): Promise<Zone>;
  createZones(zones: InsertZone[]): Promise<Zone[]>;
  updateZone(id: string, updates: Partial<InsertZone>): Promise<Zone | undefined>;
  deleteZone(id: string): Promise<boolean>;

  // Rules
  getRule(id: string): Promise<Rule | undefined>;
  listRules(): Promise<Rule[]>;
  createRule(rule: InsertRule): Promise<Rule>;
  updateRule(id: string, updates: Partial<InsertRule>): Promise<Rule | undefined>;
  deleteRule(id: string): Promise<boolean>;

  // Webhook Endpoints
  getWebhookEndpoint(id: string): Promise<WebhookEndpoint | undefined>;
  listWebhookEndpoints(): Promise<WebhookEndpoint[]>;
  createWebhookEndpoint(endpoint: InsertWebhookEndpoint): Promise<WebhookEndpoint>;
  updateWebhookEndpoint(id: string, updates: Partial<InsertWebhookEndpoint>): Promise<WebhookEndpoint | undefined>;
  deleteWebhookEndpoint(id: string): Promise<boolean>;

  // Notification Templates
  getNotificationTemplate(id: string): Promise<NotificationTemplate | undefined>;
  listNotificationTemplates(): Promise<NotificationTemplate[]>;
  createNotificationTemplate(template: InsertNotificationTemplate): Promise<NotificationTemplate>;
  updateNotificationTemplate(id: string, updates: Partial<InsertNotificationTemplate>): Promise<NotificationTemplate | undefined>;
  deleteNotificationTemplate(id: string): Promise<boolean>;

  // Event Rules
  getEventRule(id: string): Promise<EventRule | undefined>;
  listEventRules(): Promise<EventRule[]>;
  createEventRule(rule: InsertEventRule): Promise<EventRule>;
  updateEventRule(id: string, updates: Partial<InsertEventRule>): Promise<EventRule | undefined>;
  deleteEventRule(id: string): Promise<boolean>;

  // Notifications
  getNotification(id: string): Promise<Notification | undefined>;
  listNotifications(): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotificationByFingerprint(fingerprint: string): Promise<Notification | undefined>;
  updateNotificationDedup(id: string): Promise<Notification | undefined>;

  // Notification State
  getNotificationStates(userId: string, filters?: { unreadOnly?: boolean; archivedOnly?: boolean }): Promise<(NotificationState & { notification: Notification })[]>;
  getNotificationState(notificationId: string, userId: string): Promise<NotificationState | undefined>;
  createNotificationState(state: InsertNotificationState): Promise<NotificationState>;
  markRead(notificationId: string, userId: string): Promise<NotificationState | undefined>;
  markUnread(notificationId: string, userId: string): Promise<NotificationState | undefined>;
  markArchived(notificationId: string, userId: string): Promise<NotificationState | undefined>;
  markUnarchived(notificationId: string, userId: string): Promise<NotificationState | undefined>;
  markAllRead(userId: string): Promise<void>;
  getUnreadCount(userId: string): Promise<number>;

  // Delivery Attempts
  createDeliveryAttempt(attempt: InsertDeliveryAttempt): Promise<DeliveryAttempt>;
  getDeliveryAttempts(notificationId: string): Promise<DeliveryAttempt[]>;

  // Custom Modules
  getCustomModule(id: string): Promise<CustomModule | undefined>;
  listCustomModules(): Promise<CustomModule[]>;
  createCustomModule(module: InsertCustomModule): Promise<CustomModule>;
  updateCustomModule(id: string, updates: Partial<InsertCustomModule>): Promise<CustomModule | undefined>;
  deleteCustomModule(id: string): Promise<boolean>;
  deactivateCustomModule(id: string, inactivatedBy: string): Promise<CustomModule | undefined>;
  activateCustomModule(id: string): Promise<CustomModule | undefined>;
  permanentDeleteCustomModule(id: string): Promise<{ deleted: boolean; counts: { templates: number; records: number; tags: number; permissions: number; accessRules: number } }>;

  // Tag Definitions
  getTagDefinition(id: string): Promise<TagDefinition | undefined>;
  listTagDefinitions(moduleId: string): Promise<TagDefinition[]>;
  createTagDefinition(tag: InsertTagDefinition): Promise<TagDefinition>;
  updateTagDefinition(id: string, updates: Partial<InsertTagDefinition>): Promise<TagDefinition | undefined>;
  deleteTagDefinition(id: string): Promise<boolean>;

  // Module Templates
  getModuleTemplate(id: string): Promise<ModuleTemplate | undefined>;
  listModuleTemplates(moduleId: string): Promise<ModuleTemplate[]>;
  countActiveTemplates(moduleId: string): Promise<number>;
  createModuleTemplate(template: InsertModuleTemplate): Promise<ModuleTemplate>;
  updateModuleTemplate(id: string, updates: Partial<InsertModuleTemplate>): Promise<ModuleTemplate | undefined>;
  deleteModuleTemplate(id: string): Promise<boolean>;
  incrementTemplateUsage(templateId: string): Promise<void>;

  // Module Records
  getModuleRecord(id: string): Promise<ModuleRecord | undefined>;
  listModuleRecords(moduleId: string): Promise<ModuleRecord[]>;
  createModuleRecord(record: InsertModuleRecord): Promise<ModuleRecord>;
  updateModuleRecord(id: string, updates: Partial<InsertModuleRecord>): Promise<ModuleRecord | undefined>;
  deleteModuleRecord(id: string): Promise<boolean>;

  // Profile Module Permissions
  getProfileModulePermissions(profileId: string): Promise<ProfileModulePermission[]>;
  getProfileModulePermission(profileId: string, moduleId: string): Promise<ProfileModulePermission | undefined>;
  upsertProfileModulePermission(data: InsertProfileModulePermission): Promise<ProfileModulePermission>;
  deleteProfileModulePermissions(moduleId: string): Promise<boolean>;

  // Access Rule Module Configs
  getAccessRuleModuleConfigs(accessRuleId: string): Promise<AccessRuleModuleConfig[]>;
  getAccessRuleModuleConfig(accessRuleId: string, moduleId: string): Promise<AccessRuleModuleConfig | undefined>;
  upsertAccessRuleModuleConfig(data: InsertAccessRuleModuleConfig): Promise<AccessRuleModuleConfig>;
  deleteAccessRuleModuleConfigs(moduleId: string): Promise<boolean>;

  // Module Field Definitions
  listModuleFieldDefinitions(moduleId: string): Promise<ModuleFieldDefinition[]>;
  getModuleFieldDefinition(id: string): Promise<ModuleFieldDefinition | undefined>;
  createModuleFieldDefinition(field: InsertModuleFieldDefinition): Promise<ModuleFieldDefinition>;
  updateModuleFieldDefinition(id: string, updates: Partial<InsertModuleFieldDefinition>): Promise<ModuleFieldDefinition | undefined>;
  deleteModuleFieldDefinition(id: string): Promise<boolean>;
  bulkDeleteUnusedFields(moduleId: string): Promise<{ deletedCount: number; deletedFields: string[] }>;
  getFieldUsageSummary(fieldId: string): Promise<{ templates: number; reportTemplates: number; relations: number }>;
  getFieldUsageDetails(fieldId: string): Promise<{ templates: { id: string; name: string }[]; reportTemplates: { id: string; name: string; usageType: string }[] }>;

  // Template Field Refs
  syncTemplateFieldRefs(moduleId: string, templateId: string, fieldKeys: string[]): Promise<void>;

  // Prototype Reset
  resetPrototypeData(): Promise<void>;
}

export class DBStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(schema.users).where(eq(schema.users.id, id)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(schema.users).where(eq(schema.users.email, email)).limit(1);
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(schema.users).values(user).returning();
    return result[0];
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const result = await db
      .update(schema.users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(schema.users.id, id))
      .returning();
    return result[0];
  }

  async deleteUser(id: string): Promise<boolean> {
    const result = await db.delete(schema.users).where(eq(schema.users.id, id)).returning();
    return result.length > 0;
  }

  async listUsers(): Promise<User[]> {
    return await db.select().from(schema.users).orderBy(desc(schema.users.createdAt));
  }

  // Profiles
  async getProfile(id: string): Promise<Profile | undefined> {
    const result = await db.select().from(schema.profiles).where(eq(schema.profiles.id, id)).limit(1);
    return result[0];
  }

  async listProfiles(): Promise<Profile[]> {
    return await db.select().from(schema.profiles).orderBy(schema.profiles.name);
  }

  async createProfile(profile: InsertProfile): Promise<Profile> {
    const result = await db.insert(schema.profiles).values(profile).returning();
    return result[0];
  }

  async updateProfile(id: string, updates: Partial<InsertProfile>): Promise<Profile | undefined> {
    const result = await db
      .update(schema.profiles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(schema.profiles.id, id))
      .returning();
    return result[0];
  }

  async deleteProfile(id: string): Promise<boolean> {
    const result = await db.delete(schema.profiles).where(eq(schema.profiles.id, id)).returning();
    return result.length > 0;
  }

  // Access Scopes
  async getAccessScope(id: string): Promise<AccessScope | undefined> {
    const result = await db.select().from(schema.accessScopes).where(eq(schema.accessScopes.id, id)).limit(1);
    return result[0];
  }

  async listAccessScopes(): Promise<AccessScope[]> {
    return await db.select().from(schema.accessScopes).orderBy(schema.accessScopes.name);
  }

  async createAccessScope(scope: InsertAccessScope): Promise<AccessScope> {
    const result = await db.insert(schema.accessScopes).values(scope).returning();
    return result[0];
  }

  async updateAccessScope(id: string, updates: Partial<InsertAccessScope>): Promise<AccessScope | undefined> {
    const result = await db
      .update(schema.accessScopes)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(schema.accessScopes.id, id))
      .returning();
    return result[0];
  }

  async deleteAccessScope(id: string): Promise<boolean> {
    const result = await db.delete(schema.accessScopes).where(eq(schema.accessScopes.id, id)).returning();
    return result.length > 0;
  }

  // Tickets
  async getTicket(id: number): Promise<Ticket | undefined> {
    const result = await db.select().from(schema.tickets).where(eq(schema.tickets.id, id)).limit(1);
    return result[0];
  }

  async listTickets(filters?: { status?: string; assignedTo?: string; createdBy?: string }): Promise<Ticket[]> {
    let query = db.select().from(schema.tickets);

    if (filters) {
      const conditions = [];
      if (filters.status) conditions.push(eq(schema.tickets.status, filters.status));
      if (filters.assignedTo) conditions.push(eq(schema.tickets.assignedTo, filters.assignedTo));
      if (filters.createdBy) conditions.push(eq(schema.tickets.createdBy, filters.createdBy));

      if (conditions.length > 0) {
        query = query.where(and(...conditions)) as any;
      }
    }

    return await query.orderBy(desc(schema.tickets.createdAt));
  }

  async createTicket(ticket: InsertTicket): Promise<Ticket> {
    const result = await db.insert(schema.tickets).values(ticket).returning();
    return result[0];
  }

  async updateTicket(id: number, updates: Partial<InsertTicket>): Promise<Ticket | undefined> {
    const updateData: any = { ...updates, updatedAt: new Date() };
    
    // Add resolvedAt if status is being changed to resolved or closed
    if (updates.status === 'resolved' || updates.status === 'closed') {
      updateData.resolvedAt = new Date();
    }

    const result = await db
      .update(schema.tickets)
      .set(updateData)
      .where(eq(schema.tickets.id, id))
      .returning();
    return result[0];
  }

  async deleteTicket(id: number): Promise<boolean> {
    const result = await db.delete(schema.tickets).where(eq(schema.tickets.id, id)).returning();
    return result.length > 0;
  }

  // Ticket Messages
  async getTicketMessages(ticketId: number): Promise<TicketMessage[]> {
    return await db
      .select()
      .from(schema.ticketMessages)
      .where(eq(schema.ticketMessages.ticketId, ticketId))
      .orderBy(schema.ticketMessages.createdAt);
  }

  async createTicketMessage(message: InsertTicketMessage): Promise<TicketMessage> {
    const result = await db.insert(schema.ticketMessages).values(message).returning();
    return result[0];
  }

  // Activity Log
  async createActivityLog(log: InsertActivityLog): Promise<ActivityLog> {
    const result = await db.insert(schema.activityLog).values(log).returning();
    return result[0];
  }

  async getActivityLog(filters?: { userId?: string; entity?: string; entityId?: string }): Promise<ActivityLog[]> {
    let query = db.select().from(schema.activityLog);

    if (filters) {
      const conditions = [];
      if (filters.userId) conditions.push(eq(schema.activityLog.userId, filters.userId));
      if (filters.entity) conditions.push(eq(schema.activityLog.entity, filters.entity));
      if (filters.entityId) conditions.push(eq(schema.activityLog.entityId, filters.entityId));

      if (conditions.length > 0) {
        query = query.where(and(...conditions)) as any;
      }
    }

    return await query.orderBy(desc(schema.activityLog.timestamp));
  }

  // Units
  async getUnit(id: string): Promise<Unit | undefined> {
    const result = await db.select().from(schema.units).where(eq(schema.units.id, id)).limit(1);
    return result[0];
  }

  async getUnitByName(name: string): Promise<Unit | undefined> {
    const result = await db.select().from(schema.units).where(eq(schema.units.name, name)).limit(1);
    return result[0];
  }

  async listUnits(): Promise<Unit[]> {
    return await db.select().from(schema.units).orderBy(desc(schema.units.createdAt));
  }

  async createUnit(unit: InsertUnit): Promise<Unit> {
    const result = await db.insert(schema.units).values(unit).returning();
    return result[0];
  }

  async createUnits(units: InsertUnit[]): Promise<Unit[]> {
    if (units.length === 0) return [];
    const result = await db.insert(schema.units).values(units).returning();
    return result;
  }

  async updateUnit(id: string, updates: Partial<InsertUnit>): Promise<Unit | undefined> {
    const result = await db
      .update(schema.units)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(schema.units.id, id))
      .returning();
    return result[0];
  }

  async deleteUnit(id: string): Promise<boolean> {
    const result = await db.delete(schema.units).where(eq(schema.units.id, id)).returning();
    return result.length > 0;
  }

  // Devices
  async getDevice(id: string): Promise<Device | undefined> {
    const result = await db.select().from(schema.devices).where(eq(schema.devices.id, id)).limit(1);
    return result[0];
  }

  async getDeviceByIdentifier(identifier: string): Promise<Device | undefined> {
    const result = await db.select().from(schema.devices).where(eq(schema.devices.identifier, identifier)).limit(1);
    return result[0];
  }

  async listDevices(): Promise<Device[]> {
    return await db.select().from(schema.devices).orderBy(desc(schema.devices.createdAt));
  }

  async createDevice(device: InsertDevice): Promise<Device> {
    const result = await db.insert(schema.devices).values(device).returning();
    return result[0];
  }

  async createDevices(devices: InsertDevice[]): Promise<Device[]> {
    if (devices.length === 0) return [];
    const result = await db.insert(schema.devices).values(devices).returning();
    return result;
  }

  async updateDevice(id: string, updates: Partial<InsertDevice>): Promise<Device | undefined> {
    const result = await db
      .update(schema.devices)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(schema.devices.id, id))
      .returning();
    return result[0];
  }

  async deleteDevice(id: string): Promise<boolean> {
    const result = await db.delete(schema.devices).where(eq(schema.devices.id, id)).returning();
    return result.length > 0;
  }

  // Zones
  async getZone(id: string): Promise<Zone | undefined> {
    const result = await db.select().from(schema.zones).where(eq(schema.zones.id, id)).limit(1);
    return result[0];
  }

  async getZoneByName(name: string): Promise<Zone | undefined> {
    const result = await db.select().from(schema.zones).where(eq(schema.zones.name, name)).limit(1);
    return result[0];
  }

  async listZones(): Promise<Zone[]> {
    return await db.select().from(schema.zones).orderBy(desc(schema.zones.createdAt));
  }

  async createZone(zone: InsertZone): Promise<Zone> {
    const result = await db.insert(schema.zones).values(zone).returning();
    return result[0];
  }

  async createZones(zones: InsertZone[]): Promise<Zone[]> {
    if (zones.length === 0) return [];
    const result = await db.insert(schema.zones).values(zones).returning();
    return result;
  }

  async updateZone(id: string, updates: Partial<InsertZone>): Promise<Zone | undefined> {
    const result = await db
      .update(schema.zones)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(schema.zones.id, id))
      .returning();
    return result[0];
  }

  async deleteZone(id: string): Promise<boolean> {
    const result = await db.delete(schema.zones).where(eq(schema.zones.id, id)).returning();
    return result.length > 0;
  }

  // Rules
  async getRule(id: string): Promise<Rule | undefined> {
    const result = await db.select().from(schema.rules).where(eq(schema.rules.id, id)).limit(1);
    return result[0];
  }

  async listRules(): Promise<Rule[]> {
    return await db.select().from(schema.rules).orderBy(desc(schema.rules.createdAt));
  }

  async createRule(rule: InsertRule): Promise<Rule> {
    const result = await db.insert(schema.rules).values(rule).returning();
    return result[0];
  }

  async updateRule(id: string, updates: Partial<InsertRule>): Promise<Rule | undefined> {
    const result = await db
      .update(schema.rules)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(schema.rules.id, id))
      .returning();
    return result[0];
  }

  async deleteRule(id: string): Promise<boolean> {
    const result = await db.delete(schema.rules).where(eq(schema.rules.id, id)).returning();
    return result.length > 0;
  }

  // Webhook Endpoints
  async getWebhookEndpoint(id: string): Promise<WebhookEndpoint | undefined> {
    const result = await db.select().from(schema.webhookEndpoints).where(eq(schema.webhookEndpoints.id, id)).limit(1);
    return result[0];
  }

  async listWebhookEndpoints(): Promise<WebhookEndpoint[]> {
    return await db.select().from(schema.webhookEndpoints).orderBy(schema.webhookEndpoints.name);
  }

  async createWebhookEndpoint(endpoint: InsertWebhookEndpoint): Promise<WebhookEndpoint> {
    const result = await db.insert(schema.webhookEndpoints).values(endpoint).returning();
    return result[0];
  }

  async updateWebhookEndpoint(id: string, updates: Partial<InsertWebhookEndpoint>): Promise<WebhookEndpoint | undefined> {
    const result = await db.update(schema.webhookEndpoints).set(updates).where(eq(schema.webhookEndpoints.id, id)).returning();
    return result[0];
  }

  async deleteWebhookEndpoint(id: string): Promise<boolean> {
    const result = await db.delete(schema.webhookEndpoints).where(eq(schema.webhookEndpoints.id, id)).returning();
    return result.length > 0;
  }

  // Notification Templates
  async getNotificationTemplate(id: string): Promise<NotificationTemplate | undefined> {
    const result = await db.select().from(schema.notificationTemplates).where(eq(schema.notificationTemplates.id, id)).limit(1);
    return result[0];
  }

  async listNotificationTemplates(): Promise<NotificationTemplate[]> {
    return await db.select().from(schema.notificationTemplates).orderBy(schema.notificationTemplates.name);
  }

  async createNotificationTemplate(template: InsertNotificationTemplate): Promise<NotificationTemplate> {
    const result = await db.insert(schema.notificationTemplates).values(template).returning();
    return result[0];
  }

  async updateNotificationTemplate(id: string, updates: Partial<InsertNotificationTemplate>): Promise<NotificationTemplate | undefined> {
    const result = await db.update(schema.notificationTemplates).set({ ...updates, updatedAt: new Date() }).where(eq(schema.notificationTemplates.id, id)).returning();
    return result[0];
  }

  async deleteNotificationTemplate(id: string): Promise<boolean> {
    const result = await db.delete(schema.notificationTemplates).where(eq(schema.notificationTemplates.id, id)).returning();
    return result.length > 0;
  }

  // Event Rules
  async getEventRule(id: string): Promise<EventRule | undefined> {
    const result = await db.select().from(schema.eventRules).where(eq(schema.eventRules.id, id)).limit(1);
    return result[0];
  }

  async listEventRules(): Promise<EventRule[]> {
    return await db.select().from(schema.eventRules).orderBy(desc(schema.eventRules.createdAt));
  }

  async createEventRule(rule: InsertEventRule): Promise<EventRule> {
    const result = await db.insert(schema.eventRules).values(rule).returning();
    return result[0];
  }

  async updateEventRule(id: string, updates: Partial<InsertEventRule>): Promise<EventRule | undefined> {
    const result = await db.update(schema.eventRules).set({ ...updates, updatedAt: new Date() }).where(eq(schema.eventRules.id, id)).returning();
    return result[0];
  }

  async deleteEventRule(id: string): Promise<boolean> {
    const result = await db.delete(schema.eventRules).where(eq(schema.eventRules.id, id)).returning();
    return result.length > 0;
  }

  // Notifications
  async getNotification(id: string): Promise<Notification | undefined> {
    const result = await db.select().from(schema.notifications).where(eq(schema.notifications.id, id)).limit(1);
    return result[0];
  }

  async listNotifications(): Promise<Notification[]> {
    return await db.select().from(schema.notifications).orderBy(desc(schema.notifications.lastSeenAt));
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const result = await db.insert(schema.notifications).values(notification).returning();
    return result[0];
  }

  async getNotificationByFingerprint(fingerprint: string): Promise<Notification | undefined> {
    const result = await db.select().from(schema.notifications).where(eq(schema.notifications.fingerprint, fingerprint)).limit(1);
    return result[0];
  }

  async updateNotificationDedup(id: string): Promise<Notification | undefined> {
    const result = await db.update(schema.notifications)
      .set({ count: sql`${schema.notifications.count} + 1`, lastSeenAt: new Date() })
      .where(eq(schema.notifications.id, id))
      .returning();
    return result[0];
  }

  // Notification State
  async getNotificationStates(userId: string, filters?: { unreadOnly?: boolean; archivedOnly?: boolean }): Promise<(NotificationState & { notification: Notification })[]> {
    const conditions = [eq(schema.notificationState.userId, userId)];
    if (filters?.unreadOnly) conditions.push(isNull(schema.notificationState.readAt));
    if (filters?.archivedOnly) {
      // show archived
    } else {
      conditions.push(isNull(schema.notificationState.archivedAt));
    }

    const results = await db.select({
      id: schema.notificationState.id,
      notificationId: schema.notificationState.notificationId,
      userId: schema.notificationState.userId,
      readAt: schema.notificationState.readAt,
      archivedAt: schema.notificationState.archivedAt,
      notification: schema.notifications,
    })
    .from(schema.notificationState)
    .innerJoin(schema.notifications, eq(schema.notificationState.notificationId, schema.notifications.id))
    .where(and(...conditions))
    .orderBy(desc(schema.notifications.lastSeenAt));

    return results.map(r => ({
      id: r.id,
      notificationId: r.notificationId,
      userId: r.userId,
      readAt: r.readAt,
      archivedAt: r.archivedAt,
      notification: r.notification,
    }));
  }

  async getNotificationState(notificationId: string, userId: string): Promise<NotificationState | undefined> {
    const result = await db.select().from(schema.notificationState)
      .where(and(eq(schema.notificationState.notificationId, notificationId), eq(schema.notificationState.userId, userId)))
      .limit(1);
    return result[0];
  }

  async createNotificationState(state: InsertNotificationState): Promise<NotificationState> {
    const result = await db.insert(schema.notificationState).values(state).returning();
    return result[0];
  }

  async markRead(notificationId: string, userId: string): Promise<NotificationState | undefined> {
    const result = await db.update(schema.notificationState)
      .set({ readAt: new Date() })
      .where(and(eq(schema.notificationState.notificationId, notificationId), eq(schema.notificationState.userId, userId)))
      .returning();
    return result[0];
  }

  async markUnread(notificationId: string, userId: string): Promise<NotificationState | undefined> {
    const result = await db.update(schema.notificationState)
      .set({ readAt: null })
      .where(and(eq(schema.notificationState.notificationId, notificationId), eq(schema.notificationState.userId, userId)))
      .returning();
    return result[0];
  }

  async markArchived(notificationId: string, userId: string): Promise<NotificationState | undefined> {
    const result = await db.update(schema.notificationState)
      .set({ archivedAt: new Date() })
      .where(and(eq(schema.notificationState.notificationId, notificationId), eq(schema.notificationState.userId, userId)))
      .returning();
    return result[0];
  }

  async markUnarchived(notificationId: string, userId: string): Promise<NotificationState | undefined> {
    const result = await db.update(schema.notificationState)
      .set({ archivedAt: null })
      .where(and(eq(schema.notificationState.notificationId, notificationId), eq(schema.notificationState.userId, userId)))
      .returning();
    return result[0];
  }

  async markAllRead(userId: string): Promise<void> {
    await db.update(schema.notificationState)
      .set({ readAt: new Date() })
      .where(and(eq(schema.notificationState.userId, userId), isNull(schema.notificationState.readAt)));
  }

  async getUnreadCount(userId: string): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)::int` })
      .from(schema.notificationState)
      .innerJoin(schema.notifications, eq(schema.notificationState.notificationId, schema.notifications.id))
      .where(and(
        eq(schema.notificationState.userId, userId),
        isNull(schema.notificationState.readAt),
        isNull(schema.notificationState.archivedAt)
      ));
    return result[0]?.count ?? 0;
  }

  // Delivery Attempts
  async createDeliveryAttempt(attempt: InsertDeliveryAttempt): Promise<DeliveryAttempt> {
    const result = await db.insert(schema.deliveryAttempts).values(attempt).returning();
    return result[0];
  }

  async getDeliveryAttempts(notificationId: string): Promise<DeliveryAttempt[]> {
    return await db.select().from(schema.deliveryAttempts)
      .where(eq(schema.deliveryAttempts.notificationId, notificationId))
      .orderBy(desc(schema.deliveryAttempts.createdAt));
  }

  // Custom Modules
  async getCustomModule(id: string): Promise<CustomModule | undefined> {
    const result = await db.select().from(schema.customModules).where(eq(schema.customModules.id, id)).limit(1);
    return result[0];
  }

  async listCustomModules(): Promise<CustomModule[]> {
    return await db.select().from(schema.customModules).orderBy(desc(schema.customModules.createdAt));
  }

  async createCustomModule(module: InsertCustomModule): Promise<CustomModule> {
    const result = await db.insert(schema.customModules).values(module).returning();
    return result[0];
  }

  async updateCustomModule(id: string, updates: Partial<InsertCustomModule>): Promise<CustomModule | undefined> {
    const result = await db.update(schema.customModules).set({ ...updates, updatedAt: new Date() }).where(eq(schema.customModules.id, id)).returning();
    return result[0];
  }

  async deleteCustomModule(id: string): Promise<boolean> {
    const result = await db.delete(schema.customModules).where(eq(schema.customModules.id, id)).returning();
    return result.length > 0;
  }

  async deactivateCustomModule(id: string, inactivatedBy: string): Promise<CustomModule | undefined> {
    const result = await db.update(schema.customModules)
      .set({ status: 'INACTIVE', active: false, inactivatedAt: new Date(), inactivatedBy, updatedAt: new Date() })
      .where(eq(schema.customModules.id, id))
      .returning();
    return result[0];
  }

  async activateCustomModule(id: string): Promise<CustomModule | undefined> {
    const result = await db.update(schema.customModules)
      .set({ status: 'ACTIVE', active: true, inactivatedAt: null, inactivatedBy: null, updatedAt: new Date() })
      .where(eq(schema.customModules.id, id))
      .returning();
    return result[0];
  }

  async permanentDeleteCustomModule(id: string): Promise<{ deleted: boolean; counts: { templates: number; records: number; tags: number; permissions: number; accessRules: number } }> {
    const records = await db.delete(schema.moduleRecords).where(eq(schema.moduleRecords.moduleId, id)).returning();
    const templates = await db.delete(schema.moduleTemplates).where(eq(schema.moduleTemplates.moduleId, id)).returning();
    const tags = await db.delete(schema.tagDefinitions).where(eq(schema.tagDefinitions.moduleId, id)).returning();
    const permissions = await db.delete(schema.profileModulePermissions).where(eq(schema.profileModulePermissions.moduleId, id)).returning();
    const accessRules = await db.delete(schema.accessRuleModuleConfigs).where(eq(schema.accessRuleModuleConfigs.moduleId, id)).returning();
    const moduleResult = await db.delete(schema.customModules).where(eq(schema.customModules.id, id)).returning();
    return {
      deleted: moduleResult.length > 0,
      counts: {
        templates: templates.length,
        records: records.length,
        tags: tags.length,
        permissions: permissions.length,
        accessRules: accessRules.length,
      }
    };
  }

  // Tag Definitions
  async getTagDefinition(id: string): Promise<TagDefinition | undefined> {
    const result = await db.select().from(schema.tagDefinitions).where(eq(schema.tagDefinitions.id, id)).limit(1);
    return result[0];
  }

  async listTagDefinitions(moduleId: string): Promise<TagDefinition[]> {
    return await db.select().from(schema.tagDefinitions).where(eq(schema.tagDefinitions.moduleId, moduleId)).orderBy(schema.tagDefinitions.name);
  }

  async createTagDefinition(tag: InsertTagDefinition): Promise<TagDefinition> {
    const result = await db.insert(schema.tagDefinitions).values(tag).returning();
    return result[0];
  }

  async updateTagDefinition(id: string, updates: Partial<InsertTagDefinition>): Promise<TagDefinition | undefined> {
    const result = await db.update(schema.tagDefinitions).set(updates).where(eq(schema.tagDefinitions.id, id)).returning();
    return result[0];
  }

  async deleteTagDefinition(id: string): Promise<boolean> {
    const result = await db.delete(schema.tagDefinitions).where(eq(schema.tagDefinitions.id, id)).returning();
    return result.length > 0;
  }

  // Module Templates
  async getModuleTemplate(id: string): Promise<ModuleTemplate | undefined> {
    const result = await db.select().from(schema.moduleTemplates).where(eq(schema.moduleTemplates.id, id)).limit(1);
    return result[0];
  }

  async listModuleTemplates(moduleId: string): Promise<ModuleTemplate[]> {
    return await db.select().from(schema.moduleTemplates).where(eq(schema.moduleTemplates.moduleId, moduleId)).orderBy(desc(schema.moduleTemplates.createdAt));
  }

  async countActiveTemplates(moduleId: string): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)::int` }).from(schema.moduleTemplates).where(and(eq(schema.moduleTemplates.moduleId, moduleId), eq(schema.moduleTemplates.isActive, true)));
    return result[0]?.count ?? 0;
  }

  async createModuleTemplate(template: InsertModuleTemplate): Promise<ModuleTemplate> {
    const result = await db.insert(schema.moduleTemplates).values(template).returning();
    return result[0];
  }

  async updateModuleTemplate(id: string, updates: Partial<InsertModuleTemplate>): Promise<ModuleTemplate | undefined> {
    const result = await db.update(schema.moduleTemplates).set({ ...updates, updatedAt: new Date() }).where(eq(schema.moduleTemplates.id, id)).returning();
    return result[0];
  }

  async deleteModuleTemplate(id: string): Promise<boolean> {
    const result = await db.delete(schema.moduleTemplates).where(eq(schema.moduleTemplates.id, id)).returning();
    return result.length > 0;
  }

  async incrementTemplateUsage(templateId: string): Promise<void> {
    await db.update(schema.moduleTemplates).set({
      recordsCreatedCount: sql`${schema.moduleTemplates.recordsCreatedCount} + 1`,
      lastUsedAt: new Date(),
    }).where(eq(schema.moduleTemplates.id, templateId));
  }

  // Module Records
  async getModuleRecord(id: string): Promise<ModuleRecord | undefined> {
    const result = await db.select().from(schema.moduleRecords).where(eq(schema.moduleRecords.id, id)).limit(1);
    return result[0];
  }

  async listModuleRecords(moduleId: string): Promise<ModuleRecord[]> {
    return await db.select().from(schema.moduleRecords).where(eq(schema.moduleRecords.moduleId, moduleId)).orderBy(desc(schema.moduleRecords.createdAt));
  }

  async createModuleRecord(record: InsertModuleRecord): Promise<ModuleRecord> {
    const result = await db.insert(schema.moduleRecords).values(record).returning();
    return result[0];
  }

  async updateModuleRecord(id: string, updates: Partial<InsertModuleRecord>): Promise<ModuleRecord | undefined> {
    const result = await db.update(schema.moduleRecords).set({ ...updates, updatedAt: new Date() }).where(eq(schema.moduleRecords.id, id)).returning();
    return result[0];
  }

  async deleteModuleRecord(id: string): Promise<boolean> {
    const result = await db.delete(schema.moduleRecords).where(eq(schema.moduleRecords.id, id)).returning();
    return result.length > 0;
  }

  // Profile Module Permissions
  async getProfileModulePermissions(profileId: string): Promise<ProfileModulePermission[]> {
    return await db.select().from(schema.profileModulePermissions).where(eq(schema.profileModulePermissions.profileId, profileId));
  }

  async getProfileModulePermission(profileId: string, moduleId: string): Promise<ProfileModulePermission | undefined> {
    const result = await db.select().from(schema.profileModulePermissions)
      .where(and(eq(schema.profileModulePermissions.profileId, profileId), eq(schema.profileModulePermissions.moduleId, moduleId)))
      .limit(1);
    return result[0];
  }

  async upsertProfileModulePermission(data: InsertProfileModulePermission): Promise<ProfileModulePermission> {
    const existing = await this.getProfileModulePermission(data.profileId, data.moduleId);
    if (existing) {
      const result = await db.update(schema.profileModulePermissions)
        .set(data)
        .where(eq(schema.profileModulePermissions.id, existing.id))
        .returning();
      return result[0];
    }
    const result = await db.insert(schema.profileModulePermissions).values(data).returning();
    return result[0];
  }

  async deleteProfileModulePermissions(moduleId: string): Promise<boolean> {
    const result = await db.delete(schema.profileModulePermissions).where(eq(schema.profileModulePermissions.moduleId, moduleId)).returning();
    return result.length > 0;
  }

  // Access Rule Module Configs
  async getAccessRuleModuleConfigs(accessRuleId: string): Promise<AccessRuleModuleConfig[]> {
    return await db.select().from(schema.accessRuleModuleConfigs).where(eq(schema.accessRuleModuleConfigs.accessRuleId, accessRuleId));
  }

  async getAccessRuleModuleConfig(accessRuleId: string, moduleId: string): Promise<AccessRuleModuleConfig | undefined> {
    const result = await db.select().from(schema.accessRuleModuleConfigs)
      .where(and(eq(schema.accessRuleModuleConfigs.accessRuleId, accessRuleId), eq(schema.accessRuleModuleConfigs.moduleId, moduleId)))
      .limit(1);
    return result[0];
  }

  async upsertAccessRuleModuleConfig(data: InsertAccessRuleModuleConfig): Promise<AccessRuleModuleConfig> {
    const existing = await this.getAccessRuleModuleConfig(data.accessRuleId, data.moduleId);
    if (existing) {
      const result = await db.update(schema.accessRuleModuleConfigs)
        .set(data)
        .where(eq(schema.accessRuleModuleConfigs.id, existing.id))
        .returning();
      return result[0];
    }
    const result = await db.insert(schema.accessRuleModuleConfigs).values(data).returning();
    return result[0];
  }

  async deleteAccessRuleModuleConfigs(moduleId: string): Promise<boolean> {
    const result = await db.delete(schema.accessRuleModuleConfigs).where(eq(schema.accessRuleModuleConfigs.moduleId, moduleId)).returning();
    return result.length > 0;
  }

  // Module Field Definitions
  async listModuleFieldDefinitions(moduleId: string): Promise<ModuleFieldDefinition[]> {
    return await db.select().from(schema.moduleFieldDefinitions)
      .where(eq(schema.moduleFieldDefinitions.moduleId, moduleId))
      .orderBy(schema.moduleFieldDefinitions.label);
  }

  async getModuleFieldDefinition(id: string): Promise<ModuleFieldDefinition | undefined> {
    const result = await db.select().from(schema.moduleFieldDefinitions)
      .where(eq(schema.moduleFieldDefinitions.id, id)).limit(1);
    return result[0];
  }

  async createModuleFieldDefinition(field: InsertModuleFieldDefinition): Promise<ModuleFieldDefinition> {
    const result = await db.insert(schema.moduleFieldDefinitions).values(field).returning();
    return result[0];
  }

  async updateModuleFieldDefinition(id: string, updates: Partial<InsertModuleFieldDefinition>): Promise<ModuleFieldDefinition | undefined> {
    const result = await db.update(schema.moduleFieldDefinitions).set(updates)
      .where(eq(schema.moduleFieldDefinitions.id, id)).returning();
    return result[0];
  }

  async deleteModuleFieldDefinition(id: string): Promise<boolean> {
    await db.delete(schema.templateFieldRefs).where(eq(schema.templateFieldRefs.fieldDefinitionId, id));
    await db.delete(schema.reportTemplateFieldRefs).where(eq(schema.reportTemplateFieldRefs.fieldDefinitionId, id));
    const result = await db.delete(schema.moduleFieldDefinitions).where(eq(schema.moduleFieldDefinitions.id, id)).returning();
    return result.length > 0;
  }

  async bulkDeleteUnusedFields(moduleId: string): Promise<{ deletedCount: number; deletedFields: string[] }> {
    const allFields = await this.listModuleFieldDefinitions(moduleId);
    const deletedFields: string[] = [];
    for (const field of allFields) {
      if (field.isSystem) continue;
      const usage = await this.getFieldUsageSummary(field.id);
      if (usage.templates === 0 && usage.reportTemplates === 0 && usage.relations === 0) {
        await this.deleteModuleFieldDefinition(field.id);
        deletedFields.push(field.label);
      }
    }
    return { deletedCount: deletedFields.length, deletedFields };
  }

  async getFieldUsageSummary(fieldId: string): Promise<{ templates: number; reportTemplates: number; relations: number }> {
    const templateRefs = await db.select().from(schema.templateFieldRefs)
      .where(eq(schema.templateFieldRefs.fieldDefinitionId, fieldId));
    const reportRefs = await db.select().from(schema.reportTemplateFieldRefs)
      .where(eq(schema.reportTemplateFieldRefs.fieldDefinitionId, fieldId));
    return {
      templates: templateRefs.length,
      reportTemplates: reportRefs.length,
      relations: 0,
    };
  }

  async getFieldUsageDetails(fieldId: string): Promise<{ templates: { id: string; name: string }[]; reportTemplates: { id: string; name: string; usageType: string }[] }> {
    const templateRefs = await db.select().from(schema.templateFieldRefs)
      .where(eq(schema.templateFieldRefs.fieldDefinitionId, fieldId));

    const templates: { id: string; name: string }[] = [];
    const seenTemplates = new Set<string>();
    for (const ref of templateRefs) {
      if (!seenTemplates.has(ref.templateId)) {
        seenTemplates.add(ref.templateId);
        const tmpl = await db.select().from(schema.moduleTemplates)
          .where(eq(schema.moduleTemplates.id, ref.templateId)).limit(1);
        if (tmpl[0]) templates.push({ id: tmpl[0].id, name: tmpl[0].name });
      }
    }

    const reportRefs = await db.select().from(schema.reportTemplateFieldRefs)
      .where(eq(schema.reportTemplateFieldRefs.fieldDefinitionId, fieldId));

    const reportTemplates = reportRefs.map(r => ({
      id: r.reportTemplateId,
      name: r.reportTemplateId,
      usageType: r.usageType,
    }));

    return { templates, reportTemplates };
  }

  async syncTemplateFieldRefs(moduleId: string, templateId: string, fieldKeys: string[]): Promise<void> {
    await db.delete(schema.templateFieldRefs).where(
      and(
        eq(schema.templateFieldRefs.moduleId, moduleId),
        eq(schema.templateFieldRefs.templateId, templateId),
      )
    );

    if (fieldKeys.length === 0) return;

    const fieldDefs = await db.select().from(schema.moduleFieldDefinitions)
      .where(eq(schema.moduleFieldDefinitions.moduleId, moduleId));

    const keyToId = new Map(fieldDefs.map(f => [f.key, f.id]));

    const refsToInsert = fieldKeys
      .filter(k => keyToId.has(k))
      .map(k => ({
        moduleId,
        templateId,
        fieldDefinitionId: keyToId.get(k)!,
        fieldKey: k,
      }));

    if (refsToInsert.length > 0) {
      await db.insert(schema.templateFieldRefs).values(refsToInsert);
    }
  }

  // Prototype Reset
  async resetPrototypeData(): Promise<void> {
    await db.delete(schema.reportTemplateFieldRefs);
    await db.delete(schema.templateFieldRefs);
    await db.delete(schema.moduleFieldDefinitions);
    await db.delete(schema.accessRuleModuleConfigs);
    await db.delete(schema.profileModulePermissions);
    await db.delete(schema.moduleRecords);
    await db.delete(schema.moduleTemplates);
    await db.delete(schema.tagDefinitions);
    await db.delete(schema.customModules);
    await db.delete(schema.deliveryAttempts);
    await db.delete(schema.notificationState);
    await db.delete(schema.notifications);
    await db.delete(schema.eventRules);
    await db.delete(schema.notificationTemplates);
    await db.delete(schema.webhookEndpoints);
    await db.delete(schema.rules);
    await db.delete(schema.zones);
    await db.delete(schema.devices);
    await db.delete(schema.units);
    await db.delete(schema.ticketMessages);
    await db.delete(schema.tickets);
    await db.delete(schema.activityLog);
  }
}

export const storage = new DBStorage();
