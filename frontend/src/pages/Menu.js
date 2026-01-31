import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, ShoppingCart, ChevronLeft, Sparkles, Plus, Minus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useMenu } from '../hooks/useMenu';
import { useCart } from '../lib/store';
import { useInactivityTimeout } from '../hooks/useInactivityTimeout';
import CartDrawer from '../components/CartDrawer';
import AIChat from '../components/AIChat';

export default function Menu() {
  const { data: menu, isLoading, error } = useMenu();
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAIOpen, setIsAIOpen] = useState(false);
  const cart = useCart();
  const cartTotalItems = cart.items.reduce((acc, item) => acc + item.quantity, 0);
  const tableNumber = cart.tableNumber;

  useInactivityTimeout();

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

  if (isLoading) return <LoadingScreen />;
  if (error) return <ErrorScreen error={error.message} />;

  return (
    <div className="min-h-screen bg-slate-900 pb-24">
      {/* Sticky Header */}
      <div className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-xl border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <Link to="/" className="p-2 hover:bg-slate-800 rounded-full transition-colors text-white">
              <ChevronLeft className="w-6 h-6" />
            </Link>

            <h1 className="text-2xl font-bold text-white">Cardápio</h1>

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-3 bg-orange-500/20 text-orange-500 rounded-xl hover:bg-orange-500 hover:text-white transition-all"
            >
              <ShoppingCart className="w-6 h-6" />
              {cartTotalItems > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-sm">
                  {cartTotalItems}
                </span>
              )}
            </button>
          </div>

          {/* Search Bar */}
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

          {/* Categories Horizontal Scroll */}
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
            {menu?.map(category => (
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

      {/* Menu Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredItems.map(item => (
            <MenuItemCard key={item.id} item={item} />
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-20 text-gray-500">
            <p className="text-xl font-bold">Nenhum item encontrado</p>
            <p className="text-sm">Tente ajustar sua busca ou categoria.</p>
          </div>
        )}
      </div>

      {/* AI Assistant Button */}
      <button
        onClick={() => setIsAIOpen(true)}
        data-testid="open-ai-chat"
        className="fixed bottom-24 right-4 z-20 w-14 h-14 bg-gradient-to-r from-purple-500 to-orange-500 text-white rounded-full shadow-lg shadow-orange-500/30 flex items-center justify-center hover:scale-105 transition-transform"
      >
        <Sparkles className="w-6 h-6" />
      </button>

      {/* Floating Cart Button (Mobile only) */}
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

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      <AIChat isOpen={isAIOpen} onClose={() => setIsAIOpen(false)} tableNumber={tableNumber} />
    </div>
  );
}

function MenuItemCard({ item }) {
  const cart = useCart();
  const itemInCart = cart.items.find(i => i.menuItemId === item.id);

  const handleAddToCart = () => {
    cart.addItem({
      menuItemId: item.id,
      name: item.name,
      price: parseFloat(item.price),
      image: item.image,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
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
              onClick={handleAddToCart}
              data-testid={`add-item-${item.id}`}
              className="p-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
            >
              <Plus className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900">
      <div className="w-16 h-16 border-4 border-orange-500/20 border-t-orange-500 rounded-full animate-spin" />
    </div>
  );
}

function ErrorScreen({ error }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 p-6 text-center">
      <h2 className="text-3xl font-bold text-red-500 mb-2">Oops!</h2>
      <p className="text-gray-400 mb-6">{error}</p>
      <Link to="/">
        <button className="px-6 py-3 bg-orange-500 text-white rounded-xl font-bold">Voltar</button>
      </Link>
    </div>
  );
}
