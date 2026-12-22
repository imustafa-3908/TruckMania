export function initials(name = '') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .map((word) => word[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'TM'
  );
}

export function formatTime(iso) {
  if (!iso) return 'Just now';
  return new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(
    Math.round((new Date(iso).getTime() - Date.now()) / 3600000),
    'hour',
  );
}

export const formatPKR = (amount) =>
  amount === null || amount === undefined ? '—' : `Rs ${Number(amount).toLocaleString('en-PK')}`;
