import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { SaliMascot } from './SaliMascot'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="bento-card px-10 py-8 flex flex-col items-center">
          <SaliMascot mood="greeting" size="md" />
          <p className="mt-4 text-sm font-semibold text-[#1B264F]">
            Sebentar ya, Sali lagi nyiapin catatanmu...
          </p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <Navigate
        to="/auth"
        state={{ from: `${location.pathname}${location.search}` }}
        replace
      />
    )
  }

  return <>{children}</>
}
