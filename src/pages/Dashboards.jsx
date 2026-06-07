import Layout from "../components/Layout";
import DashboardFrame from "../components/DashboardFrame";
import {
  BarChart3,
  Users,
  AlertTriangle,
  Activity,
  ShieldCheck,
  Trophy,
  Target,
  TrendingDown,
} from "lucide-react";

function MetricCard({ icon, title, value, detail, color, delay }) {
  return (
    <div
      className="glass-card rounded-2xl p-5 flex items-center gap-4 animate-fade-up hover:-translate-y-1 transition-transform duration-300"
      style={{ animationDelay: delay }}
    >
      <div
        className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl shadow-inner ${color}`}
      >
        {icon}
      </div>

      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          {title}
        </p>
        <h3 className="text-2xl font-extrabold text-gray-900 mt-1 tracking-tight">
          {value}
        </h3>
        {detail && <p className="text-xs font-semibold mt-1">{detail}</p>}
      </div>
    </div>
  );
}

function Dashboards() {
  const graficasPrincipales = [
    {
      title: "Riesgo por territorio",
      description: "Probabilidad promedio de churn por territorio.",
      src: "/dashboards/riesgo_territorio.html",
    },
    {
      title: "Coolers vs Churn",
      description: "Impacto de los coolers en la tasa de churn.",
      src: "/dashboards/coolers_churn.html",
    },
  ];

  return (
    <Layout>
      <div className="mb-8 animate-fade-in">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 border border-red-100 text-red-600 text-xs font-bold uppercase tracking-wider mb-3">
          <BarChart3 size={14} /> Visualizaciones Interactivas
        </div>

        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">
          Dashboards Generales
        </h1>

        <p className="text-gray-500 mt-2 text-sm max-w-2xl">
        </p>
      </div>

      <section className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
        <MetricCard
          icon={<Users size={24} />}
          title="Clientes"
          value="199,923"
          color="bg-blue-100/50 text-blue-600"
          delay="0.1s"
        />

        <MetricCard
          icon={<AlertTriangle size={24} />}
          title="Riesgo Alto"
          value="11,414"
          detail="5.7%"
          color="bg-red-100/50 text-red-600"
          delay="0.2s"
        />

        <MetricCard
          icon={<Activity size={24} />}
          title="Riesgo Medio"
          value="9,355"
          detail="4.7%"
          color="bg-orange-100/50 text-orange-600"
          delay="0.3s"
        />

        <MetricCard
          icon={<ShieldCheck size={24} />}
          title="Seguros"
          value="179,222"
          detail="89.6%"
          color="bg-green-100/50 text-green-600"
          delay="0.4s"
        />

        <MetricCard
          icon={<Trophy size={24} />}
          title="Precisión ROC"
          value="0.983"
          color="bg-purple-100/50 text-purple-600"
          delay="0.5s"
        />
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <MetricCard
          icon={<Target size={26} />}
          title="North Star"
          value="1.90 M"
          detail="Volumen en riesgo recuperable"
          color="bg-pink-100/60 text-pink-600"
          delay="0.6s"
        />

        <MetricCard
          icon={<TrendingDown size={26} />}
          title="Churn Rate Histórico"
          value="0.86%"
          detail="Tasa histórica de abandono"
          color="bg-rose-100/60 text-rose-600"
          delay="0.7s"
        />
      </section>

      <div className="mb-6 animate-fade-up" style={{ animationDelay: "0.8s" }}>
        <DashboardFrame
          title="Diagnóstico territorial"
          description="Cruce entre riesgo y valor del cliente."
          src="/dashboards/diagnostico_territorial.html"
        />
      </div>
      <div className="mb-6 animate-fade-up" style={{ animationDelay: "0.85s" }}>
  <DashboardFrame
    title="Territorios priorizados"
    description="Estados priorizados para acción comercial según volumen en riesgo y porcentaje de alto riesgo."
    src="/dashboards/territorios_priorizados.html"
    height="h-[620px]"
  />
</div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
        {graficasPrincipales.map((dash, index) => (
          <div
            key={dash.title}
            className="animate-fade-up"
            style={{ animationDelay: `${0.9 + index * 0.1}s` }}
          >
            <DashboardFrame
              title={dash.title}
              description={dash.description}
              src={dash.src}
            />
          </div>
        ))}
      </div>

      <div className="mb-8 animate-fade-up" style={{ animationDelay: "1.1s" }}>
        <DashboardFrame
          title="Segmentación de riesgo"
          description="Riesgo por tamaño de cliente y subcanal comercial."
          src="/dashboards/segmentacion_riesgo.html"
        />
      </div>
      <div className="mb-8 animate-fade-up" style={{ animationDelay: "1.2s" }}>
  <DashboardFrame
  title="Métricas del modelo"
  description="Precision, recall, F1, AUC y lift del modelo predictivo."
  src="/dashboards/metricas_modelo_kpi.html"
  height="h-[210px]"
/>
</div>

<div className="mb-8 animate-fade-up" style={{ animationDelay: "1.3s" }}>
  <DashboardFrame
    title="Lift to top"
    description="Capacidad del modelo para priorizar clientes de mayor riesgo."
    src="/dashboards/lift_deciles.html"
  />
</div>
    </Layout>
  );
}

export default Dashboards;