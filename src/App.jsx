import { Routes, Route, useLocation } from 'react-router-dom'
import Header from './component/Header'
import Index from './component/pages/Index'
import Login from './component/pages/Login'
import Register from './component/pages/Register'
import PrivateRoute from './component/PrivateRoute';
import Admin from './component/pages/Admin'
import Grafica from './component/pages/Grafica'
import { Navigate } from "react-router-dom";
function App() {
  const location = useLocation();
  const token = localStorage.getItem("token");
  // 🔒 Oculta el Header si estás en /login o /register
  const hideHeader = ['/login'].includes(location.pathname);
  //const hideHeader = ['/login', '/register'].includes(location.pathname);
  let userRole = null;
  
  if (token) {
    try {
      const decoded = jwtDecode(token);
      userRole = decoded.role;
    } catch (error) {
     // console.error("Token inválido");
    }
  }
  return (
    <>
      {!hideHeader && <Header />}
      <Routes>
      
      <Route path="/" element={<Index />} />
      <Route path="/Grafica" element={<Grafica/>} />
     {/* Ruta login*/}
     let userRole = null;
{/* Si está logeado, no dejar entrar a login ni registro */}
<Route
        path="/login"
        element={
          token ? <Navigate to="/" replace /> : <Login />
        }
      />

      {/* Rutas por rol */}
      <Route
        path="/admin"
        element={
          <PrivateRoute allowedRoles={["Administrador"]}>
                 <Admin></Admin>
                
               
          </PrivateRoute>
        }
      />
        <Route
        path="/register"
        element={
          <PrivateRoute allowedRoles={["Administrador"]}>
             
                 <Register></Register>
               
          </PrivateRoute>
        }
      />
      <Route
        path="/funcionario"
        element={
          <PrivateRoute allowedRoles={["funcionario"]}>
           
          </PrivateRoute>
        }
      />
      <Route
        path="/usuario"
        element={
          <PrivateRoute allowedRoles={["usuario"]}>
           
          </PrivateRoute>
        }
      />
    </Routes>
    </>
  );
}

export default App