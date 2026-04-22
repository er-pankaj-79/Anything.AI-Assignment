'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { getStoredUser } from '@/lib/api'

export default function Home() {
  const router = useRouter()
  useEffect(() => {
    const user = getStoredUser()
    router.replace(user ? '/dashboard' : '/auth')
  }, [router])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="spinner" style={{ width: 32, height: 32, borderWidth: 3 }} />
    </div>
  )
}
