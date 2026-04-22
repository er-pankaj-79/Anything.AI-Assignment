'use client'
import { useEffect, useState } from 'react'
import { api } from '@/lib/api'
import { User } from '@/types'
import { Shield, Mail, Clock, Calendar } from 'lucide-react'

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/auth/me').then(({ data }) => {
      setUser(data.data.user)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <div className="spinner" style={{ width: 28, height: 28, borderWidth: 2.5 }} />
    </div>
  )

  if (!user) return null

  return (
    <div className="animate-fade-in max-w-lg">
      <h1 className="font-display text-5xl tracking-wider mb-7">PROFILE</h1>

      <div className="card p-8">
        {/* Avatar */}
        <div className="flex items-center gap-5 mb-8">
          <div className="w-16 h-16 rounded-xl flex items-center justify-center font-display text-3xl"
            style={{ background: 'rgba(200,255,0,0.1)', border: '1px solid rgba(200,255,0,0.2)', color: '#c8ff00' }}>
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="font-display text-2xl tracking-wide">{user.name}</div>
            <span className={`badge badge-${user.role} mt-1`}>{user.role}</span>
          </div>
        </div>

        {/* Details */}
        <div className="space-y-4">
          {[
            { icon: Mail, label: 'Email', value: user.email },
            { icon: Shield, label: 'Role', value: user.role.toUpperCase() },
            { icon: Calendar, label: 'Member Since', value: new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) },
            ...(user.lastLogin ? [{ icon: Clock, label: 'Last Login', value: new Date(user.lastLogin).toLocaleString() }] : []),
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center justify-between py-3"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="flex items-center gap-2 text-xs text-[#444460] uppercase tracking-widest">
                <Icon size={12} /> {label}
              </div>
              <div className="text-sm text-[#aaaacc]">{value}</div>
            </div>
          ))}
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-2 text-xs text-[#444460] uppercase tracking-widest">
              Status
            </div>
            <div className="flex items-center gap-1.5 text-sm" style={{ color: user.isActive ? '#c8ff00' : '#ff4d1c' }}>
              <span className="w-1.5 h-1.5 rounded-full inline-block" style={{ background: user.isActive ? '#c8ff00' : '#ff4d1c' }} />
              {user.isActive ? 'Active' : 'Inactive'}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
