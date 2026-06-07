import { useEffect, useState } from "react";
import Papa from "papaparse";
import Layout from "../components/Layout";
import { Download, Search, X, AlertTriangle } from "lucide-react";

function Home() {
  const [clientes, setClientes] = useState([]);
  const [zona, setZona] = useState("Todas");
  const [clienteActivo, setClienteActivo] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetch(`/data/clientes_gestion.csv?v=${Date.now()}`)
      .then((res) => res.text())
      .then((text) => {
        Papa.parse(text, {
          header: true,
          skipEmptyLines: true,
          complete: (result) => {
            setClientes(result.data);
          },
        });
      });
  }, []);

  const zonas = [
    "Todas",
    ...new Set(clientes.map((c) => c.territory_d).filter(Boolean)),
  ];

  const clientesFiltrados = clientes.filter((c) => {
    const matchZona = zona === "Todas" || c.territory_d === zona;
    const matchSearch = c.customer_id?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchZona && matchSearch;
  });

  const cambiarEstatus = (id, estatus) => {
    setClientes((prev) =>
      prev.map((c) => (c.customer_id === id ? { ...c, estatus } : c))
    );
  };

  const descargarCSV = () => {
    const csv = Papa.unparse(clientesFiltrados);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `lista_comercial_${zona}.csv`;
    link.click();
  };

  const getRiskColor = (score) => {
    if (score > 0.4) return "bg-red-100 text-red-700 border-red-200";
    if (score > 0.25) return "bg-orange-100 text-orange-700 border-orange-200";
    return "bg-green-100 text-green-700 border-green-200";
  };

  return (
    <Layout>
      <div className="mb-8 animate-fade-in">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-100 text-red-600 text-xs font-bold uppercase tracking-wider mb-3">
          <AlertTriangle size={14} /> Funcionalidad comercial
        </div>
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Gestión Comercial</h1>
        <p className="text-gray-500 mt-2 text-sm max-w-2xl">
          Lista de trabajo con clientes reales priorizados por riesgo de churn. Utiliza los filtros para segmentar por territorio y realizar seguimiento activo.
        </p>
      </div>

      <div className="glass-card rounded-2xl p-5 mb-6 flex flex-col sm:flex-row gap-4 justify-between items-center animate-fade-up" style={{ animationDelay: '0.1s' }}>
        <div className="flex gap-4 w-full sm:w-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Buscar ID cliente..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none w-full sm:w-64 transition-all"
            />
          </div>
          <select
            value={zona}
            onChange={(e) => setZona(e.target.value)}
            className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium text-gray-700 focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none cursor-pointer hover:bg-gray-100 transition-colors"
          >
            {zonas.map((z) => (
              <option key={z} value={z}>{z}</option>
            ))}
          </select>
        </div>

        <button
          onClick={descargarCSV}
          className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-5 py-2.5 rounded-xl font-bold text-sm shadow-sm hover:shadow-md hover:border-gray-300 hover:text-gray-900 transition-all w-full sm:w-auto justify-center"
        >
          <Download size={16} /> Exportar CSV
        </button>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden shadow-sm border border-gray-100 animate-fade-up" style={{ animationDelay: '0.2s' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap">
            <thead className="bg-gray-50/80 backdrop-blur-sm text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Cliente ID</th>
                <th className="px-6 py-4">Territorio</th>
                <th className="px-6 py-4">Nivel Riesgo</th>
                <th className="px-6 py-4">Score Churn</th>
                <th className="px-6 py-4 text-right">Volumen YTD</th>
                <th className="px-6 py-4">Estatus</th>
                <th className="px-6 py-4 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 text-sm">
              {clientesFiltrados.map((cliente, index) => {
                const score = Number(cliente.prob_churn || 0);
                const volumen = Number(cliente.volumen_ytd || 0);

                return (
                  <tr key={`${cliente.customer_id}-${index}`} className="group hover:bg-red-50/30 transition-colors duration-200">
                    <td className="px-6 py-4">
                      <button
                        onClick={() => setClienteActivo(cliente)}
                        className="font-bold text-gray-900 group-hover:text-red-600 transition-colors focus:outline-none"
                      >
                        {cliente.customer_id}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{cliente.territory_d}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-md text-xs font-bold border ${getRiskColor(score)}`}>
                        {cliente.nivel_riesgo}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-800">{(score * 100).toFixed(1)}%</span>
                        <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-red-400 to-red-600 rounded-full"
                            style={{ width: `${Math.min(score * 100, 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right font-mono text-gray-600">
                      {volumen.toLocaleString()} <span className="text-xs text-gray-400 font-sans">cajas</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${cliente.estatus ? 'bg-blue-500' : 'bg-gray-300'}`}></span>
                        <span className="text-gray-600 font-medium">{cliente.estatus || "Pendiente"}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <select
                        onChange={(e) => cambiarEstatus(cliente.customer_id, e.target.value)}
                        className="bg-white border border-gray-200 text-gray-700 rounded-lg px-3 py-1.5 text-xs font-semibold focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none cursor-pointer hover:border-gray-300"
                        defaultValue=""
                      >
                        <option value="" disabled>Actualizar...</option>
                        <option>En seguimiento</option>
                        <option>Visitado</option>
                        <option>Recuperado</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
              {clientesFiltrados.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                    No se encontraron clientes con los filtros actuales.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {clienteActivo && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden transform transition-all animate-fade-up">
            <div className="bg-gradient-to-r from-red-600 to-red-700 px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white font-mono tracking-tight">
                {clienteActivo.customer_id}
              </h2>
              <button 
                onClick={() => setClienteActivo(null)}
                className="text-white/70 hover:text-white transition-colors bg-white/10 hover:bg-white/20 rounded-full p-1.5"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6">
              <div className="flex items-start gap-4 mb-6 pb-6 border-b border-gray-100">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${getRiskColor(Number(clienteActivo.prob_churn || 0))}`}>
                  <AlertTriangle size={24} />
                </div>
                <div>
                  <p className="text-gray-900 font-medium leading-relaxed text-sm">
                    Cliente catalogado con riesgo <strong className="text-red-600">{clienteActivo.nivel_riesgo}</strong> y score de churn de <strong className="text-red-600">{(Number(clienteActivo.prob_churn || 0) * 100).toFixed(1)}%</strong>. 
                    Se recomienda revisión urgente de seguimiento comercial en la zona de {clienteActivo.territory_d}.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-y-4 gap-x-8 mb-8">
                <div>
                  <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Territorio</div>
                  <div className="text-gray-900 font-medium">{clienteActivo.territory_d}</div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Tamaño</div>
                  <div className="text-gray-900 font-medium">{clienteActivo.rtm_customer_size_d}</div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Subcanal</div>
                  <div className="text-gray-900 font-medium">{clienteActivo.comercial_subchannel_d}</div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Volumen YTD</div>
                  <div className="text-gray-900 font-mono font-medium">{Number(clienteActivo.volumen_ytd || 0).toLocaleString()} <span className="font-sans text-xs text-gray-500">cajas</span></div>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setClienteActivo(null)}
                  className="px-5 py-2.5 rounded-xl font-bold text-sm text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  Cerrar
                </button>
                <button
                  onClick={() => setClienteActivo(null)}
                  className="px-5 py-2.5 rounded-xl font-bold text-sm bg-red-600 text-white hover:bg-red-700 shadow-md shadow-red-600/20 transition-all"
                >
                  Agendar Visita
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

export default Home;