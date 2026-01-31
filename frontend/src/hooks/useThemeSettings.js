import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';

// Hook to load and apply theme settings
export function useThemeSettings() {
  const { data: settings } = useQuery({
    queryKey: ['/api/settings'],
    staleTime: 60000, // Cache for 1 minute
  });

  const [theme, setTheme] = useState({
    restaurantName: 'Restaurante',
    primaryColor: '#f97316',
    secondaryColor: '#ea580c',
    backgroundColor: '#0f172a',
    menuBackgroundColor: '#1e293b',
    cardBackgroundColor: '#334155',
    textColor: '#ffffff',
    accentColor: '#f97316',
    backgroundImage: '',
    backgroundVideo: '',
    backgroundType: 'color',
    logoUrl: '',
    theme: 'warm',
    menuStyle: 'cards',
    enableBlur: true,
    blurIntensity: 10,
    fontFamily: 'Inter',
    borderRadius: 'rounded',
  });

  useEffect(() => {
    if (settings && Array.isArray(settings)) {
      const map = new Map(settings.map((s) => [s.key, s.value]));
      setTheme({
        restaurantName: map.get('restaurantName') || 'Restaurante',
        primaryColor: map.get('primaryColor') || '#f97316',
        secondaryColor: map.get('secondaryColor') || '#ea580c',
        backgroundColor: map.get('backgroundColor') || '#0f172a',
        menuBackgroundColor: map.get('menuBackgroundColor') || '#1e293b',
        cardBackgroundColor: map.get('cardBackgroundColor') || '#334155',
        textColor: map.get('textColor') || '#ffffff',
        accentColor: map.get('accentColor') || '#f97316',
        backgroundImage: map.get('backgroundImage') || '',
        backgroundVideo: map.get('backgroundVideo') || '',
        backgroundType: map.get('backgroundType') || 'color',
        logoUrl: map.get('logoUrl') || '',
        theme: map.get('theme') || 'warm',
        menuStyle: map.get('menuStyle') || 'cards',
        enableBlur: map.get('enableBlur') !== 'false',
        blurIntensity: parseInt(map.get('blurIntensity') || '10'),
        fontFamily: map.get('fontFamily') || 'Inter',
        borderRadius: map.get('borderRadius') || 'rounded',
      });
    }
  }, [settings]);

  // Apply CSS variables when theme changes
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--primary-color', theme.primaryColor);
    root.style.setProperty('--secondary-color', theme.secondaryColor);
    root.style.setProperty('--background-color', theme.backgroundColor);
    root.style.setProperty('--menu-bg-color', theme.menuBackgroundColor);
    root.style.setProperty('--card-bg-color', theme.cardBackgroundColor);
    root.style.setProperty('--text-color', theme.textColor);
    root.style.setProperty('--accent-color', theme.accentColor);
    root.style.setProperty('--blur-intensity', `${theme.blurIntensity}px`);
    root.style.setProperty('--font-family', theme.fontFamily);
    
    // Border radius
    const radiusMap = {
      sharp: '0px',
      rounded: '12px',
      pill: '24px',
    };
    root.style.setProperty('--border-radius', radiusMap[theme.borderRadius] || '12px');
  }, [theme]);

  return theme;
}

// Background component with support for color, image, video
export function ThemeBackground({ children, className = '' }) {
  const theme = useThemeSettings();

  const getBackgroundStyle = () => {
    if (theme.backgroundType === 'image' && theme.backgroundImage) {
      return {
        backgroundImage: `url(${theme.backgroundImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      };
    }
    return {
      backgroundColor: theme.backgroundColor,
    };
  };

  return (
    <div className={`min-h-screen relative ${className}`} style={getBackgroundStyle()}>
      {/* Video background */}
      {theme.backgroundType === 'video' && theme.backgroundVideo && (
        <video
          autoPlay
          loop
          muted
          playsInline
          className="fixed inset-0 w-full h-full object-cover -z-10"
        >
          <source src={theme.backgroundVideo} type="video/mp4" />
        </video>
      )}
      
      {/* Blur overlay */}
      {theme.enableBlur && (theme.backgroundType === 'image' || theme.backgroundType === 'video') && (
        <div 
          className="fixed inset-0 -z-5 backdrop-blur"
          style={{ backdropFilter: `blur(${theme.blurIntensity}px)` }}
        />
      )}
      
      {children}
    </div>
  );
}

export default useThemeSettings;
