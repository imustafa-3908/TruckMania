import { useEffect, useState } from 'react';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';

export default function FleetCompliance() {
  const [trucks, setTrucks] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [truckForm, setTruckForm] = useState({
    registration_no: '',
    truck_type: 'Trailer 40ft',
    capacity_tons: 30,
    odometer_km: 45000,
    insurance_expiry: '2027-06-01',
    fitness_expiry: '2027-06-01',
    permit_expiry: '2027-06-01',
    next_service_km: 50000,
  });
  const [driverForm, setDriverForm] = useState({
    full_name: '',
    license_no: '',
    license_class: 'HTV',
    license_expiry: '2027-08-01',
    experience_years: 5,
  });

  const refresh = () => {
    api.get('/fleet/trucks').then((r) => setTrucks(r.data));
    api.get('/fleet/drivers').then((r) => setDrivers(r.data));
  };

  useEffect(() => {
    refresh();
  }, []);

  const addTruck = async (e) => {
    e.preventDefault();
    await api.post('/fleet/trucks', truckForm);
    setTruckForm({ ...truckForm, registration_no: '' });
    refresh();
  };

  const addDriver = async (e) => {
    e.preventDefault();
    await api.post('/fleet/drivers', driverForm);
    setDriverForm({ ...driverForm, full_name: '', license_no: '' });
    refresh();
  };

  return (
    <div className="grid-2">
      <form className="card" onSubmit={addTruck}>
        <h3 style={{ marginTop: 0 }}>Register Truck</h3>
        <input
          placeholder="Registration No (e.g., LEA-4920)"
          value={truckForm.registration_no}
          onChange={(e) => setTruckForm({ ...truckForm, registration_no: e.target.value })}
          required
        />
        <select
          value={truckForm.truck_type}
          onChange={(e) => setTruckForm({ ...truckForm, truck_type: e.target.value })}
        >
          <option>Flatbed</option>
          <option>Box Truck</option>
          <option>Refrigerated</option>
          <option>Trailer 40ft</option>
          <option>Dumper</option>
        </select>
        <input
          type="number"
          placeholder="Capacity (tons)"
          value={truckForm.capacity_tons}
          onChange={(e) => setTruckForm({ ...truckForm, capacity_tons: e.target.value })}
        />
        <label style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Insurance Expiry</label>
        <input type="date" value={truckForm.insurance_expiry} onChange={(e) => setTruckForm({ ...truckForm, insurance_expiry: e.target.value })} />
        <label style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Fitness Expiry</label>
        <input type="date" value={truckForm.fitness_expiry} onChange={(e) => setTruckForm({ ...truckForm, fitness_expiry: e.target.value })} />
        <label style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Permit Expiry</label>
        <input type="date" value={truckForm.permit_expiry} onChange={(e) => setTruckForm({ ...truckForm, permit_expiry: e.target.value })} />
        <button className="btn" type="submit">Add Truck</button>
      </form>

      <form className="card" onSubmit={addDriver}>
        <h3 style={{ marginTop: 0 }}>Register Driver</h3>
        <input
          placeholder="Full Name"
          value={driverForm.full_name}
          onChange={(e) => setDriverForm({ ...driverForm, full_name: e.target.value })}
          required
        />
        <input
          placeholder="License No"
          value={driverForm.license_no}
          onChange={(e) => setDriverForm({ ...driverForm, license_no: e.target.value })}
          required
        />
        <input
          placeholder="Class (HTV / LTV)"
          value={driverForm.license_class}
          onChange={(e) => setDriverForm({ ...driverForm, license_class: e.target.value })}
        />
        <label style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>License Expiry</label>
        <input type="date" value={driverForm.license_expiry} onChange={(e) => setDriverForm({ ...driverForm, license_expiry: e.target.value })} />
        <button className="btn" type="submit">Add Driver</button>
      </form>

      <div className="card" style={{ gridColumn: '1 / -1' }}>
        <h3 style={{ marginTop: 0 }}>Truck Compliance Registry</h3>
        <table>
          <thead>
            <tr>
              <th>Reg No</th>
              <th>Type</th>
              <th>Capacity</th>
              <th>Status</th>
              <th>Compliance</th>
            </tr>
          </thead>
          <tbody>
            {trucks.map((t) => (
              <tr key={t.id}>
                <td>{t.registration_no}</td>
                <td>{t.truck_type}</td>
                <td>{t.capacity_tons} t</td>
                <td><StatusBadge value={t.status} /></td>
                <td>
                  {t.compliance?.dispatchBlocked ? (
                    <StatusBadge value="Expired" />
                  ) : t.compliance?.expiringSoon?.length ? (
                    <StatusBadge value="Bidding" />
                  ) : (
                    <StatusBadge value="Available" />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card" style={{ gridColumn: '1 / -1' }}>
        <h3 style={{ marginTop: 0 }}>Drivers</h3>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>License</th>
              <th>Class</th>
              <th>Shift</th>
              <th>Expiry Check</th>
            </tr>
          </thead>
          <tbody>
            {drivers.map((d) => (
              <tr key={d.id}>
                <td>{d.full_name}</td>
                <td>{d.license_no}</td>
                <td>{d.license_class}</td>
                <td><StatusBadge value={d.shift_status} /></td>
                <td><StatusBadge value={d.license_expired ? 'Expired' : 'Available'} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
