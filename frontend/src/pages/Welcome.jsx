import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UtensilsCrossed, Settings, ChefHat, Wallet, Users, Play } from 'lucide-react';
import { useCart } from '../lib/store';
import { useQuery } from '@tanstack/react-query';
import { Button } from '../components/ui/button';

export default function Welcome() {
  const navigate = useNavigate();
  const setTableNumber = useCart(state => state.setTableNumber);
  const deviceId = useCart(state => state.deviceId);

  const { data: deviceConfig, isLoading: loadingConfig } = useQuery({
    queryKey: [`/api/devices/${deviceId}`],
    enabled: !!deviceId,
    retry: false,
  });

  useEffect(() => {
    if (deviceConfig) {
      if (deviceConfig.deviceType === 'kitchen') {
        navigate('/kitchen');
      } else if (deviceConfig.deviceType === 'cashier') {
        navigate('/cashier');
      }
    }
  }, [deviceConfig, navigate]);

  const handleStart = () => {
    if (deviceConfig?.deviceType === 'table' && deviceConfig.tableNumber) {
      setTableNumber(deviceConfig.tableNumber);
      navigate('/menu');
    } else if (deviceConfig?.deviceType === 'reception') {
      navigate('/reception');
    } else {
      // Demo mode - go directly to menu with table 1
      setTableNumber(1);
      navigate('/menu');
    }
  };

  if (loadingConfig) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 flex items-center justify-center">
        <div className="animate-pulse text-lg">Carregando...</div>
      </div>
    );
  }

  if (!deviceConfig) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=2070&auto=format&fit=crop"
            alt="Restaurant Background"
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/80 to-transparent" />
        </div>

        <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="w-24 h-24 bg-orange-500 rounded-full flex items-center justify-center mb-8 shadow-2xl shadow-orange-500/30"
          >
            <UtensilsCrossed className="w-12 h-12 text-white" />
          </motion.div>

          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-4xl md:text-5xl font-bold text-white mb-4"
          >
            Table Order Direct
          </motion.h1>

          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-lg text-gray-400 mb-6 max-w-md"
          >
            Sistema de Pedidos para Restaurante
          </motion.p>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="bg-slate-800/50 p-4 rounded-lg mb-8 max-w-md"
          >
            <p className="text-sm text-gray-400 mb-2">ID do Dispositivo:</p>
            <code className="text-sm font-mono bg-slate-700 px-3 py-1 rounded text-orange-400" data-testid="text-device-id">
              {deviceId}
            </code>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="grid grid-cols-2 gap-3 w-full max-w-md"
          >
            <Button
              variant="outline"
              className="flex items-center gap-2 h-14 bg-slate-800/50 border-slate-700 text-white hover:bg-slate-700"
              onClick={() => navigate('/admin')}
              data-testid="button-admin"
            >
              <Settings className="h-5 w-5" />
              Admin
            </Button>
            <Button
              variant="outline"
              className="flex items-center gap-2 h-14 bg-slate-800/50 border-slate-700 text-white hover:bg-slate-700"
              onClick={() => navigate('/kitchen')}
              data-testid="button-kitchen"
            >
              <ChefHat className="h-5 w-5" />
              Cozinha
            </Button>
            <Button
              variant="outline"
              className="flex items-center gap-2 h-14 bg-slate-800/50 border-slate-700 text-white hover:bg-slate-700"
              onClick={() => navigate('/cashier')}
              data-testid="button-cashier"
            >
              <Wallet className="h-5 w-5" />
              Caixa
            </Button>
            <Button
              variant="outline"
              className="flex items-center gap-2 h-14 bg-slate-800/50 border-slate-700 text-white hover:bg-slate-700"
              onClick={() => navigate('/reception')}
              data-testid="button-reception"
            >
              <Users className="h-5 w-5" />
              Recepção
            </Button>
          </motion.div>

          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.6, type: 'spring', stiffness: 200 }}
            className="mt-8"
          >
            <button
              onClick={handleStart}
              data-testid="button-start-demo"
              className="px-8 py-4 bg-orange-500 text-white font-bold text-lg rounded-xl shadow-lg shadow-orange-500/30 hover:bg-orange-600 transition-colors"
            >
              Iniciar Demo
            </button>
          </motion.div>
        </div>

        <div className="relative z-10 p-6 text-center text-sm text-gray-500">
          <p>Sistema de Pedidos - Table Order Direct</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=2070&auto=format&fit=crop"
          alt="Restaurant Background"
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/80 to-transparent" />
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <UtensilsCrossed className="w-16 h-16 text-orange-500 mx-auto mb-4" />
        </motion.div>

        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-4xl md:text-5xl font-bold text-white mb-4"
        >
          Bem-vindo
        </motion.h1>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-lg text-gray-400 mb-12 max-w-md"
        >
          {deviceConfig?.deviceType === 'reception'
            ? 'Toque para fazer o check-in'
            : `Mesa ${deviceConfig?.tableNumber || ''} - Toque para ver o cardápio`}
        </motion.p>

        <motion.button
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.4, type: 'spring', stiffness: 200 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleStart}
          data-testid="button-start"
          className="w-40 h-40 rounded-full bg-orange-500 text-white font-bold text-2xl shadow-2xl shadow-orange-500/40 flex flex-col items-center justify-center gap-2 hover:bg-orange-600 transition-colors"
        >
          <Play className="w-12 h-12" />
          <span>Iniciar</span>
        </motion.button>

        {deviceConfig?.deviceType === 'table' && deviceConfig.tableNumber && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-8 text-gray-400"
          >
            Mesa <span className="font-bold text-white text-xl">{deviceConfig.tableNumber}</span>
          </motion.p>
        )}
      </div>

      <div className="relative z-10 p-6 text-center text-sm text-gray-500">
        <p>Toque no botão para começar</p>
      </div>
    </div>
  );
}
