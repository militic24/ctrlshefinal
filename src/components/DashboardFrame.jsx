function DashboardFrame({ title, description, src, height = "h-[500px]" }) {
  return (
    <div className="glass-card rounded-3xl p-6">
      <div className="mb-4">
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
        <p className="text-sm text-gray-500">{description}</p>
      </div>

      <iframe
        src={src}
        title={title}
        className={`w-full ${height} rounded-2xl border border-gray-100 bg-white`}
      />
    </div>
  );
}

export default DashboardFrame;