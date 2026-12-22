import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { tabsFor } from '../config/roleAccess.js';

export function useWorkspaceData(user) {
  const [data, setData] = useState({
    shipments: [],
    notifications: [],
    fleet: null,
    drivers: [],
    trucks: [],
    maintenance: [],
  });
  const [busy, setBusy] = useState(true);

  const refresh = useCallback(async () => {
    setBusy(true);
    try {
      const requests = [api('/shipments'), api('/notifications')];
      if (tabsFor(user).includes('fleet')) {
        requests.push(api('/fleet/summary'));
      }
      const results = await Promise.all(requests);
      setData({
        shipments: results[0].shipments,
        notifications: results[1].notifications,
        fleet: results[2]?.fleet || null,
        drivers: results[2]?.drivers || [],
        trucks: results[2]?.trucks || [],
        maintenance: results[2]?.maintenance || [],
      });
    } catch (error) {
      console.error(error);
    } finally {
      setBusy(false);
    }
  }, [user.role, user.driverMode]);

  useEffect(() => {
    refresh();
  }, [user.id, refresh]);

  return { ...data, busy, refresh };
}
