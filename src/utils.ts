import type { ConditionGrade, EvaluationState, OfferBreakdown } from './types'

const brandMap: Record<string, number> = {
  Apple: 42999,
  Samsung: 37999,
  OnePlus: 34999,
  Google: 36999,
  Nothing: 28999,
}

export const getDevicePrice = (brand: string, model: string, variant: string) => {
  const base = brandMap[brand] ?? 24000
  const modelBoost = model.includes('Pro') ? 8000 : model.includes('Ultra') ? 12000 : 0
  const variantBoost = variant.includes('256') ? 5000 : 0
  return base + modelBoost + variantBoost
}

export const calculateOffer = (state: EvaluationState): OfferBreakdown => {
  const base = getDevicePrice(state.selectedBrand, state.selectedModel, state.selectedVariant)
  const failedChecks = state.checks.filter((check) => check.failed).length
  const conditionPenalty: Record<ConditionGrade, number> = {
    Flawless: 0,
    'Minor Scratches': 7,
    'Dented / Cracked Screen': 24,
  }

  const functionalDeduction = failedChecks * 8
  const cosmeticDeduction = conditionPenalty[state.condition]
  const accessoryDeduction =
    (!state.accessories.charger ? 4 : 0) +
    (!state.accessories.box ? 3 : 0) +
    (!state.accessories.bill ? 5 : 0) +
    (state.accessories.warrantyMonths < 6 ? 3 : 0)

  const totalDeductions = Math.min(60, functionalDeduction + cosmeticDeduction + accessoryDeduction)
  const final = Math.max(0, Math.round(base * (1 - totalDeductions / 100)))

  const deductions = [
    { label: 'Functional checks', amount: Math.round(base * (functionalDeduction / 100)) },
    { label: 'Cosmetic condition', amount: Math.round(base * (cosmeticDeduction / 100)) },
    { label: 'Accessories & warranty', amount: Math.round(base * (accessoryDeduction / 100)) },
  ].filter((item) => item.amount > 0)

  return { base, deductions, final }
}
