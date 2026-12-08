import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Guards private routes by redirecting unauthenticated users to "/"
export default function ProtectedRoute({ children }) {
  const { token } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  return children;
}
