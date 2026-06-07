import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, LineChart, Line, Legend,
  ScatterChart, Scatter, ReferenceLine, Label
} from "recharts";
import { MapPin, Snowflake, Map } from "lucide-react";

// ─── SAMPLE DATA ─────────────────────────────────────────────────────────────

const territorioData = [
  { territory_d: "Aguascalientes", riesgo_promedio: 0.18 },
  { territory_d: "Baja California", riesgo_promedio: 0.22 },
  { territory_d: "Chihuahua", riesgo_promedio: 0.25 },
  { territory_d: "Ciudad de México", riesgo_promedio: 0.31 },
  { territory_d: "Coahuila", riesgo_promedio: 0.27 },
  { territory_d: "Colima", riesgo_promedio: 0.19 },
  { territory_d: "Durango", riesgo_promedio: 0.34 },
  { territory_d: "Guadalajara", riesgo_promedio: 0.29 },
  { territory_d: "Guerrero", riesgo_promedio: 0.42 },
  { territory_d: "Hidalgo", riesgo_promedio: 0.37 },
  { territory_d: "Jalisco", riesgo_promedio: 0.23 },
  { territory_d: "Michoacán", riesgo_promedio: 0.38 },
  { territory_d: "Monterrey", riesgo_promedio: 0.21 },
  { territory_d: "Morelos", riesgo_promedio: 0.33 },
  { territory_d: "Oaxaca", riesgo_promedio: 0.45 },
  { territory_d: "Puebla", riesgo_promedio: 0.30 },
  { territory_d: "Querétaro", riesgo_promedio: 0.26 },
  { territory_d: "Sinaloa", riesgo_promedio: 0.35 },
  { territory_d: "Sonora", riesgo_promedio: 0.28 },
  { territory_d: "Veracruz", riesgo_promedio: 0.41 },
].sort((a, b) => a.riesgo_promedio - b.riesgo_promedio);

const coolersData = {
  labels: ["0", "1", "2", "3", "4-5", "6+"],
  series: [
    { name: "Mini",     color: "#E63946", values: [0.48, 0.42, 0.38, 0.35, 0.30, 0.28] },
    { name: "Pequeño",  color: "#F4A261", values: [0.39, 0.33, 0.28, 0.24, 0.20, 0.17] },
    { name: "Mediano",  color: "#E9C46A", values: [0.30, 0.24, 0.20, 0.17, 0.14, 0.11] },
    { name: "Grande",   color: "#2A9D8F", values: [0.22, 0.17, 0.14, 0.11, 0.09, 0.07] },
    { name: "Gigante",  color: "#457B9D", values: [0.15, 0.11, 0.09, 0.07, 0.05, 0.04] },
  ],
};

const coolersChartData = coolersData.labels.map((label, i) => {
  const row = { coolers: label };
  coolersData.series.forEach((s) => { row[s.name] = s.values[i]; });
  return row;
});

const bubbleRaw = [
  { territory_d: "Oaxaca",           score: 0.45, volumen: 3200,  clientes: 120 },
  { territory_d: "Veracruz",         score: 0.41, volumen: 6800,  clientes: 310 },
  { territory_d: "Guerrero",         score: 0.42, volumen: 2900,  clientes: 95  },
  { territory_d: "Michoacán",        score: 0.38, volumen: 4100,  clientes: 180 },
  { territory_d: "Hidalgo",          score: 0.37, volumen: 3700,  clientes: 150 },
  { territory_d: "Sinaloa",          score: 0.35, volumen: 5200,  clientes: 220 },
  { territory_d: "Durango",          score: 0.34, volumen: 3100,  clientes: 110 },
  { territory_d: "Morelos",          score: 0.33, volumen: 4800,  clientes: 200 },
  { territory_d: "Ciudad de México", score: 0.31, volumen: 9500,  clientes: 520 },
  { territory_d: "Puebla",           score: 0.30, volumen: 8200,  clientes: 430 },
  { territory_d: "Guadalajara",      score: 0.29, volumen: 8900,  clientes: 480 },
  { territory_d: "Coahuila",         score: 0.27, volumen: 5900,  clientes: 240 },
  { territory_d: "Querétaro",        score: 0.26, volumen: 6100,  clientes: 260 },
  { territory_d: "Chihuahua",        score: 0.25, volumen: 5600,  clientes: 230 },
  { territory_d: "Jalisco",          score: 0.23, volumen: 7800,  clientes: 390 },
  { territory_d: "Baja California",  score: 0.22, volumen: 5100,  clientes: 210 },
  { territory_d: "Monterrey",        score: 0.21, volumen: 10200, clientes: 610 },
  { territory_d: "Colima",           score: 0.19, volumen: 2800,  clientes: 90  },
  { territory_d: "Aguascalientes",   score: 0.18, volumen: 4300,  clientes: 170 },
  { territory_d: "Sonora",           score: 0.28, volumen: 6400,  clientes: 270 },
];

