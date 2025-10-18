import React, { useState } from "react";
import axios from "axios";
import { enviroments } from '../env';
export default function BotonDescargarExcel() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleDownload = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await axios.get(
        enviroments.backendUrl + "/api/graficas/descargarexcelgeneral",
        { responseType: "blob" } // importante para archivos
      );

      // Crear URL de descarga
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "consultas.xlsx");
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("Error descargando el Excel:", err);
      setError("No se pudo descargar el Excel");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center my-4">
      <button
        onClick={handleDownload}
        disabled={loading}
        className="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 disabled:opacity-50"
      >
        {loading ? "Descargando..." : "Descargar Excel General"}
      </button>
      {error && <p className="text-red-500 mt-2">{error}</p>}
    </div>
  );
}
