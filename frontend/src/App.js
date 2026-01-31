import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';
import { Toaster } from './components/ui/toaster';
import { TooltipProvider } from './components/ui/tooltip';
import { useToast } from './hooks/use-toast';
import { useRestartListener, useScheduledRestartAlerts } from './hooks/useRestartListener';

import Welcome from './pages/Welcome';
import Menu from './pages/Menu';
import OrderSuccess from './pages/OrderSuccess';
import Kitchen from './pages/Kitchen';
import Cashier from './pages/Cashier';
import Admin from './pages/Admin';
import Reception from './pages/Reception';
import NotFound from './pages/NotFound';

// Component to handle restart listening based on current page
function RestartHandler() {
  const location = useLocation();
  const { toast } = useToast();
  
  // Determine device type based on current route
  const getDeviceType = () => {
    if (location.pathname.includes('/kitchen')) return 'kitchen';
    if (location.pathname.includes('/cashier')) return 'cashier';
    if (location.pathname.includes('/reception')) return 'reception';
    if (location.pathname.includes('/menu')) return 'table';
    return 'all';
  };
  
  // Use restart listener
  useRestartListener(getDeviceType());
  
  // Use scheduled restart alerts
  useScheduledRestartAlerts((alert) => {
    toast({
      title: alert.title,
      description: alert.message,
      variant: alert.type === 'warning' ? 'default' : 'destructive',
    });
  });
  
  return null;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BrowserRouter>
          <RestartHandler />
          <Toaster />
          <Routes>
            <Route path="/" element={<Welcome />} />
            <Route path="/menu" element={<Menu />} />
            <Route path="/order-success" element={<OrderSuccess />} />
            <Route path="/kitchen" element={<Kitchen />} />
            <Route path="/cashier" element={<Cashier />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/reception" element={<Reception />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
