import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const links = [
  { to: '/dashboard', label: '📊 Dashboard', roles: ['analyst', 'admin'] },
  { to: '/records',   label: '📋 Records',   roles: ['viewer', 'analyst', 'admin'] },
  { to: '/users',     label: '👥 Users',     roles: ['admin'] },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <nav className="bg-gray-900 text-white flex items-center justify-between px-6 py-3 shadow-lg">
      <span className="font-bold text-lg tracking-wide text-indigo-400">FinDash</span>
      <div className="flex items-center gap-4">
        {links
          .filter(l => l.roles.includes(user?.role))
          .map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `text-sm px-3 py-1.5 rounded transition ${isActive ? 'bg-indigo-600' : 'hover:bg-gray-700'}`
              }
            >
              {l.label}
            </NavLink>
          ))}
      </div>
      <div className="flex items-center gap-3 text-sm">
        <span className="text-gray-400">
          {user?.name}
          <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-semibold ${
            user?.role === 'admin' ? 'bg-red-600' :
            user?.role === 'analyst' ? 'bg-yellow-600' : 'bg-green-700'
          }`}>{user?.role}</span>
        </span>
        <button onClick={handleLogout} className="bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded text-xs">
          Logout
        </button>
      </div>
    </nav>
  )
}
