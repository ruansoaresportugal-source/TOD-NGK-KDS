import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Generate or get device ID
function getDeviceId() {
  let deviceId = localStorage.getItem('restaurant-device-id');
  if (!deviceId) {
    deviceId = `tablet-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('restaurant-device-id', deviceId);
  }
  return deviceId;
}

export const useCart = create(
  persist(
    (set, get) => ({
      tableNumber: null,
      deviceId: getDeviceId(),
      paymentPreference: null,
      items: [],
      setTableNumber: (table) => set({ tableNumber: table }),
      setPaymentPreference: (pref) => set({ paymentPreference: pref }),
      addItem: (newItem) => set((state) => {
        const existing = state.items.find(i => i.menuItemId === newItem.menuItemId);
        if (existing) {
          return {
            items: state.items.map(i =>
              i.menuItemId === newItem.menuItemId
                ? { ...i, quantity: i.quantity + 1 }
                : i
            )
          };
        }
        return { items: [...state.items, { ...newItem, quantity: 1 }] };
      }),
      removeItem: (id) => set((state) => ({
        items: state.items.filter(i => i.menuItemId !== id)
      })),
      updateQuantity: (id, delta) => set((state) => {
        const items = state.items.map(i => {
          if (i.menuItemId === id) {
            return { ...i, quantity: Math.max(0, i.quantity + delta) };
          }
          return i;
        }).filter(i => i.quantity > 0);
        return { items };
      }),
      updateNotes: (id, notes) => set((state) => ({
        items: state.items.map(i => i.menuItemId === id ? { ...i, notes } : i)
      })),
      clearCart: () => set({ items: [], paymentPreference: null }),
      total: () => {
        const state = get();
        return state.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      }
    }),
    {
      name: 'restaurant-cart-storage',
    }
  )
);
