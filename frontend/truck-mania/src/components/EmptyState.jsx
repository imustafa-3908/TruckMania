import { CircleDot } from 'lucide-react';

export default function EmptyState({ label }) {
  return (
    <div className="empty-state">
      <CircleDot size={20} />
      <span>{label}</span>
    </div>
  );
}
