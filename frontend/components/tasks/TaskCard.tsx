import { Task } from '@/types'
import { Pencil, Trash2, Calendar } from 'lucide-react'

interface TaskCardProps {
  task: Task
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
}

export default function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'completed'

  return (
    <div className="card card-hover p-5 flex flex-col gap-3 animate-fade-up">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-display text-lg tracking-wide leading-tight flex-1">{task.title}</h3>
      </div>

      {task.description && (
        <p className="text-xs text-[#555570] leading-relaxed line-clamp-2">{task.description}</p>
      )}

      <div className="flex flex-wrap gap-2">
        <span className={`badge badge-${task.status}`}>{task.status}</span>
        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
      </div>

      {task.dueDate && (
        <div className={`flex items-center gap-1.5 text-xs ${isOverdue ? 'text-[#ff4d1c]' : 'text-[#444460]'}`}>
          <Calendar size={11} />
          {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          {isOverdue && ' · Overdue'}
        </div>
      )}

      {task.tags && task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {task.tags.map(tag => (
            <span key={tag} className="text-[10px] px-2 py-0.5 rounded"
              style={{ background: 'rgba(200,255,0,0.06)', color: '#888855', border: '1px solid rgba(200,255,0,0.1)' }}>
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex gap-2 pt-1 mt-auto">
        <button onClick={() => onEdit(task)} className="btn-ghost flex-1 justify-center">
          <Pencil size={12} /> Edit
        </button>
        <button onClick={() => onDelete(task._id)} className="btn-danger">
          <Trash2 size={12} />
        </button>
      </div>
    </div>
  )
}
