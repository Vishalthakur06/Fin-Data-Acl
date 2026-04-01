import { useEffect, useState } from 'react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import Modal from '../components/Modal'

const EMPTY = { amount: '', type: 'income', category: '', date: '', notes: '' }

export default function Records() {
  const { user } = useAuth()
  const canWrite  = ['analyst', 'admin'].includes(user?.role)
  const canDelete = user?.role === 'admin'

  const [records, setRecords] = useState([])
  const [meta,    setMeta]    = useState({ total: 0, pages: 1 })
  const [filters, setFilters] = useState({ type: '', category: '', from: '', to: '', page: 1 })
  const [modal,   setModal]   = useState(null)   // null | 'create' | record-obj (edit)
  const [form,    setForm]    = useState(EMPTY)
  const [error,   setError]   = useState('')
  const [saving,  setSaving]  = useState(false)

  const load = async () => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''))
    const { data } = await api.get('/records', { params })
    setRecords(data.records)
    setMeta({ total: data.total, pages: data.pages })
  }

  useEffect(() => { load() }, [filters])

  const openCreate = () => { setForm(EMPTY); setError(''); setModal('create') }
  const openEdit   = r  => {
    setForm({
      amount:   r.amount,
      type:     r.type,
      category: r.category,
      date:     r.date?.slice(0, 10),
      notes:    r.notes || '',
    })
    setError('')
    setModal(r)
  }

  const save = async e => {
    e.preventDefault()
    setSaving(true); setError('')
    try {
      if (modal === 'create') {
        await api.post('/records', form)
      } else {
        await api.patch(`/records/${modal._id}`, form)
      }
      setModal(null)
      load()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  const remove = async id => {
    if (!confirm('Soft-delete this record?')) return
    await api.delete(`/records/${id}`)
    load()
  }

  const setFilter = (k, v) => setFilters(f => ({ ...f, [k]: v, page: 1 }))

  return (
    <div className="p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-bold text-gray-800">Records</h1>
        {canWrite && (
          <button onClick={openCreate} className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-4 py-2 rounded-lg">
            + New Record
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow p-4 flex flex-wrap gap-3">
        <select
          value={filters.type}
          onChange={e => setFilter('type', e.target.value)}
          className="border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none"
        >
          <option value="">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <input
          placeholder="Category"
          value={filters.category}
          onChange={e => setFilter('category', e.target.value)}
          className="border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none w-36"
        />
        <input type="date" value={filters.from} onChange={e => setFilter('from', e.target.value)}
          className="border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none" />
        <input type="date" value={filters.to} onChange={e => setFilter('to', e.target.value)}
          className="border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none" />
        <button onClick={() => setFilters({ type: '', category: '', from: '', to: '', page: 1 })}
          className="text-sm text-gray-500 hover:text-gray-700 underline">Clear</button>
        <span className="ml-auto text-sm text-gray-400 self-center">{meta.total} records</span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
            <tr>
              {['Date', 'Type', 'Category', 'Amount', 'Notes', 'By', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {records.map(r => (
              <tr key={r._id} className="hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-600">{new Date(r.date).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                    r.type === 'income' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'
                  }`}>{r.type}</span>
                </td>
                <td className="px-4 py-3 text-gray-800">{r.category}</td>
                <td className={`px-4 py-3 font-semibold ${r.type === 'income' ? 'text-green-600' : 'text-red-500'}`}>
                  {r.type === 'income' ? '+' : '-'}₹{Number(r.amount).toLocaleString()}
                </td>
                <td className="px-4 py-3 text-gray-500 max-w-xs truncate">{r.notes || '—'}</td>
                <td className="px-4 py-3 text-gray-500">{r.createdBy?.name || '—'}</td>
                <td className="px-4 py-3 flex gap-2">
                  {canWrite && (user.role === 'admin' || r.createdBy?._id === user._id) && (
                    <button onClick={() => openEdit(r)} className="text-indigo-600 hover:underline text-xs">Edit</button>
                  )}
                  {canDelete && (
                    <button onClick={() => remove(r._id)} className="text-red-500 hover:underline text-xs">Delete</button>
                  )}
                </td>
              </tr>
            ))}
            {records.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">No records found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {meta.pages > 1 && (
        <div className="flex gap-2 justify-center">
          {Array.from({ length: meta.pages }, (_, i) => i + 1).map(p => (
            <button
              key={p}
              onClick={() => setFilters(f => ({ ...f, page: p }))}
              className={`px-3 py-1 rounded text-sm ${filters.page === p ? 'bg-indigo-600 text-white' : 'bg-white border text-gray-600 hover:bg-gray-50'}`}
            >{p}</button>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modal && (
        <Modal title={modal === 'create' ? 'New Record' : 'Edit Record'} onClose={() => setModal(null)}>
          {error && <div className="bg-red-50 text-red-600 text-sm px-3 py-2 rounded mb-3">{error}</div>}
          <form onSubmit={save} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Amount *</label>
                <input type="number" required min="0" step="0.01"
                  value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Type *</label>
                <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400">
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Category *</label>
              <input required value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                placeholder="e.g. Salary, Rent" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Date</label>
              <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
              <textarea rows={2} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
                placeholder="Optional notes" />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setModal(null)}
                className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded hover:bg-gray-50">Cancel</button>
              <button type="submit" disabled={saving}
                className="px-4 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 text-white rounded disabled:opacity-60">
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
