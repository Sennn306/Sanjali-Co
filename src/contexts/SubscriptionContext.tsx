import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import {
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import { useAuth } from './AuthContext'

export type SubscriptionPlan = 'free' | 'bulanan' | 'semester'

export interface SubscriptionContextValue {
  isPro: boolean
  plan: SubscriptionPlan
  paymentMethod: string
  upgradedAt: number | null
  loading: boolean
  activatePro: (
    plan: 'bulanan' | 'semester',
    paymentMethod: string,
  ) => Promise<void>
  resetToFree: () => Promise<void>
}

const SubscriptionContext = createContext<SubscriptionContextValue | null>(null)

function toMillisOrNull(value: unknown): number | null {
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
  return null
}

function subscriptionDocRef(uid: string) {
  return doc(db, 'users', uid, 'settings', 'subscription')
}

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth()

  const [isPro, setIsPro] = useState(false)
  const [plan, setPlan] = useState<SubscriptionPlan>('free')
  const [paymentMethod, setPaymentMethod] = useState('')
  const [upgradedAt, setUpgradedAt] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (authLoading) return

    if (!user) {
      setIsPro(false)
      setPlan('free')
      setPaymentMethod('')
      setUpgradedAt(null)
      setLoading(false)
      return
    }

    setLoading(true)
    const unsubscribe = onSnapshot(
      subscriptionDocRef(user.uid),
      (snapshot) => {
        if (!snapshot.exists()) {
          setIsPro(false)
          setPlan('free')
          setPaymentMethod('')
          setUpgradedAt(null)
        } else {
          const data = snapshot.data()
          const rawPlan = data.plan
          const normalizedPlan: SubscriptionPlan =
            rawPlan === 'bulanan' || rawPlan === 'semester' ? rawPlan : 'free'
          const activePro = Boolean(data.isPro)

          setIsPro(activePro)
          setPlan(activePro ? normalizedPlan : 'free')
          setPaymentMethod(typeof data.paymentMethod === 'string' ? data.paymentMethod : '')
          setUpgradedAt(toMillisOrNull(data.upgradedAt))
        }
        setLoading(false)
      },
      (err) => {
        console.error('Subscription listener error:', err)
        setIsPro(false)
        setPlan('free')
        setPaymentMethod('')
        setUpgradedAt(null)
        setLoading(false)
      },
    )

    return unsubscribe
  }, [user, authLoading])

  const activatePro = useCallback(
    async (nextPlan: 'bulanan' | 'semester', method: string) => {
      if (!user) throw new Error('User belum login')
      await setDoc(
        subscriptionDocRef(user.uid),
        {
          isPro: true,
          plan: nextPlan,
          paymentMethod: method,
          upgradedAt: serverTimestamp(),
        },
        { merge: true },
      )
    },
    [user],
  )

  const resetToFree = useCallback(async () => {
    if (!user) throw new Error('User belum login')
    await setDoc(
      subscriptionDocRef(user.uid),
      {
        isPro: false,
        plan: 'free',
        paymentMethod: '',
        upgradedAt: null,
      },
      { merge: true },
    )
  }, [user])

  return (
    <SubscriptionContext.Provider
      value={{
        isPro,
        plan,
        paymentMethod,
        upgradedAt,
        loading,
        activatePro,
        resetToFree,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSubscription(): SubscriptionContextValue {
  const context = useContext(SubscriptionContext)
  if (!context) {
    throw new Error('useSubscription harus digunakan di dalam SubscriptionProvider')
  }
  return context
}
