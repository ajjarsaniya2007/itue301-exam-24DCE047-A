import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const TOKEN_STORAGE_KEY = 'swiftparcel_token';
const CUSTOMER_STORAGE_KEY = 'swiftparcel_customer';

// Reads persisted customer object from localStorage safely
function readStoredCustomer() {
  try {
    const raw = localStorage.getItem(CUSTOMER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// Provides { customer, token, role, login, logout } to the application
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [customer, setCustomer] = useState(readStoredCustomer);

  const role = customer ? customer.role : null;

  // Saves authenticated session details into React state and localStorage
  function login(userData, authToken) {
    localStorage.setItem(TOKEN_STORAGE_KEY, authToken);
    localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(userData));
    setToken(authToken);
    setCustomer(userData);
  }

  // Clears session state and removes persisted credentials from localStorage
  function logout() {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(CUSTOMER_STORAGE_KEY);
    setToken(null);
    setCustomer(null);
  }

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook to access authentication state and actions inside components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
