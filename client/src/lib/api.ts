// API client for backend services

const API_BASE = '/api';

async function fetchAPI(url: string, options?: RequestInit) {
  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    credentials: 'include', // Important for session cookies
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    const err = new Error(error.message || `HTTP ${response.status}`) as Error & { code?: string; status?: number };
    err.code = error.code;
    err.status = response.status;
    throw err;
  }

  return response.json();
}

// Auth API
export const authAPI = {
  async login(email: string, password: string) {
    return fetchAPI('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  async register(userData: any) {
    return fetchAPI('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  async logout() {
    return fetchAPI('/auth/logout', {
      method: 'POST',
    });
  },

  async getCurrentUser() {
    return fetchAPI('/auth/me');
  },
};

// Users API
export const usersAPI = {
  async list() {
    return fetchAPI('/users');
  },

  async get(id: string) {
    return fetchAPI(`/users/${id}`);
  },

  async create(userData: any) {
    return fetchAPI('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  async update(id: string, updates: any) {
    return fetchAPI(`/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  async delete(id: string) {
    return fetchAPI(`/users/${id}`, {
      method: 'DELETE',
    });
  },
};

// Profiles API
export const profilesAPI = {
  async list() {
    return fetchAPI('/profiles');
  },

  async get(id: string) {
    return fetchAPI(`/profiles/${id}`);
  },

  async create(profileData: any) {
    return fetchAPI('/profiles', {
      method: 'POST',
      body: JSON.stringify(profileData),
    });
  },

  async update(id: string, updates: any) {
    return fetchAPI(`/profiles/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  async delete(id: string) {
    return fetchAPI(`/profiles/${id}`, {
      method: 'DELETE',
    });
  },
};

// Access Scopes API
export const accessScopesAPI = {
  async list() {
    return fetchAPI('/access-scopes');
  },

  async get(id: string) {
    return fetchAPI(`/access-scopes/${id}`);
  },

  async create(scopeData: any) {
    return fetchAPI('/access-scopes', {
      method: 'POST',
      body: JSON.stringify(scopeData),
    });
  },

  async update(id: string, updates: any) {
    return fetchAPI(`/access-scopes/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  async delete(id: string) {
    return fetchAPI(`/access-scopes/${id}`, {
      method: 'DELETE',
    });
  },
};

// Tickets API
export const ticketsAPI = {
  async list(filters?: { status?: string; assignedTo?: string; createdBy?: string }) {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.assignedTo) params.append('assignedTo', filters.assignedTo);
    if (filters?.createdBy) params.append('createdBy', filters.createdBy);
    
    const query = params.toString();
    return fetchAPI(`/tickets${query ? `?${query}` : ''}`);
  },

  async get(id: number) {
    return fetchAPI(`/tickets/${id}`);
  },

  async create(ticketData: any) {
    return fetchAPI('/tickets', {
      method: 'POST',
      body: JSON.stringify(ticketData),
    });
  },

  async update(id: number, updates: any) {
    return fetchAPI(`/tickets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  },

  async delete(id: number) {
    return fetchAPI(`/tickets/${id}`, {
      method: 'DELETE',
    });
  },

  async getMessages(id: number) {
    return fetchAPI(`/tickets/${id}/messages`);
  },

  async createMessage(id: number, message: string, isInternal: boolean = false) {
    return fetchAPI(`/tickets/${id}/messages`, {
      method: 'POST',
      body: JSON.stringify({ message, isInternal }),
    });
  },
};

// Custom Modules API
export const customModulesAPI = {
  async list() {
    return fetchAPI('/custom-modules');
  },
  async get(id: string) {
    return fetchAPI(`/custom-modules/${id}`);
  },
  async create(data: any) {
    return fetchAPI('/custom-modules', { method: 'POST', body: JSON.stringify(data) });
  },
  async update(id: string, updates: any) {
    return fetchAPI(`/custom-modules/${id}`, { method: 'PATCH', body: JSON.stringify(updates) });
  },
  async delete(id: string) {
    return fetchAPI(`/custom-modules/${id}`, { method: 'DELETE' });
  },
  async deactivate(id: string) {
    return fetchAPI(`/custom-modules/${id}/deactivate`, { method: 'POST' });
  },
  async activate(id: string) {
    return fetchAPI(`/custom-modules/${id}/activate`, { method: 'POST' });
  },
  async permanentDelete(id: string) {
    return fetchAPI(`/custom-modules/${id}/permanent`, { method: 'DELETE' });
  },
  async getStats() {
    return fetchAPI('/custom-modules/stats');
  },
  async listTags(moduleId: string) {
    return fetchAPI(`/custom-modules/${moduleId}/tags`);
  },
  async createTag(moduleId: string, data: any) {
    return fetchAPI(`/custom-modules/${moduleId}/tags`, { method: 'POST', body: JSON.stringify(data) });
  },
  async updateTag(id: string, updates: any) {
    return fetchAPI(`/tags/${id}`, { method: 'PATCH', body: JSON.stringify(updates) });
  },
  async deleteTag(id: string) {
    return fetchAPI(`/tags/${id}`, { method: 'DELETE' });
  },
  async listTemplates(moduleId: string) {
    return fetchAPI(`/custom-modules/${moduleId}/templates`);
  },
  async getTemplate(id: string) {
    return fetchAPI(`/templates/${id}`);
  },
  async createTemplate(moduleId: string, data: any) {
    return fetchAPI(`/custom-modules/${moduleId}/templates`, { method: 'POST', body: JSON.stringify(data) });
  },
  async updateTemplate(id: string, updates: any) {
    return fetchAPI(`/templates/${id}`, { method: 'PATCH', body: JSON.stringify(updates) });
  },
  async deleteTemplate(id: string) {
    return fetchAPI(`/templates/${id}`, { method: 'DELETE' });
  },
  async listRecords(moduleId: string) {
    return fetchAPI(`/custom-modules/${moduleId}/records`);
  },
  async getRecord(id: string) {
    return fetchAPI(`/records/${id}`);
  },
  async createRecord(moduleId: string, data: any) {
    return fetchAPI(`/custom-modules/${moduleId}/records`, { method: 'POST', body: JSON.stringify(data) });
  },
  async updateRecord(id: string, updates: any) {
    return fetchAPI(`/records/${id}`, { method: 'PATCH', body: JSON.stringify(updates) });
  },
  async deleteRecord(id: string) {
    return fetchAPI(`/records/${id}`, { method: 'DELETE' });
  },
  async getProfileModulePermissions(profileId: string) {
    return fetchAPI(`/profile-module-permissions/${profileId}`);
  },
  async upsertProfileModulePermission(data: any) {
    return fetchAPI('/profile-module-permissions', { method: 'PUT', body: JSON.stringify(data) });
  },
  async getAccessRuleModuleConfigs(accessRuleId: string) {
    return fetchAPI(`/access-rule-module-configs/${accessRuleId}`);
  },
  async upsertAccessRuleModuleConfig(data: any) {
    return fetchAPI('/access-rule-module-configs', { method: 'PUT', body: JSON.stringify(data) });
  },
};

// Activity Log API
export const activityLogAPI = {
  async list(filters?: { userId?: string; entity?: string; entityId?: string }) {
    const params = new URLSearchParams();
    if (filters?.userId) params.append('userId', filters.userId);
    if (filters?.entity) params.append('entity', filters.entity);
    if (filters?.entityId) params.append('entityId', filters.entityId);
    
    const query = params.toString();
    return fetchAPI(`/activity-log${query ? `?${query}` : ''}`);
  },
};
