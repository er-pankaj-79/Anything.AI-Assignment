'use client'
import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { Task, TaskFormData } from '@/types'

interface TaskModalProps {
  open: boolean
  onClose: () => void
  onSave: (data: TaskFormData) => Promise<void>
  editTask?: Task | null
}

const INITIAL: TaskFormData = {
  title: '', description: '', status: 'todo', priority: 'medium', dueDate: '', tags: []
}

export default function TaskModal({ open, onClose, onSave, editTask }: TaskModalProps) {
  const [form, setForm] = useState<TaskFormData>(INITIAL)
  const [tagsInput, setTagsInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (editTask) {
      setForm({
        title: editTask.title,
        description: editTask.description || '',
        status: editTask.status,
        priority: editTask.priority,
        dueDate: editTask.dueDate ? editTask.dueDate.split('T')[0] : '',
        tags: editTask.tags || [],
      })
      setTagsInput(editTask.tags?.join(', ') || '')
    } else {
      setForm(INITIAL)
      setTagsInput('')
    }
    setError('')
  }, [editTask, open])

  if (!open) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) { setError('Title is required.'); return }
    setLoading(true)
    setError('')
    try {
      const tags = tagsInput ? tagsInput.split(',').map(t => t.trim()).filter(Boolean) : []
      await onSave({ ...form, tags, dueDate: form.dueDate || undefined })
      onClose()
    } catch (err: unknown) {
      const errs = (err as { response?: { data?: { errors?: Array<{message:string}>, message?: string } } })?.response?.data
      setError(errs?.errors?.map(e => e.message).join(', ') || errs?.message || 'Failed to save')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="card w-full max-w-lg p-7 animate-fade-up">
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-display text-3xl tracking-wider">
            {editTask ? 'EDIT TASK' : 'NEW TASK'}
          </h2>
          <button onClick={onClose} className="p-2 rounded-lg text-[#444460] hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-lg text-xs"
            style={{ background: 'rgba(255,77,28,0.1)', border: '1px solid rgba(255,77,28,0.25)', color: '#ff7755' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="form-label">Title *</label>
            <input className="input-base" placeholder="Enter task title"
              value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
          </div>
          <div>
            <label className="form-label">Description</label>
            <textarea className="input-base" rows={3} placeholder="Describe the task..."
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="form-label">Status</label>
              <select className="input-base" value={form.status}
                onChange={e => setForm(f => ({ ...f, status: e.target.value as Task['status'] }))}>
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div>
              <label className="form-label">Priority</label>
              <select className="input-base" value={form.priority}
                onChange={e => setForm(f => ({ ...f, priority: e.target.value as Task['priority'] }))}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          <div>
            <label className="form-label">Due Date</label>
            <input type="date" className="input-base"
              value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} />
          </div>
          <div>
            <label className="form-label">Tags (comma separated)</label>
            <input className="input-base" placeholder="frontend, urgent, design"
              value={tagsInput} onChange={e => setTagsInput(e.target.value)} />
          </div>
          <div className="flex gap-3 pt-2 justify-end">
            <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-volt" disabled={loading}>
              {loading ? <><span className="spinner" />Saving...</> : editTask ? 'Save Changes →' : 'Create Task →'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
