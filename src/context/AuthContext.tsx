import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role } from '../types/index.js';
import { api } from '../services/api.js';

interface AuthContextType {
  currentUser: User | null;
  currentRole: Role;
  isLoading: boolean;
  login: (email: string) => Promise<void>;
  logout: () => void;
  switchRole: (role: Role) => void;
  users: User[];
  refreshUsers: () => Promise<void>;
}

const DEFAULT_DEMO_USERS: Record<Role, { email: string; name: string; id: string }> = {
  CUSTOMER: { id: 'usr-customer-1', email: 'customer@cinewave.com', name: 'John Doe' },
  STAFF: { id: 'usr-staff-1', email: 'staff@cinewave.com', name: 'Sarah Connor' },
  ADMIN: { id: 'usr-admin-1', email: 'admin@cinewave.com', name: 'Alex Murphy' }
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('cinewave_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore
      }
    }
    return {
      id: DEFAULT_DEMO_USERS.CUSTOMER.id,
      name: DEFAULT_DEMO_USERS.CUSTOMER.name,
      email: DEFAULT_DEMO_USERS.CUSTOMER.email,
      role: 'CUSTOMER',
      status: 'ACTIVE',
      phone: '+1 (555) 234-5678',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80'
    };
  });

  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const refreshUsers = async () => {
    try {
      const userList = await api.getUsers();
      setUsers(userList);
    } catch (err) {
      console.warn('Could not fetch user list:', err);
    }
  };

  useEffect(() => {
    refreshUsers();
  }, []);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('cinewave_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('cinewave_user');
    }
  }, [currentUser]);

  const login = async (email: string) => {
    setIsLoading(true);
    try {
      const { user } = await api.login(email);
      setCurrentUser(user);
    } catch (err: any) {
      // Fallback to demo user if backend is unavailable
      const matched = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (matched) {
        setCurrentUser(matched);
      } else {
        throw err;
      }
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const switchRole = (role: Role) => {
    const demoInfo = DEFAULT_DEMO_USERS[role];
    const existing = users.find(u => u.role === role) || {
      id: demoInfo.id,
      name: demoInfo.name,
      email: demoInfo.email,
      role: role,
      status: 'ACTIVE' as const,
      phone: '+1 (555) 000-1111'
    };
    setCurrentUser(existing);
  };

  const currentRole = currentUser?.role || 'CUSTOMER';

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        currentRole,
        isLoading,
        login,
        logout,
        switchRole,
        users,
        refreshUsers
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
