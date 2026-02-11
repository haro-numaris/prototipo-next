import { create } from 'zustand';

interface NotificationData {
  id: string;
  type: string;
  subtype: string;
  severity: string;
  title: string;
  body: string;
  metadata: any;
  context: any;
  fingerprint: string | null;
  count: number;
  firstSeenAt: string;
  lastSeenAt: string;
  createdAt: string;
}

interface NotificationStateItem {
  id: number;
  notificationId: string;
  userId: string;
  readAt: string | null;
  archivedAt: string | null;
  notification: NotificationData;
}

interface NotificationTemplate {
  id: string;
  channel: string;
  name: string;
  appliesTo: string;
  subject: string | null;
  body: string;
  payloadTemplate: string | null;
  fromName: string | null;
  fromEmail: string | null;
  subjectTemplate: string | null;
  bodyTemplate: string | null;
  createdAt: string;
}

interface EventRule {
  id: string;
  name: string;
  description: string | null;
  module: string;
  conditionType: string;
  conditionConfig: any;
  severity: string;
  enabled: boolean;
  notificationActions: any;
  createdAt: string;
  updatedAt: string;
}

interface WebhookEndpoint {
  id: string;
  name: string;
  url: string;
  secret: string | null;
  enabled: boolean;
  createdAt: string;
}

interface NotificationsStore {
  notifications: NotificationStateItem[];
  allNotifications: NotificationStateItem[];
  unreadCount: number;
  isLoading: boolean;
  templates: NotificationTemplate[];
  eventRules: EventRule[];
  webhookEndpoints: WebhookEndpoint[];

  fetchNotifications: (userId: string) => Promise<void>;
  fetchAllNotifications: () => Promise<void>;
  fetchUnreadCount: (userId: string) => Promise<void>;
  markRead: (notificationId: string, userId: string) => Promise<void>;
  markUnread: (notificationId: string, userId: string) => Promise<void>;
  markArchived: (notificationId: string, userId: string) => Promise<void>;
  markAllRead: (userId: string) => Promise<void>;

  fetchTemplates: () => Promise<void>;
  createTemplate: (data: Partial<NotificationTemplate>) => Promise<void>;
  updateTemplate: (id: string, data: Partial<NotificationTemplate>) => Promise<void>;
  deleteTemplate: (id: string) => Promise<void>;

  fetchEventRules: () => Promise<void>;
  createEventRule: (data: Partial<EventRule>) => Promise<void>;
  updateEventRule: (id: string, data: Partial<EventRule>) => Promise<void>;
  deleteEventRule: (id: string) => Promise<void>;
  fireEventRule: (id: string) => Promise<void>;

  fetchWebhookEndpoints: () => Promise<void>;
  createWebhookEndpoint: (data: Partial<WebhookEndpoint>) => Promise<void>;
  updateWebhookEndpoint: (id: string, data: Partial<WebhookEndpoint>) => Promise<void>;
  deleteWebhookEndpoint: (id: string) => Promise<void>;
}

