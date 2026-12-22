export default function StatusBadge({ status }) {
  const lower = status.toLowerCase();
  const kind =
    lower.includes('transit') || lower.includes('accepted') || lower.includes('assigned')
      ? 'green'
      : lower.includes('delivered')
        ? 'blue'
        : lower.includes('declined')
          ? 'red'
          : 'amber';

  return (
    <span className={`status-badge ${kind}`}>
      <span />
      {status}
    </span>
  );
}
