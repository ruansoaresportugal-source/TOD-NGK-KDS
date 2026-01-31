import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, queryClient } from '../lib/queryClient';

export function useOrders(status) {
  const queryKey = status ? [`/api/orders?status=${status}`] : ['/api/orders'];
  return useQuery({ queryKey });
}

export function useCreateOrder() {
  return useMutation({
    mutationFn: async (order) => {
      const res = await apiRequest('POST', '/api/orders', order);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
    },
  });
}

export function useUpdateOrderStatus() {
  return useMutation({
    mutationFn: async ({ id, status }) => {
      const res = await apiRequest('PATCH', `/api/orders/${id}/status`, { status });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
    },
  });
}
