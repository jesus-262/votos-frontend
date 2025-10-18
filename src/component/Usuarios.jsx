import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import axios from "axios";
import { enviroments } from '../env';
export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState("");

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    if (!storedToken) {
      alert("No estás autenticado.");
      return;
    }

    try {
      const decoded = jwtDecode(storedToken);
      setRole(decoded.role);
      setToken(storedToken);

      if (decoded.role !== "Administrador") {
        alert("Acceso denegado: solo para administradores");
        return;
      }

      const fetchUsuarios = async () => {
        try {
          console.log("Token enviado:", storedToken)
          const res = await axios.get(enviroments.backendUrl + "/api/admin/users", {
            headers: {
              Authorization: `Bearer ${storedToken}`,
            },
          });
          setUsuarios(res.data);
        } catch (err) {
          console.error("Error al obtener usuarios:", err);
        } finally {
          setCargando(false);
        }
      };

      fetchUsuarios();
    } catch (e) {
      alert("Token inválido");
    }
  }, []);

  const eliminarUsuario = async (id) => {
    const confirmar = confirm(
      "⚠️ Esta acción eliminará al usuario y TODAS sus consultas asociadas.\n\n" +
      "¿Estás seguro de continuar?\n\nSelecciona 'Aceptar' para confirmar o 'Cancelar' para abortar."
    );

    if (!confirmar) {
      alert("⛔ Acción cancelada.");
      return;
    }

    try {
      await axios.delete(enviroments.backendUrl + `/api/admin/users/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setUsuarios(usuarios.filter((u) => u.id !== id));
      alert("✅ Usuario y sus consultas eliminados correctamente.");
    } catch (error) {
      console.error("Error al eliminar usuario:", error);
      alert("❌ No se pudo eliminar el usuario.");
    }
  };

  if (cargando) return <p className="text-white text-center mt-10">Cargando usuarios...</p>;

  return (
    <div className="p-6 text-white max-w-4xl mx-auto">
       <h2 className="text-2xl font-bold text-indigo-400 mb-4">Pagina en construccion</h2>
      <h2 className="text-2xl font-bold text-indigo-400 mb-4">Usuarios Registrados</h2>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm border border-gray-700 bg-[#1E293B]">
          <thead className="bg-indigo-600">
            <tr>
              <th className="px-4 py-2 border border-gray-700">ID</th>
              <th className="px-4 py-2 border border-gray-700">Nombre</th>
              <th className="px-4 py-2 border border-gray-700">Correo</th>
              <th className="px-4 py-2 border border-gray-700">Rol</th>
              <th className="px-4 py-2 border border-gray-700">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((user) => (
              <tr key={user.id} className="hover:bg-[#334155] transition">
                <td className="px-4 py-2 border border-gray-700 text-center">{user.id}</td>
                <td className="px-4 py-2 border border-gray-700">{user.nombre}</td>
                <td className="px-4 py-2 border border-gray-700">{user.correo}</td>
                <td className="px-4 py-2 border border-gray-700 text-center">{user.role}</td>
                <td className="px-4 py-2 border border-gray-700 text-center">
  {user.role !== "Administrador" && (
    <button
      onClick={() => eliminarUsuario(user.id)}
      className="bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-1 rounded"
    >
      Eliminar
    </button>
  )}
</td>
              </tr>
            ))}
            {usuarios.length === 0 && (
              <tr>
                <td colSpan="5" className="text-center py-4 text-gray-400">
                  No hay usuarios registrados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
