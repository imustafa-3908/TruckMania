export default function Brand({ light = false }) {
  return (
    <div className={`brand ${light ? 'brand-light' : ''}`}>
      <span className="brand-chevron" />
      <span>TruckMania</span>
    </div>
  );
}
