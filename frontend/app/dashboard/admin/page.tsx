'use client'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { api } from '@/lib/api'
import { User } from '@/types'
import { ToggleLeft, ToggleRight, ShieldCheck, ShieldOff } from 'lucide-react'

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/admin/users?limit=50')
      setUsers(data.data)
    } catch {
      toast.error('Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchUsers() }, [])

  const toggleRole = async (userId: string, currentRole: string) => {
    const newRole = currentRole === 'admin' ? 'user' : 'admin'
    try {
      await api.patch(`/admin/users/${userId}/role`, { role: newRole })
      toast.success(`Role updated to ${newRole}`)
      fetchUsers()
    } catch (err: unknown) {
      toast.error((err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed')
    }
  }

  const toggleStatus = async (userId: string) => {
    try {
      const { data } = await api.patch(`/admin/users/${userId}/status`)
      toast.success(data.message)
      fetchUsers()
    } catch {
      toast.error('Failed to update status')
    }
  }

  return (
    <div className="animate-fade-in">
      <h1 className="font-display text-5xl tracking-wider mb-7">USER MANAGEMENT</h1>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="spinner" style={{ width: 28, height: 28, borderWidth: 2.5 }} />
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  {['User', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                    <th key={h} className="text-left px-5 py-4 text-[#333355] uppercase tracking-widest font-normal">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} className="transition-colors"
                    style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(200,255,0,0.02)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold"
                          style={{ background: 'rgba(200,255,0,0.1)', color: '#c8ff00' }}>
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-[#ccccdd]">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-[#555570]">{u.email}</td>
                    <td className="px-5 py-4"><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                    <td className="px-5 py-4">
                      <span style={{ color: u.isActive ? '#c8ff00' : '#ff4d1c' }}>
                        {u.isActive ? '● Active' : '○ Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-[#444460]">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button onClick={() => toggleRole(u._id, u.role)} className="btn-ghost"
                          title={u.role === 'admin' ? 'Make user' : 'Make admin'}>
                          {u.role === 'admin' ? <ShieldOff size={12} /> : <ShieldCheck size={12} />}
                        </button>
                        <button onClick={() => toggleStatus(u._id)} className="btn-ghost"
                          title={u.isActive ? 'Deactivate' : 'Activate'}>
                          {u.isActive ? <ToggleRight size={12} /> : <ToggleLeft size={12} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
