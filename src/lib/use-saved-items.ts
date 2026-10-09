"use client";

import * as React from "react";

export interface SavedItem {
  type: "report" | "guide";
  id: string; // report ID or service slug
  title?: string | null;
  titleBn?: string | null;
  titleEn?: string | null;
  subtitle?: string | null;
  subtitleBn?: string | null;
  subtitleEn?: string | null;
  url: string;
  serviceSlug?: string | null;
  locationLabel?: string | null;
  savedAt: string;
}

const STORAGE_KEY = "jhamela_saved_items_v1";

export function useSavedItems() {
  const [savedItems, setSavedItems] = React.useState<SavedItem[]>([]);
  const [isLoaded, setIsLoaded] = React.useState(false);

  // Load from localStorage on mount
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setSavedItems(parsed);
        }
      }
    } catch {}
    setIsLoaded(true);
  }, []);

  const saveItem = React.useCallback((item: Omit<SavedItem, "savedAt">) => {
    setSavedItems((prev) => {
      const filtered = prev.filter((i) => !(i.type === item.type && i.id === item.id));
      const next = [{ ...item, savedAt: new Date().toISOString() }, ...filtered];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const removeItem = React.useCallback((type: "report" | "guide", id: string) => {
    setSavedItems((prev) => {
      const next = prev.filter((i) => !(i.type === type && i.id === id));
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const isSaved = React.useCallback(
    (type: "report" | "guide", id: string) => {
      return savedItems.some((i) => i.type === type && i.id === id);
    },
    [savedItems]
  );

  const toggleSave = React.useCallback(
    (item: Omit<SavedItem, "savedAt">) => {
      if (isSaved(item.type, item.id)) {
        removeItem(item.type, item.id);
        return false;
      } else {
        saveItem(item);
        return true;
      }
    },
    [isSaved, removeItem, saveItem]
  );

  return {
    savedItems,
    isLoaded,
    saveItem,
    removeItem,
    isSaved,
    toggleSave,
  };
}
