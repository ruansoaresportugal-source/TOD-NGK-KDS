import React from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { Clock, CheckCircle, ChefHat, Bell, Utensils } from 'lucide-react';
import { queryClient, apiRequest } from '../lib/queryClient';

function Kitchen() {
  const { data: orders, isLoading } = useQuery({
    queryKey: ['/api/orders'],
    refetchInterval: 3000,
  });

  const updateStatus = useMutation({
    mutationFn: async (params) => {
      const res = await apiRequest('PATCH', '/api/orders/' + params.id + '/status', { status: params.status });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
    },
  });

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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white">Carregando KDS...</div>
      </div>
    );
  }

  const pendingOrders = typedOrders.filter(o => o.status === 'pending');
  const preparingOrders = typedOrders.filter(o => o.status === 'preparing');
  const readyOrders = typedOrders.filter(o => o.status === 'ready');

  const columns = [
    { id: 'pending', title: 'Novos Pedidos', orders: pendingOrders, color: 'bg-orange-500/20 text-orange-500 border-orange-500/30', Icon: Bell, btnColor: 'bg-orange-500 hover:bg-orange-600', btnText: 'Começar a Preparar' },
    { id: 'preparing', title: 'Preparando', orders: preparingOrders, color: 'bg-blue-500/20 text-blue-500 border-blue-500/30', Icon: ChefHat, btnColor: 'bg-blue-500 hover:bg-blue-600', btnText: 'Marcar como Pronto' },
    { id: 'ready', title: 'Pronto para Servir', orders: readyOrders, color: 'bg-green-500/20 text-green-500 border-green-500/30', Icon: CheckCircle, btnColor: 'bg-green-500 hover:bg-green-600', btnText: 'Pedido Entregue' },
  ];

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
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

      <div className="flex-1 overflow-x-auto p-6">
        <div className="flex gap-6 min-w-max h-full">
          {columns.map(col => (
            <div key={col.id} className="w-96 flex flex-col bg-slate-800/50 rounded-2xl border border-slate-700 h-full">
              <div className={'p-4 border-b rounded-t-2xl flex items-center justify-between ' + col.color}>
                <div className="flex items-center gap-2 font-bold">
                  <col.Icon className="w-5 h-5" />
                  {col.title}
                </div>
                <span className="bg-white/10 px-2 py-0.5 rounded text-sm font-bold">
                  {col.orders.length}
                </span>
              </div>

              <div className="p-4 space-y-4 overflow-y-auto flex-1" style={{ maxHeight: 'calc(100vh - 12rem)' }}>
                {col.orders.length === 0 && (
                  <div className="text-center py-10 text-gray-500 italic">Sem pedidos</div>
                )}
                {col.orders.map(order => {
                  const isNew = order.status === 'pending';
                  const waitingTime = order.createdAt ? formatDistanceToNow(new Date(order.createdAt), { addSuffix: true }) : '';

                  return (
                    <div
                      key={order.id}
                      className={`bg-slate-800 rounded-xl shadow-sm border border-slate-700 overflow-hidden flex flex-col ${isNew ? 'ring-2 ring-orange-500 ring-offset-2 ring-offset-slate-900' : ''}`}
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
                          <div className="text-xs text-gray-500 mt-1">Pedido #{order.id ? order.id.slice(-6) : ''}</div>
                        </div>
                      </div>

                      <div className="p-4 space-y-3 flex-1">
                        {order.items && order.items.map((item, idx) => (
                          <div key={idx} className="flex items-start justify-between gap-4">
                            <div className="flex gap-3">
                              <span className="font-bold text-white w-6 h-6 flex items-center justify-center bg-slate-700 rounded text-sm shrink-0">
                                {item.quantity}x
                              </span>
                              <div>
                                <span className="font-medium text-gray-200">{item.menuItem ? item.menuItem.name : 'Item'}</span>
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
                          onClick={() => handleAdvance(order.id, order.status)}
                          className={'w-full py-3 rounded-lg font-bold text-sm uppercase tracking-wide transition-all active:scale-[0.98] text-white shadow-lg ' + col.btnColor}
                        >
                          {col.btnText}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Kitchen;
