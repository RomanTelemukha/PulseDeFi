import { useEffect, useCallback } from 'react';

interface TelegramWebApp {
  ready: () => void;
  expand: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  openLink?: (url: string) => void;
  HapticFeedback?: {
    impactOccurred: (style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
    notificationOccurred: (type: 'error' | 'success' | 'warning') => void;
    selectionChanged: () => void;
  };
  initDataUnsafe?: {
    user?: {
      id: number;
      first_name: string;
      last_name?: string;
      username?: string;
    };
  };
  colorScheme?: 'light' | 'dark';
  platform?: string;
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebApp;
    };
  }
}

export function useTelegram() {
  const tg = typeof window !== 'undefined' ? window.Telegram?.WebApp : undefined;

  useEffect(() => {
    if (!tg) return;
    try {
      tg.ready();
      tg.expand();
      tg.setHeaderColor?.('#090d16');
      tg.setBackgroundColor?.('#090d16');
    } catch {
      // Ignore outside Telegram environment
    }
  }, [tg]);

  const hapticTap = useCallback(
    (style: 'light' | 'medium' | 'heavy' = 'light') => {
      try {
        tg?.HapticFeedback?.impactOccurred(style);
      } catch {
        // no-op in browser
      }
    },
    [tg]
  );

  const hapticSuccess = useCallback(() => {
    try {
      tg?.HapticFeedback?.notificationOccurred('success');
    } catch {
      // no-op
    }
  }, [tg]);

  const openExternal = useCallback(
    (url: string) => {
      hapticTap('light');
      if (tg?.openLink) {
        tg.openLink(url);
      } else {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    },
    [tg, hapticTap]
  );

  return {
    tg,
    isTelegram: Boolean(tg?.platform && tg.platform !== 'unknown'),
    user: tg?.initDataUnsafe?.user ?? null,
    hapticTap,
    hapticSuccess,
    openExternal,
  };
}
