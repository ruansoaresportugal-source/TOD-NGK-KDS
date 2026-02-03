import React, { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { 
  ChevronLeft, Users, DollarSign, Clock, Check, CreditCard, Banknote, 
  Smartphone, X, Receipt, Utensils, Wallet, QrCode, Split, AlertCircle,
  Loader2, UserPlus, Minus, Plus, Wifi, WifiOff, Settings
} from 'lucide-react';
import { queryClient, apiRequest } from '../lib/queryClient';
import { useToast } from '../hooks/use-toast';
import useThemeSettings from '../hooks/useThemeSettings';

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
  const navigate = useNavigate();
  const theme = useThemeSettings();
  const [selectedTable, setSelectedTable] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [activeTab, setActiveTab] = useState('map');
  const [splitMode, setSplitMode] = useState(null);
  const [numberOfPeople, setNumberOfPeople] = useState(2);
  const [itemAssignments, setItemAssignments] = useState({});
  const [partialPayments, setPartialPayments] = useState([]);
  const [showPartialPayment, setShowPartialPayment] = useState(false);
  const [showPosCheck, setShowPosCheck] = useState(false);
  const [posStatus, setPosStatus] = useState({ checking: false, connected: null, message: '' });
  const [processingPayment, setProcessingPayment] = useState(false);
  const { toast } = useToast();
  const [searchParams] = useSearchParams();

  // Check for return from Stripe
  useEffect(() => {
    const sessionId = searchParams.get('session_id');
    const success = searchParams.get('success');
    
    if (sessionId && success === 'true') {
      pollPaymentStatus(sessionId);
    }
  }, [searchParams]);

  const pollPaymentStatus = async (sessionId, attempts = 0) => {
    if (attempts >= 5) {
      toast({ 
        title: 'Timeout', 
        description: 'Verifique o status do pagamento manualmente.', 
        variant: 'destructive' 
      });
      return;
    }

    try {
      const res = await apiRequest('GET', `/api/stripe/check-status/${sessionId}`);
      const data = await res.json();
      
      if (data.paymentStatus === 'paid') {
        toast({ title: 'Pagamento confirmado!', description: 'Mesa liberada com sucesso.' });
        queryClient.invalidateQueries({ queryKey: ['/api/cashier/tables'] });
        setSelectedTable(null);
        setCheckoutOpen(false);
        return;
      }
      
      setTimeout(() => pollPaymentStatus(sessionId, attempts + 1), 2000);
    } catch (error) {
      console.error('Error polling payment status:', error);
    }
  };

  const { data: tables, isLoading, refetch: refetchTables } = useQuery({
    queryKey: ['/api/cashier/tables'],
    refetchInterval: 5000,
  });

  const tablesList = tables || [];

  const { data: orderDetails, refetch: refetchOrderDetails } = useQuery({
    queryKey: ['/api/cashier/tables/' + selectedTable + '/details'],
    enabled: !!selectedTable,
  });

  const { data: existingSplit, refetch: refetchSplit } = useQuery({
    queryKey: ['/api/bills/split/' + orderDetails?.order?.id],
    enabled: !!orderDetails?.order?.id,
  });

  const payMutation = useMutation({
    mutationFn: async (params) => {
      const res = await apiRequest('POST', '/api/cashier/tables/' + params.tableNumber + '/pay', { paymentMethod: params.paymentMethod });
      return res.json();
    },
    onSuccess: () => {
      refetchTables();
      setSelectedTable(null);
      setCheckoutOpen(false);
      setSelectedPayment(null);
      setSplitMode(null);
      setProcessingPayment(false);
      toast({ title: 'Pagamento confirmado!', description: 'Mesa liberada com sucesso.' });
    },
    onError: (error) => {
      setProcessingPayment(false);
      toast({ title: 'Erro', description: error.message || 'Falha ao processar pagamento', variant: 'destructive' });
    }
  });

  const splitBillMutation = useMutation({
    mutationFn: async (data) => {
      const res = await apiRequest('POST', '/api/bills/split', data);
      return res.json();
    },
    onSuccess: (data) => {
      refetchSplit();
      toast({ title: 'Conta dividida!', description: `Dividida em ${data.numberOfPeople} partes.` });
    },
    onError: () => {
      toast({ title: 'Erro', description: 'Falha ao dividir conta', variant: 'destructive' });
    }
  });

  const paySplitMutation = useMutation({
    mutationFn: async ({ splitId, personIndex, paymentMethod }) => {
      const res = await apiRequest('PATCH', `/api/bills/split/${splitId}/pay/${personIndex}`, { paymentMethod });
      return res.json();
    },
    onSuccess: (data) => {
      refetchSplit();
      refetchTables();
      
      const allPaid = data.splits?.every(s => s.paid);
      if (allPaid) {
        toast({ title: 'Conta totalmente paga!', description: 'Mesa liberada com sucesso.' });
        setSelectedTable(null);
        setCheckoutOpen(false);
      } else {
        toast({ title: 'Pagamento registrado!', description: 'Parte da conta foi paga.' });
      }
    },
    onError: () => {
      toast({ title: 'Erro', description: 'Falha ao processar pagamento', variant: 'destructive' });
    }
  });

  const partialPaymentMutation = useMutation({
    mutationFn: async (data) => {
      const res = await apiRequest('POST', '/api/payments/partial', data);
      return res.json();
    },
    onSuccess: (data) => {
      refetchTables();
      setSelectedTable(null);
      setCheckoutOpen(false);
      setPartialPayments([]);
      setShowPartialPayment(false);
      toast({ 
        title: 'Pagamento confirmado!', 
        description: data.change > 0 ? `Troco: €${data.change.toFixed(2)}` : 'Mesa liberada com sucesso.'
      });
    },
    onError: (error) => {
      toast({ title: 'Erro', description: error.message || 'Pagamento insuficiente', variant: 'destructive' });
    }
  });

  const stripeTerminalMutation = useMutation({
    mutationFn: async ({ tableNumber, amount }) => {
      const res = await apiRequest('POST', '/api/stripe/create-terminal-payment', { tableNumber, amount });
      return res.json();
    },
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
    onError: () => {
      toast({ title: 'Erro', description: 'Falha ao iniciar pagamento com cartão', variant: 'destructive' });
      setProcessingPayment(false);
      setShowPosCheck(false);
    }
  });

  const selectedTableData = tablesList.find(t => t.tableNumber === selectedTable);
  const occupiedTables = tablesList.filter(t => t.totalPending > 0);

  // Check POS connection
  const checkPosConnection = useCallback(async () => {
    setPosStatus({ checking: true, connected: null, message: 'Verificando conexão...' });
    
    try {
      const res = await apiRequest('GET', '/api/pos/check-connection');
      const data = await res.json();
      
      setPosStatus({ 
        checking: false, 
        connected: data.connected, 
        message: data.message 
      });
      
      return data.connected;
    } catch (error) {
      setPosStatus({ 
        checking: false, 
        connected: false, 
        message: 'Erro ao verificar conexão' 
      });
      return false;
    }
  }, []);

  // Handle payment selection - shows POS check modal for terminal
  const handlePaymentSelection = async (paymentId) => {
    setSelectedPayment(paymentId);
    
    if (paymentId === 'terminal') {
      setShowPosCheck(true);
      await checkPosConnection();
    }
  };

  // Confirm payment after POS check
  const confirmPosPayment = async () => {
    if (!selectedTableData) return;
    
    if (!posStatus.connected) {
      toast({ 
        title: 'POS não conectado', 
        description: 'Conecte a maquininha antes de processar.',
        variant: 'destructive'
      });
      return;
    }
    
    setProcessingPayment(true);
    stripeTerminalMutation.mutate({
      tableNumber: selectedTableData.tableNumber,
      amount: selectedTableData.totalPending
    });
  };

  // Handle checkout for non-card payments
  const handleCheckout = async () => {
    if (!selectedTableData || !selectedPayment) return;
    
    if (selectedPayment === 'terminal') {
      // Should use confirmPosPayment instead
      handlePaymentSelection('terminal');
      return;
    }

    setProcessingPayment(true);
    payMutation.mutate({
      tableNumber: selectedTableData.tableNumber,
      paymentMethod: selectedPayment
    });
  };

  const handleSplitBill = () => {
    if (!orderDetails?.order?.id || !splitMode) return;

    const assignments = splitMode === 'by_item' 
      ? Object.entries(itemAssignments).map(([itemIndex, personIndex]) => ({
          itemIndex: parseInt(itemIndex),
          personIndex
        }))
      : [];

    splitBillMutation.mutate({
      orderId: orderDetails.order.id,
      splitType: splitMode,
      numberOfPeople,
      assignments: splitMode === 'by_item' ? assignments : undefined
    });
  };

  const handlePartialPayment = () => {
    if (!orderDetails?.order?.id || partialPayments.length === 0) return;

    partialPaymentMutation.mutate({
      orderId: orderDetails.order.id,
      payments: partialPayments
    });
  };

  const addPartialPayment = (method) => {
    setPartialPayments([...partialPayments, { method, amount: 0 }]);
  };

  const updatePartialPaymentAmount = (index, amount) => {
    const updated = [...partialPayments];
    updated[index].amount = parseFloat(amount) || 0;
    setPartialPayments(updated);
  };

  const removePartialPayment = (index) => {
    setPartialPayments(partialPayments.filter((_, i) => i !== index));
  };

  const totalPartialPayments = partialPayments.reduce((sum, p) => sum + p.amount, 0);

  const resetCheckout = () => {
    setCheckoutOpen(false);
    setSplitMode(null);
    setShowPartialPayment(false);
    setShowPosCheck(false);
    setSelectedPayment(null);
    setPosStatus({ checking: false, connected: null, message: '' });
    setProcessingPayment(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: theme.backgroundColor }}>
        <div className="w-16 h-16 border-4 rounded-full animate-spin" style={{ borderColor: `${theme.primaryColor}33`, borderTopColor: theme.primaryColor }}></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: theme.backgroundColor }}>
      <div className="sticky top-0 z-30 backdrop-blur border-b" style={{ backgroundColor: `${theme.menuBackgroundColor}ee`, borderColor: `${theme.textColor}22` }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="p-2 rounded-full transition-colors hover:opacity-80" style={{ color: theme.textColor }}>
              <ChevronLeft className="w-6 h-6" />
            </Link>
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-bold" style={{ color: theme.textColor, fontFamily: theme.fontFamily }}>Sistema de Caixa</h1>
              <span className="px-2 py-1 rounded text-sm" style={{ backgroundColor: theme.cardBackgroundColor, color: `${theme.textColor}99` }}>
                {occupiedTables.length} ocupadas
              </span>
            </div>
            <button
              onClick={() => navigate('/admin')}
              className="p-2 rounded-full transition-colors hover:opacity-80"
              style={{ color: theme.textColor, backgroundColor: `${theme.primaryColor}22` }}
              data-testid="button-admin"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-4 mb-6">
          <button
            onClick={() => setActiveTab('map')}
            data-testid="tab-map"
            className="px-6 py-2 rounded-lg font-medium transition-all"
            style={{ 
              backgroundColor: activeTab === 'map' ? theme.primaryColor : theme.cardBackgroundColor,
              color: activeTab === 'map' ? '#ffffff' : `${theme.textColor}99`
            }}
          >
            <Utensils className="w-4 h-4 inline mr-2" />
            Mapa de Mesas
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            data-testid="tab-orders"
            className="px-6 py-2 rounded-lg font-medium transition-all"
            style={{ 
              backgroundColor: activeTab === 'orders' ? theme.primaryColor : theme.cardBackgroundColor,
              color: activeTab === 'orders' ? '#ffffff' : `${theme.textColor}99`
            }}
          >
            <Receipt className="w-4 h-4 inline mr-2" />
            Pedidos Pendentes
          </button>
        </div>

        {activeTab === 'map' && (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="rounded-2xl border p-6" style={{ backgroundColor: theme.cardBackgroundColor, borderColor: `${theme.textColor}22` }}>
                <h3 className="text-lg font-bold mb-4" style={{ color: theme.textColor }}>Mapa do Restaurante</h3>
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
                  onClick={() => { setSelectedTable(table.tableNumber); setActiveTab('map'); }}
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

      {/* CHECKOUT MODAL */}
      {checkoutOpen && selectedTableData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={resetCheckout}></div>
          <div className="relative bg-slate-800 rounded-2xl border border-slate-700 p-6 max-w-lg w-full mx-4 z-10 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-white mb-2">Fechar Conta - Mesa {selectedTableData.tableNumber}</h3>
            
            {/* POS CHECK MODAL */}
            {showPosCheck && (
              <div className="space-y-4">
                <p className="text-gray-400 text-sm">Verificação de Terminal POS</p>

                <div className="p-6 bg-slate-900/50 rounded-lg text-center">
                  {posStatus.checking ? (
                    <>
                      <Loader2 className="w-16 h-16 mx-auto text-orange-500 animate-spin mb-4" />
                      <p className="text-white font-medium">Verificando conexão...</p>
                      <p className="text-gray-400 text-sm">Procurando maquininha de cartão</p>
                    </>
                  ) : posStatus.connected === true ? (
                    <>
                      <div className="w-16 h-16 mx-auto bg-green-500/20 rounded-full flex items-center justify-center mb-4">
                        <Wifi className="w-8 h-8 text-green-500" />
                      </div>
                      <p className="text-green-500 font-medium text-lg">POS Conectado!</p>
                      <p className="text-gray-400 text-sm">{posStatus.message}</p>
                    </>
                  ) : posStatus.connected === false ? (
                    <>
                      <div className="w-16 h-16 mx-auto bg-red-500/20 rounded-full flex items-center justify-center mb-4">
                        <WifiOff className="w-8 h-8 text-red-500" />
                      </div>
                      <p className="text-red-500 font-medium text-lg">POS Não Detectado</p>
                      <p className="text-gray-400 text-sm">{posStatus.message}</p>
                      <p className="text-amber-500 text-xs mt-2">Verifique se a maquininha está ligada e conectada</p>
                    </>
                  ) : null}
                </div>

                <div className="flex items-center justify-between py-3 bg-slate-900/50 rounded-lg px-4">
                  <span className="text-white">Valor a cobrar</span>
                  <span className="text-xl font-bold text-orange-500">€ {selectedTableData.totalPending.toFixed(2)}</span>
                </div>

                <div className="flex gap-3">
                  <button
                    className="flex-1 py-3 border border-slate-600 text-gray-300 rounded-lg hover:bg-slate-700"
                    onClick={() => { setShowPosCheck(false); setSelectedPayment(null); }}
                  >
                    Voltar
                  </button>
                  <button
                    className="flex-1 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg"
                    onClick={checkPosConnection}
                    disabled={posStatus.checking}
                  >
                    Verificar Novamente
                  </button>
                  <button
                    className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={confirmPosPayment}
                    disabled={!posStatus.connected || processingPayment}
                  >
                    {processingPayment ? (
                      <Loader2 className="w-5 h-5 mx-auto animate-spin" />
                    ) : (
                      'Processar'
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* MODE SELECTOR */}
            {!splitMode && !showPartialPayment && !existingSplit && !showPosCheck && (
              <>
                <p className="text-gray-400 text-sm mb-6">Selecione como deseja processar o pagamento</p>

                <div className="flex items-center justify-between py-3 bg-slate-900/50 rounded-lg px-4 mb-6">
                  <span className="font-medium text-white">Total a Pagar</span>
                  <span className="text-2xl font-bold text-orange-500">
                    € {selectedTableData.totalPending.toFixed(2)}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 mb-6">
                  <button
                    className="p-4 rounded-xl border-2 border-orange-500 bg-orange-500/10 text-left"
                    data-testid="mode-full-payment"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-orange-500 flex items-center justify-center">
                        <Wallet className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-bold text-white">Pagamento Integral</p>
                        <p className="text-sm text-gray-400">Uma pessoa paga tudo</p>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => setSplitMode('equal')}
                    className="p-4 rounded-xl border-2 border-slate-600 hover:border-orange-500/50 text-left transition-all"
                    data-testid="mode-split-equal"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center">
                        <Split className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-bold text-white">Dividir Igualmente</p>
                        <p className="text-sm text-gray-400">Dividir o valor por igual entre pessoas</p>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => setSplitMode('by_item')}
                    className="p-4 rounded-xl border-2 border-slate-600 hover:border-orange-500/50 text-left transition-all"
                    data-testid="mode-split-item"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-purple-500 flex items-center justify-center">
                        <Receipt className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-bold text-white">Dividir por Item</p>
                        <p className="text-sm text-gray-400">Cada um paga o que consumiu</p>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => setShowPartialPayment(true)}
                    className="p-4 rounded-xl border-2 border-slate-600 hover:border-orange-500/50 text-left transition-all"
                    data-testid="mode-partial"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-green-500 flex items-center justify-center">
                        <CreditCard className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-bold text-white">Pagamento Parcial</p>
                        <p className="text-sm text-gray-400">Pagar com múltiplos métodos</p>
                      </div>
                    </div>
                  </button>
                </div>

                {/* PAYMENT METHODS */}
                <p className="text-gray-400 text-sm mb-3">Forma de pagamento:</p>
                <div className="grid grid-cols-2 gap-3 mb-6">
                  {[
                    { id: 'terminal', label: 'Cartão (POS)', Icon: CreditCard, color: 'bg-purple-600' },
                    { id: 'mbway', label: 'MB WAY', Icon: Smartphone, color: 'bg-red-600' },
                    { id: 'multibanco', label: 'Multibanco', Icon: QrCode, color: 'bg-blue-600' },
                    { id: 'cash', label: 'Dinheiro', Icon: Banknote, color: 'bg-amber-600' },
                  ].map(method => (
                    <button
                      key={method.id}
                      onClick={() => handlePaymentSelection(method.id)}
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
                    onClick={resetCheckout}
                    data-testid="button-cancel-checkout"
                  >
                    Cancelar
                  </button>
                  <button
                    className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                    onClick={handleCheckout}
                    disabled={!selectedPayment || selectedPayment === 'terminal' || processingPayment}
                    data-testid="button-confirm-payment"
                  >
                    {processingPayment ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Check className="w-4 h-4" />
                        Confirmar
                      </>
                    )}
                  </button>
                </div>
              </>
            )}

            {/* SPLIT EQUAL MODE */}
            {splitMode === 'equal' && !existingSplit && (
              <div className="space-y-4">
                <p className="text-gray-400 text-sm">Dividir a conta igualmente</p>

                <div className="flex items-center justify-between py-3 bg-slate-900/50 rounded-lg px-4">
                  <span className="text-white">Total</span>
                  <span className="text-xl font-bold text-orange-500">€ {selectedTableData.totalPending.toFixed(2)}</span>
                </div>

                <div className="space-y-2">
                  <label className="text-gray-300 text-sm">Quantas pessoas?</label>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => setNumberOfPeople(Math.max(2, numberOfPeople - 1))}
                      className="p-2 bg-slate-700 rounded-lg hover:bg-slate-600"
                    >
                      <Minus className="w-5 h-5 text-white" />
                    </button>
                    <span className="text-3xl font-bold text-white w-16 text-center">{numberOfPeople}</span>
                    <button
                      onClick={() => setNumberOfPeople(numberOfPeople + 1)}
                      className="p-2 bg-slate-700 rounded-lg hover:bg-slate-600"
                    >
                      <Plus className="w-5 h-5 text-white" />
                    </button>
                  </div>
                </div>

                <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                  <p className="text-green-400 text-sm">Cada pessoa paga:</p>
                  <p className="text-2xl font-bold text-green-500">
                    € {(selectedTableData.totalPending / numberOfPeople).toFixed(2)}
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    className="flex-1 py-3 border border-slate-600 text-gray-300 rounded-lg"
                    onClick={() => setSplitMode(null)}
                  >
                    Voltar
                  </button>
                  <button
                    className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold"
                    onClick={handleSplitBill}
                    disabled={splitBillMutation.isPending}
                    data-testid="button-confirm-split"
                  >
                    {splitBillMutation.isPending ? 'Dividindo...' : 'Dividir Conta'}
                  </button>
                </div>
              </div>
            )}

            {/* SPLIT BY ITEM MODE */}
            {splitMode === 'by_item' && !existingSplit && orderDetails?.items && (
              <div className="space-y-4">
                <p className="text-gray-400 text-sm">Atribua cada item a uma pessoa</p>

                <div className="space-y-2">
                  <label className="text-gray-300 text-sm">Quantas pessoas?</label>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => setNumberOfPeople(Math.max(2, numberOfPeople - 1))}
                      className="p-2 bg-slate-700 rounded-lg hover:bg-slate-600"
                    >
                      <Minus className="w-5 h-5 text-white" />
                    </button>
                    <span className="text-2xl font-bold text-white">{numberOfPeople}</span>
                    <button
                      onClick={() => setNumberOfPeople(numberOfPeople + 1)}
                      className="p-2 bg-slate-700 rounded-lg hover:bg-slate-600"
                    >
                      <Plus className="w-5 h-5 text-white" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {orderDetails.items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-slate-900/50 rounded-lg">
                      <div className="flex-1">
                        <p className="text-white text-sm">{item.quantity}x {item.menuItem?.name}</p>
                        <p className="text-gray-400 text-xs">€ {(Number(item.priceAtTime) * item.quantity).toFixed(2)}</p>
                      </div>
                      <select
                        value={itemAssignments[idx] ?? 0}
                        onChange={(e) => setItemAssignments({ ...itemAssignments, [idx]: parseInt(e.target.value) })}
                        className="px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white text-sm"
                      >
                        {Array.from({ length: numberOfPeople }, (_, i) => (
                          <option key={i} value={i}>Pessoa {i + 1}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button
                    className="flex-1 py-3 border border-slate-600 text-gray-300 rounded-lg"
                    onClick={() => setSplitMode(null)}
                  >
                    Voltar
                  </button>
                  <button
                    className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold"
                    onClick={handleSplitBill}
                    disabled={splitBillMutation.isPending}
                    data-testid="button-confirm-split-items"
                  >
                    {splitBillMutation.isPending ? 'Dividindo...' : 'Dividir Conta'}
                  </button>
                </div>
              </div>
            )}

            {/* EXISTING SPLIT */}
            {existingSplit && (
              <div className="space-y-4">
                <p className="text-gray-400 text-sm">Conta dividida em {existingSplit.numberOfPeople} partes</p>

                <div className="space-y-3">
                  {existingSplit.splits?.map((split, idx) => (
                    <div 
                      key={idx} 
                      className={`p-4 rounded-lg border-2 ${split.paid ? 'border-green-500/50 bg-green-500/10' : 'border-slate-600 bg-slate-900/50'}`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <UserPlus className="w-5 h-5 text-gray-400" />
                          <span className="font-medium text-white">Pessoa {idx + 1}</span>
                        </div>
                        {split.paid ? (
                          <span className="px-2 py-1 bg-green-500 text-white text-xs rounded">PAGO</span>
                        ) : (
                          <span className="text-xl font-bold text-orange-500">€ {split.amount.toFixed(2)}</span>
                        )}
                      </div>
                      
                      {!split.paid && (
                        <div className="grid grid-cols-4 gap-2 mt-3">
                          {[
                            { id: 'terminal', Icon: CreditCard },
                            { id: 'mbway', Icon: Smartphone },
                            { id: 'multibanco', Icon: QrCode },
                            { id: 'cash', Icon: Banknote },
                          ].map(method => (
                            <button
                              key={method.id}
                              onClick={() => paySplitMutation.mutate({ 
                                splitId: existingSplit.id, 
                                personIndex: idx, 
                                paymentMethod: method.id 
                              })}
                              disabled={paySplitMutation.isPending}
                              className="p-2 bg-slate-700 hover:bg-slate-600 rounded-lg flex items-center justify-center"
                              data-testid={`pay-split-${idx}-${method.id}`}
                            >
                              <method.Icon className="w-4 h-4 text-white" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  className="w-full py-3 border border-slate-600 text-gray-300 rounded-lg"
                  onClick={resetCheckout}
                >
                  Fechar
                </button>
              </div>
            )}

            {/* PARTIAL PAYMENT MODE */}
            {showPartialPayment && (
              <div className="space-y-4">
                <p className="text-gray-400 text-sm">Pagar com múltiplos métodos</p>

                <div className="flex items-center justify-between py-3 bg-slate-900/50 rounded-lg px-4">
                  <span className="text-white">Total a Pagar</span>
                  <span className="text-xl font-bold text-orange-500">€ {selectedTableData.totalPending.toFixed(2)}</span>
                </div>

                <div className="space-y-3">
                  {partialPayments.map((payment, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 bg-slate-900/50 rounded-lg">
                      <span className="text-white capitalize w-24">{payment.method}</span>
                      <input
                        type="number"
                        step="0.01"
                        value={payment.amount || ''}
                        onChange={(e) => updatePartialPaymentAmount(idx, e.target.value)}
                        placeholder="0.00"
                        className="flex-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white"
                      />
                      <button
                        onClick={() => removePartialPayment(idx)}
                        className="p-2 text-red-400 hover:text-red-300"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: 'terminal', label: 'Cartão', Icon: CreditCard },
                    { id: 'mbway', label: 'MB WAY', Icon: Smartphone },
                    { id: 'multibanco', label: 'MB', Icon: QrCode },
                    { id: 'cash', label: 'Dinheiro', Icon: Banknote },
                  ].map(method => (
                    <button
                      key={method.id}
                      onClick={() => addPartialPayment(method.id)}
                      className="p-3 bg-slate-700 hover:bg-slate-600 rounded-lg flex flex-col items-center gap-1"
                    >
                      <method.Icon className="w-5 h-5 text-white" />
                      <span className="text-xs text-gray-300">{method.label}</span>
                    </button>
                  ))}
                </div>

                <div className={`p-3 rounded-lg ${totalPartialPayments >= selectedTableData.totalPending ? 'bg-green-500/10 border border-green-500/30' : 'bg-red-500/10 border border-red-500/30'}`}>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total dos pagamentos:</span>
                    <span className={`font-bold ${totalPartialPayments >= selectedTableData.totalPending ? 'text-green-500' : 'text-red-500'}`}>
                      € {totalPartialPayments.toFixed(2)}
                    </span>
                  </div>
                  {totalPartialPayments < selectedTableData.totalPending && (
                    <p className="text-red-400 text-sm mt-1">
                      Falta: € {(selectedTableData.totalPending - totalPartialPayments).toFixed(2)}
                    </p>
                  )}
                </div>

                {totalPartialPayments < selectedTableData.totalPending && (
                  <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5" />
                    <p className="text-amber-400 text-sm">
                      O pagamento total deve ser igual ou maior que o valor da conta para fechar a comanda.
                    </p>
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    className="flex-1 py-3 border border-slate-600 text-gray-300 rounded-lg"
                    onClick={() => { setShowPartialPayment(false); setPartialPayments([]); }}
                  >
                    Voltar
                  </button>
                  <button
                    className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold disabled:opacity-50"
                    onClick={handlePartialPayment}
                    disabled={totalPartialPayments < selectedTableData.totalPending || partialPaymentMutation.isPending}
                    data-testid="button-confirm-partial"
                  >
                    {partialPaymentMutation.isPending ? 'Processando...' : 'Confirmar Pagamento'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Cashier;
