import { useCallback } from 'react';
import { toolsAPI } from '../services/api';

const LOCAL_RECENT_KEY = 'uh_recent_tools';

export function getLocalRecentTools() {
  try {
    const raw = localStorage.getItem(LOCAL_RECENT_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function useToolUsage() {
  const trackUsage = useCallback(async (toolSlug, options = {}) => {
    try {
      const existing = getLocalRecentTools().filter((item) => item.slug !== toolSlug);
      existing.unshift({ slug: toolSlug, usedAt: new Date().toISOString() });
      localStorage.setItem(LOCAL_RECENT_KEY, JSON.stringify(existing.slice(0, 12)));
    } catch {
      // Ignore storage quota issues
    }

    try {
      await toolsAPI.logUsage({
        toolSlug,
        processingMode: options.processingMode || 'client',
        fileCount: options.fileCount || 0,
        inputSizeBytes: options.inputSizeBytes || 0,
      });
    } catch {
      // Usage tracking is non-blocking if backend is offline
    }
  }, []);

  return { trackUsage };
}
