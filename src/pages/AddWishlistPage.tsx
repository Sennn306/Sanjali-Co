import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react'
import { AmountInput } from '../components/AmountInput'
import { AppLayout } from '../components/AppLayout'
import { ProLockOverlay } from '../components/ProLockOverlay'
import { SaliMascot } from '../components/SaliMascot'
import { useAuth } from '../contexts/AuthContext'
import { useSubscription } from '../contexts/SubscriptionContext'
import { useFinanceData } from '../hooks/useFinanceData'
import { addWishlist } from '../services/firestore'
import type { ThankYouState } from '../types/finance'
import { formatRupiah } from '../utils/format'

export function AddWishlistPage() {
  const { user } = useAuth()
  const { isPro } = useSubscription()
  const { wishlists, loading: dataLoading } = useFinanceData()
  const navigate = useNavigate()

  const isAtFreeLimit = !dataLoading && !isPro && wishlists.length >= 2

  const [title, setTitle] = useState('')
  const [targetAmount, setTargetAmount] = useState(0)
  const [savedAmount, setSavedAmount] = useState(0)
  const [targetDate, setTargetDate] = useState('')
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!user || isAtFreeLimit) return
    if (!title.trim()) {
      setError('Kasih nama barang atau tujuan wishlist kamu dulu ya.')
      return
    }
    if (targetAmount <= 0) {
      setError('Harga target harus lebih dari Rp0 ya.')
      return
    }

    setSubmitting(true)
    try {
      await addWishlist(user.uid, {
        title: title.trim(),
        targetAmount,
        savedAmount: Math.max(0, savedAmount),
        targetDate: targetDate || undefined,
        note,
      })

      const state: ThankYouState = {
        type: 'wishlist',
        title: 'Wishlist barumu sudah dicatat!',
        message: `"${title.trim()}" sudah masuk daftar impianmu. Yuk nabung pelan-pelan bareng Sali!`,
        highlight: `Target ${formatRupiah(targetAmount)}`,
        trackerPath: '/cek/wishlist',
        trackerLabel: 'Lihat Tracker',
      }
      navigate('/thank-you', { state, replace: true })
    } catch (err) {
      console.error('Add wishlist error:', err)
      setError('Gagal menyimpan wishlist. Cek koneksi atau aturan Firestore kamu ya.')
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

        <ProLockOverlay
          locked={isAtFreeLimit}
          title="Batas Wishlist Gratis Tercapai"
          description="Batas 2 Wishlist di paket Gratis tercapai. Upgrade ke Pro untuk wishlist tanpa batas!"
        >
        <div className="bg-white border border-[#E9D8FD] rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#F5F0FF]">
            <div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#F5F0FF] text-[#7C3AED] text-xs font-bold">
                Target Baru
              </span>
              <h1 className="mt-2 text-2xl font-display font-extrabold text-[#1B264F]">
                Add Wishlist
              </h1>
              <p className="text-xs sm:text-sm text-[#1B264F]/65 mt-1">
                Tulis barang atau tujuan yang lagi pengen kamu capai.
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
                htmlFor="wishlist-title"
                className="block text-xs font-bold text-[#1B264F] mb-1.5"
              >
                Nama Barang / Tujuan
              </label>
              <input
                id="wishlist-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Headphone Noise Cancelling"
                required
                autoFocus
                className="w-full rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#1B264F] placeholder:text-[#1B264F]/35 focus:bg-white focus:border-[#C8B6FF] focus:outline-none focus:ring-2 focus:ring-[#E9D8FD] transition"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="wishlist-target"
                  className="block text-xs font-bold text-[#1B264F] mb-1.5"
                >
                  Harga Target
                </label>
                <AmountInput
                  id="wishlist-target"
                  value={targetAmount}
                  onChange={setTargetAmount}
                  placeholder="450.000"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="wishlist-saved"
                  className="block text-xs font-bold text-[#1B264F] mb-1.5"
                >
                  Tabungan Awal{' '}
                  <span className="font-normal text-[#1B264F]/50">(opsional)</span>
                </label>
                <AmountInput
                  id="wishlist-saved"
                  value={savedAmount}
                  onChange={setSavedAmount}
                  placeholder="0"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="wishlist-date"
                className="block text-xs font-bold text-[#1B264F] mb-1.5"
              >
                Target Tanggal{' '}
                <span className="font-normal text-[#1B264F]/50">(opsional)</span>
              </label>
              <input
                id="wishlist-date"
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#1B264F] focus:bg-white focus:border-[#C8B6FF] focus:outline-none focus:ring-2 focus:ring-[#E9D8FD] transition"
              />
            </div>

            <div>
              <label
                htmlFor="wishlist-note"
                className="block text-xs font-bold text-[#1B264F] mb-1.5"
              >
                Catatan <span className="font-normal text-[#1B264F]/50">(opsional)</span>
              </label>
              <textarea
                id="wishlist-note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Contoh: Biar fokus nugas di kafe atau kos"
                className="w-full rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#1B264F] placeholder:text-[#1B264F]/35 focus:bg-white focus:border-[#C8B6FF] focus:outline-none focus:ring-2 focus:ring-[#E9D8FD] transition resize-none"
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
        </ProLockOverlay>
      </div>
    </AppLayout>
  )
}
