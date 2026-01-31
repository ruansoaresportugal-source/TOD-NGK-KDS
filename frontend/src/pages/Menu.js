import React, { useState, useMemo } from 'react';
import { Search, ShoppingCart, ChevronLeft, Sparkles, Plus, Minus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useCart } from '../lib/store';
import { apiRequest, queryClient } from '../lib/queryClient';
import useThemeSettings from '../hooks/useThemeSettings';

function Menu() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const cart = useCart();
  const navigate = useNavigate();
  const theme = useThemeSettings();

  const { data: menu, isLoading, error } = useQuery({
    queryKey: ['/api/menu'],
  });

  const createOrder = useMutation({
    mutationFn: async (order) => {
      const res = await apiRequest('POST', '/api/orders', order);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
    },
  });

  const cartTotalItems = cart.items.reduce((acc, item) => acc + item.quantity, 0);
  const tableNumber = cart.tableNumber;

  const allItems = useMemo(() => {
    if (!menu) return [];
    return menu.flatMap(cat => cat.items);
  }, [menu]);

  const filteredItems = useMemo(() => {
    if (!menu) return [];
    let items = activeCategory === 'all'
      ? allItems
      : menu.find(c => c.slug === activeCategory)?.items || [];

    if (searchQuery) {
      items = items.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return items;
  }, [menu, activeCategory, searchQuery, allItems]);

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
        setIsCartOpen(false);
        navigate('/order-success');
      }
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: theme.backgroundColor }}>
        <div className="w-16 h-16 border-4 rounded-full animate-spin" style={{ borderColor: `${theme.primaryColor}33`, borderTopColor: theme.primaryColor }}></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center" style={{ backgroundColor: theme.backgroundColor }}>
        <h2 className="text-3xl font-bold text-red-500 mb-2">Oops!</h2>
        <p className="text-gray-400 mb-6">{error.message}</p>
        <Link to="/">
          <button className="px-6 py-3 text-white rounded-xl font-bold" style={{ backgroundColor: theme.primaryColor }}>Voltar</button>
        </Link>
      </div>
    );
  }

  // Build background style
  const backgroundStyle = {};
  if (theme.backgroundType === 'color') {
    backgroundStyle.backgroundColor = theme.backgroundColor;
  } else if (theme.backgroundType === 'image' && theme.backgroundImage) {
    backgroundStyle.backgroundImage = `url(${theme.backgroundImage})`;
    backgroundStyle.backgroundSize = 'cover';
    backgroundStyle.backgroundPosition = 'center';
    backgroundStyle.backgroundAttachment = 'fixed';
  }

  return (
    <div className="min-h-screen pb-24 relative" style={backgroundStyle}>
      {/* Video Background */}
      {theme.backgroundType === 'video' && theme.backgroundVideo && (
        <video
          autoPlay
          loop
          muted
          playsInline
          className="fixed inset-0 w-full h-full object-cover -z-10"
        >
          <source src={theme.backgroundVideo} type="video/mp4" />
        </video>
      )}
      
      {/* Blur Overlay */}
      {theme.enableBlur && theme.backgroundType !== 'color' && (
        <div 
          className="fixed inset-0 -z-5"
          style={{ backdropFilter: `blur(${theme.blurIntensity}px)` }}
        />
      )}

      <div className="sticky top-0 z-30 backdrop-blur-xl border-b border-slate-800" style={{ backgroundColor: `${theme.menuBackgroundColor}ee` }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <Link to="/" className="p-2 hover:bg-slate-800 rounded-full transition-colors" style={{ color: theme.textColor }}>
              <ChevronLeft className="w-6 h-6" />
            </Link>
            <h1 className="text-2xl font-bold" style={{ color: theme.textColor, fontFamily: theme.fontFamily }}>
              {theme.restaurantName || 'Cardápio'}
            </h1>
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-3 rounded-xl hover:opacity-80 transition-all"
              style={{ backgroundColor: `${theme.primaryColor}33`, color: theme.primaryColor }}
              data-testid="open-cart"
            >
              <ShoppingCart className="w-6 h-6" />
              {cartTotalItems > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-sm">
                  {cartTotalItems}
                </span>
              )}
            </button>
          </div>

          <div className="pb-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="text"
                placeholder="Buscar pratos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search"
                className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-800 border-slate-700 text-white placeholder-gray-500 focus:bg-slate-700 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all outline-none"
              />
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto hide-scrollbar pb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
            <button
              onClick={() => setActiveCategory('all')}
              data-testid="category-all"
              className={`px-6 py-2 rounded-full font-medium whitespace-nowrap transition-all ${
                activeCategory === 'all'
                  ? 'bg-orange-500 text-white shadow-lg'
                  : 'bg-slate-800 border border-slate-700 text-gray-400 hover:border-orange-500'
              }`}
            >
              Todos
            </button>
            {menu && menu.map(category => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.slug)}
                className={`px-6 py-2 rounded-full font-medium whitespace-nowrap transition-all ${
                  activeCategory === category.slug
                    ? 'bg-orange-500 text-white shadow-lg'
                    : 'bg-slate-800 border border-slate-700 text-gray-400 hover:border-orange-500'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredItems.map(item => {
            const itemInCart = cart.items.find(i => i.menuItemId === item.id);
            return (
              <div
                key={item.id}
                className="bg-slate-800 rounded-2xl overflow-hidden border border-slate-700 hover:border-orange-500/50 transition-all group"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {item.allergens && (
                    <div className="absolute top-2 left-2 px-2 py-1 bg-orange-500/90 text-white text-xs rounded-full">
                      {item.allergens}
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-white text-lg mb-1">{item.name}</h3>
                  <p className="text-gray-400 text-sm mb-3 line-clamp-2">{item.description}</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-orange-500 font-bold text-xl">€ {parseFloat(item.price).toFixed(2)}</span>
                      {item.prepTime && (
                        <span className="text-gray-500 text-xs ml-2">~{item.prepTime} min</span>
                      )}
                    </div>
                    {itemInCart ? (
                      <div className="flex items-center gap-2 bg-slate-700 rounded-lg p-1">
                        <button
                          onClick={() => cart.updateQuantity(item.id, -1)}
                          className="p-1 hover:bg-slate-600 rounded-md transition-colors text-white"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="text-white font-semibold w-6 text-center">{itemInCart.quantity}</span>
                        <button
                          onClick={() => cart.updateQuantity(item.id, 1)}
                          className="p-1 hover:bg-slate-600 rounded-md transition-colors text-white"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => cart.addItem({
                          menuItemId: item.id,
                          name: item.name,
                          price: parseFloat(item.price),
                          image: item.image,
                        })}
                        data-testid={`add-item-${item.id}`}
                        className="p-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-20 text-gray-500">
            <p className="text-xl font-bold">Nenhum item encontrado</p>
            <p className="text-sm">Tente ajustar sua busca ou categoria.</p>
          </div>
        )}
      </div>

      {cartTotalItems > 0 && (
        <div className="fixed bottom-6 left-0 right-0 px-4 z-20 md:hidden">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full bg-orange-500 text-white py-4 rounded-2xl shadow-xl shadow-orange-500/30 flex items-center justify-between px-6 font-bold"
          >
            <div className="flex items-center gap-2">
              <span className="bg-white/20 px-2 py-0.5 rounded text-sm">{cartTotalItems}</span>
              <span>Ver Pedido</span>
            </div>
            <span>€ {cart.total().toFixed(2)}</span>
          </button>
        </div>
      )}

      {isCartOpen && (
        <div className="fixed inset-0 z-50">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsCartOpen(false)}></div>
          <div className="fixed right-0 top-0 h-full w-full max-w-md bg-slate-900 shadow-2xl z-50 flex flex-col border-l border-slate-700">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-800/50">
              <div>
                <h2 className="text-2xl font-bold text-white">Seu Pedido</h2>
                <p className="text-gray-500 text-sm">Mesa {cart.tableNumber}</p>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                data-testid="button-close-cart"
                className="p-2 hover:bg-slate-700 rounded-full transition-colors text-gray-400"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {cart.items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-gray-500">
                  <ShoppingCart className="w-16 h-16 mb-4 opacity-50" />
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
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.items.length > 0 && (
              <div className="p-6 border-t border-slate-800 bg-slate-800/50">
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
                  {createOrder.isPending ? 'Enviando...' : 'Fazer Pedido'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Menu;
