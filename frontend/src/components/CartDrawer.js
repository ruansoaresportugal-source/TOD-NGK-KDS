import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Minus, Plus, ShoppingBag, ChefHat, CreditCard, Banknote, Smartphone } from 'lucide-react';
import { useCart } from '../lib/store';
import { useCreateOrder } from '../hooks/useOrders';
import { useNavigate } from 'react-router-dom';

const paymentOptions = [
  { value: 'terminal', label: 'Terminal POS', icon: CreditCard },
  { value: 'mbway', label: 'MB WAY', icon: Smartphone },
  { value: 'multibanco', label: 'Multibanco', icon: CreditCard },
  { value: 'cash', label: 'Dinheiro', icon: Banknote },
];

export default function CartDrawer({ isOpen, onClose }) {
  const cart = useCart();
  const createOrder = useCreateOrder();
  const navigate = useNavigate();
  const [noteMode, setNoteMode] = useState(null);

  const handlePlaceOrder = () => {
    if (!cart.tableNumber) return;

    createOrder.mutate({
      tableNumber: cart.tableNumber,
      paymentPreference: cart.paymentPreference || undefined,
      items: cart.items.map(item => ({
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        notes: item.notes
      }))
    }, {
      onSuccess: () => {
        cart.clearCart();
        onClose();
        navigate('/order-success');
      }
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-slate-900 shadow-2xl z-50 flex flex-col border-l border-slate-700"
          >
            {/* Header */}
            <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-800/50">
              <div>
                <h2 className="text-2xl font-bold text-white">Seu Pedido</h2>
                <p className="text-gray-500 text-sm">Mesa {cart.tableNumber}</p>
              </div>
              <button
                onClick={onClose}
                data-testid="button-close-cart"
                className="p-2 hover:bg-slate-700 rounded-full transition-colors text-gray-400"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Scrollable Items */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {cart.items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-gray-500">
                  <ShoppingBag className="w-16 h-16 mb-4 opacity-50" />
                  <p className="text-lg">Seu carrinho está vazio</p>
                  <p className="text-sm">Adicione itens deliciosos do cardápio!</p>
                </div>
              ) : (
                cart.items.map((item) => (
                  <div key={item.menuItemId} className="flex gap-4">
                    <img src={item.image} alt={item.name} className="w-20 h-20 rounded-xl object-cover" />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-bold text-white truncate">{item.name}</h4>
                        <span className="font-medium text-orange-500">€{(item.price * item.quantity).toFixed(2)}</span>
                      </div>

                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex items-center gap-2 bg-slate-800 rounded-lg p-1">
                          <button
                            onClick={() => cart.updateQuantity(item.menuItemId, -1)}
                            className="p-1 hover:bg-slate-700 rounded-md transition-colors text-white"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-sm font-semibold w-4 text-center text-white">{item.quantity}</span>
                          <button
                            onClick={() => cart.updateQuantity(item.menuItemId, 1)}
                            className="p-1 hover:bg-slate-700 rounded-md transition-colors text-white"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <button
                          onClick={() => setNoteMode(noteMode === item.menuItemId ? null : item.menuItemId)}
                          data-testid={`button-note-${item.menuItemId}`}
                          className="text-xs text-orange-500 font-medium hover:underline"
                        >
                          {item.notes ? 'Editar Obs.' : '+ Obs.'}
                        </button>
                      </div>

                      {(noteMode === item.menuItemId || item.notes) && (
                        <input
                          type="text"
                          placeholder="Observações especiais..."
                          value={item.notes || ''}
                          onChange={(e) => cart.updateNotes(item.menuItemId, e.target.value)}
                          data-testid={`input-note-${item.menuItemId}`}
                          className="w-full mt-2 text-xs bg-slate-800 text-white border-none rounded-md px-2 py-1.5 focus:ring-1 focus:ring-orange-500/50"
                        />
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {cart.items.length > 0 && (
              <div className="p-6 border-t border-slate-800 bg-slate-800/50">
                <div className="mb-4">
                  <p className="text-sm text-gray-500 mb-2">Forma de pagamento preferida:</p>
                  <div className="grid grid-cols-4 gap-2">
                    {paymentOptions.map(opt => {
                      const Icon = opt.icon;
                      const isSelected = cart.paymentPreference === opt.value;
                      return (
                        <button
                          key={opt.value}
                          onClick={() => cart.setPaymentPreference(isSelected ? null : opt.value)}
                          data-testid={`payment-${opt.value}`}
                          className={`flex flex-col items-center gap-1 p-2 rounded-lg border transition-all ${
                            isSelected
                              ? 'border-orange-500 bg-orange-500/20 text-orange-500'
                              : 'border-slate-700 text-gray-400 hover:border-orange-500/50'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span className="text-xs">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-between items-center mb-4 text-lg font-bold">
                  <span className="text-white">Total</span>
                  <span className="text-orange-500">€ {cart.total().toFixed(2)}</span>
                </div>
                <button
                  onClick={handlePlaceOrder}
                  disabled={createOrder.isPending}
                  data-testid="button-place-order"
                  className="w-full py-4 bg-orange-500 text-white rounded-xl font-bold text-lg shadow-lg shadow-orange-500/25 hover:bg-orange-600 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {createOrder.isPending ? (
                    'Enviando para Cozinha...'
                  ) : (
                    <>
                      <ChefHat className="w-5 h-5" />
                      Fazer Pedido
                    </>
                  )}
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
