import React from 'react';
import { useOrders, useUpdateOrderStatus } from '../hooks/useOrders';
import { formatDistanceToNow } from 'date-fns';
import { Clock, CheckCircle, ChefHat, Bell, Utensils } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';

const COLUMNS = [
  { id: 'pending', title: 'Novos Pedidos', color: 'bg-orange-500/20 text-orange-500 border-orange-500/30', icon: Bell },
  { id: 'preparing', title: 'Preparando', color: 'bg-blue-500/20 text-blue-500 border-blue-500/30', icon: ChefHat },
  { id: 'ready', title: 'Pronto para Servir', color: 'bg-green-500/20 text-green-500 border-green-500/30', icon: CheckCircle },
];

export default function Kitchen() {
  const { data: orders, isLoading } = useOrders();
  const updateStatus = useUpdateOrderStatus();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white">Carregando KDS...</div>
      </div>
    );
  }

  const typedOrders = orders || [];

  const getNextStatus = (current) => {
    if (current === 'pending') return 'preparing';
    if (current === 'preparing') return 'ready';
    if (current === 'ready') return 'delivered';
    return null;
  };

  const handleAdvance = (orderId, currentStatus) => {
    const next = getNextStatus(currentStatus);
    if (next) updateStatus.mutate({ id: orderId, status: next });
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 px-6 py-4 flex justify-between items-center shadow-sm z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-orange-500 text-white rounded-lg">
            <Utensils className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-white">Kitchen Display System</h1>
        </div>
        <div className="text-sm font-medium text-gray-400">
          {typedOrders.filter(o => o.status !== 'paid' && o.status !== 'delivered').length} Pedidos Ativos
        </div>
      </header>

      {/* Kanban Board */}
      <div className="flex-1 overflow-x-auto p-6">
        <div className="flex gap-6 min-w-max h-full">
          {COLUMNS.map(col => {
            const colOrders = typedOrders.filter(o => o.status === col.id);
            const Icon = col.icon;

            return (
              <div key={col.id} className="w-96 flex flex-col bg-slate-800/50 rounded-2xl border border-slate-700 h-full">
                {/* Column Header */}
                <div className={clsx('p-4 border-b rounded-t-2xl flex items-center justify-between', col.color)}>
                  <div className="flex items-center gap-2 font-bold">
                    <Icon className="w-5 h-5" />
                    {col.title}
                  </div>
                  <span className="bg-white/10 px-2 py-0.5 rounded text-sm font-bold">
                    {colOrders.length}
                  </span>
                </div>

                {/* Cards Container */}
                <div className="p-4 space-y-4 overflow-y-auto flex-1 h-[calc(100vh-12rem)]">
                  <AnimatePresence>
                    {colOrders.length === 0 && (
                      <div className="text-center py-10 text-gray-500 italic">Sem pedidos</div>
                    )}
                    {colOrders.map(order => (
                      <OrderCard
                        key={order.id}
                        order={order}
                        onAdvance={() => handleAdvance(order.id, order.status)}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function OrderCard({ order, onAdvance }) {
  const isNew = order.status === 'pending';
  const waitingTime = order.createdAt ? formatDistanceToNow(new Date(order.createdAt), { addSuffix: true }) : '';

  return (
    <motion.div
      layoutId={`order-${order.id}`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={clsx(
        'bg-slate-800 rounded-xl shadow-sm border border-slate-700 overflow-hidden flex flex-col',
        isNew && 'ring-2 ring-orange-500 ring-offset-2 ring-offset-slate-900'
      )}
    >
      <div className="p-4 border-b border-slate-700 flex justify-between items-start bg-slate-800/50">
        <div>
          <div className="text-sm text-gray-500 font-bold uppercase tracking-wider mb-1">Mesa</div>
          <div className="text-3xl font-bold text-white">{order.tableNumber}</div>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-1 text-xs font-medium text-gray-400 bg-slate-700 px-2 py-1 rounded-full">
            <Clock className="w-3 h-3" />
            {waitingTime}
          </div>
          <div className="text-xs text-gray-500 mt-1">Pedido #{order.id?.slice(-6)}</div>
        </div>
      </div>

      <div className="p-4 space-y-3 flex-1">
        {order.items?.map((item, idx) => (
          <div key={idx} className="flex items-start justify-between gap-4">
            <div className="flex gap-3">
              <span className="font-bold text-white w-6 h-6 flex items-center justify-center bg-slate-700 rounded text-sm shrink-0">
                {item.quantity}x
              </span>
              <div>
                <span className="font-medium text-gray-200">{item.menuItem?.name}</span>
                {item.notes && (
                  <p className="text-sm text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded mt-1 border border-amber-500/20 inline-block">
                    Obs: {item.notes}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 bg-slate-800/50 border-t border-slate-700">
        <button
          onClick={onAdvance}
          className={clsx(
            'w-full py-3 rounded-lg font-bold text-sm uppercase tracking-wide transition-all active:scale-[0.98]',
            order.status === 'pending' && 'bg-orange-500 hover:bg-orange-600 text-white shadow-lg shadow-orange-500/30',
            order.status === 'preparing' && 'bg-blue-500 hover:bg-blue-600 text-white shadow-lg shadow-blue-500/30',
            order.status === 'ready' && 'bg-green-500 hover:bg-green-600 text-white shadow-lg shadow-green-500/30',
          )}
        >
          {order.status === 'pending' && 'Começar a Preparar'}
          {order.status === 'preparing' && 'Marcar como Pronto'}
          {order.status === 'ready' && 'Pedido Entregue'}
        </button>
      </div>
    </motion.div>
  );
}
