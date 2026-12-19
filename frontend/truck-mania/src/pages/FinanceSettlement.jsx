import { useEffect, useState } from 'react';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';

export default function FinanceSettlement() {
  const [summary, setSummary] = useState({ invoices: [], profitability: [], auditLogs: [] });
  const [dispatches, setDispatches] = useState([]);
  const [invoiceForm, setInvoiceForm] = useState({
    dispatch_id: '',
    accessorial_charges: 0,
    penalty_amount: 0,
  });

  const loadData = () => {
    api.get('/finance/summary').then((r) => setSummary(r.data));
    api.get('/dispatches').then((r) => setDispatches(r.data));
  };

  useEffect(() => {
    loadData();
  }, []);

  const createInvoice = async (e) => {
    e.preventDefault();
    await api.post('/finance/invoices', invoiceForm);
    loadData();
  };

  return (
    <div className="grid-2">
      <form className="card" onSubmit={createInvoice}>
        <h3 style={{ marginTop: 0 }}>Generate Invoice</h3>
        <select
          value={invoiceForm.dispatch_id}
          onChange={(e) => setInvoiceForm({ ...invoiceForm, dispatch_id: e.target.value })}
          required
        >
          <option value="">Select Dispatch</option>
          {dispatches.map((d) => (
            <option key={d.id} value={d.id}>
              {d.origin} → {d.destination} (PKR {Number(d.agreed_rate).toLocaleString()})
            </option>
          ))}
        </select>
        <input
          type="number"
          placeholder="Accessorial / Detention Charges"
          value={invoiceForm.accessorial_charges}
          onChange={(e) => setInvoiceForm({ ...invoiceForm, accessorial_charges: e.target.value })}
        />
        <input
          type="number"
          placeholder="Penalty Deduction"
          value={invoiceForm.penalty_amount}
          onChange={(e) => setInvoiceForm({ ...invoiceForm, penalty_amount: e.target.value })}
        />
        <button className="btn" type="submit">Issue Invoice</button>
      </form>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Trip Profitability Ledger</h3>
        <table>
          <thead>
            <tr>
              <th>Rate</th>
              <th>Expenses</th>
              <th>Net Margin</th>
            </tr>
          </thead>
          <tbody>
            {summary.profitability.map((p) => (
              <tr key={p.dispatch_id}>
                <td>PKR {Number(p.agreed_rate).toLocaleString()}</td>
                <td>PKR {Number(p.total_expenses).toLocaleString()}</td>
                <td style={{ color: p.net_margin >= 0 ? 'var(--ok)' : 'var(--danger)' }}>
                  PKR {Number(p.net_margin).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card" style={{ gridColumn: '1 / -1' }}>
        <h3 style={{ marginTop: 0 }}>Audit Trail</h3>
        <table>
          <thead>
            <tr>
              <th>Action</th>
              <th>Entity</th>
              <th>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {summary.auditLogs.map((a) => (
              <tr key={a.id}>
                <td><StatusBadge value={a.action} /></td>
                <td>{a.entity_type}</td>
                <td>{new Date(a.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
