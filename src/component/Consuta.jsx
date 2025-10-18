import { useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import axios from "axios";
import { io } from "socket.io-client";
import { enviroments } from '../env';
const socket = io(enviroments.backendUrl); // Ajusta la URL si es necesario

export default function Consulta() {
  const [cedula, setCedula] = useState("");
  const [nombreCompleto, setNombreCompleto] = useState("");
  const [userId, setUserId] = useState(null);
  const [consultas, setConsultas] = useState([]);

  const [cargando, setCargando] = useState(true);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [mensajeModal, setMensajeModal] = useState("");
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const fetchConsultas = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          console.error("No se encontró el token en localStorage");
            window.location.href = "/login"; // redirigir al login
          return;
        }

        const decoded = jwtDecode(token);
        const userId = decoded.id;
        setUserId(userId);

        const response = await axios.get(enviroments.backendUrl + `/api/consulta/${userId}`);
        setConsultas(response.data);
      } catch (error) {
        console.error("Error al obtener las consultas:", error);
      } finally {
        setCargando(false);
      }
    };

    fetchConsultas();
  }, []);

  useEffect(() => {
    // Escuchar eventos desde el backend
    socket.on("progreso", (msg) => {
      setMensajeModal(msg);
      setModalAbierto(true);
    });

    return () => socket.off("progreso");
  }, []);

  useEffect(() => {
    const fetchCount   = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        console.error("No se encontró el token en localStorage");
          window.location.href = "/login"; // redirigir al login
        return;
      }

      const decoded = jwtDecode(token);
      const userId = decoded.id;
      setUserId(userId);

      const res = await axios.get(enviroments.backendUrl + `/api/consulta/contar/${userId}`);
        setTotal(res.data.total);
      } catch (err) {
        console.error("Error al traer el conteo:", err);
      }
    };
      fetchCount();
  }, []);

  const handleExport = () => {
    const token = localStorage.getItem("token");
    const decoded = jwtDecode(token);
      const userId = decoded.id;
      setUserId(userId);
    window.open(enviroments.backendUrl + `/api/consulta/exportar/${userId}`);
  };

  const handleDelete = async (id) => {
    if (window.confirm("¿Seguro que quieres eliminar este registro?")) {
      try {
        console.log(id);
        await axios.delete(enviroments.backendUrl + `/api/consulta/${id}`);
        
    
        const response = await axios.get(enviroments.backendUrl + `/api/consulta/${userId}`);
        setConsultas(response.data);
         // actualiza el estado
         const token = localStorage.getItem("token");
         const decoded = jwtDecode(token);
       
         const res = await axios.get(enviroments.backendUrl + `/api/consulta/contar/${decoded.id}`);
           setTotal(res.data.total);
       
       
      } catch (error) {
        console.error("Error al eliminar el registro:", error);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nombreCompleto || !cedula || !userId) return;

    try {
      setModalAbierto(true);
      setMensajeModal("🔄 Iniciando consulta...");

      const response = await axios.post(enviroments.backendUrl + "/api/consulta", {
        nombreCompleto,
        cedula,
        userId,
        socketId: socket.id, // enviar ID de socket
      });

      setConsultas((prev) => [response.data, ...prev]);
      setNombreCompleto("");
      setCedula("");
      const token = localStorage.getItem("token");
      const decoded = jwtDecode(token);
    
      const res = await axios.get(enviroments.backendUrl + `/api/consulta/contar/${decoded.id}`);
        setTotal(res.data.total);
      setTimeout(() => {
        
        setModalAbierto(false);
        setMensajeModal("");
      }, 3000); // Cerrar modal 3s después de éxito
    } catch (error) {
      console.error("Error al guardar datos:", error);
      setMensajeModal("❌ Error al realizar la consulta.");
      setTimeout(() => setModalAbierto(false), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-white p-4 max-w-6xl mx-auto">
      {/* Modal */}
      {modalAbierto && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-60 flex items-center justify-center">
          <div className="bg-white text-black p-6 rounded shadow-md max-w-md w-full text-center animate-pulse">
            <p className="text-sm">{mensajeModal}</p>
          </div>
        </div>
      )}
 <div>
      <h2>Total de registros: {total}</h2>
    </div>
    <br></br>
    <button
      onClick={handleExport}
      className="bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700"
    >
      Descargar Excel
    </button>
      {/* Título */}
      <h1 className="text-xl font-semibold text-center text-indigo-400 mb-6">Consulta</h1>

      {/* Formulario */}
     

      <form
        onSubmit={handleSubmit}
        className="flex flex-col md:flex-row justify-center items-start md:items-end gap-2 mb-6"
      >
        <div className="flex flex-col w-full md:w-64">
          <label className="text-xs text-gray-300 mb-1">Nombre completo</label>
          <input
  type="text"
  value={nombreCompleto}
  onChange={(e) => {
    if (e.target.value.length <= 30) {
      setNombreCompleto(e.target.value);
    }
  }}
  className="bg-[#1E293B] text-white border border-gray-600 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
  placeholder="Ej: Pedro Pérez"
/>
        </div>

        <div className="flex flex-col w-full md:w-64">
          <label className="text-xs text-gray-300 mb-1">Cédula</label>
          <input
  type="text"
  value={cedula}
  onChange={(e) => {
    const valor = e.target.value;
    // Solo números y máximo 30 caracteres
    if (/^[0-9]*$/.test(valor) && valor.length <= 30) {
      setCedula(valor);
    }
  }}
  className="bg-[#1E293B] text-white border border-gray-600 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
  placeholder="Ej: 123456789"
/>
        </div>

        <button
          type="submit"
          className="bg-[rgba(133,59,206,0.27)] hover:bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded w-full md:w-auto self-end"
        >
          ENVIAR
        </button>
      </form>

      {/* Resultado de consulta en tabla */}
      <div className="overflow-x-auto mt-6">
        <table className="min-w-full bg-[#1E293B] text-white border border-gray-700 rounded-md overflow-hidden">
          <thead className="bg-indigo-600 text-xs font-semibold uppercase text-white">
            <tr>
              <th className="px-4 py-2 border border-gray-700"></th>
              <th className="px-4 py-2 border border-gray-700">Nombre completo</th>
              <th className="px-4 py-2 border border-gray-700">Cédula</th>
              <th className="px-4 py-2 border border-gray-700">Departamento</th>
              <th className="px-4 py-2 border border-gray-700">Municipio</th>
              <th className="px-4 py-2 border border-gray-700">Puesto</th>
              <th className="px-4 py-2 border border-gray-700">Dirección</th>
              <th className="px-4 py-2 border border-gray-700">Mesa</th>
              <th className="px-4 py-2 border border-gray-700">Observación</th>
              <th className="px-4 py-2 border border-gray-700"></th>
              
            </tr>
          </thead>
          <tbody>
            {consultas.map((item, index) => (
              <tr key={index} className="text-sm text-white hover:bg-[#334155] transition">
                <td className="px-4 py-2 border border-gray-700 text-center">{item.folio}</td>
                <td className="px-4 py-2 border border-gray-700">{item.nombreCompleto}</td>
                <td className="px-4 py-2 border border-gray-700">{item.cedula}</td>
                <td className="px-4 py-2 border border-gray-700">{item.departamento}</td>
                <td className="px-4 py-2 border border-gray-700">{item.municipio}</td>
                <td className="px-4 py-2 border border-gray-700">{item.puesto}</td>
                <td className="px-4 py-2 border border-gray-700">{item.direccion}</td>
                <td className="px-4 py-2 border border-gray-700 text-center">{item.mesa}</td>
                <td className="px-4 py-2 border border-gray-700 text-center">
                  <button
                    onClick={() => alert(item.observacion)}
                    className="px-3 py-1 text-xs font-medium text-white transition"
                  >
                    Mostrar
                  </button>
                 
                </td>
                <td className="px-4 py-2 border border-gray-700 text-center">
                   <button
                    onClick={() => handleDelete(item.id)}
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
