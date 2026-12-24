import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react'
import { AmountInput } from '../components/AmountInput'
import { AppLayout } from '../components/AppLayout'
import { SaliMascot } from '../components/SaliMascot'
import { useAuth } from '../contexts/AuthContext'
import { addIncome } from '../services/firestore'
import {
  INCOME_SOURCES,
  type IncomeSource,
  type ThankYouState,
} from '../types/finance'
import { formatRupiah, getTodayISO } from '../utils/format'

const PRESET_AMOUNTS = [500000, 1000000, 1500000, 2000000]

export function AddIncomePage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const [amount, setAmount] = useState(0)
  const [source, setSource] = useState<IncomeSource>('Orang Tua')
  const [date, setDate] = useState(getTodayISO())
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!user) return
    if (amount <= 0) {
      setError('Masukkan nominal uang bulanan yang lebih dari Rp0 ya.')
      return
    }
    if (!date) {
      setError('Pilih tanggal pemasukan dulu ya.')
      return
    }

    setSubmitting(true)
    try {
      await addIncome(user.uid, {
        amount,
        source,
        date,
        note,
      })

      const state: ThankYouState = {
        type: 'income',
        title: 'Yeay! Uang bulanan tercatat!',
        message: `Pemasukan dari ${source} sudah Sali simpan ke catatanmu. Jangan lupa sisihkan sedikit buat tabungan ya!`,
        highlight: `+ ${formatRupiah(amount)}`,
        trackerPath: '/cek/finance',
        trackerLabel: 'Lihat Tracker',
      }
      navigate('/thank-you', { state, replace: true })
    } catch (err) {
      console.error('Add income error:', err)
      setError('Gagal menyimpan pemasukan. Cek koneksi atau aturan Firestore kamu ya.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AppLayout>
      <div className="max-w-xl mx-auto space-y-5 animate-pop-in">
        <Link
          to="/home"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B264F]/70 hover:text-[#1B264F] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Menu Utama</span>
        </Link>

        <div className="bg-white border border-[#E9D8FD] rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#F5F0FF]">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                Pemasukan Baru
              </span>
              <h1 className="mt-2 text-2xl font-display font-extrabold text-[#1B264F]">
                Add Uang Bulanan
              </h1>
              <p className="text-xs sm:text-sm text-[#1B264F]/65 mt-1">
                Catat kiriman ortu, beasiswa, atau hasil part-time kamu.
              </p>
            </div>
            <SaliMascot mood="noting" size="sm" className="shrink-0" />
          </div>

          {error && (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-3 text-sm text-rose-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="income-amount"
                className="block text-xs font-bold text-[#1B264F] mb-1.5"
              >
                Nominal Pemasukan
              </label>
              <AmountInput
                id="income-amount"
                value={amount}
                onChange={setAmount}
                placeholder="1.500.000"
                required
                autoFocus
              />
              <div className="mt-2.5 flex flex-wrap gap-2">
                {PRESET_AMOUNTS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(preset)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                      amount === preset
                        ? 'bg-[#1B264F] text-white border-[#1B264F]'
                        : 'bg-[#F5F0FF] text-[#1B264F] border-[#E9D8FD] hover:bg-[#E9D8FD]'
                    }`}
                  >
                    {formatRupiah(preset)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-bold text-[#1B264F] mb-2">
                Sumber Dana
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {INCOME_SOURCES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setSource(item)}
                    className={`px-3 py-2.5 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                      source === item
                        ? 'bg-[#1B264F] text-white border-[#1B264F] shadow-sm'
                        : 'bg-[#FAF7F2] text-[#1B264F] border-[#E9D8FD] hover:bg-[#F5F0FF]'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="income-date"
                className="block text-xs font-bold text-[#1B264F] mb-1.5"
              >
                Tanggal
              </label>
              <input
                id="income-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 px-4 py-3 text-sm font-medium text-[#1B264F] focus:bg-white focus:border-[#C8B6FF] focus:outline-none focus:ring-2 focus:ring-[#E9D8FD] transition"
              />
            </div>

            <div>
              <label
                htmlFor="income-note"
                className="block text-xs font-bold text-[#1B264F] mb-1.5"
              >
                Catatan <span className="font-normal text-[#1B264F]/50">(opsional)</span>
              </label>
              <input
                id="income-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Contoh: Kiriman bulan ini dari Ibu"
                className="w-full rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#1B264F] placeholder:text-[#1B264F]/35 focus:bg-white focus:border-[#C8B6FF] focus:outline-none focus:ring-2 focus:ring-[#E9D8FD] transition"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-2xl bg-[#1B264F] hover:bg-[#2B3A70] disabled:opacity-60 text-white font-bold py-3.5 text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              <span>Done</span>
            </button>
          </form>
        </div>
      </div>
    </AppLayout>
  )
}
