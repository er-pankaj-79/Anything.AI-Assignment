export interface User {
  _id: string
  name: string
  email: string
  role: 'user' | 'admin'
  isActive: boolean
  lastLogin?: string
  createdAt: string
}

export interface Task {
  _id: string
  title: string
  description?: string
  status: 'todo' | 'in-progress' | 'completed'
  priority: 'low' | 'medium' | 'high'
  dueDate?: string
  tags?: string[]
  owner: User | string
  createdAt: string
  updatedAt: string
}

export interface Pagination {
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
  timestamp: string
}

export interface TaskFormData {
  title: string
  description?: string
  status: Task['status']
  priority: Task['priority']
  dueDate?: string
  tags?: string[]
}
