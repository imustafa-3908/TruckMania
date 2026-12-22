import { useState } from 'react';
import { Plus, Truck } from 'lucide-react';
import { tabsFor } from '../config/roleAccess.js';
import PageHeading from '../components/PageHeading.jsx';
import ShipmentTable from '../components/ShipmentTable.jsx';
import ShipmentModal from '../components/modals/ShipmentModal.jsx';
import { useWorkspaceData } from '../hooks/useWorkspaceData.js';

export default function Shipments({ user, onNavigate, query = '' }) {
  const data = useWorkspaceData(user);
  const [modal, setModal] = useState(false);
  const [filter, setFilter] = useState('all');

  const filtered = data.shipments.filter(
    (s) =>
      (filter === 'all' || s.status.toLowerCase().includes(filter)) &&
      `TM-${s.id} ${s.cargo} ${s.origin} ${s.destination}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const canCreate = user.role === 'shipper';

  return (
    <>
      <PageHeading
        eyebrow="SHIPMENT BOARD"
        title={
          user.role === 'shipper'
            ? 'Your shipment history.'
            : 'Open loads. Better matches.'
        }
        sub={
          user.role === 'shipper'
            ? 'Everything you have booked, posted, and delivered.'
            : 'Choose the lane that fits your fleet and keep your trucks earning.'
        }
        action={
          canCreate ? (
            <button
              className="button button-lime"
              onClick={() => setModal(true)}
            >
              <Plus size={16} /> Create shipment
            </button>
          ) : tabsFor(user).includes('fleet') && (
            <button
              className="button button-dark"
              onClick={() => onNavigate('fleet')}
            >
              <Truck size={16} /> View fleet
            </button>
          )
        }
      />

      <div className="toolbar">
        <div className="filter-pills">
          {['all', 'in transit', 'awaiting', 'delivered'].map((item) => (
            <button
              className={filter === item ? 'active' : ''}
              onClick={() => setFilter(item)}
              key={item}
            >
              {item === 'all'
                ? 'All shipments'
                : item[0].toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>
        <div className="toolbar-note mono">
          {filtered.length} RECORDS / SYNCED NOW
        </div>
      </div>

      <div className="panel shipments-panel">
        <ShipmentTable
          shipments={filtered}
          user={user}
          onRefresh={data.refresh}
          emptyLabel="No shipments match this view."
        />
      </div>

      {modal && (
        <ShipmentModal
          user={user}
          onClose={() => setModal(false)}
          onCreated={() => {
            setModal(false);
            data.refresh();
          }}
        />
      )}
    </>
  );
}

