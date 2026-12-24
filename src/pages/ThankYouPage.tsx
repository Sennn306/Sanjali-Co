import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, Home, Sparkles } from 'lucide-react'
import { AppLayout } from '../components/AppLayout'
import { SaliMascot } from '../components/SaliMascot'
import type { ThankYouState } from '../types/finance'

const DEFAULT_STATE: ThankYouState = {
  type: 'income',
  title: 'Mantap! Catatanmu sudah tersimpan!',
  message: 'Sali bangga banget kamu rajin mencatat keuanganmu hari ini.',
  trackerPath: '/cek/finance',
  trackerLabel: 'Lihat Tracker',
}

export function ThankYouPage() {
  const location = useLocation()
  const state = (location.state as ThankYouState | null) ?? DEFAULT_STATE

  return (
    <AppLayout>
      <div className="max-w-lg mx-auto py-4 sm:py-8 animate-pop-in">
        <div className="bg-white border border-[#E9D8FD] rounded-3xl p-8 sm:p-10 text-center shadow-[0_12px_40px_rgba(27,38,79,0.06)]">
          <div className="flex justify-center">
            <SaliMascot mood="celebrating" size="lg" />
          </div>

          <span className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#F5F0FF] border border-[#E9D8FD] text-xs font-bold text-[#7C3AED]">
            <Sparkles className="w-3.5 h-3.5" />
            Berhasil Disimpan
          </span>

          <h1 className="mt-3 text-2xl sm:text-3xl font-display font-extrabold text-[#1B264F]">
            {state.title}
          </h1>

          <p className="mt-2.5 text-sm text-[#1B264F]/75 leading-relaxed max-w-sm mx-auto">
            {state.message}
          </p>

          {state.highlight && (
            <div className="mt-5 inline-flex items-center px-5 py-2.5 rounded-2xl bg-[#E9D8FD]/70 border border-[#C8B6FF] text-base font-display font-extrabold text-[#1B264F]">
              {state.highlight}
            </div>
          )}

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to={state.trackerPath}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#1B264F] hover:bg-[#2B3A70] text-white font-bold px-6 py-3.5 text-sm shadow-sm transition-colors"
            >
              <span>{state.trackerLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/home"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#F5F0FF] hover:bg-[#E9D8FD] text-[#1B264F] border border-[#E9D8FD] font-bold px-6 py-3.5 text-sm transition-colors"
            >
              <Home className="w-4 h-4" />
              <span>Kembali ke Menu Utama</span>
            </Link>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
