import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, ShoppingItem, Category, ViewMode, SortMode, ThemeMode, PurchaseHistory, OwnerFilter } from '../types'
import { DEFAULT_CATEGORIES } from '../utils/categories'

interface AppState {
  // Auth
  user: User | null
  setUser: (user: User | null) => void

  // Items
  items: ShoppingItem[]
  setItems: (items: ShoppingItem[]) => void
  addItem: (item: ShoppingItem) => void
  updateItem: (id: string, updates: Partial<ShoppingItem>) => void
  deleteItem: (id: string) => void
  purchaseItem: (id: string) => void
  toggleFavorite: (id: string) => void

  // Purchase History
  purchaseHistory: PurchaseHistory[]
  addToPurchaseHistory: (item: ShoppingItem) => void

  // Categories
  categories: Category[]
  setCategories: (categories: Category[]) => void

  // UI State
  viewMode: ViewMode
  setViewMode: (mode: ViewMode) => void
  sortMode: SortMode
  setSortMode: (mode: SortMode) => void
  themeMode: ThemeMode
  setThemeMode: (mode: ThemeMode) => void
  searchQuery: string
  setSearchQuery: (query: string) => void

  // Geteiltes Haushaltskonto: gehört dieses Gerät Konrad? (wird pro Gerät gespeichert)
  isKonradDevice: boolean
  setIsKonradDevice: (value: boolean) => void
  ownerFilter: OwnerFilter
  setOwnerFilter: (filter: OwnerFilter) => void

  // Loading states
  isLoading: boolean
  setIsLoading: (loading: boolean) => void
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      // Auth
      user: null,
      setUser: (user) => set({ user }),

      // Items
      items: [],
      setItems: (items) => set({ items }),
      addItem: (item) => set((state) => ({ items: [...state.items, item] })),
      updateItem: (id, updates) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, ...updates, updatedAt: Date.now() } : item
          ),
        })),
      deleteItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),
      purchaseItem: (id) =>
        set((state) => {
          const item = state.items.find((i) => i.id === id)
          if (item) {
            // Add to history
            const existingHistory = state.purchaseHistory.find(
              (h) => h.itemName.toLowerCase() === item.name.toLowerCase()
            )

            const newHistory = existingHistory
              ? state.purchaseHistory.map((h) =>
                  h.itemName.toLowerCase() === item.name.toLowerCase()
                    ? { ...h, purchasedAt: Date.now(), frequency: h.frequency + 1 }
                    : h
                )
              : [
                  ...state.purchaseHistory,
                  {
                    id: Date.now().toString(),
                    itemName: item.name,
                    category: item.category,
                    emoji: item.emoji,
                    brand: item.brand,
                    purchasedAt: Date.now(),
                    frequency: 1,
                  },
                ]

            return {
              items: state.items.filter((i) => i.id !== id),
              purchaseHistory: newHistory,
            }
          }
          return state
        }),
      toggleFavorite: (id) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, favorite: !item.favorite, updatedAt: Date.now() } : item
          ),
        })),

      // Purchase History
      purchaseHistory: [],
      addToPurchaseHistory: (item) =>
        set((state) => {
          const existing = state.purchaseHistory.find(
            (h) => h.itemName.toLowerCase() === item.name.toLowerCase()
          )

          if (existing) {
            return {
              purchaseHistory: state.purchaseHistory.map((h) =>
                h.itemName.toLowerCase() === item.name.toLowerCase()
                  ? { ...h, purchasedAt: Date.now(), frequency: h.frequency + 1 }
                  : h
              ),
            }
          }

          return {
            purchaseHistory: [
              ...state.purchaseHistory,
              {
                id: Date.now().toString(),
                itemName: item.name,
                category: item.category,
                emoji: item.emoji,
                brand: item.brand,
                purchasedAt: Date.now(),
                frequency: 1,
              },
            ],
          }
        }),

      // Categories
      categories: DEFAULT_CATEGORIES,
      setCategories: (categories) => set({ categories }),

      // UI State
      viewMode: 'all',
      setViewMode: (mode) => set({ viewMode: mode }),
      sortMode: 'recent',
      setSortMode: (mode) => set({ sortMode: mode }),
      themeMode: 'auto',
      setThemeMode: (mode) => set({ themeMode: mode }),
      searchQuery: '',
      setSearchQuery: (query) => set({ searchQuery: query }),
      isKonradDevice: false,
      setIsKonradDevice: (value) => set({ isKonradDevice: value }),
      ownerFilter: 'all',
      setOwnerFilter: (filter) => set({ ownerFilter: filter }),

      // Loading
      isLoading: false,
      setIsLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: 'shopping-list-storage',
      version: 1,
      // v1: Die Kategorien sind fest im Code definiert und werden nicht mehr gespeichert –
      // sonst würde eine alte, gespeicherte Liste neue Kategorien verdecken.
      migrate: (persisted) => {
        const state = { ...(persisted as Record<string, unknown>) }
        delete state.categories
        return state
      },
      partialize: (state) => ({
        viewMode: state.viewMode,
        sortMode: state.sortMode,
        themeMode: state.themeMode,
        purchaseHistory: state.purchaseHistory,
        isKonradDevice: state.isKonradDevice,
        ownerFilter: state.ownerFilter,
      }),
    }
  )
)
