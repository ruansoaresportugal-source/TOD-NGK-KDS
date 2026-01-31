import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '../lib/queryClient';
import { useToast } from '../hooks/use-toast';
import { Settings, UtensilsCrossed, Tablet, LogOut, Plus, Trash2, Edit, Palette, Save, ArrowLeft, ChefHat, Wallet, Users, Grid3X3, Circle, Square } from 'lucide-react';

function Admin() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState('menu');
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
        <div className="w-full max-w-md bg-slate-800 border border-slate-700 rounded-2xl p-6">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-white flex items-center justify-center gap-2">
              <Settings className="h-6 w-6" />
              Painel Administrativo
            </h1>
            <p className="text-gray-400 text-sm mt-2">Digite a senha de administrador para acessar</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <label className="text-gray-300 text-sm">Senha</label>
              <input
                type="password"
                placeholder="Digite a senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                data-testid="input-admin-password"
                className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold"
              disabled={loginMutation.isPending}
              data-testid="button-admin-login"
            >
              {loginMutation.isPending ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
        </div>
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
            <button
              onClick={() => window.location.href = '/'}
              className="px-4 py-2 border border-slate-600 text-gray-300 rounded-lg hover:bg-slate-700 flex items-center gap-2"
              data-testid="button-back-home"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </button>
            <button
              onClick={() => setIsLoggedIn(false)}
              className="px-4 py-2 text-gray-300 hover:bg-slate-700 rounded-lg flex items-center gap-2"
              data-testid="button-logout"
            >
              <LogOut className="h-4 w-4" />
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4">
        <div className="flex flex-wrap gap-2 mb-6 bg-slate-800 p-2 rounded-xl">
          {[
            { id: 'menu', label: 'Cardápio', Icon: UtensilsCrossed },
            { id: 'tables', label: 'Mesas', Icon: Grid3X3 },
            { id: 'settings', label: 'Aparência', Icon: Palette },
            { id: 'devices', label: 'Dispositivos', Icon: Tablet },
            { id: 'payments', label: 'Pagamentos', Icon: Wallet },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              data-testid={'tab-' + tab.id}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-orange-500 text-white'
                  : 'text-gray-400 hover:bg-slate-700'
              }`}
            >
              <tab.Icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {activeTab === 'menu' && <MenuManagement />}
          {activeTab === 'tables' && <TablesManagement />}
          {activeTab === 'settings' && <SettingsManagement />}
          {activeTab === 'devices' && <DeviceManagement />}
          {activeTab === 'payments' && <PaymentsManagement />}
        </div>
      </main>
    </div>
  );
}

function MenuManagement() {
  const { toast } = useToast();
  const [showAddItem, setShowAddItem] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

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
      setShowAddItem(false);
      toast({ title: 'Item criado com sucesso!' });
    },
  });

  const updateItemMutation = useMutation({
    mutationFn: async (params) => {
      const res = await apiRequest('PATCH', '/api/admin/menu/items/' + params.id, params.data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/menu'] });
      setEditingItem(null);
      toast({ title: 'Item atualizado!' });
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: async (id) => {
      await apiRequest('DELETE', '/api/admin/menu/items/' + id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/menu'] });
      toast({ title: 'Item removido!' });
    },
  });

  const createCategoryMutation = useMutation({
    mutationFn: async (cat) => {
      const res = await apiRequest('POST', '/api/admin/menu/categories', cat);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/menu'] });
      setShowAddCategory(false);
      toast({ title: 'Categoria criada!' });
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id) => {
      await apiRequest('DELETE', '/api/admin/menu/categories/' + id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/menu'] });
      toast({ title: 'Categoria removida!' });
    },
  });

  if (isLoading) {
    return <div className="text-center py-8 text-gray-400">Carregando cardápio...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2 text-white">Cardápio</h2>
        <p className="text-gray-400">Gerencie categorias e itens do cardápio.</p>
      </div>

      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Categorias e Itens</h3>
        <div className="flex gap-2">
          <button
            onClick={() => setShowAddCategory(true)}
            className="px-4 py-2 border border-slate-600 text-gray-300 rounded-lg hover:bg-slate-700 flex items-center gap-2"
            data-testid="button-add-category"
          >
            <Plus className="h-4 w-4" />
            Nova Categoria
          </button>
          <button
            onClick={() => setShowAddItem(true)}
            className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg flex items-center gap-2"
            data-testid="button-add-item"
          >
            <Plus className="h-4 w-4" />
            Novo Item
          </button>
        </div>
      </div>

      {menu && menu.map((category) => (
        <div key={category.id} className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-700 flex items-center justify-between">
            <div>
              <h4 className="text-lg font-bold text-white">{category.name}</h4>
              <p className="text-sm text-gray-400">{category.items.length} itens</p>
            </div>
            <button
              onClick={() => {
                if (window.confirm('Remover esta categoria?')) {
                  deleteCategoryMutation.mutate(category.id);
                }
              }}
              className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded"
              data-testid={'button-delete-category-' + category.id}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
          <div className="p-4 space-y-3">
            {category.items.map((item) => (
              <div key={item.id} className="flex items-center gap-4 p-3 bg-slate-900/50 rounded-lg">
                <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-md" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h5 className="font-medium text-white">{item.name}</h5>
                    {!item.available && (
                      <span className="px-2 py-0.5 bg-slate-700 text-gray-400 text-xs rounded">Indisponível</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-400 truncate">{item.description}</p>
                  {item.allergens && (
                    <p className="text-xs text-orange-500 mt-1">Alérgenos: {item.allergens}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="font-semibold text-lg text-orange-500">€ {Number(item.price).toFixed(2)}</p>
                  <p className="text-xs text-gray-500">~{item.prepTime} min</p>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => setEditingItem(item)}
                    className="p-2 text-gray-400 hover:text-white"
                    data-testid={'button-edit-item-' + item.id}
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm('Remover este item?')) {
                        deleteItemMutation.mutate(item.id);
                      }
                    }}
                    className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded"
                    data-testid={'button-delete-item-' + item.id}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
            {category.items.length === 0 && (
              <p className="text-gray-500 text-center py-4">Nenhum item nesta categoria</p>
            )}
          </div>
        </div>
      ))}

      {(!menu || menu.length === 0) && (
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-12 text-center">
          <UtensilsCrossed className="w-12 h-12 mx-auto mb-4 text-gray-500" />
          <p className="text-gray-400 mb-4">Nenhuma categoria cadastrada</p>
          <button
            onClick={async () => {
              await apiRequest('POST', '/api/admin/seed');
              queryClient.invalidateQueries();
            }}
            className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg"
          >
            Carregar Dados de Exemplo
          </button>
        </div>
      )}

      {showAddCategory && (
        <CategoryDialog
          onClose={() => setShowAddCategory(false)}
          onSubmit={(data) => createCategoryMutation.mutate(data)}
          isPending={createCategoryMutation.isPending}
        />
      )}

      {showAddItem && menu && (
        <ItemDialog
          categories={menu}
          onClose={() => setShowAddItem(false)}
          onSubmit={(data) => createItemMutation.mutate(data)}
          isPending={createItemMutation.isPending}
        />
      )}

      {editingItem && menu && (
        <ItemDialog
          categories={menu}
          initialData={editingItem}
          onClose={() => setEditingItem(null)}
          onSubmit={(data) => updateItemMutation.mutate({ id: editingItem.id, data })}
          isPending={updateItemMutation.isPending}
        />
      )}
    </div>
  );
}

function CategoryDialog({ onClose, onSubmit, isPending }) {
  const [form, setForm] = useState({ name: '', slug: '', image: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-slate-800 rounded-2xl border border-slate-700 p-6 max-w-md w-full mx-4 z-10">
        <h3 className="text-xl font-bold text-white mb-4">Nova Categoria</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-gray-300 text-sm">Nome da Categoria</label>
            <input
              value={form.name}
              onChange={(e) => setForm({
                ...form,
                name: e.target.value,
                slug: e.target.value.toLowerCase().replace(/\s+/g, '-'),
              })}
              placeholder="Ex: Sobremesas"
              required
              data-testid="input-category-name"
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
            />
          </div>
          <div className="space-y-2">
            <label className="text-gray-300 text-sm">Slug (URL)</label>
            <input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="ex: sobremesas"
              required
              data-testid="input-category-slug"
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
            />
          </div>
          <div className="space-y-2">
            <label className="text-gray-300 text-sm">URL da Imagem (opcional)</label>
            <input
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder="https://..."
              data-testid="input-category-image"
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
            />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 py-3 border border-slate-600 text-gray-300 rounded-lg">
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold flex items-center justify-center gap-2"
              disabled={isPending}
              data-testid="button-save-category"
            >
              <Save className="h-4 w-4" />
              {isPending ? 'Salvando...' : 'Criar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ItemDialog({ categories, initialData, onClose, onSubmit, isPending }) {
  const [form, setForm] = useState({
    categoryId: initialData?.categoryId || (categories[0] ? categories[0].id : ''),
    name: initialData?.name || '',
    description: initialData?.description || '',
    price: initialData?.price || '',
    image: initialData?.image || '',
    allergens: initialData?.allergens || '',
    prepTime: initialData?.prepTime || 15,
    available: initialData?.available !== false,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-slate-800 rounded-2xl border border-slate-700 p-6 max-w-2xl w-full mx-4 z-10 max-h-[90vh] overflow-y-auto">
        <h3 className="text-xl font-bold text-white mb-4">{initialData ? 'Editar Item' : 'Novo Item'}</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-gray-300 text-sm">Categoria</label>
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                data-testid="select-category"
                className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-gray-300 text-sm">Nome</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Nome do prato"
                required
                data-testid="input-item-name"
                className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-gray-300 text-sm">Descrição</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Descrição do prato"
              required
              rows={3}
              data-testid="input-item-description"
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-gray-300 text-sm">Preço (€)</label>
              <input
                type="number"
                step="0.01"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="0.00"
                required
                data-testid="input-item-price"
                className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
              />
            </div>
            <div className="space-y-2">
              <label className="text-gray-300 text-sm">Tempo de Preparo (min)</label>
              <input
                type="number"
                value={form.prepTime}
                onChange={(e) => setForm({ ...form, prepTime: Number(e.target.value) })}
                placeholder="15"
                data-testid="input-item-preptime"
                className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-gray-300 text-sm">URL da Imagem</label>
            <input
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder="https://..."
              required
              data-testid="input-item-image"
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
            />
          </div>

          <div className="space-y-2">
            <label className="text-gray-300 text-sm">Alérgenos (separados por vírgula)</label>
            <input
              value={form.allergens}
              onChange={(e) => setForm({ ...form, allergens: e.target.value })}
              placeholder="glúten, lactose, amendoim"
              data-testid="input-item-allergens"
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
            />
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={form.available}
              onChange={(e) => setForm({ ...form, available: e.target.checked })}
              data-testid="checkbox-item-available"
              className="w-5 h-5 rounded border-slate-600 bg-slate-900 text-orange-500"
            />
            <label className="text-gray-300">Disponível no cardápio</label>
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 py-3 border border-slate-600 text-gray-300 rounded-lg">
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold flex items-center justify-center gap-2"
              disabled={isPending}
              data-testid="button-save-item"
            >
              <Save className="h-4 w-4" />
              {isPending ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function TablesManagement() {
  const { toast } = useToast();
  const [showAdd, setShowAdd] = useState(false);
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
      setShowAdd(false);
      toast({ title: 'Mesa criada!' });
    },
    onError: () => {
      toast({ variant: 'destructive', title: 'Erro ao criar mesa' });
    },
  });

  const updateTableMutation = useMutation({
    mutationFn: async (params) => {
      const res = await apiRequest('PATCH', '/api/tables/' + params.tableNumber, params.data);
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
      await apiRequest('DELETE', '/api/tables/' + tableNumber);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tables'] });
      toast({ title: 'Mesa removida!' });
    },
  });

  if (isLoading) {
    return <div className="text-center py-8 text-gray-400">Carregando mesas...</div>;
  }

  const tablesList = tables || [];

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2 text-white">Mesas</h2>
        <p className="text-gray-400">Configure as mesas do restaurante.</p>
      </div>

      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Mesas Cadastradas</h3>
        <button
          onClick={() => setShowAdd(true)}
          className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg flex items-center gap-2"
          data-testid="button-add-table"
        >
          <Plus className="h-4 w-4" />
          Nova Mesa
        </button>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tablesList.map((table) => (
            <div
              key={table.id}
              className="flex items-center gap-4 p-4 bg-slate-900/50 rounded-lg border border-slate-700"
              data-testid={'table-card-' + table.tableNumber}
            >
              <div className={`flex items-center justify-center w-16 h-16 bg-slate-800 rounded-lg border-2 border-slate-600 ${table.shape === 'round' ? 'rounded-full' : ''}`}>
                <span className="text-2xl font-bold text-white">{table.tableNumber}</span>
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-white">{table.name}</h4>
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <Users className="h-3 w-3" />
                  {table.seats} lugares
                </div>
                <div className="flex items-center gap-1 text-sm text-gray-400">
                  {table.shape === 'round' ? <Circle className="h-3 w-3" /> : <Square className="h-3 w-3" />}
                  {table.shape === 'round' ? 'Redonda' : table.shape === 'rectangular' ? 'Retangular' : 'Quadrada'}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => setEditingTable(table)}
                  className="p-2 text-gray-400 hover:text-white"
                  data-testid={'button-edit-table-' + table.tableNumber}
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => {
                    if (window.confirm('Remover esta mesa?')) {
                      deleteTableMutation.mutate(table.tableNumber);
                    }
                  }}
                  className="p-2 text-red-400 hover:text-red-300"
                  data-testid={'button-delete-table-' + table.tableNumber}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {tablesList.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <Grid3X3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Nenhuma mesa cadastrada</p>
          </div>
        )}
      </div>

      {showAdd && (
        <TableDialog
          onClose={() => setShowAdd(false)}
          onSubmit={(data) => createTableMutation.mutate(data)}
          isPending={createTableMutation.isPending}
        />
      )}

      {editingTable && (
        <TableDialog
          initialData={editingTable}
          onClose={() => setEditingTable(null)}
          onSubmit={(data) => updateTableMutation.mutate({ tableNumber: editingTable.tableNumber, data })}
          isPending={updateTableMutation.isPending}
          isEditing
        />
      )}
    </div>
  );
}

function TableDialog({ initialData, onClose, onSubmit, isPending, isEditing }) {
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
      name: form.name || 'Mesa ' + form.tableNumber,
      seats: form.seats,
      shape: form.shape,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-slate-800 rounded-2xl border border-slate-700 p-6 max-w-md w-full mx-4 z-10">
        <h3 className="text-xl font-bold text-white mb-4">{isEditing ? 'Editar Mesa' : 'Nova Mesa'}</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isEditing && (
            <div className="space-y-2">
              <label className="text-gray-300 text-sm">Número da Mesa</label>
              <input
                type="number"
                value={form.tableNumber}
                onChange={(e) => setForm({ ...form, tableNumber: Number(e.target.value) })}
                min={1}
                data-testid="input-table-number"
                className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
              />
            </div>
          )}

          <div className="space-y-2">
            <label className="text-gray-300 text-sm">Nome (opcional)</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={'Mesa ' + form.tableNumber}
              data-testid="input-table-name"
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
            />
          </div>

          <div className="space-y-2">
            <label className="text-gray-300 text-sm">Número de Lugares</label>
            <input
              type="number"
              value={form.seats}
              onChange={(e) => setForm({ ...form, seats: Number(e.target.value) })}
              min={1}
              max={20}
              data-testid="input-table-seats"
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
            />
          </div>

          <div className="space-y-2">
            <label className="text-gray-300 text-sm">Formato da Mesa</label>
            <select
              value={form.shape}
              onChange={(e) => setForm({ ...form, shape: e.target.value })}
              data-testid="select-table-shape"
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
            >
              <option value="square">Quadrada</option>
              <option value="round">Redonda</option>
              <option value="rectangular">Retangular</option>
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 py-3 border border-slate-600 text-gray-300 rounded-lg">
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold flex items-center justify-center gap-2"
              disabled={isPending}
              data-testid="button-save-table"
            >
              <Save className="h-4 w-4" />
              {isPending ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SettingsManagement() {
  const { toast } = useToast();

  const { data: settings, isLoading } = useQuery({
    queryKey: ['/api/settings'],
  });

  const [form, setForm] = useState({
    restaurantName: '',
    primaryColor: '#f97316',
    secondaryColor: '#ea580c',
    backgroundImage: '',
    logoUrl: '',
    theme: 'warm',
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
      toast({ title: 'Configurações salvas!' });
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
        <p className="text-gray-400">Personalize as cores e tema do restaurante.</p>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 space-y-6">
        <div className="space-y-2">
          <label className="text-gray-300 text-sm">Nome do Restaurante</label>
          <input
            value={form.restaurantName}
            onChange={(e) => setForm({ ...form, restaurantName: e.target.value })}
            placeholder="Nome do restaurante"
            data-testid="input-restaurant-name"
            className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-gray-300 text-sm">Cor Primária</label>
            <div className="flex gap-2">
              <input
                type="color"
                value={form.primaryColor}
                onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                className="w-12 h-10 p-1 bg-slate-900 border border-slate-600 rounded"
                data-testid="input-primary-color"
              />
              <input
                value={form.primaryColor}
                onChange={(e) => setForm({ ...form, primaryColor: e.target.value })}
                placeholder="#f97316"
                className="flex-1 px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-gray-300 text-sm">Cor Secundária</label>
            <div className="flex gap-2">
              <input
                type="color"
                value={form.secondaryColor}
                onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })}
                className="w-12 h-10 p-1 bg-slate-900 border border-slate-600 rounded"
                data-testid="input-secondary-color"
              />
              <input
                value={form.secondaryColor}
                onChange={(e) => setForm({ ...form, secondaryColor: e.target.value })}
                placeholder="#ea580c"
                className="flex-1 px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white"
              />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-gray-300 text-sm">Tema</label>
          <select
            value={form.theme}
            onChange={(e) => setForm({ ...form, theme: e.target.value })}
            data-testid="select-theme"
            className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
          >
            <option value="warm">Quente (Laranja/Vermelho)</option>
            <option value="cool">Frio (Azul/Verde)</option>
            <option value="elegant">Elegante (Preto/Dourado)</option>
            <option value="natural">Natural (Verde/Marrom)</option>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-gray-300 text-sm">URL do Logo</label>
          <input
            value={form.logoUrl}
            onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
            placeholder="https://..."
            data-testid="input-logo-url"
            className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
          />
          {form.logoUrl && (
            <img src={form.logoUrl} alt="Logo preview" className="h-16 object-contain mt-2" />
          )}
        </div>

        <div className="space-y-2">
          <label className="text-gray-300 text-sm">Imagem de Fundo (Welcome)</label>
          <input
            value={form.backgroundImage}
            onChange={(e) => setForm({ ...form, backgroundImage: e.target.value })}
            placeholder="https://..."
            data-testid="input-background-url"
            className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
          />
          {form.backgroundImage && (
            <img src={form.backgroundImage} alt="Background preview" className="h-24 w-full object-cover rounded-md mt-2" />
          )}
        </div>
      </div>

      <button
        onClick={handleSave}
        className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold flex items-center justify-center gap-2"
        disabled={updateSettingsMutation.isPending}
        data-testid="button-save-settings"
      >
        <Save className="h-4 w-4" />
        {updateSettingsMutation.isPending ? 'Salvando...' : 'Salvar Configurações'}
      </button>
    </div>
  );
}

function DeviceManagement() {
  const { toast } = useToast();
  const [showAdd, setShowAdd] = useState(false);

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
      setShowAdd(false);
      toast({ title: 'Dispositivo registrado!' });
    },
  });

  const deleteDeviceMutation = useMutation({
    mutationFn: async (deviceId) => {
      await apiRequest('DELETE', '/api/devices/' + deviceId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/devices'] });
      toast({ title: 'Dispositivo removido!' });
    },
  });

  if (isLoading) {
    return <div className="text-center py-8 text-gray-400">Carregando dispositivos...</div>;
  }

  const devicesList = devices || [];
  const tablesList = tables || [];

  const deviceTypeLabels = {
    table: 'Mesa',
    kitchen: 'Cozinha',
    cashier: 'Caixa',
    reception: 'Recepção',
  };

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2 text-white">Dispositivos</h2>
        <p className="text-gray-400">Configure tablets para mesas, cozinha, caixa e recepção.</p>
      </div>

      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Tablets Cadastrados</h3>
        <button
          onClick={() => setShowAdd(true)}
          className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg flex items-center gap-2"
          data-testid="button-add-device"
        >
          <Plus className="h-4 w-4" />
          Registrar Dispositivo
        </button>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
        <div className="space-y-3">
          {devicesList.map((device) => (
            <div key={device.id} className="flex items-center gap-4 p-4 bg-slate-900/50 rounded-lg">
              <div className="flex items-center justify-center w-10 h-10 bg-slate-800 rounded-full text-orange-500">
                <Tablet className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium text-white">
                    {device.name || 'Dispositivo ' + device.deviceId.slice(0, 8)}
                  </h4>
                  <span className={'px-2 py-0.5 rounded text-xs ' + (device.isActive ? 'bg-green-500' : 'bg-slate-600')}>
                    {device.isActive ? 'Ativo' : 'Inativo'}
                  </span>
                </div>
                <p className="text-sm text-gray-400">
                  Tipo: {deviceTypeLabels[device.deviceType]}
                  {device.deviceType === 'table' && device.tableNumber && ' | Mesa ' + device.tableNumber}
                </p>
                <p className="text-xs text-gray-500 font-mono">ID: {device.deviceId}</p>
              </div>
              <button
                onClick={() => {
                  if (window.confirm('Remover este dispositivo?')) {
                    deleteDeviceMutation.mutate(device.deviceId);
                  }
                }}
                className="p-2 text-red-400 hover:text-red-300"
                data-testid={'button-delete-device-' + device.deviceId}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
          {devicesList.length === 0 && (
            <p className="text-center text-gray-500 py-8">
              Nenhum dispositivo cadastrado.
            </p>
          )}
        </div>
      </div>

      {showAdd && (
        <DeviceDialog
          tables={tablesList}
          onClose={() => setShowAdd(false)}
          onSubmit={(data) => createDeviceMutation.mutate(data)}
          isPending={createDeviceMutation.isPending}
        />
      )}
    </div>
  );
}

function DeviceDialog({ tables, onClose, onSubmit, isPending }) {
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
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-slate-800 rounded-2xl border border-slate-700 p-6 max-w-md w-full mx-4 z-10">
        <h3 className="text-xl font-bold text-white mb-4">Registrar Dispositivo</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-gray-300 text-sm">ID do Dispositivo</label>
            <input
              value={form.deviceId}
              onChange={(e) => setForm({ ...form, deviceId: e.target.value })}
              placeholder="Cole o ID do tablet aqui"
              required
              data-testid="input-device-id"
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
            />
            <p className="text-xs text-gray-500">O ID aparece na tela inicial do tablet</p>
          </div>

          <div className="space-y-2">
            <label className="text-gray-300 text-sm">Tipo do Dispositivo</label>
            <select
              value={form.deviceType}
              onChange={(e) => setForm({ ...form, deviceType: e.target.value })}
              data-testid="select-device-type"
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
            >
              <option value="table">Mesa (Pedidos)</option>
              <option value="kitchen">Cozinha (KDS)</option>
              <option value="cashier">Caixa (Pagamentos)</option>
              <option value="reception">Recepção (Check-in)</option>
            </select>
          </div>

          {form.deviceType === 'table' && (
            <div className="space-y-2">
              <label className="text-gray-300 text-sm">Mesa Associada</label>
              <select
                value={form.tableNumber}
                onChange={(e) => setForm({ ...form, tableNumber: Number(e.target.value) })}
                data-testid="select-device-table"
                className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
              >
                <option value={0}>Selecione a mesa</option>
                {tables.map((t) => (
                  <option key={t.tableNumber} value={t.tableNumber}>Mesa {t.tableNumber} - {t.name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-gray-300 text-sm">Nome (opcional)</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ex: Tablet Mesa Janela"
              data-testid="input-device-name"
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 py-3 border border-slate-600 text-gray-300 rounded-lg">
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold flex items-center justify-center gap-2"
              disabled={isPending}
              data-testid="button-save-device"
            >
              <Save className="h-4 w-4" />
              {isPending ? 'Salvando...' : 'Registrar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PaymentsManagement() {
  const { toast } = useToast();

  const { data: settings, isLoading } = useQuery({
    queryKey: ['/api/settings'],
  });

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
        <p className="text-gray-400">Configure os métodos de pagamento disponíveis.</p>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Wallet className="h-5 w-5" />
          Conta Stripe
        </h3>
        <div className="space-y-2">
          <label className="text-gray-300 text-sm">ID da Conta Stripe</label>
          <input
            value={form.stripeAccountId}
            onChange={(e) => setForm({ ...form, stripeAccountId: e.target.value })}
            placeholder="acct_xxxxxxxxxxxxxxxx"
            data-testid="input-stripe-account-id"
            className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
          />
          <p className="text-sm text-gray-500">Deixe vazio para usar a conta principal.</p>
        </div>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 space-y-4">
        <h3 className="text-lg font-bold text-white">Métodos de Pagamento</h3>
        <p className="text-gray-400 text-sm">Ative ou desative os métodos disponíveis</p>

        {[
          { key: 'terminalEnabled', label: 'Terminal POS', desc: 'Pagamentos via maquininha' },
          { key: 'mbwayEnabled', label: 'MB WAY', desc: 'Pagamentos via MB WAY' },
          { key: 'multibancoEnabled', label: 'Multibanco', desc: 'Referências Multibanco' },
          { key: 'cashEnabled', label: 'Dinheiro', desc: 'Pagamentos em numerário' },
        ].map(method => (
          <div key={method.key} className="flex items-center justify-between py-3 border-b border-slate-700 last:border-0">
            <div>
              <label className="text-gray-300">{method.label}</label>
              <p className="text-sm text-gray-500">{method.desc}</p>
            </div>
            <input
              type="checkbox"
              checked={form[method.key]}
              onChange={(e) => setForm({ ...form, [method.key]: e.target.checked })}
              data-testid={'switch-' + method.key.replace('Enabled', '-enabled')}
              className="w-5 h-5 rounded border-slate-600 bg-slate-900 text-orange-500"
            />
          </div>
        ))}
      </div>

      <button
        onClick={handleSave}
        className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold flex items-center justify-center gap-2"
        disabled={updateSettingsMutation.isPending}
        data-testid="button-save-payments"
      >
        <Save className="h-4 w-4" />
        {updateSettingsMutation.isPending ? 'Salvando...' : 'Salvar Configurações'}
      </button>
    </div>
  );
}

export default Admin;
