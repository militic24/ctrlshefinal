function KpiCard({ title, value, detail }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
      <p className="text-sm text-gray-500">{title}</p>
      <h2 className="text-3xl font-bold text-gray-900 mt-2">{value}</h2>
      <p className="text-sm text-gray-400 mt-2">{detail}</p>
    </div>
  );
}

export default KpiCard;