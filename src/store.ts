import { create } from 'zustand'
import type { EvaluationState, FunctionalCheck } from './types'

const defaultChecks: FunctionalCheck[] = [
  { key: 'screen', label: 'Screen touch response', icon: '🖐️', failed: false },
  { key: 'camera', label: 'Camera quality', icon: '📷', failed: false },
  { key: 'battery', label: 'Battery health', icon: '🔋', failed: false },
  { key: 'speaker', label: 'Speakers', icon: '🔊', failed: false },
  { key: 'connectivity', label: 'Wi‑Fi / Bluetooth', icon: '📡', failed: false },
]

const initialState: EvaluationState = {
  step: 1,
  selectedBrand: 'Apple',
  selectedModel: 'iPhone 13',
  selectedVariant: '128 GB',
  price: 42999,
  checks: defaultChecks,
  condition: 'Minor Scratches',
  accessories: {
    charger: true,
    box: false,
    bill: true,
    warrantyMonths: 12,
  },
  pickupAddress: '',
  pickupSlot: 'Tomorrow, 11:00 AM',
}

export type DeviceStore = EvaluationState & {
  setStep: (step: number) => void
  setSelectedBrand: (brand: string) => void
  setSelectedModel: (model: string) => void
  setSelectedVariant: (variant: string) => void
  toggleCheck: (key: FunctionalCheck['key']) => void
  setCondition: (condition: EvaluationState['condition']) => void
  setAccessory: (field: keyof EvaluationState['accessories'], value: boolean | number) => void
  setPickupInfo: (address: string, slot: string) => void
  reset: () => void
}

export const useDeviceStore = create<DeviceStore>((set) => ({
  ...initialState,
  setStep: (step) => set({ step }),
  setSelectedBrand: (selectedBrand) => set({ selectedBrand }),
  setSelectedModel: (selectedModel) => set({ selectedModel }),
  setSelectedVariant: (selectedVariant) => set({ selectedVariant }),
  toggleCheck: (key) =>
    set((state) => ({
      checks: state.checks.map((check) =>
        check.key === key ? { ...check, failed: !check.failed } : check,
      ),
    })),
  setCondition: (condition) => set({ condition }),
  setAccessory: (field, value) =>
    set((state) => ({
      accessories: {
        ...state.accessories,
        [field]: value,
      },
    })),
  setPickupInfo: (pickupAddress, pickupSlot) => set({ pickupAddress, pickupSlot }),
  reset: () => set(initialState),
}))
