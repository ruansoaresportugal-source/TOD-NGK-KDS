import React, { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { queryClient, apiRequest } from '../lib/queryClient';
import { useToast } from '../hooks/use-toast';
import { 
  Settings, UtensilsCrossed, Tablet, LogOut, Plus, Trash2, Edit, Palette, Save, 
  ArrowLeft, Wallet, Users, Grid3X3, Circle, Square, RefreshCw, Clock, AlertTriangle,
  Check, Image, Video, Eye, EyeOff, X, UserCog
} from 'lucide-react';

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
            { id: 'waiters', label: 'Garçons', Icon: UserCog },
            { id: 'system', label: 'Sistema', Icon: RefreshCw },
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
          {activeTab === 'waiters' && <WaitersManagement />}
          {activeTab === 'system' && <SystemManagement />}
        </div>
      </main>
    </div>
  );
}

// ==================== MENU MANAGEMENT ====================
function MenuManagement() {
  const { toast } = useToast();
  const [showAddItem, setShowAddItem] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const { data: menu, isLoading, refetch: refetchMenu } = useQuery({
    queryKey: ['/api/menu'],
  });

  const createItemMutation = useMutation({
    mutationFn: async (item) => {
      const res = await apiRequest('POST', '/api/admin/menu/items', item);
      return res.json();
    },
    onSuccess: () => {
      refetchMenu();
      setShowAddItem(false);
      toast({ title: 'Item criado com sucesso!' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Erro', description: error.message || 'Falha ao criar item' });
    },
  });

  const updateItemMutation = useMutation({
    mutationFn: async (params) => {
      const res = await apiRequest('PATCH', '/api/admin/menu/items/' + params.id, params.data);
      return res.json();
    },
    onSuccess: () => {
      refetchMenu();
      setEditingItem(null);
      toast({ title: 'Item atualizado!' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Erro', description: error.message || 'Falha ao atualizar item' });
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: async (id) => {
      await apiRequest('DELETE', '/api/admin/menu/items/' + id);
    },
    onSuccess: () => {
      refetchMenu();
      toast({ title: 'Item removido!' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Erro', description: error.message || 'Falha ao remover item' });
    },
  });

  const createCategoryMutation = useMutation({
    mutationFn: async (cat) => {
      const res = await apiRequest('POST', '/api/admin/menu/categories', cat);
      return res.json();
    },
    onSuccess: () => {
      refetchMenu();
      setShowAddCategory(false);
      toast({ title: 'Categoria criada!' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Erro', description: error.message || 'Falha ao criar categoria' });
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id) => {
      await apiRequest('DELETE', '/api/admin/menu/categories/' + id);
    },
    onSuccess: () => {
      refetchMenu();
      toast({ title: 'Categoria removida!' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Erro', description: error.message || 'Falha ao remover categoria' });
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
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  const handleSaveField = (field) => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-slate-800 rounded-2xl border border-slate-700 p-6 max-w-md w-full mx-4 z-10">
        <h3 className="text-xl font-bold text-white mb-4">Nova Categoria</h3>
        {saved && (
          <div className="absolute top-4 right-4 px-3 py-1 bg-green-500/20 text-green-400 text-sm rounded-lg flex items-center gap-1">
            <Check className="h-3 w-3" /> Salvo
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-gray-300 text-sm">Nome da Categoria</label>
            <div className="flex gap-2">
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
                className="flex-1 px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
              />
              <button
                type="button"
                onClick={() => handleSaveField('name')}
                className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg"
                data-testid="button-save-category-name"
              >
                <Save className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-gray-300 text-sm">Slug (URL)</label>
            <div className="flex gap-2">
              <input
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="ex: sobremesas"
                required
                data-testid="input-category-slug"
                className="flex-1 px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
              />
              <button
                type="button"
                onClick={() => handleSaveField('slug')}
                className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg"
              >
                <Save className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-gray-300 text-sm">URL da Imagem (opcional)</label>
            <div className="flex gap-2">
              <input
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="https://..."
                data-testid="input-category-image"
                className="flex-1 px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
              />
              <button
                type="button"
                onClick={() => handleSaveField('image')}
                className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg"
              >
                <Save className="h-4 w-4" />
              </button>
            </div>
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
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      prepTime: Number(form.prepTime),
      price: parseFloat(form.price),
    });
  };

  const handleSaveField = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-slate-800 rounded-2xl border border-slate-700 p-6 max-w-2xl w-full mx-4 z-10 max-h-[90vh] overflow-y-auto">
        <h3 className="text-xl font-bold text-white mb-4">{initialData ? 'Editar Item' : 'Novo Item'}</h3>
        {saved && (
          <div className="absolute top-4 right-16 px-3 py-1 bg-green-500/20 text-green-400 text-sm rounded-lg flex items-center gap-1">
            <Check className="h-3 w-3" /> Salvo
          </div>
        )}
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
              <div className="flex gap-2">
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Nome do prato"
                  required
                  data-testid="input-item-name"
                  className="flex-1 px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
                />
                <button type="button" onClick={handleSaveField} className="px-3 bg-slate-700 hover:bg-slate-600 rounded-lg">
                  <Save className="h-4 w-4 text-white" />
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-gray-300 text-sm">Descrição</label>
            <div className="flex gap-2">
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Descrição do prato"
                required
                rows={3}
                data-testid="input-item-description"
                className="flex-1 px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white resize-none"
              />
              <button type="button" onClick={handleSaveField} className="px-3 bg-slate-700 hover:bg-slate-600 rounded-lg self-start">
                <Save className="h-4 w-4 text-white" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-gray-300 text-sm">Preço (€)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="0.00"
                  required
                  data-testid="input-item-price"
                  className="flex-1 px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
                />
                <button type="button" onClick={handleSaveField} className="px-3 bg-slate-700 hover:bg-slate-600 rounded-lg">
                  <Save className="h-4 w-4 text-white" />
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-gray-300 text-sm">Tempo de Preparo (min)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={form.prepTime}
                  onChange={(e) => setForm({ ...form, prepTime: Number(e.target.value) })}
                  placeholder="15"
                  data-testid="input-item-preptime"
                  className="flex-1 px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
                />
                <button type="button" onClick={handleSaveField} className="px-3 bg-slate-700 hover:bg-slate-600 rounded-lg">
                  <Save className="h-4 w-4 text-white" />
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-gray-300 text-sm">URL da Imagem</label>
            <div className="flex gap-2">
              <input
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="https://..."
                required
                data-testid="input-item-image"
                className="flex-1 px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
              />
              <button type="button" onClick={handleSaveField} className="px-3 bg-slate-700 hover:bg-slate-600 rounded-lg">
                <Save className="h-4 w-4 text-white" />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-gray-300 text-sm">Alérgenos (separados por vírgula)</label>
            <div className="flex gap-2">
              <input
                value={form.allergens}
                onChange={(e) => setForm({ ...form, allergens: e.target.value })}
                placeholder="glúten, lactose, amendoim"
                data-testid="input-item-allergens"
                className="flex-1 px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
              />
              <button type="button" onClick={handleSaveField} className="px-3 bg-slate-700 hover:bg-slate-600 rounded-lg">
                <Save className="h-4 w-4 text-white" />
              </button>
            </div>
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

// ==================== TABLES MANAGEMENT ====================
function TablesManagement() {
  const { toast } = useToast();
  const [showAdd, setShowAdd] = useState(false);
  const [editingTable, setEditingTable] = useState(null);

  const { data: tables, isLoading, refetch: refetchTables } = useQuery({
    queryKey: ['/api/tables'],
  });

  const createTableMutation = useMutation({
    mutationFn: async (data) => {
      const res = await apiRequest('POST', '/api/tables', data);
      return res.json();
    },
    onSuccess: () => {
      refetchTables();
      setShowAdd(false);
      toast({ title: 'Mesa criada!' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Erro ao criar mesa', description: error.message });
    },
  });

  const updateTableMutation = useMutation({
    mutationFn: async (params) => {
      const res = await apiRequest('PATCH', '/api/tables/' + params.tableNumber, params.data);
      return res.json();
    },
    onSuccess: () => {
      refetchTables();
      setEditingTable(null);
      toast({ title: 'Mesa atualizada!' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Erro ao atualizar mesa', description: error.message });
    },
  });

  const deleteTableMutation = useMutation({
    mutationFn: async (tableNumber) => {
      await apiRequest('DELETE', '/api/tables/' + tableNumber);
    },
    onSuccess: () => {
      refetchTables();
      toast({ title: 'Mesa removida!' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Erro ao remover mesa', description: error.message });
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

// ==================== SETTINGS MANAGEMENT (ENHANCED) ====================
function SettingsManagement() {
  const { toast } = useToast();
  const [savedFields, setSavedFields] = useState({});

  const { data: settings, isLoading, refetch: refetchSettings } = useQuery({
    queryKey: ['/api/settings'],
  });

  const [form, setForm] = useState({
    restaurantName: '',
    primaryColor: '#f97316',
    secondaryColor: '#ea580c',
    backgroundColor: '#0f172a',
    menuBackgroundColor: '#1e293b',
    cardBackgroundColor: '#334155',
    textColor: '#ffffff',
    accentColor: '#f97316',
    backgroundImage: '',
    backgroundVideo: '',
    backgroundType: 'color',
    logoUrl: '',
    theme: 'warm',
    menuStyle: 'cards',
    enableBlur: true,
    blurIntensity: 10,
    fontFamily: 'Inter',
    borderRadius: 'rounded',
  });

  useEffect(() => {
    if (settings) {
      const map = new Map(settings.map((s) => [s.key, s.value]));
      setForm({
        restaurantName: map.get('restaurantName') || 'Restaurante NGK',
        primaryColor: map.get('primaryColor') || '#f97316',
        secondaryColor: map.get('secondaryColor') || '#ea580c',
        backgroundColor: map.get('backgroundColor') || '#0f172a',
        menuBackgroundColor: map.get('menuBackgroundColor') || '#1e293b',
        cardBackgroundColor: map.get('cardBackgroundColor') || '#334155',
        textColor: map.get('textColor') || '#ffffff',
        accentColor: map.get('accentColor') || '#f97316',
        backgroundImage: map.get('backgroundImage') || '',
        backgroundVideo: map.get('backgroundVideo') || '',
        backgroundType: map.get('backgroundType') || 'color',
        logoUrl: map.get('logoUrl') || '',
        theme: map.get('theme') || 'warm',
        menuStyle: map.get('menuStyle') || 'cards',
        enableBlur: map.get('enableBlur') !== 'false',
        blurIntensity: parseInt(map.get('blurIntensity') || '10'),
        fontFamily: map.get('fontFamily') || 'Inter',
        borderRadius: map.get('borderRadius') || 'rounded',
      });
    }
  }, [settings]);

  const updateSettingsMutation = useMutation({
    mutationFn: async (settingsList) => {
      const res = await apiRequest('POST', '/api/settings/bulk', settingsList);
      return res.json();
    },
    onSuccess: () => {
      refetchSettings();
      toast({ title: 'Configurações salvas!' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Erro ao salvar', description: error.message });
    },
  });

  const handleSaveField = useCallback((field) => {
    const settingsList = [{ key: field, value: String(form[field]) }];
    updateSettingsMutation.mutate(settingsList);
    setSavedFields(prev => ({ ...prev, [field]: true }));
    setTimeout(() => setSavedFields(prev => ({ ...prev, [field]: false })), 2000);
  }, [form, updateSettingsMutation]);

  const handleSaveAll = () => {
    const settingsList = Object.entries(form).map(([key, value]) => ({
      key,
      value: String(value)
    }));
    updateSettingsMutation.mutate(settingsList);
  };

  if (isLoading) {
    return <div className="text-center py-8 text-gray-400">Carregando configurações...</div>;
  }

  const SaveButton = ({ field }) => (
    <button
      type="button"
      onClick={() => handleSaveField(field)}
      className={`px-3 py-2 rounded-lg flex items-center gap-1 transition-all ${
        savedFields[field] 
          ? 'bg-green-500/20 text-green-400' 
          : 'bg-slate-700 hover:bg-slate-600 text-white'
      }`}
      data-testid={`button-save-${field}`}
    >
      {savedFields[field] ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
    </button>
  );

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2 text-white">Aparência</h2>
        <p className="text-gray-400">Personalize completamente a aparência do sistema.</p>
      </div>

      {/* BASIC INFO */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 space-y-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Informações Básicas
        </h3>

        <div className="space-y-2">
          <label className="text-gray-300 text-sm">Nome do Restaurante</label>
          <div className="flex gap-2">
            <input
              value={form.restaurantName}
              onChange={(e) => setForm({ ...form, restaurantName: e.target.value })}
              placeholder="Nome do restaurante"
              data-testid="input-restaurant-name"
              className="flex-1 px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
            />
            <SaveButton field="restaurantName" />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-gray-300 text-sm">URL do Logo</label>
          <div className="flex gap-2">
            <input
              value={form.logoUrl}
              onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
              placeholder="https://..."
              data-testid="input-logo-url"
              className="flex-1 px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
            />
            <SaveButton field="logoUrl" />
          </div>
          {form.logoUrl && (
            <img src={form.logoUrl} alt="Logo preview" className="h-16 object-contain mt-2" />
          )}
        </div>
      </div>

      {/* BACKGROUND SETTINGS */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 space-y-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Image className="h-5 w-5" />
          Fundo
        </h3>

        <div className="space-y-2">
          <label className="text-gray-300 text-sm">Tipo de Fundo</label>
          <div className="flex gap-2">
            <select
              value={form.backgroundType}
              onChange={(e) => setForm({ ...form, backgroundType: e.target.value })}
              data-testid="select-background-type"
              className="flex-1 px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
            >
              <option value="color">Cor Sólida</option>
              <option value="image">Imagem</option>
              <option value="video">Vídeo Animado</option>
            </select>
            <SaveButton field="backgroundType" />
          </div>
        </div>

        {form.backgroundType === 'color' && (
          <div className="space-y-2">
            <label className="text-gray-300 text-sm">Cor de Fundo</label>
            <div className="flex gap-2">
              <input
                type="color"
                value={form.backgroundColor}
                onChange={(e) => setForm({ ...form, backgroundColor: e.target.value })}
                className="w-12 h-10 p-1 bg-slate-900 border border-slate-600 rounded"
                data-testid="input-background-color"
              />
              <input
                value={form.backgroundColor}
                onChange={(e) => setForm({ ...form, backgroundColor: e.target.value })}
                placeholder="#0f172a"
                className="flex-1 px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white"
              />
              <SaveButton field="backgroundColor" />
            </div>
          </div>
        )}

        {form.backgroundType === 'image' && (
          <div className="space-y-2">
            <label className="text-gray-300 text-sm">URL da Imagem de Fundo</label>
            <div className="flex gap-2">
              <input
                value={form.backgroundImage}
                onChange={(e) => setForm({ ...form, backgroundImage: e.target.value })}
                placeholder="https://..."
                data-testid="input-background-image"
                className="flex-1 px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
              />
              <SaveButton field="backgroundImage" />
            </div>
            {form.backgroundImage && (
              <img src={form.backgroundImage} alt="Background preview" className="h-24 w-full object-cover rounded-md mt-2" />
            )}
          </div>
        )}

        {form.backgroundType === 'video' && (
          <div className="space-y-2">
            <label className="text-gray-300 text-sm">URL do Vídeo de Fundo (MP4)</label>
            <div className="flex gap-2">
              <input
                value={form.backgroundVideo}
                onChange={(e) => setForm({ ...form, backgroundVideo: e.target.value })}
                placeholder="https://exemplo.com/video.mp4"
                data-testid="input-background-video"
                className="flex-1 px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
              />
              <SaveButton field="backgroundVideo" />
            </div>
            {form.backgroundVideo && (
              <video 
                src={form.backgroundVideo} 
                className="h-24 w-full object-cover rounded-md mt-2"
                muted
                autoPlay
                loop
              />
            )}
          </div>
        )}

        {/* BLUR SETTINGS */}
        <div className="border-t border-slate-700 pt-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <label className="text-gray-300 font-medium">Efeito Blur (Desfoque)</label>
              <p className="text-gray-500 text-sm">Adicionar desfoque sobre o fundo</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setForm({ ...form, enableBlur: !form.enableBlur })}
                className={`p-2 rounded-lg ${form.enableBlur ? 'bg-orange-500 text-white' : 'bg-slate-700 text-gray-400'}`}
                data-testid="button-toggle-blur"
              >
                {form.enableBlur ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
              <SaveButton field="enableBlur" />
            </div>
          </div>

          {form.enableBlur && (
            <div className="space-y-2">
              <label className="text-gray-300 text-sm">Intensidade do Blur: {form.blurIntensity}px</label>
              <div className="flex gap-2 items-center">
                <input
                  type="range"
                  min="0"
                  max="30"
                  value={form.blurIntensity}
                  onChange={(e) => setForm({ ...form, blurIntensity: parseInt(e.target.value) })}
                  className="flex-1"
                  data-testid="input-blur-intensity"
                />
                <SaveButton field="blurIntensity" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* COLOR SETTINGS */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 space-y-6">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Palette className="h-5 w-5" />
          Cores do Sistema
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { key: 'primaryColor', label: 'Cor Primária', default: '#f97316' },
            { key: 'secondaryColor', label: 'Cor Secundária', default: '#ea580c' },
            { key: 'accentColor', label: 'Cor de Destaque', default: '#f97316' },
            { key: 'textColor', label: 'Cor do Texto', default: '#ffffff' },
            { key: 'menuBackgroundColor', label: 'Fundo do Menu', default: '#1e293b' },
            { key: 'cardBackgroundColor', label: 'Fundo dos Cards', default: '#334155' },
          ].map(color => (
            <div key={color.key} className="space-y-2">
              <label className="text-gray-300 text-sm">{color.label}</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={form[color.key]}
                  onChange={(e) => setForm({ ...form, [color.key]: e.target.value })}
                  className="w-12 h-10 p-1 bg-slate-900 border border-slate-600 rounded"
                  data-testid={`input-${color.key}`}
                />
                <input
                  value={form[color.key]}
                  onChange={(e) => setForm({ ...form, [color.key]: e.target.value })}
                  placeholder={color.default}
                  className="flex-1 px-4 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white"
                />
                <SaveButton field={color.key} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* STYLE SETTINGS */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 space-y-6">
        <h3 className="text-lg font-bold text-white">Estilo Visual</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-gray-300 text-sm">Tema Pré-definido</label>
            <div className="flex gap-2">
              <select
                value={form.theme}
                onChange={(e) => setForm({ ...form, theme: e.target.value })}
                data-testid="select-theme"
                className="flex-1 px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
              >
                <option value="warm">Quente (Laranja/Vermelho)</option>
                <option value="cool">Frio (Azul/Verde)</option>
                <option value="elegant">Elegante (Preto/Dourado)</option>
                <option value="natural">Natural (Verde/Marrom)</option>
                <option value="modern">Moderno (Roxo/Rosa)</option>
                <option value="classic">Clássico (Bordô/Bege)</option>
              </select>
              <SaveButton field="theme" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-gray-300 text-sm">Estilo do Menu</label>
            <div className="flex gap-2">
              <select
                value={form.menuStyle}
                onChange={(e) => setForm({ ...form, menuStyle: e.target.value })}
                data-testid="select-menu-style"
                className="flex-1 px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
              >
                <option value="cards">Cards (Grade)</option>
                <option value="list">Lista Vertical</option>
                <option value="compact">Compacto</option>
                <option value="elegant">Elegante (Fotos Grandes)</option>
              </select>
              <SaveButton field="menuStyle" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-gray-300 text-sm">Fonte</label>
            <div className="flex gap-2">
              <select
                value={form.fontFamily}
                onChange={(e) => setForm({ ...form, fontFamily: e.target.value })}
                data-testid="select-font"
                className="flex-1 px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
              >
                <option value="Inter">Inter (Moderno)</option>
                <option value="Playfair Display">Playfair Display (Elegante)</option>
                <option value="Roboto">Roboto (Clean)</option>
                <option value="Poppins">Poppins (Arredondado)</option>
                <option value="Montserrat">Montserrat (Geométrico)</option>
              </select>
              <SaveButton field="fontFamily" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-gray-300 text-sm">Estilo dos Cantos</label>
            <div className="flex gap-2">
              <select
                value={form.borderRadius}
                onChange={(e) => setForm({ ...form, borderRadius: e.target.value })}
                data-testid="select-border-radius"
                className="flex-1 px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
              >
                <option value="sharp">Retos (Quadrados)</option>
                <option value="rounded">Arredondados</option>
                <option value="pill">Muito Arredondados</option>
              </select>
              <SaveButton field="borderRadius" />
            </div>
          </div>
        </div>
      </div>

      {/* SAVE ALL BUTTON */}
      <button
        onClick={handleSaveAll}
        className="w-full py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold flex items-center justify-center gap-2 text-lg"
        disabled={updateSettingsMutation.isPending}
        data-testid="button-save-all-settings"
      >
        <Save className="h-5 w-5" />
        {updateSettingsMutation.isPending ? 'Salvando...' : 'Salvar Todas as Configurações'}
      </button>
    </div>
  );
}

// ==================== DEVICE MANAGEMENT ====================
function DeviceManagement() {
  const { toast } = useToast();
  const [showAdd, setShowAdd] = useState(false);

  const { data: devices, isLoading, refetch: refetchDevices } = useQuery({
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
      refetchDevices();
      setShowAdd(false);
      toast({ title: 'Dispositivo registrado!' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Erro', description: error.message || 'Falha ao registrar dispositivo' });
    },
  });

  const deleteDeviceMutation = useMutation({
    mutationFn: async (deviceId) => {
      await apiRequest('DELETE', '/api/devices/' + deviceId);
    },
    onSuccess: () => {
      refetchDevices();
      toast({ title: 'Dispositivo removido!' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Erro', description: error.message || 'Falha ao remover dispositivo' });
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

// ==================== PAYMENTS MANAGEMENT ====================
function PaymentsManagement() {
  const { toast } = useToast();
  const [savedFields, setSavedFields] = useState({});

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

  const handleSaveField = (field) => {
    const settingsList = [{ key: field, value: String(form[field]) }];
    updateSettingsMutation.mutate(settingsList);
    setSavedFields(prev => ({ ...prev, [field]: true }));
    setTimeout(() => setSavedFields(prev => ({ ...prev, [field]: false })), 2000);
  };

  const handleSaveAll = () => {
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
          <div className="flex gap-2">
            <input
              value={form.stripeAccountId}
              onChange={(e) => setForm({ ...form, stripeAccountId: e.target.value })}
              placeholder="acct_xxxxxxxxxxxxxxxx"
              data-testid="input-stripe-account-id"
              className="flex-1 px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
            />
            <button
              type="button"
              onClick={() => handleSaveField('stripeAccountId')}
              className={`px-3 py-2 rounded-lg ${savedFields.stripeAccountId ? 'bg-green-500/20 text-green-400' : 'bg-slate-700 hover:bg-slate-600 text-white'}`}
            >
              {savedFields.stripeAccountId ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            </button>
          </div>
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
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form[method.key]}
                onChange={(e) => setForm({ ...form, [method.key]: e.target.checked })}
                data-testid={'switch-' + method.key.replace('Enabled', '-enabled')}
                className="w-5 h-5 rounded border-slate-600 bg-slate-900 text-orange-500"
              />
              <button
                type="button"
                onClick={() => handleSaveField(method.key)}
                className={`px-2 py-1 rounded ${savedFields[method.key] ? 'bg-green-500/20 text-green-400' : 'bg-slate-700 hover:bg-slate-600 text-white'}`}
              >
                {savedFields[method.key] ? <Check className="h-3 w-3" /> : <Save className="h-3 w-3" />}
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={handleSaveAll}
        className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold flex items-center justify-center gap-2"
        disabled={updateSettingsMutation.isPending}
        data-testid="button-save-payments"
      >
        <Save className="h-4 w-4" />
        {updateSettingsMutation.isPending ? 'Salvando...' : 'Salvar Todas as Configurações'}
      </button>
    </div>
  );
}

// ==================== WAITERS MANAGEMENT ====================
function WaitersManagement() {
  const { toast } = useToast();
  const [showAdd, setShowAdd] = useState(false);
  const [editingWaiter, setEditingWaiter] = useState(null);

  const { data: waiters, isLoading, refetch: refetchWaiters } = useQuery({
    queryKey: ['/api/waiters'],
  });

  const createWaiterMutation = useMutation({
    mutationFn: async (data) => {
      const res = await apiRequest('POST', '/api/waiters', data);
      return res.json();
    },
    onSuccess: () => {
      refetchWaiters();
      setShowAdd(false);
      toast({ title: 'Garçom cadastrado!' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Erro', description: error.message || 'Falha ao cadastrar garçom' });
    },
  });

  const updateWaiterMutation = useMutation({
    mutationFn: async (params) => {
      const res = await apiRequest('PATCH', '/api/waiters/' + params.id, params.data);
      return res.json();
    },
    onSuccess: () => {
      refetchWaiters();
      setEditingWaiter(null);
      toast({ title: 'Garçom atualizado!' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Erro', description: error.message || 'Falha ao atualizar garçom' });
    },
  });

  const deleteWaiterMutation = useMutation({
    mutationFn: async (id) => {
      await apiRequest('DELETE', '/api/waiters/' + id);
    },
    onSuccess: () => {
      refetchWaiters();
      toast({ title: 'Garçom removido!' });
    },
    onError: (error) => {
      toast({ variant: 'destructive', title: 'Erro', description: error.message || 'Falha ao remover garçom' });
    },
  });

  if (isLoading) {
    return <div className="text-center py-8 text-gray-400">Carregando garçons...</div>;
  }

  const waitersList = waiters || [];

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2 text-white">Garçons</h2>
        <p className="text-gray-400">Gerencie os garçons e suas senhas de acesso.</p>
      </div>

      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Garçons Cadastrados</h3>
        <button
          onClick={() => setShowAdd(true)}
          className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg flex items-center gap-2"
          data-testid="button-add-waiter"
        >
          <Plus className="h-4 w-4" />
          Novo Garçom
        </button>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6">
        <div className="space-y-3">
          {waitersList.map((waiter) => (
            <div key={waiter.id} className="flex items-center gap-4 p-4 bg-slate-900/50 rounded-lg">
              <div className="flex items-center justify-center w-12 h-12 bg-orange-500/20 rounded-full text-orange-500">
                <UserCog className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium text-white">{waiter.name}</h4>
                  <span className={'px-2 py-0.5 rounded text-xs ' + (waiter.isActive ? 'bg-green-500' : 'bg-slate-600')}>
                    {waiter.isActive ? 'Ativo' : 'Inativo'}
                  </span>
                </div>
                <p className="text-sm text-gray-400">PIN: ****</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setEditingWaiter(waiter)}
                  className="p-2 text-gray-400 hover:text-white"
                  data-testid={'button-edit-waiter-' + waiter.id}
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => {
                    if (window.confirm('Remover este garçom?')) {
                      deleteWaiterMutation.mutate(waiter.id);
                    }
                  }}
                  className="p-2 text-red-400 hover:text-red-300"
                  data-testid={'button-delete-waiter-' + waiter.id}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
          {waitersList.length === 0 && (
            <p className="text-center text-gray-500 py-8">
              Nenhum garçom cadastrado.
            </p>
          )}
        </div>
      </div>

      {showAdd && (
        <WaiterDialog
          onClose={() => setShowAdd(false)}
          onSubmit={(data) => createWaiterMutation.mutate(data)}
          isPending={createWaiterMutation.isPending}
        />
      )}

      {editingWaiter && (
        <WaiterDialog
          initialData={editingWaiter}
          onClose={() => setEditingWaiter(null)}
          onSubmit={(data) => updateWaiterMutation.mutate({ id: editingWaiter.id, data })}
          isPending={updateWaiterMutation.isPending}
          isEditing
        />
      )}
    </div>
  );
}

function WaiterDialog({ initialData, onClose, onSubmit, isPending, isEditing }) {
  const [form, setForm] = useState({
    name: initialData?.name || '',
    pin: '',
    isActive: initialData?.isActive !== false,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const data = { name: form.name, isActive: form.isActive };
    if (form.pin) data.pin = form.pin;
    onSubmit(data);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative bg-slate-800 rounded-2xl border border-slate-700 p-6 max-w-md w-full mx-4 z-10">
        <h3 className="text-xl font-bold text-white mb-4">{isEditing ? 'Editar Garçom' : 'Novo Garçom'}</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-gray-300 text-sm">Nome do Garçom</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Ex: João Silva"
              required
              data-testid="input-waiter-name"
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
            />
          </div>

          <div className="space-y-2">
            <label className="text-gray-300 text-sm">
              PIN de Acesso {isEditing && '(deixe em branco para manter)'}
            </label>
            <input
              type="password"
              value={form.pin}
              onChange={(e) => setForm({ ...form, pin: e.target.value })}
              placeholder="****"
              required={!isEditing}
              data-testid="input-waiter-pin"
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
            />
            <p className="text-xs text-gray-500">PIN de 4-6 dígitos para destravar o tablet</p>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              data-testid="checkbox-waiter-active"
              className="w-5 h-5 rounded border-slate-600 bg-slate-900 text-orange-500"
            />
            <label className="text-gray-300">Garçom ativo</label>
          </div>

          <div className="flex gap-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 py-3 border border-slate-600 text-gray-300 rounded-lg">
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold flex items-center justify-center gap-2"
              disabled={isPending}
              data-testid="button-save-waiter"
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

// ==================== SYSTEM MANAGEMENT (RESTART) ====================
function SystemManagement() {
  const { toast } = useToast();
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [confirmRestart2, setConfirmRestart2] = useState(false);
  const [scheduleMode, setScheduleMode] = useState(false);
  const [scheduledTime, setScheduledTime] = useState('');

  const { data: scheduledRestarts, isLoading } = useQuery({
    queryKey: ['/api/scheduled-restarts'],
  });

  const triggerRestartMutation = useMutation({
    mutationFn: async (deviceTypes) => {
      const res = await apiRequest('POST', '/api/trigger-restart', { deviceTypes });
      return res.json();
    },
    onSuccess: () => {
      setConfirmRestart(false);
      setConfirmRestart2(false);
      toast({ title: 'Reinicialização iniciada!', description: 'Os dispositivos serão reiniciados.' });
    },
  });

  const scheduleRestartMutation = useMutation({
    mutationFn: async (data) => {
      const res = await apiRequest('POST', '/api/scheduled-restarts', data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/scheduled-restarts'] });
      setScheduleMode(false);
      setScheduledTime('');
      toast({ title: 'Reinicialização agendada!' });
    },
  });

  const deleteScheduleMutation = useMutation({
    mutationFn: async (id) => {
      await apiRequest('DELETE', '/api/scheduled-restarts/' + id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/scheduled-restarts'] });
      toast({ title: 'Agendamento cancelado!' });
    },
  });

  const handleImmediateRestart = () => {
    if (!confirmRestart) {
      setConfirmRestart(true);
      return;
    }
    if (!confirmRestart2) {
      setConfirmRestart2(true);
      return;
    }
    triggerRestartMutation.mutate(['all']);
  };

  const handleScheduleRestart = () => {
    if (!scheduledTime) {
      toast({ variant: 'destructive', title: 'Selecione uma data/hora' });
      return;
    }
    scheduleRestartMutation.mutate({
      scheduledTime: new Date(scheduledTime).toISOString(),
      deviceTypes: ['all']
    });
  };

  const scheduledList = scheduledRestarts || [];

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2 text-white">Sistema</h2>
        <p className="text-gray-400">Gerenciamento de reinicialização dos dispositivos.</p>
      </div>

      {/* IMMEDIATE RESTART */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <RefreshCw className="h-5 w-5" />
          Finalizar Alterações
        </h3>
        <p className="text-gray-400">
          Este botão irá reinicializar todos os tablets, KDS e sistema de caixa para aplicar as alterações de personalização.
        </p>

        <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5" />
            <div>
              <p className="text-amber-500 font-medium">Atenção!</p>
              <p className="text-amber-400/80 text-sm">
                Esta ação irá reiniciar todos os dispositivos conectados. Certifique-se de que não há pedidos em andamento.
              </p>
            </div>
          </div>
        </div>

        {!confirmRestart && !scheduleMode && (
          <div className="flex gap-3">
            <button
              onClick={handleImmediateRestart}
              className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg font-bold flex items-center justify-center gap-2"
              data-testid="button-restart-now"
            >
              <RefreshCw className="h-4 w-4" />
              Reiniciar Agora
            </button>
            <button
              onClick={() => setScheduleMode(true)}
              className="flex-1 py-3 border border-slate-600 text-gray-300 hover:bg-slate-700 rounded-lg font-bold flex items-center justify-center gap-2"
              data-testid="button-schedule-restart"
            >
              <Clock className="h-4 w-4" />
              Agendar Horário
            </button>
          </div>
        )}

        {confirmRestart && !confirmRestart2 && (
          <div className="space-y-3">
            <p className="text-center text-red-400 font-medium">Tem certeza que deseja reiniciar AGORA?</p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmRestart(false)}
                className="flex-1 py-3 border border-slate-600 text-gray-300 rounded-lg"
              >
                Cancelar
              </button>
              <button
                onClick={handleImmediateRestart}
                className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg font-bold"
                data-testid="button-confirm-restart-1"
              >
                Sim, Reiniciar
              </button>
            </div>
          </div>
        )}

        {confirmRestart2 && (
          <div className="space-y-3">
            <p className="text-center text-red-400 font-bold text-lg">CONFIRMAÇÃO FINAL</p>
            <p className="text-center text-gray-400">Esta é a última confirmação. Os dispositivos serão reiniciados imediatamente.</p>
            <div className="flex gap-3">
              <button
                onClick={() => { setConfirmRestart(false); setConfirmRestart2(false); }}
                className="flex-1 py-3 border border-slate-600 text-gray-300 rounded-lg"
              >
                Cancelar
              </button>
              <button
                onClick={handleImmediateRestart}
                className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold"
                disabled={triggerRestartMutation.isPending}
                data-testid="button-confirm-restart-final"
              >
                {triggerRestartMutation.isPending ? 'Reiniciando...' : 'CONFIRMAR REINÍCIO'}
              </button>
            </div>
          </div>
        )}

        {scheduleMode && (
          <div className="space-y-3">
            <p className="text-white font-medium">Agendar reinicialização para:</p>
            <input
              type="datetime-local"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white"
              data-testid="input-scheduled-time"
            />
            <p className="text-gray-500 text-sm">
              Um alerta será enviado 1 hora antes do horário agendado.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setScheduleMode(false)}
                className="flex-1 py-3 border border-slate-600 text-gray-300 rounded-lg"
              >
                Cancelar
              </button>
              <button
                onClick={handleScheduleRestart}
                className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-bold flex items-center justify-center gap-2"
                disabled={scheduleRestartMutation.isPending}
                data-testid="button-confirm-schedule"
              >
                <Clock className="h-4 w-4" />
                {scheduleRestartMutation.isPending ? 'Agendando...' : 'Agendar'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* SCHEDULED RESTARTS */}
      {scheduledList.length > 0 && (
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Reinicializações Agendadas
          </h3>
          <div className="space-y-3">
            {scheduledList.map((schedule) => (
              <div key={schedule.id} className="flex items-center justify-between p-4 bg-slate-900/50 rounded-lg">
                <div>
                  <p className="text-white font-medium">
                    {new Date(schedule.scheduledTime).toLocaleString('pt-BR')}
                  </p>
                  <p className="text-sm text-gray-400">
                    Dispositivos: {schedule.deviceTypes?.join(', ') || 'Todos'}
                  </p>
                </div>
                <button
                  onClick={() => deleteScheduleMutation.mutate(schedule.id)}
                  className="p-2 text-red-400 hover:text-red-300"
                  data-testid={'button-cancel-schedule-' + schedule.id}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Admin;
