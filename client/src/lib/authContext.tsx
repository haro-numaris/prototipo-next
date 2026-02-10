import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';

export interface CurrentUser {
  id: string;
  dbUserId: string | null;
  name: string;
  profileId: string;
  isAdmin: boolean;
  permissions: {
    users: {
      edit: boolean;
      assign_admin: boolean;
    };
    notifications: {
      manage_templates: boolean;
    };
  };
}

export const PERSONAS: Record<string, CurrentUser> = {
  admin: {
    id: 'user-1',
    dbUserId: null,
    name: 'Juan Pérez (Admin)',
    profileId: 'sys-admin',
    isAdmin: true,
    permissions: { users: { edit: true, assign_admin: true }, notifications: { manage_templates: true } }
  },
  operator_editor: {
    id: 'user-6',
    dbUserId: null,
    name: 'Elena Sánchez (Editor)',
    profileId: 'sys-config',
    isAdmin: false,
    permissions: { users: { edit: true, assign_admin: false }, notifications: { manage_templates: true } }
  },
  viewer: {
    id: 'user-13',
    dbUserId: null,
    name: 'Pedro Gutierrez (Viewer)',
    profileId: 'sys-operator',
    isAdmin: false,
    permissions: { users: { edit: false, assign_admin: false }, notifications: { manage_templates: false } }
  },
  support_agent: {
    id: 'temp-support-1',
    dbUserId: null,
    name: 'Agente Numaris (Temporal)',
    profileId: 'support_admin_limited',
    isAdmin: false,
    permissions: { users: { edit: false, assign_admin: false }, notifications: { manage_templates: false } }
  }
};

interface AuthContextType {
  currentUser: CurrentUser;
  setCurrentUserKey: (key: string) => void;
  currentUserKey: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUserKey, setCurrentUserKey] = useState<string>('admin');
  const [dbUserIds, setDbUserIds] = useState<Record<string, string>>({});

  useEffect(() => {
    Object.entries(PERSONAS).forEach(([key, persona]) => {
      fetch(`/api/users/by-profile/${persona.profileId}`, { credentials: 'include' })
        .then(res => res.ok ? res.json() : null)
        .then(data => {
          if (data?.id) {
            setDbUserIds(prev => ({ ...prev, [key]: data.id }));
          }
        })
        .catch(() => {});
    });
  }, []);

  const currentUser = useMemo(() => {
    const persona = PERSONAS[currentUserKey];
    const resolvedDbId = dbUserIds[currentUserKey];
    return {
      ...persona,
      dbUserId: resolvedDbId || null,
    };
  }, [currentUserKey, dbUserIds]);

  return (
    <AuthContext.Provider value={{ currentUser, setCurrentUserKey, currentUserKey }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
