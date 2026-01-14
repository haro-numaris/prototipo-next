import React, { createContext, useContext, useState, useMemo } from 'react';

// Mock currentUser types
export interface CurrentUser {
  id: string;
  name: string;
  profileId: string;
  isAdmin: boolean; // Computed for convenience
  permissions: {
    users: {
      edit: boolean;
      assign_admin: boolean;
    }
  };
}

// Available personas to switch between
export const PERSONAS: Record<string, CurrentUser> = {
  admin: {
    id: 'user-1', // Matches mock data admin
    name: 'Juan Pérez (Admin)',
    profileId: 'sys-admin',
    isAdmin: true,
    permissions: { users: { edit: true, assign_admin: true } }
  },
  operator_editor: {
    id: 'user-6', // Matches mock data config/operator
    name: 'Elena Sánchez (Editor)',
    profileId: 'sys-config',
    isAdmin: false,
    permissions: { users: { edit: true, assign_admin: false } }
  },
  viewer: {
    id: 'user-13',
    name: 'Pedro Gutierrez (Viewer)',
    profileId: 'sys-operator',
    isAdmin: false,
    permissions: { users: { edit: false, assign_admin: false } }
  },
  support_agent: {
    id: 'temp-support-1',
    name: 'Agente Numaris (Temporal)',
    profileId: 'support_admin_limited',
    isAdmin: false,
    permissions: { users: { edit: false, assign_admin: false } }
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

  const currentUser = useMemo(() => PERSONAS[currentUserKey], [currentUserKey]);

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
