import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  increment,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import {
  BUDGET_CATEGORIES,
  type BudgetAllocation,
  type BudgetPeriod,
  type BudgetPlan,
  type Expense,
  type ExpenseCategory,
  type Income,
  type IncomeSource,
  type Wishlist,
} from '../types/finance'
import { calculateBudgetPlan } from '../utils/budgetCalculator'
import { getTodayISO } from '../utils/format'

function toMillis(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (value instanceof Timestamp) return value.toMillis()
  if (
    typeof value === 'object' &&
    value !== null &&
    'toMillis' in value &&
    typeof (value as { toMillis: unknown }).toMillis === 'function'
  ) {
    return (value as { toMillis: () => number }).toMillis()
  }
  return Date.now()
}

function userCollection(uid: string, name: 'incomes' | 'expenses' | 'wishlists' | 'budget_plans') {
  return collection(db, 'users', uid, name)
}

export function subscribeIncomes(
  uid: string,
  onData: (items: Income[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  return onSnapshot(
    userCollection(uid, 'incomes'),
    (snapshot) => {
      const items: Income[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data()
        return {
          id: docSnap.id,
          amount: Number(data.amount ?? 0),
          source: (data.source as IncomeSource) ?? 'Lainnya',
          date: String(data.date ?? ''),
          note: String(data.note ?? ''),
          createdAt: toMillis(data.createdAt),
        }
      })
      items.sort((a, b) => {
        if (b.date !== a.date) return b.date.localeCompare(a.date)
        return b.createdAt - a.createdAt
      })
      onData(items)
    },
    (err) => onError(err),
  )
}

export function subscribeExpenses(
  uid: string,
  onData: (items: Expense[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  return onSnapshot(
    userCollection(uid, 'expenses'),
    (snapshot) => {
      const items: Expense[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data()
        return {
          id: docSnap.id,
          amount: Number(data.amount ?? 0),
          category: (data.category as ExpenseCategory) ?? 'Lainnya',
          description: String(data.description ?? ''),
          date: String(data.date ?? ''),
          createdAt: toMillis(data.createdAt),
        }
      })
      items.sort((a, b) => {
        if (b.date !== a.date) return b.date.localeCompare(a.date)
        return b.createdAt - a.createdAt
      })
      onData(items)
    },
    (err) => onError(err),
  )
}

export function subscribeWishlists(
  uid: string,
  onData: (items: Wishlist[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  return onSnapshot(
    userCollection(uid, 'wishlists'),
    (snapshot) => {
      const items: Wishlist[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data()
        return {
          id: docSnap.id,
          title: String(data.title ?? ''),
          targetAmount: Number(data.targetAmount ?? 0),
          savedAmount: Number(data.savedAmount ?? 0),
          targetDate: data.targetDate ? String(data.targetDate) : undefined,
          note: String(data.note ?? ''),
          createdAt: toMillis(data.createdAt),
        }
      })
      items.sort((a, b) => b.createdAt - a.createdAt)
      onData(items)
    },
    (err) => onError(err),
  )
}

export function subscribeBudgetPlans(
  uid: string,
  onData: (items: BudgetPlan[]) => void,
  onError: (err: Error) => void,
): Unsubscribe {
  return onSnapshot(
    userCollection(uid, 'budget_plans'),
    (snapshot) => {
      const items: BudgetPlan[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data()
        return {
          id: docSnap.id,
          totalAmount: Number(data.totalAmount ?? 0),
          period: (data.period as BudgetPeriod) ?? 'Bulanan',
          allocations: Array.isArray(data.allocations)
            ? (data.allocations as BudgetAllocation[])
            : [],
          createdAt: toMillis(data.createdAt),
        }
      })
      items.sort((a, b) => b.createdAt - a.createdAt)
      onData(items)
    },
    (err) => onError(err),
  )
}

// Incomes CRUD
export async function addIncome(
  uid: string,
  payload: Omit<Income, 'id' | 'createdAt'>,
): Promise<void> {
  await addDoc(userCollection(uid, 'incomes'), {
    amount: Math.round(payload.amount),
    source: payload.source,
    date: payload.date,
    note: payload.note.trim(),
    createdAt: serverTimestamp(),
  })
}

export async function updateIncome(
  uid: string,
  id: string,
  payload: Partial<Omit<Income, 'id' | 'createdAt'>>,
): Promise<void> {
  const ref = doc(db, 'users', uid, 'incomes', id)
  await updateDoc(ref, {
    ...payload,
    ...(payload.amount !== undefined ? { amount: Math.round(payload.amount) } : {}),
    ...(payload.note !== undefined ? { note: payload.note.trim() } : {}),
  })
}

export async function deleteIncome(uid: string, id: string): Promise<void> {
  await deleteDoc(doc(db, 'users', uid, 'incomes', id))
}

// Expenses CRUD
export async function addExpense(
  uid: string,
  payload: Omit<Expense, 'id' | 'createdAt'>,
): Promise<void> {
  await addDoc(userCollection(uid, 'expenses'), {
    amount: Math.round(payload.amount),
    category: payload.category,
    description: payload.description.trim(),
    date: payload.date,
    createdAt: serverTimestamp(),
  })
}

export async function updateExpense(
  uid: string,
  id: string,
  payload: Partial<Omit<Expense, 'id' | 'createdAt'>>,
): Promise<void> {
  const ref = doc(db, 'users', uid, 'expenses', id)
  await updateDoc(ref, {
    ...payload,
    ...(payload.amount !== undefined ? { amount: Math.round(payload.amount) } : {}),
    ...(payload.description !== undefined ? { description: payload.description.trim() } : {}),
  })
}

export async function deleteExpense(uid: string, id: string): Promise<void> {
  await deleteDoc(doc(db, 'users', uid, 'expenses', id))
}

// Wishlists CRUD
export async function addWishlist(
  uid: string,
  payload: Omit<Wishlist, 'id' | 'createdAt'>,
): Promise<void> {
  await addDoc(userCollection(uid, 'wishlists'), {
    title: payload.title.trim(),
    targetAmount: Math.round(payload.targetAmount),
    savedAmount: Math.max(0, Math.round(payload.savedAmount)),
    targetDate: payload.targetDate || '',
    note: payload.note.trim(),
    createdAt: serverTimestamp(),
  })
}

export async function updateWishlist(
  uid: string,
  id: string,
  payload: Partial<Omit<Wishlist, 'id' | 'createdAt'>>,
): Promise<void> {
  const ref = doc(db, 'users', uid, 'wishlists', id)
  await updateDoc(ref, {
    ...payload,
    ...(payload.title !== undefined ? { title: payload.title.trim() } : {}),
    ...(payload.targetAmount !== undefined
      ? { targetAmount: Math.round(payload.targetAmount) }
      : {}),
    ...(payload.savedAmount !== undefined
      ? { savedAmount: Math.max(0, Math.round(payload.savedAmount)) }
      : {}),
    ...(payload.note !== undefined ? { note: payload.note.trim() } : {}),
  })
}

export async function addWishlistSaving(
  uid: string,
  id: string,
  addedAmount: number,
): Promise<void> {
  const safeAdded = Math.max(0, Math.round(addedAmount))
  if (safeAdded === 0) return
  const ref = doc(db, 'users', uid, 'wishlists', id)
  await updateDoc(ref, {
    savedAmount: increment(safeAdded),
  })
}

export async function deleteWishlist(uid: string, id: string): Promise<void> {
  await deleteDoc(doc(db, 'users', uid, 'wishlists', id))
}

// Budget Plans CRUD
export async function saveBudgetPlan(
  uid: string,
  payload: Omit<BudgetPlan, 'id' | 'createdAt'>,
): Promise<void> {
  await addDoc(userCollection(uid, 'budget_plans'), {
    totalAmount: Math.round(payload.totalAmount),
    period: payload.period,
    allocations: payload.allocations,
    createdAt: serverTimestamp(),
  })
}

export async function deleteBudgetPlan(uid: string, id: string): Promise<void> {
  await deleteDoc(doc(db, 'users', uid, 'budget_plans', id))
}

// Sample student data seeding for demos/presentations
function formatLocalMonthDate(day: number): string {
  const now = new Date()
  const maxDay = Math.min(day, now.getDate())
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const safeDay = String(Math.max(1, maxDay)).padStart(2, '0')
  return `${year}-${month}-${safeDay}`
}

function getFutureDateISO(daysFromNow: number): string {
  const future = new Date()
  future.setDate(future.getDate() + daysFromNow)
  const year = future.getFullYear()
  const month = String(future.getMonth() + 1).padStart(2, '0')
  const day = String(future.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export async function seedStudentSampleData(uid: string): Promise<void> {
  const batch = writeBatch(db)
  const today = getTodayISO()

  // 1. Income: Rp1.500.000
  const incomeRef = doc(userCollection(uid, 'incomes'))
  batch.set(incomeRef, {
    amount: 1500000,
    source: 'Orang Tua' as IncomeSource,
    date: formatLocalMonthDate(1),
    note: 'Kiriman uang bulanan kos',
    createdAt: serverTimestamp(),
  })

  // 2. Realistic student expenses
  const sampleExpenses: Array<{
    amount: number
    category: ExpenseCategory
    description: string
    date: string
  }> = [
    {
      amount: 550000,
      category: 'Kos & Utilitas',
      description: 'Bayar sewa kos & WiFi',
      date: formatLocalMonthDate(2),
    },
    {
      amount: 350000,
      category: 'Makan',
      description: 'Warteg & belanja bahan masak',
      date: formatLocalMonthDate(5),
    },
    {
      amount: 120000,
      category: 'Kuliah',
      description: 'Print modul & fotokopi catatan',
      date: formatLocalMonthDate(7),
    },
    {
      amount: 85000,
      category: 'Transport',
      description: 'Isi bensin & ojek online kampus',
      date: formatLocalMonthDate(9),
    },
    {
      amount: 65000,
      category: 'Hiburan',
      description: 'Ngopi bareng teman kelompok',
      date: today,
    },
  ]

  for (const exp of sampleExpenses) {
    const expRef = doc(userCollection(uid, 'expenses'))
    batch.set(expRef, {
      ...exp,
      createdAt: serverTimestamp(),
    })
  }

  // 3. Two realistic wishlists
  const wishlist1Ref = doc(userCollection(uid, 'wishlists'))
  batch.set(wishlist1Ref, {
    title: 'Headphone Noise Cancelling',
    targetAmount: 450000,
    savedAmount: 175000,
    targetDate: getFutureDateISO(45),
    note: 'Biar fokus nugas di kafe & kos',
    createdAt: serverTimestamp(),
  })

  const wishlist2Ref = doc(userCollection(uid, 'wishlists'))
  batch.set(wishlist2Ref, {
    title: 'Keyboard Mechanical 75%',
    targetAmount: 600000,
    savedAmount: 240000,
    targetDate: getFutureDateISO(75),
    note: 'Buat ngetik skripsi lebih nyaman',
    createdAt: serverTimestamp(),
  })

  // 4. One active monthly budget plan for Rp1.500.000
  const planRef = doc(userCollection(uid, 'budget_plans'))
  batch.set(planRef, {
    totalAmount: 1500000,
    period: 'Bulanan' as BudgetPeriod,
    allocations: calculateBudgetPlan(1500000, BUDGET_CATEGORIES, 'Bulanan'),
    createdAt: serverTimestamp(),
  })

  await batch.commit()
}
