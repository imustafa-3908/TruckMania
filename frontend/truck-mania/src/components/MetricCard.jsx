export default function MetricCard({ label, value, delta, icon: Icon, accent }) {
  return (
    <div className={`metric-card ${accent}`}>
      <div className="metric-top">
        <span>{label}</span>
        <Icon size={17} />
      </div>
      <strong>{value}</strong>
      <small>{delta}</small>
    </div>
  );
}
