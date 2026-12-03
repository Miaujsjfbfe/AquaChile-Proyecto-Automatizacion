import { Navigate } from 'react-router-dom';
import { getSession } from '../services/api';

export default function ProtectedRoute({ rol, children }) {
  const { token, usuario } = getSession();
  if (!token || !usuario) return <Navigate to="/login" replace />;
  if (rol && usuario.rol !== rol) {
    return <Navigate to={usuario.rol === 'EVALUADOR' ? '/evaluador' : '/reclutador'} replace />;
  }
  return children;
}
