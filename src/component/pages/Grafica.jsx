
import { useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import GraficaIndividual from "../Graficaindividual";
import GraficaComunas from "../GraficaComunas";
import GraficaComunasGeneral from "../GraficaComunasGeneral";
import GraficaComunaYPuestoGeneral from "../GraficaComunaYPuestoGeneral";
import BotonDescargarExcel from "../BotonDescargarExcel";
function Grafica() {

  const [decoded, setdecoded] = useState(0)
  const token = localStorage.getItem("token");
  if (token) {
    const decoded = jwtDecode(token);
  
    
    console.log(decoded);
  }
 
  useEffect(() => {
    const fetchConsultas = async () => {
      try {
        const token = localStorage.getItem("token");
        const decoded = jwtDecode(token);
        setdecoded(decoded);
        if (!token) {
          console.error("No se encontró el token en localStorage");
            window.location.href = "/login"; // redirigir al login
          return;
        }

      } catch (error) {
        console.error("Error al obtener el token:", error);
      } 
    };

    fetchConsultas();
  }, []);

  return (
    <>
 <div className="space-y-8">
      {decoded.role === "Administrador" ? (
        <>
          <GraficaComunasGeneral userId={decoded.id} />
          <GraficaComunaYPuestoGeneral userId={decoded.id} />
          <BotonDescargarExcel/>
          <GraficaIndividual userId={decoded.id} />
          <GraficaComunas userId={decoded.id} />
       
        </>
      ) : (
        <>
          <GraficaIndividual userId={decoded.id} />
          <GraficaComunas userId={decoded.id} />
        </>
      )}
    </div>


    </>
  )
}

export default Grafica