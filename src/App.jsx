import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "./layouts/AppLayaout";
import ProtectedRoute from "./components/ProtectedRoute";
import PortalLaboral from "./pages/PortalLaboral";
import Formulario from "./pages/Formulario";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import DetallePostulante from "./pages/DetallePostulante";
import Asignacion from "./pages/Asignacion";
import HomeEvaluador from "./pages/HomeEvaluador";
import HomeReclutador from "./pages/HomeReclutador";

const R = ({ children }) => <ProtectedRoute rol="RECLUTADOR">{children}</ProtectedRoute>;
const E = ({ children }) => <ProtectedRoute rol="EVALUADOR">{children}</ProtectedRoute>;

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Públicas */}
        <Route path="/" element={<PortalLaboral />} />
        <Route path="/portal" element={<Navigate to="/" replace />} />
        <Route path="/postular/:ofertaId" element={<Formulario />} />
        <Route path="/login" element={<Login />} />

        {/* Privadas */}
        <Route element={<AppLayout />}>
          <Route path="/reclutador" element={<R><HomeReclutador /></R>} />
          <Route path="/dashboard" element={<R><Dashboard /></R>} />
          <Route path="/postulante/:id" element={<R><DetallePostulante /></R>} />
          <Route path="/asignacion/:solicitudId" element={<R><Asignacion /></R>} />
          <Route path="/evaluador" element={<E><HomeEvaluador /></E>} />
          <Route path="*" element={<h2>Página No Encontrada (404)</h2>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}