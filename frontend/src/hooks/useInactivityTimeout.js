import { useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

export function useInactivityTimeout(timeout = 600000) { // 10 minutes default
  const navigate = useNavigate();

  const resetTimer = useCallback(() => {
    window.lastActivity = Date.now();
  }, []);

  useEffect(() => {
    window.lastActivity = Date.now();

    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach(event => window.addEventListener(event, resetTimer));

    const interval = setInterval(() => {
      if (Date.now() - window.lastActivity > timeout) {
        navigate('/');
      }
    }, 30000); // Check every 30 seconds

    return () => {
      events.forEach(event => window.removeEventListener(event, resetTimer));
      clearInterval(interval);
    };
  }, [navigate, resetTimer, timeout]);
}
