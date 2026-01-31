import { useEffect, useCallback, useRef } from 'react';
import { apiRequest } from '../lib/queryClient';

// Hook to check for restart signals and refresh the page
export function useRestartListener(deviceType = 'all') {
  const lastCheckRef = useRef(null);

  const checkForRestart = useCallback(async () => {
    try {
      const res = await apiRequest('GET', '/api/check-restart');
      const data = await res.json();
      
      if (data.shouldRestart) {
        const deviceTypes = data.deviceTypes || ['all'];
        
        // Check if this device should restart
        if (deviceTypes.includes('all') || deviceTypes.includes(deviceType)) {
          console.log('[RestartListener] Restart signal received, reloading page...');
          
          // Acknowledge the restart
          await apiRequest('POST', '/api/acknowledge-restart', { 
            deviceId: localStorage.getItem('deviceId') || 'unknown',
            deviceType 
          });
          
          // Reload the page
          window.location.reload();
        }
      }
    } catch (error) {
      console.error('[RestartListener] Error checking for restart:', error);
    }
  }, [deviceType]);

  useEffect(() => {
    // Check immediately
    checkForRestart();
    
    // Then check every 10 seconds
    const interval = setInterval(checkForRestart, 10000);
    
    return () => clearInterval(interval);
  }, [checkForRestart]);
}

// Hook for scheduled restart alerts (shows 1 hour before)
export function useScheduledRestartAlerts(onAlert) {
  const checkScheduledRestarts = useCallback(async () => {
    try {
      const res = await apiRequest('GET', '/api/scheduled-restarts');
      const restarts = await res.json();
      
      if (restarts && restarts.length > 0) {
        const now = new Date();
        
        restarts.forEach(restart => {
          const scheduledTime = new Date(restart.scheduledTime);
          const timeDiff = scheduledTime - now;
          const oneHour = 60 * 60 * 1000;
          
          // If restart is within the next hour, show alert
          if (timeDiff > 0 && timeDiff <= oneHour) {
            const minutesUntil = Math.round(timeDiff / 60000);
            onAlert?.({
              type: 'warning',
              title: 'Reinicialização Agendada',
              message: `O sistema será reiniciado em ${minutesUntil} minutos.`,
              scheduledTime: scheduledTime.toLocaleString('pt-BR')
            });
          }
        });
      }
    } catch (error) {
      console.error('[ScheduledRestartAlerts] Error:', error);
    }
  }, [onAlert]);

  useEffect(() => {
    // Check immediately
    checkScheduledRestarts();
    
    // Then check every 5 minutes
    const interval = setInterval(checkScheduledRestarts, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [checkScheduledRestarts]);
}

export default useRestartListener;
