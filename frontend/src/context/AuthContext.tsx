import { createContext, useContext, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

interface AuthContextType {
  token: string | null;
  username: string | null;
  role: string | null;
  login: (token: string, username: string, role: string, remember?: boolean) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isDeveloper: boolean;
}

const AUTH_KEYS = ['token', 'username', 'role'] as const;

function readStored(key: string): string | null {
  return localStorage.getItem(key) ?? sessionStorage.getItem(key);
}

function clearStored(key: string) {
  localStorage.removeItem(key);
  sessionStorage.removeItem(key);
}

function writeStored(key: string, value: string, remember: boolean) {
  clearStored(key);
  (remember ? localStorage : sessionStorage).setItem(key, value);
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => readStored('token'));
  const [username, setUsername] = useState<string | null>(() => readStored('username'));
  const [role, setRole] = useState<string | null>(() => readStored('role'));
  const navigate = useNavigate();

  const login = (newToken: string, newUsername: string, newRole: string, remember = true) => {
    writeStored('token', newToken, remember);
    writeStored('username', newUsername, remember);
    writeStored('role', newRole, remember);

    setToken(newToken);
    setUsername(newUsername);
    setRole(newRole);
  };

  const logout = () => {
    AUTH_KEYS.forEach((key) => clearStored(key));
    setToken(null);
    setUsername(null);
    setRole(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{
      token,
      username,
      role,
      login,
      logout,
      isAuthenticated: !!token,
      isDeveloper: role === 'DEVELOPER'
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
