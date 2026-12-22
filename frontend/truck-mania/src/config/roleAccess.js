// Single place that controls which dashboard pages each role can open
const BASE = ['overview', 'shipments', 'notifications', 'settings'];
const TRUCKS = ['fleet', 'maintenance'];

export function tabsFor(user) {
  if (user.role === 'admin') return [...BASE, 'people'];
  if (['fleet_company', 'dispatcher', 'trucks'].includes(user.role)) return [...BASE, ...TRUCKS, 'people'];
  if (user.role === 'driver' && user.driverMode === 'independent') return [...BASE, ...TRUCKS];
  return BASE;
}
