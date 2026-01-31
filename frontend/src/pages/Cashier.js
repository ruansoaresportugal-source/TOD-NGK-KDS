import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ChevronLeft, Users, DollarSign, Clock, Check, CreditCard, Banknote, Smartphone, X, Receipt, Utensils, Wallet, QrCode } from 'lucide-react';
import { queryClient, apiRequest } from '../lib/queryClient';
import { useToast } from '../hooks/use-toast';

const statusLabels = {
  pending: 'Aguardando',
  preparing: 'Preparando',
  ready: 'Pronto',
  delivered: 'Entregue',
  paid: 'Pago',
};

const statusColors = {
  pending: 'bg-yellow-500',
  preparing: 'bg-blue-500',
  ready: 'bg-green-500',
  delivered: 'bg-purple-500',
  paid: 'bg-gray-400',
};

function Cashier() {
  const [selectedTable, setSelectedTable] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [activeTab, setActiveTab] = useState('map');
  const { toast } = useToast();

  const { data: tables, isLoading } = useQuery({
    queryKey: ['/api/cashier/tables'],
    refetchInterval: 5000,
  });

  const tablesList = tables || [];

  const { data: orderDetails } = useQuery({
    queryKey: ['/api/cashier/tables/' + selectedTable + '/details'],
    enabled: !!selectedTable,
  });

  const payMutation = useMutation({
    mutationFn: async (params) => {
      const res = await apiRequest('POST', '/api/cashier/tables/' + params.tableNumber + '/pay', { paymentMethod: params.paymentMethod });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/cashier/tables'] });
      setSelectedTable(null);
      setCheckoutOpen(false);
      setSelectedPayment(null);
      toast({ title: 'Pagamento confirmado!', description: 'Mesa liberada com sucesso.' });
    },
    onError: () => {
      toast({ title: 'Erro', description: 'Falha ao processar pagamento', variant: 'destructive' });
    }
  });

  const selectedTableData = tablesList.find(t => t.tableNumber === selectedTable);
  const occupiedTables = tablesList.filter(t => t.totalPending > 0);

  const handleCheckout = async () => {
    if (!selectedTableData || !selectedPayment) return;
    payMutation.mutate({
      tableNumber: selectedTableData.tableNumber,
      paymentMethod: selectedPayment
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="w-16 h-16 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900">
      <div className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="p-2 hover:bg-slate-800 rounded-full transition-colors text-white">
              <ChevronLeft className="w-6 h-6" />
            </Link>
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-bold text-white">Sistema de Caixa</h1>
              <span className="px-2 py-1 bg-slate-800 rounded text-sm text-gray-400">
                {occupiedTables.length} ocupadas
              </span>
            </div>
            <div className="w-10"></div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setActiveTab('map')}
            data-testid="tab-map"
            className={`px-6 py-2 rounded-lg font-medium transition-all ${
              activeTab === 'map' ? 'bg-orange-500 text-white' : 'bg-slate-800 text-gray-400'
            }`}
          >
            <Utensils className="w-4 h-4 inline mr-2" />
            Mapa de Mesas
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            data-testid="tab-orders"
            className={`px-6 py-2 rounded-lg font-medium transition-all ${
              activeTab === 'orders' ? 'bg-orange-500 text-white' : 'bg-slate-800 text-gray-400'
            }`}
          >
            <Receipt className="w-4 h-4 inline mr-2" />
            Pedidos Pendentes
          </button>
        </div>

        {activeTab === 'map' && (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6">
                <h3 className="text-lg font-bold text-white mb-4">Mapa do Restaurante</h3>
                <div className="relative bg-slate-900/50 rounded-xl p-8 min-h-[400px]">
                  <div className="absolute top-4 left-4 right-4 h-16 bg-amber-500/10 rounded-lg flex items-center justify-center text-amber-500 text-sm font-medium border-2 border-dashed border-amber-500/30">
                    <Utensils className="w-4 h-4 mr-2" />
                    Cozinha
                  </div>

                  <div className="grid grid-cols-4 gap-4 mt-24">
                    {tablesList.map(table => {
                      const hasOrder = table.totalPending > 0;
                      const isSelected = selectedTable === table.tableNumber;

                      return (
                        <button
                          key={table.id}
                          onClick={() => setSelectedTable(table.tableNumber)}
                          data-testid={'table-' + table.tableNumber}
                          className={`
                            relative aspect-square p-3 transition-all duration-200
                            flex flex-col items-center justify-center gap-1 rounded-xl
                            ${hasOrder
                              ? 'bg-orange-500 text-white shadow-lg ring-2 ring-orange-500/50'
                              : 'bg-slate-800 border-2 border-dashed border-slate-600 text-gray-400'
                            }
                            ${isSelected ? 'ring-4 ring-offset-2 ring-offset-slate-900 ring-orange-500 scale-105' : 'hover:scale-102'}
                          `}
                        >
                          {hasOrder && table.currentOrder && (
                            <div className={'absolute -top-2 -right-2 w-4 h-4 rounded-full animate-pulse ' + statusColors[table.currentOrder.status]}></div>
                          )}
                          <span className="text-2xl font-bold">{table.tableNumber}</span>
                          <span className="text-xs opacity-80">{table.name}</span>
                          {hasOrder ? (
                            <span className="text-sm font-bold mt-1">€ {table.totalPending.toFixed(2)}</span>
                          ) : (
                            <span className="text-xs mt-1">Livre</span>
                          )}
                          <div className="flex items-center gap-1 text-xs opacity-70 mt-1">
                            <Users className="w-3 h-3" />
                            {table.seats}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {tablesList.length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center text-gray-500">
                      <div className="text-center">
                        <Utensils className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p className="font-medium">Nenhuma mesa cadastrada</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {selectedTableData ? (
                <div className="sticky top-24 bg-slate-800 rounded-2xl border border-slate-700 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white">Mesa {selectedTableData.tableNumber}</h3>
                    <button
                      onClick={() => setSelectedTable(null)}
                      className="p-1 hover:bg-slate-700 rounded text-gray-400"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm text-gray-400 mb-4">{selectedTableData.name}</p>

                  {selectedTableData.totalPending > 0 ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between py-2 border-b border-slate-700">
                        <span className="text-gray-400">Status</span>
                        {selectedTableData.currentOrder && (
                          <span className={'px-2 py-1 rounded text-sm ' + statusColors[selectedTableData.currentOrder.status]}>
                            {statusLabels[selectedTableData.currentOrder.status]}
                          </span>
                        )}
                      </div>

                      {orderDetails && orderDetails.items && (
                        <div className="space-y-2">
                          <p className="font-medium text-sm text-white">Itens do Pedido:</p>
                          <div className="max-h-48 overflow-y-auto space-y-2">
                            {orderDetails.items.map((item, idx) => (
                              <div key={idx} className="flex justify-between text-sm py-1 border-b border-dashed border-slate-700 last:border-0">
                                <span className="text-gray-400">
                                  {item.quantity}x {item.menuItem && item.menuItem.name}
                                </span>
                                <span className="text-white">€ {(Number(item.priceAtTime) * item.quantity).toFixed(2)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between py-3 bg-slate-900/50 rounded-lg px-3">
                        <span className="font-bold text-white">Total</span>
                        <span className="text-2xl font-bold text-orange-500">
                          € {selectedTableData.totalPending.toFixed(2)}
                        </span>
                      </div>

                      <button
                        className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold flex items-center justify-center gap-2"
                        onClick={() => setCheckoutOpen(true)}
                        data-testid="button-checkout"
                      >
                        <DollarSign className="w-5 h-5" />
                        Fechar Conta
                      </button>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Mesa livre</p>
                      <p className="text-sm">Nenhum pedido em aberto</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="sticky top-24 bg-slate-800 rounded-2xl border border-slate-700 p-12 text-center text-gray-500">
                  <Utensils className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="font-medium">Selecione uma mesa</p>
                  <p className="text-sm">Clique em uma mesa no mapa</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {occupiedTables.length > 0 ? (
              occupiedTables.map(table => (
                <div
                  key={table.id}
                  className="bg-slate-800 rounded-xl border border-slate-700 p-4 cursor-pointer hover:border-orange-500 transition-all"
                  onClick={() => setSelectedTable(table.tableNumber)}
                  data-testid={'order-card-' + table.tableNumber}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-lg font-bold text-white">Mesa {table.tableNumber}</h4>
                    {table.currentOrder && (
                      <span className={'px-2 py-1 rounded text-xs ' + statusColors[table.currentOrder.status]}>
                        {statusLabels[table.currentOrder.status]}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-400 mb-2">{table.name}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-gray-400">
                      <Clock className="w-4 h-4" />
                      <span className="text-sm">
                        {table.currentOrder && table.currentOrder.paymentPreference ? table.currentOrder.paymentPreference.toUpperCase() : 'Não informado'}
                      </span>
                    </div>
                    <span className="text-xl font-bold text-orange-500">
                      € {table.totalPending.toFixed(2)}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-20 text-gray-500">
                <Check className="w-16 h-16 mx-auto mb-4 text-green-500" />
                <p className="text-xl font-medium">Nenhum pedido pendente</p>
                <p>Todas as mesas estão livres ou pagas</p>
              </div>
            )}
          </div>
        )}
      </div>

      {checkoutOpen && selectedTableData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setCheckoutOpen(false)}></div>
          <div className="relative bg-slate-800 rounded-2xl border border-slate-700 p-6 max-w-md w-full mx-4 z-10">
            <h3 className="text-xl font-bold text-white mb-2">Fechar Conta - Mesa {selectedTableData.tableNumber}</h3>
            <p className="text-gray-400 text-sm mb-6">Selecione a forma de pagamento</p>

            <div className="flex items-center justify-between py-3 bg-slate-900/50 rounded-lg px-4 mb-6">
              <span className="font-medium text-white">Total a Pagar</span>
              <span className="text-2xl font-bold text-orange-500">
                € {selectedTableData.totalPending.toFixed(2)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
              {[
                { id: 'terminal', label: 'Terminal POS', Icon: CreditCard, color: 'bg-purple-600' },
                { id: 'mbway', label: 'MB WAY', Icon: Smartphone, color: 'bg-red-600' },
                { id: 'multibanco', label: 'Multibanco', Icon: QrCode, color: 'bg-blue-600' },
                { id: 'cash', label: 'Dinheiro', Icon: Banknote, color: 'bg-amber-600' },
              ].map(method => (
                <button
                  key={method.id}
                  onClick={() => setSelectedPayment(method.id)}
                  data-testid={'payment-' + method.id}
                  className={`
                    p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2
                    ${selectedPayment === method.id
                      ? 'border-orange-500 bg-orange-500/10 ring-2 ring-orange-500/50'
                      : 'border-slate-600 hover:border-orange-500/50'
                    }
                  `}
                >
                  <div className={'w-12 h-12 rounded-full flex items-center justify-center ' + method.color}>
                    <method.Icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="font-medium text-sm text-white">{method.label}</span>
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <button
                className="flex-1 py-3 border border-slate-600 text-gray-300 rounded-lg hover:bg-slate-700"
                onClick={() => setCheckoutOpen(false)}
                data-testid="button-cancel-checkout"
              >
                Cancelar
              </button>
              <button
                className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                onClick={handleCheckout}
                disabled={!selectedPayment || payMutation.isPending}
                data-testid="button-confirm-payment"
              >
                {payMutation.isPending ? 'Processando...' : (
                  <>
                    <Check className="w-4 h-4" />
                    Confirmar
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cashier;