const corteX = bubbleRaw.reduce((s, r) => s + r.score, 0) / bubbleRaw.length;
const corteY = bubbleRaw.reduce((s, r) => s + r.volumen, 0) / bubbleRaw.length;
const maxClientes = Math.max(...bubbleRaw.map((r) => r.clientes));

const getQuadrant = (score, volumen) => {
  if (score >= corteX && volumen >= corteY) return { label: "Zona Crítica",     color: "#E63946" };
  if (score <  corteX && volumen >= corteY) return { label: "Clientes Valiosos", color: "#2A9D8F" };
  if (score >= corteX && volumen <  corteY) return { label: "Monitoreo",         color: "#F4A261" };
  return                                            { label: "Base Estable",      color: "#457B9D" };
};

const bubbleData = bubbleRaw.map((r) => ({
  ...r,
  abrev: r.territory_d.substring(0, 3).toUpperCase(),
  size: (r.clientes / maxClientes) * 40 + 20,
  ...getQuadrant(r.score, r.volumen),
}));

// ─── COLOR INTERPOLATION (teal → orange → red) ────────────────────────────────
function interpolateColor(t) {
  const c0 = [42, 157, 143];
  const c1 = [244, 162, 97];
  const c2 = [230, 57, 70];
  const [r, g, b] = t < 0.5
    ? c0.map((v, i) => Math.round(v + (c1[i] - v) * (t / 0.5)))
    : c1.map((v, i) => Math.round(v + (c2[i] - v) * ((t - 0.5) / 0.5)));
  return `rgb(${r},${g},${b})`;
}

const minR = Math.min(...territorioData.map((d) => d.riesgo_promedio));
const maxR = Math.max(...territorioData.map((d) => d.riesgo_promedio));
const norm = (v) => (v - minR) / (maxR - minR);

// ─── CUSTOM TOOLTIP ───────────────────────────────────────────────────────────
const BarTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-white/90 backdrop-blur-xl p-4 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] text-sm min-w-[160px] animate-fade-in border border-white/40">
      <strong className="text-gray-900 block mb-2 font-bold">{d.territory_d}</strong>
      <div className="flex justify-between items-center text-gray-600">
        <span>Riesgo Churn:</span>
        <b className="text-red-600">{(d.riesgo_promedio * 100).toFixed(1)}%</b>
      </div>
    </div>
  );
};

const LineTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white/90 backdrop-blur-xl p-4 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] text-sm min-w-[180px] animate-fade-in border border-white/40">
      <strong className="text-gray-900 block mb-3 font-bold border-b border-gray-200/50 pb-2">Coolers: {label}</strong>
      <div className="space-y-1.5">
        {payload.map((p) => (
          <div key={p.name} className="flex justify-between items-center font-medium" style={{ color: p.color }}>
            <span>{p.name}:</span>
            <span>{(p.value * 100).toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const BubbleTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-white/90 backdrop-blur-xl p-4 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] text-sm min-w-[200px] animate-fade-in border border-white/40">
      <strong className="text-gray-900 block mb-3 font-bold text-base border-b border-gray-200/50 pb-2">{d.territory_d}</strong>
      <div className="space-y-2 mb-3 text-gray-600">
        <div className="flex justify-between"><span>Clientes:</span> <span className="font-semibold text-gray-900">{d.clientes.toLocaleString()}</span></div>
        <div className="flex justify-between"><span>Score churn:</span> <span className="font-semibold text-red-600">{(d.score * 100).toFixed(1)}%</span></div>
        <div className="flex justify-between"><span>Volumen prom:</span> <span className="font-semibold text-gray-900">{d.volumen.toLocaleString()} <span className="text-xs text-gray-400">cajas</span></span></div>
      </div>
      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold border" style={{ borderColor: d.color, color: d.color, backgroundColor: `${d.color}15` }}>
        {d.label}
      </div>
    </div>
  );
};

// ─── CUSTOM DOT for bubble ───────────────────────────────────────────────────
const BubbleDot = (props) => {
  const { cx, cy, payload } = props;
  return (
    <g key={payload.territory_d} style={{ filter: `drop-shadow(0px 8px 16px ${payload.color}60)` }}>
      <circle cx={cx} cy={cy} r={payload.size / 2} fill={payload.color} stroke="#ffffff" strokeWidth={2} opacity={0.95} />
      <text x={cx} y={cy + 4} textAnchor="middle" fill="white" fontSize={9} fontWeight="bold" fontFamily="Arial">
        {payload.abrev}
      </text>
    </g>
  );
};

// ─── SECTION WRAPPER ─────────────────────────────────────────────────────────
const Card = ({ title, children }) => (
  <div className="glass-card rounded-[2rem] p-8 mb-8 animate-fade-up border border-white/40 shadow-xl shadow-red-900/5 relative overflow-hidden group">
    {/* Subtle gradient orb for card background */}
    <div className="absolute top-0 right-0 w-64 h-64 bg-red-100 rounded-full mix-blend-multiply filter blur-[80px] opacity-30 group-hover:opacity-50 transition-opacity duration-700 pointer-events-none"></div>
    <h2 className="mt-0 mb-6 text-xl font-bold text-gray-900 tracking-tight font-sans relative z-10">{title}</h2>
    <div className="relative z-10">{children}</div>
  </div>
);

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
export default function ChurnCharts() {
  const [activeTab, setActiveTab] = useState(0);
  const tabs = [
    { icon: <MapPin size={18} />, label: "Riesgo por Territorio" },
    { icon: <Snowflake size={18} />, label: "Coolers vs Churn" },
    { icon: <Map size={18} />, label: "Diagnóstico Territorial" },
  ];

  return (
    <div className="font-sans max-w-5xl mx-auto py-6 px-4">
      <div className="mb-10 animate-fade-in">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-2">
          Análisis de Churn
        </h1>
        <p className="text-gray-500 text-sm">Dashboard interactivo de métricas de riesgo y retención</p>
      </div>

      {/* Tab bar */}
      <div className="flex gap-3 mb-8 flex-wrap animate-fade-in" style={{ animationDelay: '0.1s' }}>
        {tabs.map((t, i) => (
          <button
            key={i}
            onClick={() => setActiveTab(i)}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 flex items-center gap-2 border ${
              activeTab === i 
                ? "bg-red-600 text-white shadow-md shadow-red-600/20 border-red-500" 
                : "bg-white text-gray-600 hover:bg-gray-50 border-gray-200 hover:border-gray-300"
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <div className="min-h-[600px]">
        {/* ── CHART 1 ── */}
        {activeTab === 0 && (
          <Card title="Riesgo de Churn por Territorio">
            <ResponsiveContainer width="100%" height={580}>
              <BarChart
                data={territorioData}
                layout="vertical"
                margin={{ top: 4, right: 80, left: 130, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="4 4" horizontal={false} stroke="rgba(0,0,0,0.04)" />
                <XAxis type="number" tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} tick={{ fontSize: 11, fill: "#94a3b8", fontFamily: "Inter", fontWeight: 500 }} axisLine={{ stroke: "rgba(0,0,0,0.05)" }} tickLine={false} />
                <YAxis type="category" dataKey="territory_d" tick={{ fontSize: 12, fill: "#334155", fontFamily: "Inter", fontWeight: 600 }} width={120} axisLine={false} tickLine={false} />
                <Tooltip content={<BarTooltip />} cursor={{ fill: "rgba(0,0,0,0.02)", rx: 8 }} />
                <Bar dataKey="riesgo_promedio" barSize={14} radius={[8, 8, 8, 8]} label={{ position: "right", formatter: (v) => `${(v * 100).toFixed(1)}%`, fontSize: 11, fill: "#64748b", fontWeight: 700 }}>
                  {territorioData.map((entry) => (
                    <Cell key={entry.territory_d} fill={interpolateColor(norm(entry.riesgo_promedio))} className="transition-all duration-300 hover:opacity-80 cursor-pointer" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            {/* Simple color legend */}
            <div className="flex items-center gap-3 mt-6 justify-center bg-gray-50/50 py-3 rounded-xl border border-gray-100">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Bajo riesgo</span>
              <div className="w-48 h-2.5 rounded-full bg-gradient-to-r from-[#2A9D8F] via-[#F4A261] to-[#E63946] shadow-inner" />
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Alto riesgo</span>
            </div>
          </Card>
        )}

        {/* ── CHART 2 ── */}
        {activeTab === 1 && (
          <Card title="Coolers vs Churn — por Tipo de Cliente">
            <ResponsiveContainer width="100%" height={480}>
              <LineChart data={coolersChartData} margin={{ top: 16, right: 24, left: 8, bottom: 24 }}>
                <defs>
                  <filter id="shadow" height="200%">
                    <feDropShadow dx="0" dy="8" stdDeviation="6" floodOpacity="0.15" />
                  </filter>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke="rgba(0,0,0,0.04)" vertical={false} />
                <XAxis dataKey="coolers" tick={{ fontSize: 12, fill: "#64748b", fontFamily: "Inter" }} axisLine={{ stroke: "#cbd5e1" }} tickLine={false} dy={10}>
                  <Label value="Número de Coolers Asignados" offset={-20} position="insideBottom" style={{ fontSize: 12, fill: "#64748b", fontWeight: 500 }} />
                </XAxis>
                <YAxis tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} tick={{ fontSize: 12, fill: "#64748b", fontFamily: "Inter" }} axisLine={false} tickLine={false} dx={-10}>
                  <Label value="Tasa de Churn" angle={-90} position="insideLeft" style={{ fontSize: 12, fill: "#64748b", fontWeight: 500 }} />
                </YAxis>
                <Tooltip content={<LineTooltip />} />
                <Legend wrapperStyle={{ fontSize: 13, paddingTop: "20px", fontWeight: 500 }} iconType="circle" />
                {coolersData.series.map((s) => (
                  <Line
                    key={s.name}
                    type="monotone"
                    dataKey={s.name}
                    stroke={s.color}
                    strokeWidth={4}
                    style={{ filter: "url(#shadow)" }}
                    dot={{ r: 0 }}
                    activeDot={{ r: 6, strokeWidth: 3, stroke: "#fff", fill: s.color, style: { filter: "drop-shadow(0px 4px 8px rgba(0,0,0,0.2))" } }}
                    animationDuration={1500}
                    animationEasing="ease-out"
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </Card>
        )}

        {/* ── CHART 3 ── */}
        {activeTab === 2 && (
          <Card title="Diagnóstico Territorial — Riesgo vs Valor del Cliente">
            {/* Quadrant legend */}
            <div className="flex gap-4 flex-wrap mb-6 bg-gray-50/50 p-4 rounded-xl border border-gray-100 justify-center">
              {[
                { label: "Zona Crítica", color: "#E63946" },
                { label: "Clientes Valiosos", color: "#2A9D8F" },
                { label: "Monitoreo", color: "#F4A261" },
                { label: "Base Estable", color: "#457B9D" },
              ].map((q) => (
                <div key={q.label} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: q.color }}></div>
                  <span className="text-sm font-semibold text-gray-700">{q.label}</span>
                </div>
              ))}
            </div>
            <ResponsiveContainer width="100%" height={500}>
              <ScatterChart margin={{ top: 16, right: 32, left: 16, bottom: 40 }}>
                <CartesianGrid strokeDasharray="4 4" stroke="rgba(0,0,0,0.04)" />
                <XAxis
                  type="number" dataKey="score"
                  tickFormatter={(v) => `${(v * 100).toFixed(0)}%`}
                  tick={{ fontSize: 12, fill: "#64748b", fontFamily: "Inter" }} name="Score Churn"
                  domain={[0.1, 0.55]}
                  axisLine={{ stroke: "#cbd5e1" }}
                  tickLine={false}
                  dy={10}
                >
                  <Label value="Score Promedio de Churn (Riesgo)" offset={-25} position="insideBottom" style={{ fontSize: 12, fill: "#64748b", fontWeight: 500 }} />
                </XAxis>
                <YAxis type="number" dataKey="volumen" tick={{ fontSize: 12, fill: "#64748b", fontFamily: "Inter" }} name="Volumen YTD" tickFormatter={(v) => v.toLocaleString()} axisLine={false} tickLine={false} dx={-10}>
                  <Label value="Volumen YTD Promedio (Cajas)" angle={-90} position="insideLeft" style={{ fontSize: 12, fill: "#64748b", fontWeight: 500 }} dx={-10} />
                </YAxis>
                <Tooltip content={<BubbleTooltip />} cursor={{ strokeDasharray: '3 3' }} />
                <ReferenceLine x={corteX} stroke="#94a3b8" strokeDasharray="3 3" />
                <ReferenceLine y={corteY} stroke="#94a3b8" strokeDasharray="3 3" />
                <Scatter data={bubbleData} shape={<BubbleDot />} animationDuration={1000} />
              </ScatterChart>
            </ResponsiveContainer>
          </Card>
        )}
      </div>

      <p className="text-xs text-gray-400 text-center mt-6 font-medium tracking-wide">
        DATOS DE MUESTRA — ACTUALIZACIÓN EN TIEMPO REAL DESHABILITADA
      </p>
    </div>
  );
}
