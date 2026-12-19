export default function StatusBadge({ value }) {
  const danger = ['Cancelled', 'Expired', 'Maintenance', 'Unpaid'].includes(value);
  const warn = ['Bidding', 'Awarded', 'Assigned', 'Resting', 'Partially Paid'].includes(value);
  const cls = danger ? 'badge-danger' : warn ? 'badge-warn' : 'badge-ok';
  return <span className={`badge ${cls}`}>{value}</span>;
}
