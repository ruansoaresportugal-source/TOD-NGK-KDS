import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '../lib/queryClient';
import { useToast } from '../hooks/use-toast';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Badge } from '../components/ui/badge';
import { Textarea } from '../components/ui/textarea';
import { Switch } from '../components/ui/switch';
import {
  Settings, UtensilsCrossed, Tablet, LogOut, Plus, Trash2, Edit,
  Palette, Image, Save, ArrowLeft, ChefHat, Wallet, Users, CreditCard,
  Grid3X3, Circle, Square, RectangleHorizontal
} from 'lucide-react';

export default function Admin() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [password, setPassword] = useState('');
  const { toast } = useToast();

  const loginMutation = useMutation({
    mutationFn: async (pwd) => {
      const res = await apiRequest('POST', '/api/admin/login', { password: pwd });
      return res.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        setIsLoggedIn(true);
        localStorage.setItem('adminToken', data.token);
        toast({ title: 'Login realizado', description: 'Bem-vindo ao painel administrativo!' });
      }
    },
    onError: () => {
      toast({ variant: 'destructive', title: 'Erro', description: 'Senha incorreta' });
    },
  });

  const handleLogin = (e) => {
    e.preventDefault();
    loginMutation.mutate(password);
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-slate-800 border-slate-700">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-2 text-2xl text-white">
              <Settings className="h-6 w-6" />
              Painel Administrativo
            </CardTitle>
            <CardDescription className="text-gray-400">Digite a senha de administrador para acessar</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-300">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Digite a senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  data-testid="input-admin-password"
                  className="bg-slate-900 border-slate-600 text-white"
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-orange-500 hover:bg-orange-600"
                disabled={loginMutation.isPending}
                data-testid="button-admin-login"
              >
                {loginMutation.isPending ? 'Entrando...' : 'Entrar'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900">
      <header className="bg-slate-800 border-b border-slate-700 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold flex items-center gap-2 text-white">
            <Settings className="h-6 w-6" />
            Painel Administrativo
          </h1>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => window.location.href = '/'} data-testid="button-back-home" className="border-slate-600 text-gray-300 hover:bg-slate-700">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
            <Button variant="ghost" onClick={() => setIsLoggedIn(false)} data-testid="button-logout" className="text-gray-300 hover:bg-slate-700">
              <LogOut className="h-4 w-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4">
        <Tabs defaultValue="menu" className="w-full">
          <TabsList className="grid w-full grid-cols-5 mb-6 bg-slate-800">
            <TabsTrigger value="menu" className="flex items-center gap-2 data-[state=active]:bg-orange-500 data-[state=active]:text-white" data-testid="tab-menu">
              <UtensilsCrossed className="h-4 w-4" />
              Cardápio
            </TabsTrigger>
            <TabsTrigger value="tables" className="flex items-center gap-2 data-[state=active]:bg-orange-500 data-[state=active]:text-white" data-testid="tab-tables">
              <Grid3X3 className="h-4 w-4" />
              Mesas
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2 data-[state=active]:bg-orange-500 data-[state=active]:text-white" data-testid="tab-settings">
              <Palette className="h-4 w-4" />
              Aparência
            </TabsTrigger>
            <TabsTrigger value="devices" className="flex items-center gap-2 data-[state=active]:bg-orange-500 data-[state=active]:text-white" data-testid="tab-devices">
              <Tablet className="h-4 w-4" />
              Dispositivos
            </TabsTrigger>
            <TabsTrigger value="payments" className="flex items-center gap-2 data-[state=active]:bg-orange-500 data-[state=active]:text-white" data-testid="tab-payments">
              <Wallet className="h-4 w-4" />
              Pagamentos
            </TabsTrigger>
          </TabsList>

          <TabsContent value="menu" className="mt-0">
            <MenuManagement />
          </TabsContent>

          <TabsContent value="tables" className="mt-0">
            <TablesManagement />
          </TabsContent>

          <TabsContent value="settings" className="mt-0">
            <SettingsManagement />
          </TabsContent>

          <TabsContent value="devices" className="mt-0">
            <DeviceManagement />
          </TabsContent>

          <TabsContent value="payments" className="mt-0">
            <PaymentsManagement />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function MenuManagement() {
  const { toast } = useToast();
  const [editingItem, setEditingItem] = useState(null);
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [isAddingCategory, setIsAddingCategory] = useState(false);

  const { data: menu, isLoading } = useQuery({
    queryKey: ['/api/menu'],
  });

  const createItemMutation = useMutation({
    mutationFn: async (item) => {
      const res = await apiRequest('POST', '/api/admin/menu/items', item);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/menu'] });
      setIsAddingItem(false);
      toast({ title: 'Item criado com sucesso!' });
    },
  });

  const updateItemMutation = useMutation({
    mutationFn: async ({ id, ...item }) => {
      const res = await apiRequest('PATCH', `/api/admin/menu/items/${id}`, item);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/menu'] });
      setEditingItem(null);
      toast({ title: 'Item atualizado com sucesso!' });
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: async (id) => {
      await apiRequest('DELETE', `/api/admin/menu/items/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/menu'] });
      toast({ title: 'Item removido com sucesso!' });
    },
  });

  const createCategoryMutation = useMutation({
    mutationFn: async (cat) => {
      const res = await apiRequest('POST', '/api/admin/menu/categories', cat);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/menu'] });
      setIsAddingCategory(false);
      toast({ title: 'Categoria criada com sucesso!' });
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id) => {
      await apiRequest('DELETE', `/api/admin/menu/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/menu'] });
      toast({ title: 'Categoria removida com sucesso!' });
    },
  });

  if (isLoading) {
    return <div className="text-center py-8 text-gray-400">Carregando cardápio...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2 text-white">Cardápio</h2>
        <p className="text-gray-400">Gerencie categorias e itens do cardápio com preços, descrições e alérgenos.</p>
      </div>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Categorias e Itens</h3>
        <div className="flex gap-2">
          <Dialog open={isAddingCategory} onOpenChange={setIsAddingCategory}>
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="button-add-category" className="border-slate-600 text-gray-300 hover:bg-slate-700">
                <Plus className="h-4 w-4 mr-2" />
                Nova Categoria
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-slate-800 border-slate-700 text-white">
              <DialogHeader>
                <DialogTitle>Nova Categoria</DialogTitle>
              </DialogHeader>
              <CategoryForm
                onSubmit={(data) => createCategoryMutation.mutate(data)}
                isPending={createCategoryMutation.isPending}
              />
            </DialogContent>
          </Dialog>

          <Dialog open={isAddingItem} onOpenChange={setIsAddingItem}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-item" className="bg-orange-500 hover:bg-orange-600">
                <Plus className="h-4 w-4 mr-2" />
                Novo Item
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl bg-slate-800 border-slate-700 text-white">
              <DialogHeader>
                <DialogTitle>Novo Item do Cardápio</DialogTitle>
              </DialogHeader>
              <ItemForm
                categories={menu || []}
                onSubmit={(data) => createItemMutation.mutate(data)}
                isPending={createItemMutation.isPending}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {menu?.map((category) => (
        <Card key={category.id} className="bg-slate-800 border-slate-700">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle className="text-lg text-white">{category.name}</CardTitle>
              <CardDescription className="text-gray-400">{category.items.length} itens</CardDescription>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                if (window.confirm('Remover esta categoria?')) {
                  deleteCategoryMutation.mutate(category.id);
                }
              }}
              data-testid={`button-delete-category-${category.id}`}
              className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {category.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 p-3 bg-slate-900/50 rounded-lg"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 object-cover rounded-md"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-white">{item.name}</h4>
                      {!item.available && (
                        <Badge variant="secondary" className="bg-slate-700 text-gray-400">Indisponível</Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-400 truncate">
                      {item.description}
                    </p>
                    {item.allergens && (
                      <p className="text-xs text-orange-500 mt-1">
                        Alérgenos: {item.allergens}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-lg text-orange-500">
                      € {Number(item.price).toFixed(2)}
                    </p>
                    <p className="text-xs text-gray-500">
                      ~{item.prepTime} min
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Dialog open={editingItem?.id === item.id} onOpenChange={(open) => !open && setEditingItem(null)}>
                      <DialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setEditingItem(item)}
                          data-testid={`button-edit-item-${item.id}`}
                          className="text-gray-400 hover:text-white"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl bg-slate-800 border-slate-700 text-white">
                        <DialogHeader>
                          <DialogTitle>Editar Item</DialogTitle>
                        </DialogHeader>
                        <ItemForm
                          categories={menu || []}
                          initialData={item}
                          onSubmit={(data) => updateItemMutation.mutate({ id: item.id, ...data })}
                          isPending={updateItemMutation.isPending}
                        />
                      </DialogContent>
                    </Dialog>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        if (window.confirm('Remover este item?')) {
                          deleteItemMutation.mutate(item.id);
                        }
                      }}
                      data-testid={`button-delete-item-${item.id}`}
                      className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
              {category.items.length === 0 && (
                <p className="text-gray-500 text-center py-4">
                  Nenhum item nesta categoria
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      ))}

      {(!menu || menu.length === 0) && (
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="py-12 text-center">
            <UtensilsCrossed className="w-12 h-12 mx-auto mb-4 text-gray-500" />
            <p className="text-gray-400 mb-4">Nenhuma categoria cadastrada</p>
            <Button onClick={() => seedDatabase()} className="bg-orange-500 hover:bg-orange-600">
              Carregar Dados de Exemplo
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function ItemForm({ categories, initialData, onSubmit, isPending }) {
  const [form, setForm] = useState({
    categoryId: initialData?.categoryId || categories[0]?.id || '',
    name: initialData?.name || '',
    description: initialData?.description || '',
    price: initialData?.price || '',
    image: initialData?.image || '',
    allergens: initialData?.allergens || '',
    prepTime: initialData?.prepTime || 15,
    available: initialData?.available ?? true,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      prepTime: Number(form.prepTime),
      price: parseFloat(form.price),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-gray-300">Categoria</Label>
          <Select
            value={form.categoryId}
            onValueChange={(v) => setForm({ ...form, categoryId: v })}
          >
            <SelectTrigger data-testid="select-category" className="bg-slate-900 border-slate-600 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-slate-700">
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id} className="text-white hover:bg-slate-700">
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label className="text-gray-300">Nome</Label>
          <Input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Nome do prato"
            required
            data-testid="input-item-name"
            className="bg-slate-900 border-slate-600 text-white"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-gray-300">Descrição</Label>
        <Textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Descrição do prato"
          required
          data-testid="input-item-description"
          className="bg-slate-900 border-slate-600 text-white"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-gray-300">Preço (€)</Label>
          <Input
            type="number"
            step="0.01"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            placeholder="0.00"
            required
            data-testid="input-item-price"
            className="bg-slate-900 border-slate-600 text-white"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-gray-300">Tempo de Preparo (min)</Label>
          <Input
            type="number"
            value={form.prepTime}
            onChange={(e) => setForm({ ...form, prepTime: Number(e.target.value) })}
            placeholder="15"
            data-testid="input-item-preptime"
            className="bg-slate-900 border-slate-600 text-white"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-gray-300">URL da Imagem</Label>
        <Input
          value={form.image}
          onChange={(e) => setForm({ ...form, image: e.target.value })}
          placeholder="https://..."
          required
          data-testid="input-item-image"
          className="bg-slate-900 border-slate-600 text-white"
        />
      </div>

      <div className="space-y-2">
        <Label className="text-gray-300">Alérgenos (separados por vírgula)</Label>
        <Input
          value={form.allergens}
          onChange={(e) => setForm({ ...form, allergens: e.target.value })}
          placeholder="glúten, lactose, amendoim"
          data-testid="input-item-allergens"
          className="bg-slate-900 border-slate-600 text-white"
        />
      </div>

      <div className="flex items-center gap-2">
        <Switch
          checked={form.available}
          onCheckedChange={(checked) => setForm({ ...form, available: checked })}
          data-testid="switch-item-available"
        />
        <Label className="text-gray-300">Disponível no cardápio</Label>
      </div>

      <Button type="submit" className="w-full bg-orange-500 hover:bg-orange-600" disabled={isPending} data-testid="button-save-item">
        <Save className="h-4 w-4 mr-2" />
        {isPending ? 'Salvando...' : 'Salvar'}
      </Button>
    </form>
  );
}

function CategoryForm({ onSubmit, isPending }) {
  const [form, setForm] = useState({
    name: '',
    slug: '',
    image: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label className="text-gray-300">Nome da Categoria</Label>
        <Input
          value={form.name}
          onChange={(e) =>
            setForm({
              ...form,
              name: e.target.value,
              slug: e.target.value.toLowerCase().replace(/\s+/g, '-'),
            })
          }
          placeholder="Ex: Sobremesas"
          required
          data-testid="input-category-name"
          className="bg-slate-900 border-slate-600 text-white"
        />
      </div>
      <div className="space-y-2">
        <Label className="text-gray-300">Slug (URL)</Label>
        <Input
          value={form.slug}
          onChange={(e) => setForm({ ...form, slug: e.target.value })}
          placeholder="ex: sobremesas"
          required
          data-testid="input-category-slug"
          className="bg-slate-900 border-slate-600 text-white"
        />
      </div>
      <div className="space-y-2">
        <Label className="text-gray-300">URL da Imagem (opcional)</Label>
        <Input
          value={form.image}
          onChange={(e) => setForm({ ...form, image: e.target.value })}
          placeholder="https://..."
          data-testid="input-category-image"
          className="bg-slate-900 border-slate-600 text-white"
        />
      </div>
      <Button type="submit" className="w-full bg-orange-500 hover:bg-orange-600" disabled={isPending} data-testid="button-save-category">
        <Save className="h-4 w-4 mr-2" />
        {isPending ? 'Salvando...' : 'Criar Categoria'}
      </Button>
    </form>
  );
}

function TablesManagement() {
  const { toast } = useToast();
  const [isAdding, setIsAdding] = useState(false);
  const [editingTable, setEditingTable] = useState(null);

  const { data: tables, isLoading } = useQuery({
    queryKey: ['/api/tables'],
  });

  const createTableMutation = useMutation({
    mutationFn: async (data) => {
      const res = await apiRequest('POST', '/api/tables', data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tables'] });
      setIsAdding(false);
      toast({ title: 'Mesa criada com sucesso!' });
    },
    onError: () => {
      toast({ variant: 'destructive', title: 'Erro ao criar mesa' });
    },
  });

  const updateTableMutation = useMutation({
    mutationFn: async ({ tableNumber, ...data }) => {
      const res = await apiRequest('PATCH', `/api/tables/${tableNumber}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tables'] });
      setEditingTable(null);
      toast({ title: 'Mesa atualizada!' });
    },
  });

  const deleteTableMutation = useMutation({
    mutationFn: async (tableNumber) => {
      await apiRequest('DELETE', `/api/tables/${tableNumber}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tables'] });
      toast({ title: 'Mesa removida!' });
    },
  });

  const shapeLabels = {
    square: { label: 'Quadrada', icon: <Square className="h-4 w-4" /> },
    round: { label: 'Redonda', icon: <Circle className="h-4 w-4" /> },
    rectangular: { label: 'Retangular', icon: <RectangleHorizontal className="h-4 w-4" /> },
  };

  if (isLoading) {
    return <div className="text-center py-8 text-gray-400">Carregando mesas...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2 text-white">Mesas</h2>
        <p className="text-gray-400">Configure as mesas do restaurante com número, nome, lugares e formato visual.</p>
      </div>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Mesas Cadastradas</h3>
        <Dialog open={isAdding} onOpenChange={setIsAdding}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-table" className="bg-orange-500 hover:bg-orange-600">
              <Plus className="h-4 w-4 mr-2" />
              Nova Mesa
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-slate-800 border-slate-700 text-white">
            <DialogHeader>
              <DialogTitle>Adicionar Nova Mesa</DialogTitle>
            </DialogHeader>
            <TableForm
              onSubmit={(data) => createTableMutation.mutate(data)}
              isPending={createTableMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Mesas do Restaurante</CardTitle>
          <CardDescription className="text-gray-400">
            Configure a quantidade de lugares e formato de cada mesa
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tables?.map((table) => (
              <div
                key={table.id}
                className="flex items-center gap-4 p-4 bg-slate-900/50 rounded-lg border border-slate-700"
                data-testid={`table-card-${table.tableNumber}`}
              >
                <div className={`flex items-center justify-center w-16 h-16 bg-slate-800 rounded-lg border-2 border-slate-600
                  ${table.shape === 'round' ? 'rounded-full' : ''}
                  ${table.shape === 'rectangular' ? 'w-24' : ''}
                `}>
                  <span className="text-2xl font-bold text-white">{table.tableNumber}</span>
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-white">{table.name}</h4>
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <Users className="h-3 w-3" />
                    {table.seats} lugares
                  </div>
                  <div className="flex items-center gap-1 text-sm text-gray-400">
                    {shapeLabels[table.shape || 'square']?.icon}
                    {shapeLabels[table.shape || 'square']?.label}
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <Dialog open={editingTable?.id === table.id} onOpenChange={(open) => !open && setEditingTable(null)}>
                    <DialogTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditingTable(table)}
                        data-testid={`button-edit-table-${table.tableNumber}`}
                        className="text-gray-400 hover:text-white"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-slate-800 border-slate-700 text-white">
                      <DialogHeader>
                        <DialogTitle>Editar Mesa {table.tableNumber}</DialogTitle>
                      </DialogHeader>
                      <TableForm
                        initialData={table}
                        onSubmit={(data) => updateTableMutation.mutate({ ...data, tableNumber: table.tableNumber })}
                        isPending={updateTableMutation.isPending}
                        isEditing
                      />
                    </DialogContent>
                  </Dialog>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      if (window.confirm('Remover esta mesa?')) {
                        deleteTableMutation.mutate(table.tableNumber);
                      }
                    }}
                    data-testid={`button-delete-table-${table.tableNumber}`}
                    className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {(!tables || tables.length === 0) && (
            <div className="text-center py-8 text-gray-500">
              <Grid3X3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Nenhuma mesa cadastrada</p>
              <p className="text-sm">Clique em "Nova Mesa" para adicionar</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function TableForm({ initialData, onSubmit, isPending, isEditing = false }) {
  const [form, setForm] = useState({
    tableNumber: initialData?.tableNumber || 1,
    name: initialData?.name || '',
    seats: initialData?.seats || 4,
    shape: initialData?.shape || 'square',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      tableNumber: form.tableNumber,
      name: form.name || `Mesa ${form.tableNumber}`,
      seats: form.seats,
      shape: form.shape,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {!isEditing && (
        <div className="space-y-2">
          <Label className="text-gray-300">Número da Mesa</Label>
          <Input
            type="number"
            value={form.tableNumber}
            onChange={(e) => setForm({ ...form, tableNumber: Number(e.target.value) })}
            min={1}
            data-testid="input-table-number"
            className="bg-slate-900 border-slate-600 text-white"
          />
        </div>
      )}

      <div className="space-y-2">
        <Label className="text-gray-300">Nome (opcional)</Label>
        <Input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder={`Mesa ${form.tableNumber}`}
          data-testid="input-table-name"
          className="bg-slate-900 border-slate-600 text-white"
        />
      </div>

      <div className="space-y-2">
        <Label className="text-gray-300">Número de Lugares</Label>
        <Input
          type="number"
          value={form.seats}
          onChange={(e) => setForm({ ...form, seats: Number(e.target.value) })}
          min={1}
          max={20}
          data-testid="input-table-seats"
          className="bg-slate-900 border-slate-600 text-white"
        />
      </div>

      <div className="space-y-2">
        <Label className="text-gray-300">Formato da Mesa</Label>
        <Select
          value={form.shape}
          onValueChange={(v) => setForm({ ...form, shape: v })}
        >
          <SelectTrigger data-testid="select-table-shape" className="bg-slate-900 border-slate-600 text-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-slate-800 border-slate-700">
            <SelectItem value="square" className="text-white hover:bg-slate-700">
              <div className="flex items-center gap-2">
                <Square className="h-4 w-4" />
                Quadrada
              </div>
            </SelectItem>
            <SelectItem value="round" className="text-white hover:bg-slate-700">
              <div className="flex items-center gap-2">
                <Circle className="h-4 w-4" />
                Redonda
              </div>
            </SelectItem>
            <SelectItem value="rectangular" className="text-white hover:bg-slate-700">
              <div className="flex items-center gap-2">
                <RectangleHorizontal className="h-4 w-4" />
                Retangular
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button type="submit" className="w-full bg-orange-500 hover:bg-orange-600" disabled={isPending} data-testid="button-save-table">
        <Save className="h-4 w-4 mr-2" />
        {isPending ? 'Salvando...' : isEditing ? 'Salvar Alterações' : 'Criar Mesa'}
      </Button>
    </form>
  );
}

function SettingsManagement() {
  const { toast } = useToast();

  const { data: settings, isLoading } = useQuery({
    queryKey: ['/api/settings'],
  });

  const settingsMap = new Map(settings?.map((s) => [s.key, s.value]) || []);

  const [form, setForm] = useState({
    restaurantName: settingsMap.get('restaurantName') || 'Restaurante NGK',
    primaryColor: settingsMap.get('primaryColor') || '#f97316',
    secondaryColor: settingsMap.get('secondaryColor') || '#ea580c',
    backgroundImage: settingsMap.get('backgroundImage') || '',
    logoUrl: settingsMap.get('logoUrl') || '',
    theme: settingsMap.get('theme') || 'warm',
  });

  useEffect(() => {
    if (settings) {
      const map = new Map(settings.map((s) => [s.key, s.value]));
      setForm({
        restaurantName: map.get('restaurantName') || 'Restaurante NGK',
        primaryColor: map.get('primaryColor') || '#f97316',
        secondaryColor: map.get('secondaryColor') || '#ea580c',
        backgroundImage: map.get('backgroundImage') || '',
        logoUrl: map.get('logoUrl') || '',
        theme: map.get('theme') || 'warm',
      });
    }
  }, [settings]);

  const updateSettingsMutation = useMutation({
    mutationFn: async (settingsList) => {
      const res = await apiRequest('POST', '/api/settings/bulk', settingsList);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/settings'] });
      toast({ title: 'Configurações salvas com sucesso!' });
    },
  });

  const handleSave = () => {
    const settingsList = [
      { key: 'restaurantName', value: form.restaurantName },
      { key: 'primaryColor', value: form.primaryColor },
      { key: 'secondaryColor', value: form.secondaryColor },
      { key: 'backgroundImage', value: form.backgroundImage },
      { key: 'logoUrl', value: form.logoUrl },
      { key: 'theme', value: form.theme },
    ];
    updateSettingsMutation.mutate(settingsList);
  };

  if (isLoading) {
    return <div className="text-center py-8 text-gray-400">Carregando configurações...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2 text-white">Aparência</h2>
        <p className="text-gray-400">Personalize as cores, tema e imagens do seu restaurante.</p>
      </div>

      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Palette className="h-5 w-5" />
            Identidade Visual
          </CardTitle>
          <CardDescription className="text-gray-400">Configure o nome, cores e tema do restaurante</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label className="text-gray-300">Nome do Restaurante</Label>
            <Input
              value={form.restaurantName}
              onChange={(e) => setForm({ ...form, restaurantName: e.target.value })}
              placeholder="Nome do seu restaurante"
              data-testid="input-restaurant-name"
              className="bg-slate-900 border-slate-600 text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-gray-300">Cor Primária</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={form.primaryColor}
                  onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                  className="w-12 h-10 p-1 bg-slate-900 border-slate-600"
                  data-testid="input-primary-color"
                />
                <Input
                  value={form.primaryColor}
                  onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                  placeholder="#f97316"
                  className="bg-slate-900 border-slate-600 text-white"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-gray-300">Cor Secundária</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={form.secondaryColor}
                  onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })}
                  className="w-12 h-10 p-1 bg-slate-900 border-slate-600"
                  data-testid="input-secondary-color"
                />
                <Input
                  value={form.secondaryColor}
                  onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })}
                  placeholder="#ea580c"
                  className="bg-slate-900 border-slate-600 text-white"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-gray-300">Tema</Label>
            <Select value={form.theme} onValueChange={(v) => setForm({ ...form, theme: v })}>
              <SelectTrigger data-testid="select-theme" className="bg-slate-900 border-slate-600 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                <SelectItem value="warm" className="text-white hover:bg-slate-700">Quente (Laranja/Vermelho)</SelectItem>
                <SelectItem value="cool" className="text-white hover:bg-slate-700">Frio (Azul/Verde)</SelectItem>
                <SelectItem value="elegant" className="text-white hover:bg-slate-700">Elegante (Preto/Dourado)</SelectItem>
                <SelectItem value="natural" className="text-white hover:bg-slate-700">Natural (Verde/Marrom)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Image className="h-5 w-5" />
            Imagens
          </CardTitle>
          <CardDescription className="text-gray-400">Adicione logo e imagem de fundo para personalizar a experiência</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-gray-300">URL do Logo</Label>
            <Input
              value={form.logoUrl}
              onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
              placeholder="https://..."
              data-testid="input-logo-url"
              className="bg-slate-900 border-slate-600 text-white"
            />
            {form.logoUrl && (
              <img src={form.logoUrl} alt="Logo preview" className="h-16 object-contain mt-2" />
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-gray-300">Imagem de Fundo (Welcome)</Label>
            <Input
              value={form.backgroundImage}
              onChange={(e) => setForm({ ...form, backgroundImage: e.target.value })}
              placeholder="https://..."
              data-testid="input-background-url"
              className="bg-slate-900 border-slate-600 text-white"
            />
            {form.backgroundImage && (
              <img
                src={form.backgroundImage}
                alt="Background preview"
                className="h-24 w-full object-cover rounded-md mt-2"
              />
            )}
          </div>
        </CardContent>
      </Card>

      <Button
        onClick={handleSave}
        className="w-full bg-orange-500 hover:bg-orange-600"
        disabled={updateSettingsMutation.isPending}
        data-testid="button-save-settings"
      >
        <Save className="h-4 w-4 mr-2" />
        {updateSettingsMutation.isPending ? 'Salvando...' : 'Salvar Configurações'}
      </Button>
    </div>
  );
}

function DeviceManagement() {
  const { toast } = useToast();
  const [isAdding, setIsAdding] = useState(false);

  const { data: devices, isLoading } = useQuery({
    queryKey: ['/api/devices'],
  });

  const { data: tables } = useQuery({
    queryKey: ['/api/tables'],
  });

  const createDeviceMutation = useMutation({
    mutationFn: async (device) => {
      const res = await apiRequest('POST', '/api/devices', device);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/devices'] });
      setIsAdding(false);
      toast({ title: 'Dispositivo registrado com sucesso!' });
    },
  });

  const updateDeviceMutation = useMutation({
    mutationFn: async ({ deviceId, ...data }) => {
      const res = await apiRequest('PATCH', `/api/devices/${deviceId}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/devices'] });
      toast({ title: 'Dispositivo atualizado!' });
    },
  });

  const deleteDeviceMutation = useMutation({
    mutationFn: async (deviceId) => {
      await apiRequest('DELETE', `/api/devices/${deviceId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/devices'] });
      toast({ title: 'Dispositivo removido!' });
    },
  });

  const deviceTypeLabels = {
    table: { label: 'Mesa', icon: <UtensilsCrossed className="h-4 w-4" /> },
    kitchen: { label: 'Cozinha', icon: <ChefHat className="h-4 w-4" /> },
    cashier: { label: 'Caixa', icon: <Wallet className="h-4 w-4" /> },
    reception: { label: 'Recepção', icon: <Users className="h-4 w-4" /> },
  };

  if (isLoading) {
    return <div className="text-center py-8 text-gray-400">Carregando dispositivos...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2 text-white">Dispositivos</h2>
        <p className="text-gray-400">Configure tablets para mesas, cozinha, caixa e recepção. Copie o ID do tablet e adicione-o aqui.</p>
      </div>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Tablets Cadastrados</h3>
        <Dialog open={isAdding} onOpenChange={setIsAdding}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-device" className="bg-orange-500 hover:bg-orange-600">
              <Plus className="h-4 w-4 mr-2" />
              Registrar Dispositivo
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-slate-800 border-slate-700 text-white">
            <DialogHeader>
              <DialogTitle>Registrar Novo Dispositivo</DialogTitle>
            </DialogHeader>
            <DeviceForm
              tables={tables || []}
              onSubmit={(data) => createDeviceMutation.mutate(data)}
              isPending={createDeviceMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      </div>

      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Dispositivos Cadastrados</CardTitle>
          <CardDescription className="text-gray-400">
            Configure qual função cada tablet exerce no restaurante
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {devices?.map((device) => (
              <div
                key={device.id}
                className="flex items-center gap-4 p-4 bg-slate-900/50 rounded-lg"
              >
                <div className="flex items-center justify-center w-10 h-10 bg-slate-800 rounded-full text-orange-500">
                  {deviceTypeLabels[device.deviceType]?.icon}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium text-white">
                      {device.name || `Dispositivo ${device.deviceId.slice(0, 8)}`}
                    </h4>
                    <Badge variant={device.isActive ? 'default' : 'secondary'} className={device.isActive ? 'bg-green-500' : 'bg-slate-600'}>
                      {device.isActive ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-400">
                    Tipo: {deviceTypeLabels[device.deviceType]?.label}
                    {device.deviceType === 'table' && device.tableNumber && (
                      <> | Mesa {device.tableNumber}</>
                    )}
                  </p>
                  <p className="text-xs text-gray-500 font-mono">
                    ID: {device.deviceId}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {device.deviceType === 'table' && (
                    <Select
                      value={String(device.tableNumber || '')}
                      onValueChange={(v) =>
                        updateDeviceMutation.mutate({
                          deviceId: device.deviceId,
                          tableNumber: Number(v),
                        })
                      }
                    >
                      <SelectTrigger className="w-32 bg-slate-900 border-slate-600 text-white" data-testid={`select-table-${device.deviceId}`}>
                        <SelectValue placeholder="Mesa" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-slate-700">
                        {tables?.map((t) => (
                          <SelectItem key={t.tableNumber} value={String(t.tableNumber)} className="text-white hover:bg-slate-700">
                            Mesa {t.tableNumber}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      if (window.confirm('Remover este dispositivo?')) {
                        deleteDeviceMutation.mutate(device.deviceId);
                      }
                    }}
                    data-testid={`button-delete-device-${device.deviceId}`}
                    className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
            {(!devices || devices.length === 0) && (
              <p className="text-center text-gray-500 py-8">
                Nenhum dispositivo cadastrado.
                <br />
                Os tablets serão registrados automaticamente quando acessarem o sistema.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function DeviceForm({ tables, onSubmit, isPending }) {
  const [form, setForm] = useState({
    deviceId: '',
    deviceType: 'table',
    tableNumber: 0,
    name: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      tableNumber: form.deviceType === 'table' ? form.tableNumber : undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label className="text-gray-300">ID do Dispositivo</Label>
        <Input
          value={form.deviceId}
          onChange={(e) => setForm({ ...form, deviceId: e.target.value })}
          placeholder="Cole o ID do tablet aqui"
          required
          data-testid="input-device-id"
          className="bg-slate-900 border-slate-600 text-white"
        />
        <p className="text-xs text-gray-500">
          O ID aparece na tela inicial do tablet quando ele não está configurado
        </p>
      </div>

      <div className="space-y-2">
        <Label className="text-gray-300">Tipo do Dispositivo</Label>
        <Select
          value={form.deviceType}
          onValueChange={(v) => setForm({ ...form, deviceType: v })}
        >
          <SelectTrigger data-testid="select-device-type" className="bg-slate-900 border-slate-600 text-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-slate-800 border-slate-700">
            <SelectItem value="table" className="text-white hover:bg-slate-700">Mesa (Pedidos)</SelectItem>
            <SelectItem value="kitchen" className="text-white hover:bg-slate-700">Cozinha (KDS)</SelectItem>
            <SelectItem value="cashier" className="text-white hover:bg-slate-700">Caixa (Pagamentos)</SelectItem>
            <SelectItem value="reception" className="text-white hover:bg-slate-700">Recepção (Check-in)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {form.deviceType === 'table' && (
        <div className="space-y-2">
          <Label className="text-gray-300">Mesa Associada</Label>
          <Select
            value={String(form.tableNumber || '')}
            onValueChange={(v) => setForm({ ...form, tableNumber: Number(v) })}
          >
            <SelectTrigger data-testid="select-device-table" className="bg-slate-900 border-slate-600 text-white">
              <SelectValue placeholder="Selecione a mesa" />
            </SelectTrigger>
            <SelectContent className="bg-slate-800 border-slate-700">
              {tables.map((t) => (
                <SelectItem key={t.tableNumber} value={String(t.tableNumber)} className="text-white hover:bg-slate-700">
                  Mesa {t.tableNumber} - {t.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="space-y-2">
        <Label className="text-gray-300">Nome (opcional)</Label>
        <Input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Ex: Tablet Mesa Janela"
          data-testid="input-device-name"
          className="bg-slate-900 border-slate-600 text-white"
        />
      </div>

      <Button type="submit" className="w-full bg-orange-500 hover:bg-orange-600" disabled={isPending} data-testid="button-save-device">
        <Save className="h-4 w-4 mr-2" />
        {isPending ? 'Salvando...' : 'Registrar Dispositivo'}
      </Button>
    </form>
  );
}

function PaymentsManagement() {
  const { toast } = useToast();

  const { data: settings, isLoading } = useQuery({
    queryKey: ['/api/settings'],
  });

  const settingsMap = new Map(settings?.map((s) => [s.key, s.value]) || []);

  const [form, setForm] = useState({
    stripeAccountId: '',
    mbwayEnabled: false,
    multibancoEnabled: false,
    terminalEnabled: true,
    cashEnabled: true,
  });

  useEffect(() => {
    if (settings) {
      const map = new Map(settings.map((s) => [s.key, s.value]));
      setForm({
        stripeAccountId: map.get('stripeAccountId') || '',
        mbwayEnabled: map.get('mbwayEnabled') === 'true',
        multibancoEnabled: map.get('multibancoEnabled') === 'true',
        terminalEnabled: map.get('terminalEnabled') !== 'false',
        cashEnabled: map.get('cashEnabled') !== 'false',
      });
    }
  }, [settings]);

  const updateSettingsMutation = useMutation({
    mutationFn: async (settingsList) => {
      const res = await apiRequest('POST', '/api/settings/bulk', settingsList);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/settings'] });
      toast({ title: 'Configurações de pagamento salvas!' });
    },
  });

  const handleSave = () => {
    const settingsList = [
      { key: 'stripeAccountId', value: form.stripeAccountId },
      { key: 'mbwayEnabled', value: String(form.mbwayEnabled) },
      { key: 'multibancoEnabled', value: String(form.multibancoEnabled) },
      { key: 'terminalEnabled', value: String(form.terminalEnabled) },
      { key: 'cashEnabled', value: String(form.cashEnabled) },
    ];
    updateSettingsMutation.mutate(settingsList);
  };

  if (isLoading) {
    return <div className="text-center py-8 text-gray-400">Carregando configurações...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2 text-white">Pagamentos</h2>
        <p className="text-gray-400">Configure os métodos de pagamento disponíveis para os clientes.</p>
      </div>

      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Wallet className="h-5 w-5" />
            Conta Stripe
          </CardTitle>
          <CardDescription className="text-gray-400">
            Configure a conta Stripe onde os pagamentos serão recebidos
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-gray-300">ID da Conta Stripe</Label>
            <Input
              value={form.stripeAccountId}
              onChange={(e) => setForm({ ...form, stripeAccountId: e.target.value })}
              placeholder="acct_xxxxxxxxxxxxxxxx"
              data-testid="input-stripe-account-id"
              className="bg-slate-900 border-slate-600 text-white"
            />
            <p className="text-sm text-gray-500">
              O ID da conta Stripe conectada para receber pagamentos.
              Deixe vazio para usar a conta principal.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <CreditCard className="h-5 w-5" />
            Métodos de Pagamento
          </CardTitle>
          <CardDescription className="text-gray-400">
            Ative ou desative os métodos de pagamento disponíveis
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-gray-300">Terminal POS</Label>
              <p className="text-sm text-gray-500">Pagamentos via maquininha</p>
            </div>
            <Switch
              checked={form.terminalEnabled}
              onCheckedChange={(checked) => setForm({ ...form, terminalEnabled: checked })}
              data-testid="switch-terminal-enabled"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-gray-300">MB WAY</Label>
              <p className="text-sm text-gray-500">Pagamentos via MB WAY</p>
            </div>
            <Switch
              checked={form.mbwayEnabled}
              onCheckedChange={(checked) => setForm({ ...form, mbwayEnabled: checked })}
              data-testid="switch-mbway-enabled"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-gray-300">Multibanco</Label>
              <p className="text-sm text-gray-500">Referências Multibanco</p>
            </div>
            <Switch
              checked={form.multibancoEnabled}
              onCheckedChange={(checked) => setForm({ ...form, multibancoEnabled: checked })}
              data-testid="switch-multibanco-enabled"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-gray-300">Dinheiro</Label>
              <p className="text-sm text-gray-500">Pagamentos em numerário</p>
            </div>
            <Switch
              checked={form.cashEnabled}
              onCheckedChange={(checked) => setForm({ ...form, cashEnabled: checked })}
              data-testid="switch-cash-enabled"
            />
          </div>
        </CardContent>
      </Card>

      <Button
        onClick={handleSave}
        className="w-full bg-orange-500 hover:bg-orange-600"
        disabled={updateSettingsMutation.isPending}
        data-testid="button-save-payments"
      >
        <Save className="h-4 w-4 mr-2" />
        {updateSettingsMutation.isPending ? 'Salvando...' : 'Salvar Configurações'}
      </Button>
    </div>
  );
}

async function seedDatabase() {
  try {
    await apiRequest('POST', '/api/admin/seed');
    queryClient.invalidateQueries();
    window.location.reload();
  } catch (e) {
    console.error('Seed error:', e);
  }
}
