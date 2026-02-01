import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UtensilsCrossed, Settings, ChefHat, Wallet, Users, Play } from 'lucide-react';
import { useCart } from '../lib/store';
import { useQuery } from '@tanstack/react-query';
import { Button } from '../components/ui/button';
import useThemeSettings from '../hooks/useThemeSettings';

export default function Welcome() {
  const navigate = useNavigate();
  const setTableNumber = useCart(state => state.setTableNumber);
  const deviceId = useCart(state => state.deviceId);
  const theme = useThemeSettings();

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
      setTableNumber(1);
      navigate('/menu');
    }
  };

  // Build background based on theme settings
  const getBackgroundElement = () => {
    if (theme.backgroundType === 'video' && theme.backgroundVideo) {
      return (
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover"
          style={{ opacity: theme.enableBlur ? 0.4 : 0.2 }}
        >
          <source src={theme.backgroundVideo} type="video/mp4" />
        </video>
      );
    }
    
    if (theme.backgroundType === 'image' && theme.backgroundImage) {
      return (
        <img
          src={theme.backgroundImage}
          alt="Background"
          className="w-full h-full object-cover"
          style={{ opacity: theme.enableBlur ? 0.4 : 0.2 }}
        />
      );
    }
    
    // Default image if no custom background
    return (
      <img
        src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=2070&auto=format&fit=crop"
        alt="Restaurant Background"
        className="w-full h-full object-cover opacity-20"
      />
    );
  };

  // Get border radius based on theme
  const getBorderRadius = () => {
    const radiusMap = {
      sharp: '0px',
      rounded: '12px',
      pill: '9999px',
    };
    return radiusMap[theme.borderRadius] || '12px';
  };

  if (loadingConfig) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: theme.backgroundColor }}
      >
        <div className="animate-pulse text-lg" style={{ color: theme.textColor }}>Carregando...</div>
      </div>
    );
  }

  // Demo/Config screen (no device configured)
  if (!deviceConfig) {
    return (
      <div 
        className="min-h-screen flex flex-col relative overflow-hidden"
        style={{ backgroundColor: theme.backgroundColor }}
      >
        {/* Background Layer */}
        <div className="absolute inset-0 z-0">
          {getBackgroundElement()}
          {/* Gradient overlay with theme color */}
          <div 
            className="absolute inset-0"
            style={{
              background: `linear-gradient(to top, ${theme.backgroundColor}, ${theme.backgroundColor}cc, transparent)`,
            }}
          />
          {/* Blur overlay if enabled */}
          {theme.enableBlur && theme.backgroundType !== 'color' && (
            <div 
              className="absolute inset-0"
              style={{ backdropFilter: `blur(${theme.blurIntensity}px)` }}
            />
          )}
        </div>

        <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 text-center">
          {/* Logo */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="w-24 h-24 rounded-full flex items-center justify-center mb-8 shadow-2xl"
            style={{ 
              backgroundColor: theme.primaryColor,
              boxShadow: `0 25px 50px -12px ${theme.primaryColor}4d`,
              borderRadius: theme.borderRadius === 'sharp' ? '12px' : '9999px'
            }}
          >
            {theme.logoUrl ? (
              <img src={theme.logoUrl} alt="Logo" className="w-16 h-16 object-contain" />
            ) : (
              <UtensilsCrossed className="w-12 h-12 text-white" />
            )}
          </motion.div>

          {/* Restaurant Name */}
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-4xl md:text-5xl font-bold mb-4"
            style={{ color: theme.textColor, fontFamily: theme.fontFamily }}
          >
            {theme.restaurantName || 'Table Order Direct'}
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-lg mb-6 max-w-md"
            style={{ color: `${theme.textColor}99`, fontFamily: theme.fontFamily }}
          >
            Sistema de Pedidos para Restaurante
          </motion.p>

          {/* Device ID Box */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="p-4 mb-8 max-w-md"
            style={{ 
              backgroundColor: `${theme.cardBackgroundColor}80`,
              borderRadius: getBorderRadius()
            }}
          >
            <p className="text-sm mb-2" style={{ color: `${theme.textColor}99` }}>ID do Dispositivo:</p>
            <code 
              className="text-sm font-mono px-3 py-1 rounded"
              style={{ backgroundColor: theme.menuBackgroundColor, color: theme.primaryColor }}
              data-testid="text-device-id"
            >
              {deviceId}
            </code>
          </motion.div>

          {/* Navigation Buttons */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="grid grid-cols-2 gap-3 w-full max-w-md"
          >
            {[
              { path: '/admin', icon: Settings, label: 'Admin', testId: 'button-admin' },
              { path: '/kitchen', icon: ChefHat, label: 'Cozinha', testId: 'button-kitchen' },
              { path: '/cashier', icon: Wallet, label: 'Caixa', testId: 'button-cashier' },
              { path: '/reception', icon: Users, label: 'Recepção', testId: 'button-reception' },
            ].map((item) => (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                data-testid={item.testId}
                className="flex items-center justify-center gap-2 h-14 border transition-all hover:scale-105"
                style={{
                  backgroundColor: `${theme.cardBackgroundColor}80`,
                  borderColor: `${theme.textColor}33`,
                  color: theme.textColor,
                  borderRadius: getBorderRadius(),
                  fontFamily: theme.fontFamily,
                }}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </button>
            ))}
          </motion.div>

          {/* Start Demo Button */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.6, type: 'spring', stiffness: 200 }}
            className="mt-8"
          >
            <button
              onClick={handleStart}
              data-testid="button-start-demo"
              className="px-8 py-4 text-white font-bold text-lg shadow-lg transition-all hover:scale-105"
              style={{
                backgroundColor: theme.primaryColor,
                boxShadow: `0 10px 40px -10px ${theme.primaryColor}80`,
                borderRadius: getBorderRadius(),
                fontFamily: theme.fontFamily,
              }}
            >
              Iniciar Demo
            </button>
          </motion.div>
        </div>

        {/* Footer */}
        <div className="relative z-10 p-6 text-center text-sm" style={{ color: `${theme.textColor}66` }}>
          <p>{theme.restaurantName || 'Table Order Direct'} - Sistema de Pedidos</p>
        </div>
      </div>
    );
  }

  // Customer/Table screen (device configured)
  return (
    <div 
      className="min-h-screen flex flex-col relative overflow-hidden"
      style={{ backgroundColor: theme.backgroundColor }}
    >
      {/* Background Layer */}
      <div className="absolute inset-0 z-0">
        {getBackgroundElement()}
        <div 
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to top, ${theme.backgroundColor}, ${theme.backgroundColor}cc, transparent)`,
          }}
        />
        {theme.enableBlur && theme.backgroundType !== 'color' && (
          <div 
            className="absolute inset-0"
            style={{ backdropFilter: `blur(${theme.blurIntensity}px)` }}
          />
        )}
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-6 text-center">
        {/* Logo */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          {theme.logoUrl ? (
            <img src={theme.logoUrl} alt="Logo" className="w-20 h-20 object-contain mx-auto mb-4" />
          ) : (
            <UtensilsCrossed className="w-16 h-16 mx-auto mb-4" style={{ color: theme.primaryColor }} />
          )}
        </motion.div>

        {/* Welcome Title */}
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-4xl md:text-5xl font-bold mb-4"
          style={{ color: theme.textColor, fontFamily: theme.fontFamily }}
        >
          Bem-vindo
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-lg mb-12 max-w-md"
          style={{ color: `${theme.textColor}99`, fontFamily: theme.fontFamily }}
        >
          {deviceConfig?.deviceType === 'reception'
            ? 'Toque para fazer o check-in'
            : `Mesa ${deviceConfig?.tableNumber || ''} - Toque para ver o cardápio`}
        </motion.p>

        {/* Start Button */}
        <motion.button
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.4, type: 'spring', stiffness: 200 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleStart}
          data-testid="button-start"
          className="w-40 h-40 text-white font-bold text-2xl shadow-2xl flex flex-col items-center justify-center gap-2 transition-colors"
          style={{ 
            backgroundColor: theme.primaryColor,
            boxShadow: `0 25px 50px -12px ${theme.primaryColor}66`,
            borderRadius: theme.borderRadius === 'sharp' ? '24px' : '9999px',
          }}
        >
          <Play className="w-12 h-12" />
          <span style={{ fontFamily: theme.fontFamily }}>Iniciar</span>
        </motion.button>

        {/* Table Number */}
        {deviceConfig?.deviceType === 'table' && deviceConfig.tableNumber && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-8"
            style={{ color: `${theme.textColor}99`, fontFamily: theme.fontFamily }}
          >
            Mesa <span className="font-bold text-xl" style={{ color: theme.textColor }}>{deviceConfig.tableNumber}</span>
          </motion.p>
        )}
      </div>

      {/* Footer */}
      <div className="relative z-10 p-6 text-center text-sm" style={{ color: `${theme.textColor}66` }}>
        <p>Toque no botão para começar</p>
      </div>
    </div>
  );
}
