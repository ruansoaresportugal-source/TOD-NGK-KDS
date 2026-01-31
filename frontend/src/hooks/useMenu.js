import { useQuery } from '@tanstack/react-query';

export function useMenu() {
  return useQuery({
    queryKey: ['/api/menu'],
  });
}
