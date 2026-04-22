'use client'
import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { api } from '@/lib/api'
import { Task, TaskFormData, Pagination } from '@/types'
import TaskCard from '@/components/tasks/TaskCard'
import TaskModal from '@/components/tasks/TaskModal'
import { Plus, Search, ChevronLeft, ChevronRight } from 'lucide-react'

const FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'To Do', value: 'todo' },
  { label: 'In Progress', value: 'in-progress' },
  { label: 'Completed', value: 'completed' },
]

export default function DashboardPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  const fetchTasks = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page), limit: '9' })
      if (filter !== 'all') params.append('status', filter)
      if (search) params.append('search', search)
      const { data } = await api.get(`/tasks?${params}`)
      setTasks(data.data)
      setPagination(data.pagination)
    } catch {
      toast.error('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }, [filter, search, page])

  useEffect(() => { fetchTasks() }, [fetchTasks])

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => { setPage(1); fetchTasks() }, 400)
    return () => clearTimeout(t)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  const handleSave = async (formData: TaskFormData) => {
    if (editingTask) {
      await api.put(`/tasks/${editingTask._id}`, formData)
      toast.success('Task updated!')
    } else {
      await api.post('/tasks', formData)
      toast.success('Task created!')
    }
    fetchTasks()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this task?')) return
    try {
      await api.delete(`/tasks/${id}`)
      toast.success('Task deleted')
      fetchTasks()
    } catch {
      toast.error('Failed to delete')
    }
  }

  const openEdit = (task: Task) => { setEditingTask(task); setModalOpen(true) }
  const openCreate = () => { setEditingTask(null); setModalOpen(true) }

  // Stats from current page
  const counts = tasks.reduce((acc, t) => { acc[t.status] = (acc[t.status] || 0) + 1; return acc }, {} as Record<string, number>)

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between mb-7 gap-4">
        <div>
          <h1 className="font-display text-5xl tracking-wider">MY TASKS</h1>
          <p className="text-xs text-[#444460] mt-1">
            {pagination ? `${pagination.total} task${pagination.total !== 1 ? 's' : ''} total` : 'Loading...'}
          </p>
        </div>
        <button className="btn-volt flex-shrink-0" onClick={openCreate}>
          <Plus size={15} /> New Task
        </button>
      </div>

      {/* Stat pills */}
      <div className="flex gap-3 mb-6 flex-wrap">
        {[
          { label: 'Todo', val: counts['todo'] || 0, color: '#444460' },
          { label: 'In Progress', val: counts['in-progress'] || 0, color: '#ffd700' },
          { label: 'Done', val: counts['completed'] || 0, color: '#c8ff00' },
        ].map(s => (
          <div key={s.label} className="flex items-center gap-2 px-4 py-2 rounded-full"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
            <span className="text-lg font-display tracking-wider" style={{ color: s.color }}>{s.val}</span>
            <span className="text-xs text-[#444460]">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Filters + Search */}
      <div className="flex flex-wrap gap-2 mb-6">
        <div className="relative flex-1 min-w-48">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#444460]" />
          <input className="input-base pl-8" placeholder="Search tasks..."
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-1.5 p-1 rounded-lg" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.05)' }}>
          {FILTERS.map(f => (
            <button key={f.value}
              onClick={() => { setFilter(f.value); setPage(1) }}
              className="px-3 py-1.5 rounded-md text-xs transition-all"
              style={{
                fontFamily: 'var(--font-mono)',
                background: filter === f.value ? '#c8ff00' : 'transparent',
                color: filter === f.value ? '#0a0a10' : '#444460',
              }}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tasks grid */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="spinner" style={{ width: 28, height: 28, borderWidth: 2.5 }} />
        </div>
      ) : tasks.length === 0 ? (
        <div className="text-center py-24">
          <div className="font-display text-6xl text-[#1a1a28] mb-3">EMPTY</div>
          <p className="text-xs text-[#333355]">No tasks found. Create one to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {tasks.map(task => (
            <TaskCard key={task._id} task={task} onEdit={openEdit} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <button className="btn-ghost" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
            <ChevronLeft size={14} />
          </button>
          {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(p => (
            <button key={p} onClick={() => setPage(p)}
              className="w-8 h-8 rounded-lg text-xs transition-all"
              style={{
                fontFamily: 'var(--font-mono)',
                background: p === page ? '#c8ff00' : 'rgba(255,255,255,0.04)',
                color: p === page ? '#0a0a10' : '#555570',
                border: '1px solid rgba(255,255,255,0.06)',
              }}>
              {p}
            </button>
          ))}
          <button className="btn-ghost" disabled={page >= pagination.totalPages} onClick={() => setPage(p => p + 1)}>
            <ChevronRight size={14} />
          </button>
        </div>
      )}

      <TaskModal open={modalOpen} onClose={() => setModalOpen(false)}
        onSave={handleSave} editTask={editingTask} />
    </div>
  )
}
