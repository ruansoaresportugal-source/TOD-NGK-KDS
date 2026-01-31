import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  ChevronLeft, Users, DollarSign, Clock, Check, CreditCard,
  Banknote, Smartphone, X, Receipt, Utensils, CircleDot,
  Wallet, QrCode
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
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

const paymentMethods = [
  { id: 'terminal', label: 'Terminal POS', icon: CreditCard, color: 'bg-purple-600' },
  { id: 'mbway', label: 'MB WAY', icon: Smartphone, color: 'bg-red-600' },
  { id: 'multibanco', label: 'Multibanco', icon: QrCode, color: 'bg-blue-600' },
  { id: 'cash', label: 'Dinheiro', icon: Banknote, color: 'bg-amber-600' },
];

export default function Cashier() {
  const [selectedTable, setSelectedTable] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const { toast } = useToast();

  const { data: tables = [], isLoading } = useQuery({
    queryKey: ['/api/cashier/tables'],
    refetchInterval: 5000,
  });

  const { data: orderDetails } = useQuery({
    queryKey: [`/api/cashier/tables/${selectedTable}/details`],
    enabled: !!selectedTable,
  });

  const payMutation = useMutation({
    mutationFn: async ({ tableNumber, paymentMethod }) => {
      const res = await apiRequest('POST', `/api/cashier/tables/${tableNumber}/pay`, { paymentMethod });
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

  const selectedTableData = tables.find(t => t.tableNumber === selectedTable);
  const occupiedTables = tables.filter(t => t.totalPending > 0);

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
        <div className="w-16 h-16 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin" />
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
              <Badge variant="outline" className="gap-1 border-slate-700 text-gray-400">
                <CircleDot className="w-3 h-3 text-green-500" />
                {occupiedTables.length} ocupadas
              </Badge>
            </div>
            <div className="w-10" />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Tabs defaultValue="map" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2 bg-slate-800">
            <TabsTrigger value="map" data-testid="tab-map" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">
              <Utensils className="w-4 h-4 mr-2" />
              Mapa de Mesas
            </TabsTrigger>
            <TabsTrigger value="orders" data-testid="tab-orders" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">
              <Receipt className="w-4 h-4 mr-2" />
              Pedidos Pendentes
            </TabsTrigger>
          </TabsList>

          <TabsContent value="map" className="space-y-6">
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card className="bg-slate-800 border-slate-700">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg text-white">Mapa do Restaurante</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="relative bg-slate-900/50 rounded-xl p-8 min-h-[500px]">
                      <div className="absolute top-4 left-4 right-4 h-16 bg-amber-500/10 rounded-lg flex items-center justify-center text-amber-500 text-sm font-medium border-2 border-dashed border-amber-500/30">
                        <Utensils className="w-4 h-4 mr-2" />
                        Cozinha
                      </div>

                      <div className="grid grid-cols-4 gap-4 mt-24">
                        {tables.map(table => {
                          const hasOrder = table.totalPending > 0;
                          const isSelected = selectedTable === table.tableNumber;
                          const shape = table.shape || 'square';

                          const shapeClasses = {
                            square: 'aspect-square rounded-xl',
                            round: 'aspect-square rounded-full',
                            rectangular: 'aspect-[3/2] rounded-xl',
                          };

                          return (
                            <button
                              key={table.id}
                              onClick={() => setSelectedTable(table.tableNumber)}
                              data-testid={`table-${table.tableNumber}`}
                              className={`
                                relative ${shapeClasses[shape]} p-3 transition-all duration-200
                                flex flex-col items-center justify-center gap-1
                                ${hasOrder
                                  ? 'bg-orange-500 text-white shadow-lg ring-2 ring-orange-500/50'
                                  : 'bg-slate-800 border-2 border-dashed border-slate-600 text-gray-400'
                                }
                                ${isSelected ? 'ring-4 ring-offset-2 ring-offset-slate-900 ring-orange-500 scale-105' : 'hover:scale-102'}
                              `}
                            >
                              {hasOrder && table.currentOrder && (
                                <div className={`absolute -top-2 -right-2 w-4 h-4 rounded-full ${statusColors[table.currentOrder.status]} animate-pulse`} />
                              )}

                              <span className="text-2xl font-bold">{table.tableNumber}</span>
                              <span className="text-xs opacity-80">{table.name}</span>

                              {hasOrder ? (
                                <span className="text-sm font-bold mt-1">
                                  € {table.totalPending.toFixed(2)}
                                </span>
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

                      {tables.length === 0 && (
                        <div className="absolute inset-0 flex items-center justify-center text-gray-500">
                          <div className="text-center">
                            <Utensils className="w-12 h-12 mx-auto mb-4 opacity-50" />
                            <p className="font-medium">Nenhuma mesa cadastrada</p>
                            <p className="text-sm">Configure as mesas no painel admin</p>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-6 mt-4 text-sm text-gray-400">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded bg-orange-500" />
                        <span>Ocupada</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded border-2 border-dashed border-slate-600" />
                        <span>Livre</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                {selectedTableData ? (
                  <Card className="sticky top-24 bg-slate-800 border-slate-700">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg text-white">Mesa {selectedTableData.tableNumber}</CardTitle>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setSelectedTable(null)}
                          className="text-gray-400 hover:text-white"
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                      <p className="text-sm text-gray-400">{selectedTableData.name}</p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {selectedTableData.totalPending > 0 ? (
                        <>
                          <div className="flex items-center justify-between py-2 border-b border-slate-700">
                            <span className="text-gray-400">Status</span>
                            {selectedTableData.currentOrder && (
                              <Badge className={statusColors[selectedTableData.currentOrder.status]}>
                                {statusLabels[selectedTableData.currentOrder.status]}
                              </Badge>
                            )}
                          </div>

                          {orderDetails?.items && (
                            <div className="space-y-2">
                              <p className="font-medium text-sm text-white">Itens do Pedido:</p>
                              <div className="max-h-48 overflow-y-auto space-y-2">
                                {orderDetails.items.map((item, idx) => (
                                  <div key={idx} className="flex justify-between text-sm py-1 border-b border-dashed border-slate-700 last:border-0">
                                    <span className="text-gray-400">
                                      {item.quantity}x {item.menuItem?.name}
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

                          <Button
                            className="w-full gap-2 bg-orange-500 hover:bg-orange-600"
                            size="lg"
                            onClick={() => setCheckoutOpen(true)}
                            data-testid="button-checkout"
                          >
                            <DollarSign className="w-5 h-5" />
                            Fechar Conta
                          </Button>
                        </>
                      ) : (
                        <div className="text-center py-8 text-gray-500">
                          <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                          <p>Mesa livre</p>
                          <p className="text-sm">Nenhum pedido em aberto</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ) : (
                  <Card className="sticky top-24 bg-slate-800 border-slate-700">
                    <CardContent className="py-12 text-center text-gray-500">
                      <Utensils className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p className="font-medium">Selecione uma mesa</p>
                      <p className="text-sm">Clique em uma mesa no mapa para ver os detalhes</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="orders">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {occupiedTables.length > 0 ? (
                occupiedTables.map(table => (
                  <Card
                    key={table.id}
                    className="cursor-pointer hover:border-orange-500 transition-all bg-slate-800 border-slate-700"
                    onClick={() => setSelectedTable(table.tableNumber)}
                    data-testid={`order-card-${table.tableNumber}`}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg text-white">Mesa {table.tableNumber}</CardTitle>
                        {table.currentOrder && (
                          <Badge className={statusColors[table.currentOrder.status]}>
                            {statusLabels[table.currentOrder.status]}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-400">{table.name}</p>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-gray-400">
                          <Clock className="w-4 h-4" />
                          <span className="text-sm">
                            {table.currentOrder?.paymentPreference?.toUpperCase() || 'Não informado'}
                          </span>
                        </div>
                        <span className="text-xl font-bold text-orange-500">
                          € {table.totalPending.toFixed(2)}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="col-span-full text-center py-20 text-gray-500">
                  <Check className="w-16 h-16 mx-auto mb-4 text-green-500" />
                  <p className="text-xl font-medium">Nenhum pedido pendente</p>
                  <p>Todas as mesas estão livres ou já foram pagas</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent className="max-w-md bg-slate-800 border-slate-700 text-white">
          <DialogHeader>
            <DialogTitle>Fechar Conta - Mesa {selectedTableData?.tableNumber}</DialogTitle>
            <DialogDescription className="text-gray-400">
              Selecione a forma de pagamento
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 bg-slate-900/50 rounded-lg px-4">
              <span className="font-medium">Total a Pagar</span>
              <span className="text-2xl font-bold text-orange-500">
                € {selectedTableData?.totalPending.toFixed(2)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {paymentMethods.map(method => {
                const Icon = method.icon;
                return (
                  <button
                    key={method.id}
                    onClick={() => setSelectedPayment(method.id)}
                    data-testid={`payment-${method.id}`}
                    className={`
                      p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2
                      ${selectedPayment === method.id
                        ? 'border-orange-500 bg-orange-500/10 ring-2 ring-orange-500/50'
                        : 'border-slate-600 hover:border-orange-500/50'
                      }
                    `}
                  >
                    <div className={`w-12 h-12 rounded-full ${method.color} flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <span className="font-medium text-sm">{method.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                className="flex-1 border-slate-600 text-gray-300 hover:bg-slate-700"
                onClick={() => setCheckoutOpen(false)}
                data-testid="button-cancel-checkout"
              >
                Cancelar
              </Button>
              <Button
                className="flex-1 gap-2 bg-orange-500 hover:bg-orange-600"
                onClick={handleCheckout}
                disabled={!selectedPayment || payMutation.isPending}
                data-testid="button-confirm-payment"
              >
                {payMutation.isPending ? (
                  'Processando...'
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Confirmar
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
