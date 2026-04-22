'use client'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { api } from '@/lib/api'
import { User } from '@/types'
import { Users, CheckSquare, Clock, CheckCircle } from 'lucide-react'

interface Stats {
  totalUsers: number
  totalTasks: number
  tasksByStatus: Array<{ _id: string; count: number }>
  recentUsers: User[]
}

export default function AdminStatsPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/admin/stats')
      .then(({ data }) => setStats(data.data))
      .catch(() => toast.error('Failed to load stats'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <div className="spinner" style={{ width: 28, height: 28, borderWidth: 2.5 }} />
    </div>
  )

  if (!stats) return null

  const statusMap = Object.fromEntries(stats.tasksByStatus.map(s => [s._id, s.count]))

  const statCards = [
    { label: 'Total Users', value: stats.totalUsers, icon: Users, color: '#c8ff00' },
    { label: 'Total Tasks', value: stats.totalTasks, icon: CheckSquare, color: '#00d4ff' },
    { label: 'In Progress', value: statusMap['in-progress'] || 0, icon: Clock, color: '#ffd700' },
    { label: 'Completed', value: statusMap['completed'] || 0, icon: CheckCircle, color: '#c8ff00' },
  ]

  return (
    <div className="animate-fade-in">
      <h1 className="font-display text-5xl tracking-wider mb-7">ANALYTICS</h1>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-5 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-0.5" style={{ background: color }} />
            <div className="flex items-start justify-between mb-3">
              <p className="text-[10px] text-[#444460] uppercase tracking-widest">{label}</p>
              <Icon size={14} style={{ color, opacity: 0.6 }} />
            </div>
            <p className="font-display text-5xl tracking-wider" style={{ color }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Task breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card p-6">
          <h2 className="font-display text-2xl tracking-wider mb-5">TASK BREAKDOWN</h2>
          <div className="space-y-3">
            {[
              { label: 'To Do', key: 'todo', color: '#444460' },
              { label: 'In Progress', key: 'in-progress', color: '#ffd700' },
              { label: 'Completed', key: 'completed', color: '#c8ff00' },
            ].map(({ label, key, color }) => {
              const count = statusMap[key] || 0
              const pct = stats.totalTasks ? Math.round((count / stats.totalTasks) * 100) : 0
              return (
                <div key={key}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span style={{ color }}>{label}</span>
                    <span className="text-[#444460]">{count} ({pct}%)</span>
                  </div>
                  <div className="h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
                    <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Recent users */}
        <div className="card p-6">
          <h2 className="font-display text-2xl tracking-wider mb-5">RECENT USERS</h2>
          <div className="space-y-3">
            {stats.recentUsers.map(u => (
              <div key={u._id} className="flex items-center justify-between py-2"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold"
                    style={{ background: 'rgba(200,255,0,0.08)', color: '#c8ff00' }}>
                    {u.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-xs text-[#ccccdd]">{u.name}</div>
                    <div className="text-[10px] text-[#444460]">{u.email}</div>
                  </div>
                </div>
                <span className={`badge badge-${u.role}`}>{u.role}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
