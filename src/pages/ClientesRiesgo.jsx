import Layout from "../components/Layout";
import { clientesRiesgo } from "../data/mockData";
import { Users } from "lucide-react";

function ClientesRiesgo() {
  return (
    <Layout>
      <div className="mb-8 animate-fade-in">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-100 text-red-600 text-xs font-bold uppercase tracking-wider mb-3">
          <Users size={14} /> Priorización comercial
        </div>
        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
          Clientes en riesgo
        </h1>
        <p className="text-gray-500 mt-2 text-sm max-w-2xl">
          Lista inicial consolidada de clientes con riesgo de fuga. Revisar prioridades asignadas para ejecutar planes de acción inmediatos.
        </p>
      </div>

      <div className="glass-card rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-fade-up" style={{ animationDelay: '0.1s' }}>
        <table className="w-full text-left whitespace-nowrap">
          <thead className="bg-gray-50/80 backdrop-blur-sm text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-100">
            <tr>
              <th className="px-6 py-4">Customer ID</th>
              <th className="px-6 py-4">Riesgo (Score)</th>
              <th className="px-6 py-4">Nivel Prioridad</th>
              <th className="px-6 py-4">Territorio</th>
              <th className="px-6 py-4">Tamaño</th>
              <th className="px-6 py-4">Subcanal</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-50 text-sm">
            {clientesRiesgo.map((cliente) => (
              <tr key={cliente.id} className="group hover:bg-red-50/30 transition-colors duration-200">
                <td className="px-6 py-4 font-bold text-gray-900">{cliente.id}</td>
                <td className="px-6 py-4 font-bold text-red-600">{cliente.riesgo}</td>
                <td className="px-6 py-4">
                  <span
                    className={`px-3 py-1 rounded-md text-xs font-bold border ${
                      cliente.nivel === "Alto"
                        ? "bg-red-100 text-red-700 border-red-200"
                        : "bg-orange-100 text-orange-700 border-orange-200"
                    }`}
                  >
                    {cliente.nivel}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-600 font-medium">{cliente.territorio}</td>
                <td className="px-6 py-4 text-gray-600">{cliente.tamano}</td>
                <td className="px-6 py-4 text-gray-600">{cliente.subcanal}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}

export default ClientesRiesgo;