import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function Purchases() {
  const [list, setList] = useState([]);
  const [ref, setRef] = useState({ bases: [], types: [] });
  const [form, setForm] = useState({
    base: '',
    equipmentType: '',
    quantity: 0,
    purchasedAt: new Date().toISOString(),
    note: ''
  });
  const [filters, setFilters] = useState({
    start: '',
    end: '',
    base: '',
    equipmentType: ''
  });
  const [error, setError] = useState('');

  useEffect(() => {
    const loadRef = async () => {
      const [b, t] = await Promise.all([
        api.get('/api/bases'),
        api.get('/api/equipment-types')
      ]);
      setRef({ bases: b.data, types: t.data });
    };
    loadRef();
    refresh();
    // eslint-disable-next-line
  }, []);

  const refresh = async () => {
    const { data } = await api.get('/api/purchases', { params: filters });
    setList(data);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.base || !form.equipmentType || !form.quantity || form.quantity <= 0) {
      setError('Please fill all fields correctly.');
      return;
    }
    try {
      await api.post('/api/purchases', form);
      setForm(f => ({
        ...f,
        quantity: 0,
        note: ''
      }));
      refresh();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to record purchase');
    }
  };

  const handleFilter = (e) => {
    e.preventDefault();
    refresh();
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Purchases</h1>
      <form onSubmit={submit} className="bg-white rounded-2xl p-4 shadow grid md:grid-cols-5 gap-3">
        <select className="border rounded-xl p-2" value={form.base} onChange={e => setForm(f => ({ ...f, base: e.target.value }))}>
          <option value="">Base</option>
          {ref.bases.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
        </select>
        <select className="border rounded-xl p-2" value={form.equipmentType} onChange={e => setForm(f => ({ ...f, equipmentType: e.target.value }))}>
          <option value="">Equipment</option>
          {ref.types.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
        </select>
        <input className="border rounded-xl p-2" type="number" placeholder="Qty" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: Number(e.target.value) }))} />
        <input className="border rounded-xl p-2" type="datetime-local" value={form.purchasedAt.slice(0, 16)} onChange={e => setForm(f => ({ ...f, purchasedAt: new Date(e.target.value).toISOString() }))} />
        <input className="border rounded-xl p-2" placeholder="Note" value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} />
        <button className="rounded-xl bg-black text-white py-2 md:col-span-5">Record Purchase</button>
        {error && <div className="text-red-500 md:col-span-5">{error}</div>}
      </form>

      <form onSubmit={handleFilter} className="flex flex-wrap gap-2 items-end">
        <input type="date" value={filters.start} onChange={e => setFilters(f => ({ ...f, start: e.target.value }))} className="border rounded p-2" />
        <input type="date" value={filters.end} onChange={e => setFilters(f => ({ ...f, end: e.target.value }))} className="border rounded p-2" />
        <select value={filters.base} onChange={e => setFilters(f => ({ ...f, base: e.target.value }))} className="border rounded p-2">
          <option value="">All Bases</option>
          {ref.bases.map(b => <option key={b._id} value={b._id}>{b.name}</option>)}
        </select>
        <select value={filters.equipmentType} onChange={e => setFilters(f => ({ ...f, equipmentType: e.target.value }))} className="border rounded p-2">
          <option value="">All Equipment</option>
          {ref.types.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
        </select>
        <button className="bg-black text-white rounded px-4 py-2">Filter</button>
      </form>

      <div className="bg-white rounded-2xl p-4 shadow">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500">
              <th className="p-2">Date</th>
              <th className="p-2">Base</th>
              <th className="p-2">Equipment</th>
              <th className="p-2">Qty</th>
              <th className="p-2">By</th>
              <th className="p-2">Note</th>
            </tr>
          </thead>
          <tbody>
            {list.map(item => (
              <tr key={item._id} className="border-t">
                <td className="p-2">{new Date(item.purchasedAt).toLocaleString()}</td>
                <td className="p-2">{item.base?.name}</td>
                <td className="p-2">{item.equipmentType?.name}</td>
                <td className="p-2">{item.quantity}</td>
                <td className="p-2">{item.createdBy?.name}</td>
                <td className="p-2">{item.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
