import type { Metadata } from 'next'
import { Toaster } from 'react-hot-toast'
import './globals.css'

export const metadata: Metadata = {
  title: 'TaskFlow — Scalable Task Manager',
  description: 'JWT-secured task management with role-based access control',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=IBM+Plex+Mono:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#0a0a10] text-white antialiased">
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: '#141420',
              color: '#e0e0f0',
              border: '1px solid #2a2a40',
              fontFamily: "'IBM Plex Mono', monospace",
              fontSize: '13px',
            },
            success: { iconTheme: { primary: '#c8ff00', secondary: '#0a0a10' } },
            error: { iconTheme: { primary: '#ff4d1c', secondary: '#0a0a10' } },
          }}
        />
      </body>
    </html>
  )
}
