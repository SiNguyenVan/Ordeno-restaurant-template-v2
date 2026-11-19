import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getPublicSettings } from '../services/settingService';

const SettingsContext = createContext();

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getPublicSettings();
      if (data && typeof data === 'object') {
        setSettings(data);
      }
    } catch (err) {
      console.warn('Could not fetch public settings from backend:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  // Cập nhật Document Title theo thông tin nhà hàng tải từ General Settings (không fallback)
  useEffect(() => {
    if (settings?.restaurant_name) {
      document.title = settings.slogan
        ? `${settings.restaurant_name} - ${settings.slogan}`
        : settings.restaurant_name;
    }
  }, [settings?.restaurant_name, settings?.slogan]);

  return (
    <SettingsContext.Provider value={{ settings, loading, refreshSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}

export default SettingsContext;
