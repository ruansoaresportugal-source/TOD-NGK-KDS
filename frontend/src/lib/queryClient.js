import { QueryClient } from '@tanstack/react-query';

const API_BASE = process.env.REACT_APP_BACKEND_URL || '';

export async function apiRequest(method, url, data) {
  const fullUrl = `${API_BASE}${url}`;
  const res = await fetch(fullUrl, {
    method,
    headers: data ? { 'Content-Type': 'application/json' } : {},
    body: data ? JSON.stringify(data) : undefined,
    credentials: 'include',
  });

  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
  return res;
}

export const getQueryFn = ({ on401 }) => async ({ queryKey }) => {
  const url = `${API_BASE}${queryKey[0]}`;
  const res = await fetch(url, {
    credentials: 'include',
  });

  if (on401 === 'returnNull' && res.status === 401) {
    return null;
  }

  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
  return await res.json();
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: 'throw' }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