export const useNotificationsStore = create<NotificationsStore>((set, get) => ({
  notifications: [],
  allNotifications: [],
  unreadCount: 0,
  isLoading: false,
  templates: [],
  eventRules: [],
  webhookEndpoints: [],

  fetchNotifications: async (userId: string) => {
    set({ isLoading: true });
    try {
      const response = await fetch(`/api/notifications/user/${userId}`, { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        set({ notifications: data });
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  fetchAllNotifications: async () => {
    set({ isLoading: true });
    try {
      const response = await fetch('/api/notifications', { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        const mapped: NotificationStateItem[] = data.map((n: any) => ({
          id: n.id,
          notificationId: n.id,
          userId: '',
          readAt: null,
          archivedAt: null,
          notification: n,
        }));
        set({ allNotifications: mapped });
      }
    } catch (error) {
      console.error('Error fetching all notifications:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  fetchUnreadCount: async (userId: string) => {
    try {
      const response = await fetch(`/api/notifications/user/${userId}/unread-count`, { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        set({ unreadCount: data.count });
      }
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  },

  markRead: async (notificationId: string, userId: string) => {
    const current = get().notifications.find(n => n.notificationId === notificationId);
    const wasUnread = current && current.readAt === null;
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.notificationId === notificationId ? { ...n, readAt: new Date().toISOString() } : n
      ),
      unreadCount: wasUnread ? Math.max(0, state.unreadCount - 1) : state.unreadCount,
    }));
    try {
      await fetch(`/api/notifications/${notificationId}/read`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId }),
      });
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  },

  markUnread: async (notificationId: string, userId: string) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.notificationId === notificationId ? { ...n, readAt: null } : n
      ),
      unreadCount: state.unreadCount + 1,
    }));
    try {
      await fetch(`/api/notifications/${notificationId}/unread`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId }),
      });
    } catch (error) {
      console.error('Error marking notification as unread:', error);
    }
  },

  markArchived: async (notificationId: string, userId: string) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.notificationId === notificationId ? { ...n, archivedAt: new Date().toISOString() } : n
      ),
    }));
    try {
      await fetch(`/api/notifications/${notificationId}/archive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId }),
      });
    } catch (error) {
      console.error('Error archiving notification:', error);
    }
  },

  markAllRead: async (userId: string) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        !n.readAt ? { ...n, readAt: new Date().toISOString() } : n
      ),
      unreadCount: 0,
    }));
    try {
      await fetch('/api/notifications/mark-all-read', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId }),
      });
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  },

  fetchTemplates: async () => {
    try {
      const response = await fetch('/api/notification-templates', { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        set({ templates: data });
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
    }
  },

  createTemplate: async (data) => {
    try {
      const response = await fetch('/api/notification-templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      if (response.ok) {
        const saved = await response.json();
        set((state) => ({ templates: [...state.templates, saved] }));
      }
    } catch (error) {
      console.error('Error creating template:', error);
    }
  },

  updateTemplate: async (id, data) => {
    set((state) => ({
      templates: state.templates.map((t) => (t.id === id ? { ...t, ...data } : t)),
    }));
    try {
      await fetch(`/api/notification-templates/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
    } catch (error) {
      console.error('Error updating template:', error);
    }
  },

  deleteTemplate: async (id) => {
    set((state) => ({
      templates: state.templates.filter((t) => t.id !== id),
    }));
    try {
      await fetch(`/api/notification-templates/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Error deleting template:', error);
    }
  },

  fetchEventRules: async () => {
    try {
      const response = await fetch('/api/event-rules', { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        set({ eventRules: data });
      }
    } catch (error) {
      console.error('Error fetching event rules:', error);
    }
  },

  createEventRule: async (data) => {
    try {
      const response = await fetch('/api/event-rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      if (response.ok) {
        const saved = await response.json();
        set((state) => ({ eventRules: [...state.eventRules, saved] }));
      }
    } catch (error) {
      console.error('Error creating event rule:', error);
    }
  },

  updateEventRule: async (id, data) => {
    set((state) => ({
      eventRules: state.eventRules.map((r) => (r.id === id ? { ...r, ...data } : r)),
    }));
    try {
      await fetch(`/api/event-rules/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
    } catch (error) {
      console.error('Error updating event rule:', error);
    }
  },

  deleteEventRule: async (id) => {
    set((state) => ({
      eventRules: state.eventRules.filter((r) => r.id !== id),
    }));
    try {
      await fetch(`/api/event-rules/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Error deleting event rule:', error);
    }
  },

  fireEventRule: async (id) => {
    try {
      await fetch(`/api/event-rules/${id}/fire`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Error firing event rule:', error);
    }
  },

  fetchWebhookEndpoints: async () => {
    try {
      const response = await fetch('/api/webhook-endpoints', { credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        set({ webhookEndpoints: data });
      }
    } catch (error) {
      console.error('Error fetching webhook endpoints:', error);
    }
  },

  createWebhookEndpoint: async (data) => {
    try {
      const response = await fetch('/api/webhook-endpoints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      if (response.ok) {
        const saved = await response.json();
        set((state) => ({ webhookEndpoints: [...state.webhookEndpoints, saved] }));
      }
    } catch (error) {
      console.error('Error creating webhook endpoint:', error);
    }
  },

  updateWebhookEndpoint: async (id, data) => {
    set((state) => ({
      webhookEndpoints: state.webhookEndpoints.map((w) => (w.id === id ? { ...w, ...data } : w)),
    }));
    try {
      await fetch(`/api/webhook-endpoints/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(data),
      });
    } catch (error) {
      console.error('Error updating webhook endpoint:', error);
    }
  },

  deleteWebhookEndpoint: async (id) => {
    set((state) => ({
      webhookEndpoints: state.webhookEndpoints.filter((w) => w.id !== id),
    }));
    try {
      await fetch(`/api/webhook-endpoints/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Error deleting webhook endpoint:', error);
    }
  },
}));

export function hasAccessToContext(
  userScopes: Array<{ strategy: string; tags: string[] }>,
  contextTags: string[]
): boolean {
  if (userScopes.length === 0) return true;

  return userScopes.every((scope) => {
    if (scope.strategy === 'inclusion') {
      return contextTags.some((tag) => scope.tags.includes(tag));
    }
    if (scope.strategy === 'exclusion') {
      return !contextTags.some((tag) => scope.tags.includes(tag));
    }
    return true;
  });
}
