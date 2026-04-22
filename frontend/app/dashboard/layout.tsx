'use client'
import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { api, clearSession, getStoredUser } from '@/lib/api'
import { User } from '@/types'
import {
  CheckSquare, User as UserIcon, Shield, BarChart2,
  LogOut, Menu, X, Zap
} from 'lucide-react'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [user, setUser] = useState<User | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    const stored = getStoredUser()
    if (!stored) { router.replace('/auth'); return }
    setUser(stored)
  }, [router])

  const handleLogout = async () => {
    try { await api.post('/auth/logout') } catch {}
    clearSession()
    toast.success('Logged out')
    router.push('/auth')
  }

  const navItems = [
    { href: '/dashboard', label: 'My Tasks', icon: CheckSquare },
    { href: '/dashboard/profile', label: 'Profile', icon: UserIcon },
    ...(user?.role === 'admin' ? [
      { href: '/dashboard/admin', label: 'Users', icon: Shield },
      { href: '/dashboard/admin/stats', label: 'Analytics', icon: BarChart2 },
    ] : []),
  ]

  if (!user) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
    </div>
  )

  return (
    <div className="min-h-screen flex flex-col">
      {/* TOPBAR */}
      <header className="sticky top-0 z-50 flex items-center justify-between px-5 py-3"
        style={{ background: 'rgba(10,10,16,0.95)', borderBottom: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(12px)' }}>
        <div className="flex items-center gap-3">
          <button className="lg:hidden p-1.5 text-[#555570]" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="flex items-center gap-2">
            <Zap size={16} color="#c8ff00" />
            <span className="font-display text-2xl tracking-wider" style={{ color: '#c8ff00' }}>TASKFLOW</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
            <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
              style={{ background: '#c8ff00', color: '#0a0a10' }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <span className="text-xs text-[#aaaacc]">{user.name.split(' ')[0]}</span>
            <span className={`badge badge-${user.role}`}>{user.role}</span>
          </div>
          <button onClick={handleLogout} className="btn-ghost">
            <LogOut size={13} /> <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1">
        {/* SIDEBAR */}
        <aside className={`
          fixed lg:static inset-y-0 left-0 z-40 w-56 flex-shrink-0
          transition-transform duration-300
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          pt-16 lg:pt-0
        `}
          style={{ background: 'rgba(10,10,16,0.98)', borderRight: '1px solid rgba(255,255,255,0.05)' }}>
          <nav className="p-3 space-y-1 mt-4">
            <p className="text-[10px] text-[#333355] uppercase tracking-widest px-3 mb-3">Navigation</p>
            {navItems.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href}
                className={`nav-item ${pathname === href ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}>
                <Icon size={14} />
                <span>{label}</span>
              </Link>
            ))}
          </nav>
        </aside>

        {/* Backdrop for mobile sidebar */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-30 lg:hidden bg-black/60"
            onClick={() => setSidebarOpen(false)} />
        )}

        {/* MAIN */}
        <main className="flex-1 overflow-y-auto p-5 lg:p-7">
          {children}
        </main>
      </div>
    </div>
  )
}
