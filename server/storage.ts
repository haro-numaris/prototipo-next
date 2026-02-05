import { eq, and, desc } from "drizzle-orm";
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

  // Prototype Reset
  async resetPrototypeData(): Promise<void> {
    await db.delete(schema.zones);
    await db.delete(schema.devices);
    await db.delete(schema.units);
    await db.delete(schema.ticketMessages);
    await db.delete(schema.tickets);
    await db.delete(schema.activityLog);
  }
}

export const storage = new DBStorage();
