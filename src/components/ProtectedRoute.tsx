import { Navigate } from 'react-router-dom';
import { tokenManager } from '../api';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const token = tokenManager.getToken();
  
  // If no token, redirect to login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
