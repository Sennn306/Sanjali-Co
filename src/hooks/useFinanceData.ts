import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import {
  subscribeBudgetPlans,
  subscribeExpenses,
  subscribeIncomes,
  subscribeWishlists,
} from '../services/firestore'
import type { BudgetPlan, Expense, Income, Wishlist } from '../types/finance'

export interface FinanceDataState {
  incomes: Income[]
  expenses: Expense[]
  wishlists: Wishlist[]
  budgetPlans: BudgetPlan[]
  loading: boolean
  isEmpty: boolean
  error: string | null
}

export function useFinanceData(): FinanceDataState {
  const { user } = useAuth()
  const [incomes, setIncomes] = useState<Income[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [wishlists, setWishlists] = useState<Wishlist[]>([])
  const [budgetPlans, setBudgetPlans] = useState<BudgetPlan[]>([])
  const [loadedFlags, setLoadedFlags] = useState({
    incomes: false,
    expenses: false,
    wishlists: false,
    budgetPlans: false,
  })
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!user) {
      setIncomes([])
      setExpenses([])
      setWishlists([])
      setBudgetPlans([])
      setLoadedFlags({
        incomes: true,
        expenses: true,
        wishlists: true,
        budgetPlans: true,
      })
      setError(null)
      return
    }

    setLoadedFlags({
      incomes: false,
      expenses: false,
      wishlists: false,
      budgetPlans: false,
    })
    setError(null)

    const handleError = (err: Error) => {
      console.error('Firestore listener error:', err)
      setError(
        'Gagal memuat data dari Firestore. Pastikan aturan keamanan Firestore mengizinkan akses user yang login.',
      )
      setLoadedFlags({
        incomes: true,
        expenses: true,
        wishlists: true,
        budgetPlans: true,
      })
    }

    const unsubIncomes = subscribeIncomes(
      user.uid,
      (data) => {
        setIncomes(data)
        setLoadedFlags((prev) => ({ ...prev, incomes: true }))
      },
      handleError,
    )

    const unsubExpenses = subscribeExpenses(
      user.uid,
      (data) => {
        setExpenses(data)
        setLoadedFlags((prev) => ({ ...prev, expenses: true }))
      },
      handleError,
    )

    const unsubWishlists = subscribeWishlists(
      user.uid,
      (data) => {
        setWishlists(data)
        setLoadedFlags((prev) => ({ ...prev, wishlists: true }))
      },
      handleError,
    )

    const unsubPlans = subscribeBudgetPlans(
      user.uid,
      (data) => {
        setBudgetPlans(data)
        setLoadedFlags((prev) => ({ ...prev, budgetPlans: true }))
      },
      handleError,
    )

    return () => {
      unsubIncomes()
      unsubExpenses()
      unsubWishlists()
      unsubPlans()
    }
  }, [user])

  const loading =
    !loadedFlags.incomes ||
    !loadedFlags.expenses ||
    !loadedFlags.wishlists ||
    !loadedFlags.budgetPlans

  const isEmpty =
    !loading &&
    incomes.length === 0 &&
    expenses.length === 0 &&
    wishlists.length === 0

  return {
    incomes,
    expenses,
    wishlists,
    budgetPlans,
    loading,
    isEmpty,
    error,
  }
}
