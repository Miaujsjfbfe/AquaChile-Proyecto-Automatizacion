import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar"; 
import Footer from "../components/Footer";

export default function AppLayout() {
  const location = useLocation();
  const esDashboard = location.pathname.toLowerCase().includes('dashboard');
  const esFormulario = location.pathname === '/';

  return (
    <div className="min-h-screen bg-slate-200/90 flex flex-col">
      {/* Solo mostramos el Navbar si NO estamos en el formulario */}
      {!esFormulario && <Navbar />}

      {/* Solo aplicamos pt-16 si el Navbar está presente */}
      <main className={`flex-1 ${!esFormulario ? 'pt-16' : ''}`}>
        <Outlet />
      </main>

      <Footer mostrarAccesoLogin={!esDashboard} />
    </div>
  );
}