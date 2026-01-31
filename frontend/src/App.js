import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './lib/queryClient';
import { Toaster } from './components/ui/toaster';
import { TooltipProvider } from './components/ui/tooltip';

import Welcome from './pages/Welcome';
import Menu from './pages/Menu';
import OrderSuccess from './pages/OrderSuccess';
import Kitchen from './pages/Kitchen';
import Cashier from './pages/Cashier';
import Admin from './pages/Admin';
import Reception from './pages/Reception';
import NotFound from './pages/NotFound';

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BrowserRouter>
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
