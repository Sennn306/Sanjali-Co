import type { BudgetAllocation, BudgetPeriod, ExpenseCategory } from '../types/finance'

const STUDENT_BASE_WEIGHTS: Record<ExpenseCategory, number> = {
  Makan: 35,
  'Kos & Utilitas': 25,
  Kuliah: 12,
  Transport: 10,
  Tabungan: 10,
  Hiburan: 8,
  Lainnya: 5,
}

export function calculateBudgetPlan(
  totalAmount: number,
  selectedCategories: ExpenseCategory[],
  period: BudgetPeriod,
): BudgetAllocation[] {
  const safeTotal = Math.max(0, Math.round(totalAmount))
  const uniqueCategories = Array.from(new Set(selectedCategories))

  if (safeTotal === 0 || uniqueCategories.length === 0) {
    return []
  }

  const totalWeight = uniqueCategories.reduce(
    (sum, category) => sum + (STUDENT_BASE_WEIGHTS[category] ?? 10),
    0,
  )

  const rawAllocations = uniqueCategories.map((category) => {
    const weight = STUDENT_BASE_WEIGHTS[category] ?? 10
    const exactPercentage = (weight / totalWeight) * 100
    const exactAmount = (weight / totalWeight) * safeTotal
    return {
      category,
      weight,
      exactPercentage,
      percentage: Math.floor(exactPercentage),
      percentageRemainder: exactPercentage - Math.floor(exactPercentage),
      amount: Math.floor(exactAmount),
      amountRemainder: exactAmount - Math.floor(exactAmount),
    }
  })

  // Distribute remaining percentage points using largest remainder method so sum === 100%
  const remainingPercent =
    100 - rawAllocations.reduce((sum, item) => sum + item.percentage, 0)
  const byPercentRemainder = [...rawAllocations].sort(
    (a, b) => b.percentageRemainder - a.percentageRemainder,
  )
  for (let i = 0; i < remainingPercent; i++) {
    byPercentRemainder[i % byPercentRemainder.length].percentage += 1
  }

  // Distribute remaining rupiah so sum === safeTotal (assign to largest category)
  const allocatedSum = rawAllocations.reduce((sum, item) => sum + item.amount, 0)
  const remainderRupiah = safeTotal - allocatedSum
  if (remainderRupiah !== 0) {
    const largest = [...rawAllocations].sort((a, b) => b.weight - a.weight)[0]
    largest.amount += remainderRupiah
  }

  return rawAllocations
    .sort((a, b) => b.amount - a.amount)
    .map((item) => {
      let dailyAmount = item.amount
      let weeklyAmount = item.amount

      if (period === 'Bulanan') {
        dailyAmount = Math.round(item.amount / 30)
        weeklyAmount = Math.round(item.amount / 4)
      } else if (period === 'Mingguan') {
        dailyAmount = Math.round(item.amount / 7)
        weeklyAmount = item.amount
      } else {
        dailyAmount = item.amount
        weeklyAmount = item.amount * 7
      }

      return {
        category: item.category,
        percentage: item.percentage,
        amount: item.amount,
        dailyAmount,
        weeklyAmount,
      }
    })
}
