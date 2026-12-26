import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Crown,
  Loader2,
  Pencil,
  PiggyBank,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { AmountInput } from '../components/AmountInput'
import { AppLayout } from '../components/AppLayout'
import { SaliMascot } from '../components/SaliMascot'
import { useAuth } from '../contexts/AuthContext'
import { useSubscription } from '../contexts/SubscriptionContext'
import { useFinanceData } from '../hooks/useFinanceData'
import {
  addWishlistSaving,
  deleteWishlist,
  seedStudentSampleData,
  updateWishlist,
} from '../services/firestore'
import type { Wishlist } from '../types/finance'
import { formatDateID, formatRupiah } from '../utils/format'

const QUICK_SAVE_PRESETS = [10000, 25000, 50000, 100000]

export function WishlistTrackerPage() {
  const { user } = useAuth()
  const { isPro } = useSubscription()
  const { wishlists, loading, isEmpty, error } = useFinanceData()

  const isAtFreeLimit = !isPro && wishlists.length >= 2

  const [seeding, setSeeding] = useState(false)

  // Quick Save modal
  const [savingTarget, setSavingTarget] = useState<Wishlist | null>(null)
  const [savingAmount, setSavingAmount] = useState(50000)
  const [submittingSave, setSubmittingSave] = useState(false)

  // Edit modal
  const [editingItem, setEditingItem] = useState<Wishlist | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editTargetAmount, setEditTargetAmount] = useState(0)
  const [editSavedAmount, setEditSavedAmount] = useState(0)
  const [editTargetDate, setEditTargetDate] = useState('')
  const [editNote, setEditNote] = useState('')
  const [submittingEdit, setSubmittingEdit] = useState(false)

  // Delete confirmation modal
  const [deletingItem, setDeletingItem] = useState<Wishlist | null>(null)
  const [submittingDelete, setSubmittingDelete] = useState(false)

  const stats = useMemo(() => {
    const totalSaved = wishlists.reduce((sum, w) => sum + w.savedAmount, 0)
    const achieved = wishlists.filter((w) => w.savedAmount >= w.targetAmount).length
    return {
      totalCount: wishlists.length,
      totalSaved,
      achieved,
    }
  }, [wishlists])

  const handleSeed = async () => {
    if (!user || seeding) return
    setSeeding(true)
    try {
      await seedStudentSampleData(user.uid)
    } catch (err) {
      console.error('Seed error:', err)
    } finally {
      setSeeding(false)
    }
  }

  const openSaveModal = (wishlist: Wishlist) => {
    setSavingTarget(wishlist)
    const remaining = Math.max(0, wishlist.targetAmount - wishlist.savedAmount)
    setSavingAmount(remaining > 0 && remaining < 50000 ? remaining : 50000)
  }

  const handleConfirmSave = async (e: FormEvent) => {
    e.preventDefault()
    if (!user || !savingTarget || savingAmount <= 0) return
    setSubmittingSave(true)
    try {
      await addWishlistSaving(user.uid, savingTarget.id, savingAmount)
      setSavingTarget(null)
    } catch (err) {
      console.error('Quick save error:', err)
    } finally {
      setSubmittingSave(false)
    }
  }

  const openEditModal = (wishlist: Wishlist) => {
    setEditingItem(wishlist)
    setEditTitle(wishlist.title)
    setEditTargetAmount(wishlist.targetAmount)
    setEditSavedAmount(wishlist.savedAmount)
    setEditTargetDate(wishlist.targetDate || '')
    setEditNote(wishlist.note)
  }

  const handleConfirmEdit = async (e: FormEvent) => {
    e.preventDefault()
    if (!user || !editingItem || !editTitle.trim() || editTargetAmount <= 0) return
    setSubmittingEdit(true)
    try {
      await updateWishlist(user.uid, editingItem.id, {
        title: editTitle.trim(),
        targetAmount: editTargetAmount,
        savedAmount: Math.max(0, editSavedAmount),
        targetDate: editTargetDate || '',
        note: editNote,
      })
      setEditingItem(null)
    } catch (err) {
      console.error('Edit wishlist error:', err)
    } finally {
      setSubmittingEdit(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!user || !deletingItem) return
    setSubmittingDelete(true)
    try {
      await deleteWishlist(user.uid, deletingItem.id)
      setDeletingItem(null)
    } catch (err) {
      console.error('Delete wishlist error:', err)
    } finally {
      setSubmittingDelete(false)
    }
  }

  return (
    <AppLayout>
      <div className="space-y-6 animate-pop-in">
        {/* Top bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Link
              to="/home"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B264F]/70 hover:text-[#1B264F] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Menu Utama</span>
            </Link>
            <div className="mt-1 flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-[#1B264F]">
                Wishlist Tracker
              </h1>
              {!loading &&
                (isPro ? (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#D8F3DC] border border-[#1B4332]/15 text-[#1B4332] text-xs font-bold">
                    <Sparkles className="w-3.5 h-3.5" strokeWidth={2.2} />
                    Wishlist Tanpa Batas (PRO)
                  </span>
                ) : (
                  <div className="inline-flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold tabular-nums ${
                        isAtFreeLimit
                          ? 'bg-[#FFE5E5] border-[#9B2226]/20 text-[#9B2226]'
                          : 'bg-[#F4EEFF] border-[#1B264F]/12 text-[#1B264F]'
                      }`}
                    >
                      {wishlists.length}/2 Wishlist (Gratis)
                    </span>
                    {isAtFreeLimit && (
                      <Link
                        to="/upgrade"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1B264F] text-[#E9D8FD] text-[11px] font-bold hover:bg-[#2A3973] transition-colors"
                      >
                        <Crown className="w-3 h-3" strokeWidth={2.2} />
                        Upgrade Pro
                      </Link>
                    )}
                  </div>
                ))}
            </div>
          </div>

          <Link
            to="/add/wishlist"
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#1B264F] hover:bg-[#2B3A70] text-white font-bold text-xs sm:text-sm px-4 py-2.5 transition-colors self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Wishlist</span>
          </Link>
        </div>

        {error && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        {/* Summary stats */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-3xl bg-white border border-[#E9D8FD] p-5 shadow-sm">
            <p className="text-xs font-bold text-[#1B264F]/60">Total Wishlist</p>
            <p className="mt-2 text-2xl font-display font-extrabold text-[#1B264F]">
              {loading ? '...' : stats.totalCount}
            </p>
          </div>
          <div className="rounded-3xl bg-[#1B264F] text-white p-5 shadow-sm">
            <p className="text-xs font-bold text-white/75">Total Tabungan Terkumpul</p>
            <p className="mt-2 text-2xl font-display font-extrabold">
              {loading ? '...' : formatRupiah(stats.totalSaved)}
            </p>
          </div>
          <div className="rounded-3xl bg-[#F5F0FF] border border-[#E9D8FD] p-5 shadow-sm">
            <p className="text-xs font-bold text-[#7C3AED]">Sudah Tercapai</p>
            <p className="mt-2 text-2xl font-display font-extrabold text-[#1B264F]">
              {loading ? '...' : `${stats.achieved} / ${stats.totalCount}`}
            </p>
          </div>
        </section>

        {/* List / Empty State */}
        {loading ? (
          <div className="bg-white border border-[#E9D8FD] rounded-3xl p-10 text-center text-sm text-[#1B264F]/60">
            Memuat daftar wishlist...
          </div>
        ) : wishlists.length === 0 ? (
          <section className="bg-white border border-[#E9D8FD] rounded-3xl p-8 sm:p-10 text-center shadow-sm">
            <div className="flex justify-center">
              <SaliMascot mood="empty" size="lg" />
            </div>
            <h2 className="mt-3 text-xl font-display font-extrabold text-[#1B264F]">
              Belum ada wishlist yang dikejar
            </h2>
            <p className="mt-1.5 text-sm text-[#1B264F]/65 max-w-md mx-auto">
              Tambahkan barang atau tujuan impianmu biar Sali bisa bantu pantau progres tabunganmu setiap minggu.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/add/wishlist"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#1B264F] hover:bg-[#2B3A70] text-white font-bold text-sm px-5 py-3 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Wishlist Pertama</span>
              </Link>
              {isEmpty && (
                <button
                  type="button"
                  onClick={handleSeed}
                  disabled={seeding}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#E9D8FD] hover:bg-[#C8B6FF] text-[#1B264F] font-bold text-sm px-5 py-3 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {seeding ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  <span>Isi Data Contoh Mahasiswa</span>
                </button>
              )}
            </div>
          </section>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {wishlists.map((item) => {
              const progress =
                item.targetAmount > 0
                  ? Math.min(100, Math.round((item.savedAmount / item.targetAmount) * 100))
                  : 0
              const isAchieved = item.savedAmount >= item.targetAmount
              const remaining = Math.max(0, item.targetAmount - item.savedAmount)

              return (
                <article
                  key={item.id}
                  className={`rounded-3xl bg-white border p-5 sm:p-6 shadow-sm flex flex-col justify-between gap-4 transition-all ${
                    isAchieved ? 'border-emerald-300 ring-1 ring-emerald-100' : 'border-[#E9D8FD]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            isAchieved
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-[#F5F0FF] text-[#7C3AED] border border-[#E9D8FD]'
                          }`}
                        >
                          {isAchieved ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <PiggyBank className="w-3 h-3" />
                          )}
                          {isAchieved ? 'Tercapai' : 'Sedang Ditabung'}
                        </span>
                        <h2 className="mt-2.5 text-lg font-display font-extrabold text-[#1B264F] leading-snug">
                          {item.title}
                        </h2>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          aria-label={`Edit ${item.title}`}
                          className="p-2 rounded-xl text-[#1B264F]/55 hover:text-[#1B264F] hover:bg-[#F5F0FF] transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingItem(item)}
                          aria-label={`Hapus ${item.title}`}
                          className="p-2 rounded-xl text-[#1B264F]/55 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {item.note && (
                      <p className="mt-1.5 text-xs text-[#1B264F]/65">{item.note}</p>
                    )}

                    {item.targetDate && (
                      <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#1B264F]/55">
                        <Calendar className="w-3.5 h-3.5 text-[#7C3AED]" />
                        Target: {formatDateID(item.targetDate)}
                      </p>
                    )}

                    {/* Progress Bar */}
                    <div className="mt-5 space-y-2">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-display font-extrabold text-[#1B264F]">
                          {formatRupiah(item.savedAmount)}{' '}
                          <span className="text-xs font-semibold text-[#1B264F]/50">
                            / {formatRupiah(item.targetAmount)}
                          </span>
                        </span>
                        <span
                          className={`text-sm font-display font-extrabold ${
                            isAchieved ? 'text-emerald-600' : 'text-[#7C3AED]'
                          }`}
                        >
                          {progress}%
                        </span>
                      </div>

                      <div className="h-3 w-full rounded-full bg-[#F5F0FF] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isAchieved
                              ? 'bg-emerald-500'
                              : 'bg-gradient-to-r from-[#C8B6FF] to-[#7C3AED]'
                          }`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      <p className="text-[11px] text-[#1B264F]/60">
                        {isAchieved
                          ? 'Selamat! Targetmu sudah tercapai!'
                          : `Kurang ${formatRupiah(remaining)} lagi buat tercapai.`}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openSaveModal(item)}
                    className={`w-full rounded-2xl py-3 text-sm font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                      isAchieved
                        ? 'bg-[#F5F0FF] hover:bg-[#E9D8FD] text-[#1B264F]'
                        : 'bg-[#1B264F] hover:bg-[#2B3A70] text-white'
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Nabung</span>
                  </button>
                </article>
              )
            })}
          </section>
        )}
      </div>

      {/* Quick Save Modal */}
      {savingTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#1B264F]/40 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white border border-[#E9D8FD] rounded-3xl p-6 shadow-xl animate-pop-in">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-lg font-display font-extrabold text-[#1B264F]">
                  + Nabung Cepat
                </h2>
                <p className="text-xs text-[#1B264F]/65 mt-0.5">{savingTarget.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setSavingTarget(null)}
                className="p-1.5 rounded-full text-[#1B264F]/60 hover:bg-[#F5F0FF] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmSave} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#1B264F] mb-1.5">
                  Nominal Tambahan Tabungan
                </label>
                <AmountInput
                  value={savingAmount}
                  onChange={setSavingAmount}
                  required
                  autoFocus
                />
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {QUICK_SAVE_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSavingAmount(preset)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                        savingAmount === preset
                          ? 'bg-[#1B264F] text-white border-[#1B264F]'
                          : 'bg-[#F5F0FF] text-[#1B264F] border-[#E9D8FD] hover:bg-[#E9D8FD]'
                      }`}
                    >
                      +{formatRupiah(preset)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-[#FAF7F2] border border-[#E9D8FD] px-4 py-3 text-xs flex items-center justify-between">
                <span className="text-[#1B264F]/65">Total setelah nabung</span>
                <span className="font-display font-extrabold text-[#1B264F]">
                  {formatRupiah(savingTarget.savedAmount + savingAmount)}
                </span>
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setSavingTarget(null)}
                  className="flex-1 rounded-2xl bg-[#F5F0FF] hover:bg-[#E9D8FD] text-[#1B264F] font-bold py-3 text-sm transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submittingSave || savingAmount <= 0}
                  className="flex-1 rounded-2xl bg-[#1B264F] hover:bg-[#2B3A70] text-white font-bold py-3 text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {submittingSave && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Tambah Tabungan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Wishlist Modal */}
      {editingItem && (
        <div
          className="fixed inset-0 z-50 bg-[#1B264F]/40 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white border border-[#E9D8FD] rounded-3xl p-6 shadow-xl animate-pop-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-display font-extrabold text-[#1B264F]">
                Edit Wishlist
              </h2>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-1.5 rounded-full text-[#1B264F]/60 hover:bg-[#F5F0FF] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#1B264F] mb-1.5">
                  Nama Barang / Tujuan
                </label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                  className="w-full rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#1B264F] focus:bg-white focus:border-[#C8B6FF] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#1B264F] mb-1.5">
                    Harga Target
                  </label>
                  <AmountInput
                    value={editTargetAmount}
                    onChange={setEditTargetAmount}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1B264F] mb-1.5">
                    Tabungan Terkumpul
                  </label>
                  <AmountInput
                    value={editSavedAmount}
                    onChange={setEditSavedAmount}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1B264F] mb-1.5">
                  Target Tanggal (opsional)
                </label>
                <input
                  type="date"
                  value={editTargetDate}
                  onChange={(e) => setEditTargetDate(e.target.value)}
                  className="w-full rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#1B264F] focus:bg-white focus:border-[#C8B6FF] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1B264F] mb-1.5">
                  Catatan (opsional)
                </label>
                <input
                  type="text"
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  className="w-full rounded-2xl border border-[#E9D8FD] bg-[#FAF7F2]/60 px-4 py-3 text-sm text-[#1B264F] focus:bg-white focus:border-[#C8B6FF] focus:outline-none"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="flex-1 rounded-2xl bg-[#F5F0FF] hover:bg-[#E9D8FD] text-[#1B264F] font-bold py-3 text-sm transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submittingEdit}
                  className="flex-1 rounded-2xl bg-[#1B264F] hover:bg-[#2B3A70] text-white font-bold py-3 text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {submittingEdit && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Simpan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingItem && (
        <div
          className="fixed inset-0 z-50 bg-[#1B264F]/40 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm bg-white border border-[#E9D8FD] rounded-3xl p-6 shadow-xl animate-pop-in text-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-5 h-5" />
            </div>
            <h2 className="mt-4 text-lg font-display font-extrabold text-[#1B264F]">
              Hapus wishlist ini?
            </h2>
            <p className="mt-1.5 text-sm text-[#1B264F]/70">
              &ldquo;{deletingItem.title}&rdquo; akan dihapus permanen dari daftar wishlist-mu.
            </p>
            <div className="mt-6 flex gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                className="flex-1 rounded-2xl bg-[#F5F0FF] hover:bg-[#E9D8FD] text-[#1B264F] font-bold py-2.5 text-sm transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={submittingDelete}
                className="flex-1 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {submittingDelete && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Hapus</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
