import { useEffect, useState } from 'react'
import api from '../api/axios'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts'

const MONTHS = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function StatCard({ label, value, color }) {
  return (
    <div className={`bg-white rounded-xl p-5 shadow border-l-4 ${color}`}>
      <p className="text-xs text-gray-500 uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-bold text-gray-800 mt-1">
        ₹{Number(value).toLocaleString()}
      </p>
    </div>
  )
}

export default function Dashboard() {
  const [summary,    setSummary]    = useState(null)
  const [byCategory, setByCategory] = useState([])
  const [trends,     setTrends]     = useState([])
  const [recent,     setRecent]     = useState([])
  const [period,     setPeriod]     = useState('monthly')

  useEffect(() => {
    api.get('/dashboard/summary').then(r => setSummary(r.data))
    api.get('/dashboard/by-category').then(r => setByCategory(r.data))
    api.get('/dashboard/recent?limit=5').then(r => setRecent(r.data))
  }, [])

  useEffect(() => {
    api.get(`/dashboard/trends?period=${period}`).then(r => {
      // pivot: [{label, income, expense}]
      const map = {}
      r.data.forEach(d => {
        const label = period === 'monthly'
          ? `${MONTHS[d._id.month]} ${d._id.year}`
          : `W${d._id.week} ${d._id.year}`
        if (!map[label]) map[label] = { label, income: 0, expense: 0 }
        map[label][d._id.type] = d.total
      })
      setTrends(Object.values(map))
    })
  }, [period])

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-xl font-bold text-gray-800">Dashboard</h1>

      {/* Summary cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard label="Total Income"   value={summary.totalIncome}   color="border-green-500" />
          <StatCard label="Total Expenses" value={summary.totalExpenses} color="border-red-500" />
          <StatCard label="Net Balance"    value={summary.netBalance}    color="border-indigo-500" />
        </div>
      )}

      {/* Trends chart */}
      <div className="bg-white rounded-xl shadow p-5">
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold text-gray-700">Trends</h2>
          <select
            value={period}
            onChange={e => setPeriod(e.target.value)}
            className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none"
          >
            <option value="monthly">Monthly</option>
            <option value="weekly">Weekly</option>
          </select>
        </div>
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={trends}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip formatter={v => `₹${Number(v).toLocaleString()}`} />
            <Legend />
            <Area type="monotone" dataKey="income"  stroke="#22c55e" fill="#dcfce7" strokeWidth={2} />
            <Area type="monotone" dataKey="expense" stroke="#ef4444" fill="#fee2e2" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* By category */}
        <div className="bg-white rounded-xl shadow p-5">
          <h2 className="font-semibold text-gray-700 mb-4">By Category</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={byCategory.slice(0, 8)}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={v => `₹${Number(v).toLocaleString()}`} />
              <Bar dataKey="total" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent activity */}
        <div className="bg-white rounded-xl shadow p-5">
          <h2 className="font-semibold text-gray-700 mb-4">Recent Activity</h2>
          <div className="space-y-3">
            {recent.map(r => (
              <div key={r._id} className="flex justify-between items-center text-sm">
                <div>
                  <p className="font-medium text-gray-800">{r.category}</p>
                  <p className="text-xs text-gray-400">{new Date(r.date).toLocaleDateString()} · {r.createdBy?.name}</p>
                </div>
                <span className={`font-semibold ${r.type === 'income' ? 'text-green-600' : 'text-red-500'}`}>
                  {r.type === 'income' ? '+' : '-'}₹{Number(r.amount).toLocaleString()}
                </span>
              </div>
            ))}
            {recent.length === 0 && <p className="text-sm text-gray-400">No records yet.</p>}
          </div>
        </div>
      </div>
    </div>
  )
}
