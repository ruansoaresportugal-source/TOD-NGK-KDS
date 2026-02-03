import React from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { Clock, CheckCircle, ChefHat, Bell, Utensils, Settings } from 'lucide-react';
import { queryClient, apiRequest } from '../lib/queryClient';
import useThemeSettings from '../hooks/useThemeSettings';

function Kitchen() {
  const navigate = useNavigate();
  const theme = useThemeSettings();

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
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: theme.backgroundColor }}>
        <div style={{ color: theme.textColor }}>Carregando KDS...</div>
      </div>
    );
  }

  const pendingOrders = typedOrders.filter(o => o.status === 'pending');
  const preparingOrders = typedOrders.filter(o => o.status === 'preparing');
  const readyOrders = typedOrders.filter(o => o.status === 'ready');

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: theme.backgroundColor }}>
      <header 
        className="border-b px-6 py-4 flex justify-between items-center shadow-sm z-10"
        style={{ backgroundColor: theme.menuBackgroundColor, borderColor: `${theme.textColor}22` }}
      >
        <div className="flex items-center gap-3">
          <div className="p-2 text-white rounded-lg" style={{ backgroundColor: theme.primaryColor }}>
            <Utensils className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold" style={{ color: theme.textColor, fontFamily: theme.fontFamily }}>
            Kitchen Display System
          </h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium" style={{ color: `${theme.textColor}99` }}>
            {typedOrders.filter(o => o.status !== 'paid' && o.status !== 'delivered').length} Pedidos Ativos
          </span>
          <button
            onClick={() => navigate('/admin')}
            className="p-2 rounded-full transition-colors hover:opacity-80"
            style={{ color: theme.textColor, backgroundColor: `${theme.primaryColor}22` }}
            data-testid="button-admin"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-x-auto p-6">
        <div className="flex gap-6 min-w-max h-full">
          <KitchenColumn
            title="Novos Pedidos"
            orders={pendingOrders}
            color="bg-orange-500/20 text-orange-500 border-orange-500/30"
            Icon={Bell}
            btnColor="bg-orange-500 hover:bg-orange-600"
            btnText="Começar a Preparar"
            onAdvance={handleAdvance}
            theme={theme}
          />
          <KitchenColumn
            title="Preparando"
            orders={preparingOrders}
            color="bg-blue-500/20 text-blue-500 border-blue-500/30"
            Icon={ChefHat}
            btnColor="bg-blue-500 hover:bg-blue-600"
            btnText="Marcar como Pronto"
            onAdvance={handleAdvance}
            theme={theme}
          />
          <KitchenColumn
            title="Pronto para Servir"
            orders={readyOrders}
            color="bg-green-500/20 text-green-500 border-green-500/30"
            Icon={CheckCircle}
            btnColor="bg-green-500 hover:bg-green-600"
            btnText="Pedido Entregue"
            onAdvance={handleAdvance}
            theme={theme}
          />
        </div>
      </div>
    </div>
  );
}

function KitchenColumn({ title, orders, color, Icon, btnColor, btnText, onAdvance, theme }) {
  return (
    <div 
      className="w-96 flex flex-col rounded-2xl border h-full"
      style={{ backgroundColor: `${theme.cardBackgroundColor}80`, borderColor: `${theme.textColor}22` }}
    >
      <div className={'p-4 border-b rounded-t-2xl flex items-center justify-between ' + color}>
        <div className="flex items-center gap-2 font-bold">
          <Icon className="w-5 h-5" />
          {title}
        </div>
        <span className="bg-white/10 px-2 py-0.5 rounded text-sm font-bold">
          {orders.length}
        </span>
      </div>

      <div className="p-4 space-y-4 overflow-y-auto flex-1" style={{ maxHeight: 'calc(100vh - 12rem)' }}>
        {orders.length === 0 && (
          <div className="text-center py-10 italic" style={{ color: `${theme.textColor}66` }}>Sem pedidos</div>
        )}
        {orders.map(order => (
          <OrderCard
            key={order.id}
            order={order}
            btnColor={btnColor}
            btnText={btnText}
            onAdvance={onAdvance}
            theme={theme}
          />
        ))}
      </div>
    </div>
  );
}

function OrderCard({ order, btnColor, btnText, onAdvance, theme }) {
  const isNew = order.status === 'pending';
  const waitingTime = order.createdAt ? formatDistanceToNow(new Date(order.createdAt), { addSuffix: true }) : '';

  return (
    <div 
      className={'rounded-xl shadow-sm border overflow-hidden flex flex-col ' + (isNew ? `ring-2 ring-offset-2` : '')}
      style={{ 
        backgroundColor: theme.cardBackgroundColor, 
        borderColor: `${theme.textColor}22`,
        ringColor: isNew ? theme.primaryColor : undefined,
        ringOffsetColor: isNew ? theme.backgroundColor : undefined
      }}
    >
      <div 
        className="p-4 border-b flex justify-between items-start"
        style={{ borderColor: `${theme.textColor}22`, backgroundColor: `${theme.menuBackgroundColor}80` }}
      >
        <div>
          <div className="text-sm font-bold uppercase tracking-wider mb-1" style={{ color: `${theme.textColor}66` }}>Mesa</div>
          <div className="text-3xl font-bold" style={{ color: theme.textColor }}>{order.tableNumber}</div>
        </div>
        <div className="text-right">
          <div 
            className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full"
            style={{ backgroundColor: theme.menuBackgroundColor, color: `${theme.textColor}99` }}
          >
            <Clock className="w-3 h-3" />
            {waitingTime}
          </div>
          <div className="text-xs mt-1" style={{ color: `${theme.textColor}66` }}>Pedido #{order.id ? order.id.slice(-6) : ''}</div>
        </div>
      </div>

      <div className="p-4 space-y-3 flex-1">
        {order.items && order.items.map((item, idx) => (
          <div key={idx} className="flex items-start justify-between gap-4">
            <div className="flex gap-3">
              <span 
                className="font-bold w-6 h-6 flex items-center justify-center rounded text-sm shrink-0"
                style={{ backgroundColor: theme.menuBackgroundColor, color: theme.textColor }}
              >
                {item.quantity}x
              </span>
              <div>
                <span className="font-medium" style={{ color: `${theme.textColor}ee` }}>{item.menuItem ? item.menuItem.name : 'Item'}</span>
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

      <div className="p-3 border-t" style={{ borderColor: `${theme.textColor}22`, backgroundColor: `${theme.menuBackgroundColor}80` }}>
        <button
          onClick={() => onAdvance(order.id, order.status)}
          className={'w-full py-3 rounded-lg font-bold text-sm uppercase tracking-wide transition-all active:scale-[0.98] text-white shadow-lg ' + btnColor}
        >
          {btnText}
        </button>
      </div>
    </div>
  );
}

export default Kitchen;
