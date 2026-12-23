import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { api } from "../lib/api";
import { useAuth } from "./AuthContext";

const LOCAL_FAVORITES_KEY = "eq_favorites";

function readLocalFavorites(): string[] {
  try {
    const raw = localStorage.getItem(LOCAL_FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function writeLocalFavorites(ids: string[]) {
  try {
    localStorage.setItem(LOCAL_FAVORITES_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

interface FavoritesContextValue {
  favorites: string[];
  loading: boolean;
  isFavorite: (productId: string) => boolean;
  toggleFavorite: (productId: string) => Promise<void>;
  addFavorite: (productId: string) => Promise<void>;
  removeFavorite: (productId: string) => Promise<void>;
}

const FavoritesContext = createContext<FavoritesContextValue | undefined>(undefined);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, user } = useAuth();
  const [favorites, setFavorites] = useState<string[]>(() => readLocalFavorites());
  const [loading, setLoading] = useState(false);

  // Sync with backend when user authenticates, or fall back to localStorage for guests
  useEffect(() => {
    let cancelled = false;

    async function syncFavorites() {
      if (!isAuthenticated || !user) {
        setFavorites(readLocalFavorites());
        return;
      }

      setLoading(true);
      try {
        const localIds = readLocalFavorites();
        const res = await api.get<{ ids: string[] }>("/favoritos");
        const serverIds = Array.isArray(res.ids) ? res.ids : [];

        // Push any guest favorites that aren't in the DB yet
        const toUpload = localIds.filter((id) => !serverIds.includes(id));
        if (toUpload.length > 0) {
          await Promise.allSettled(
            toUpload.map((id) => api.post(`/favoritos/${id}`, {}))
          );
        }

        const merged = Array.from(new Set([...serverIds, ...toUpload]));
        if (!cancelled) {
          setFavorites(merged);
          writeLocalFavorites([]);
        }
      } catch {
        // If backend is unreachable, keep local favorites
        if (!cancelled) {
          setFavorites(readLocalFavorites());
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    syncFavorites();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, user?.id]);

  const isFavorite = useCallback(
    (productId: string) => favorites.includes(productId),
    [favorites]
  );

  const addFavorite = useCallback(
    async (productId: string) => {
      setFavorites((prev) => {
        if (prev.includes(productId)) return prev;
        const next = [productId, ...prev];
        if (!isAuthenticated) writeLocalFavorites(next);
        return next;
      });

      if (isAuthenticated) {
        try {
          await api.post(`/favoritos/${productId}`, {});
        } catch {
          // keep optimistic state or revert if needed
        }
      }
    },
    [isAuthenticated]
  );

  const removeFavorite = useCallback(
    async (productId: string) => {
      setFavorites((prev) => {
        const next = prev.filter((id) => id !== productId);
        if (!isAuthenticated) writeLocalFavorites(next);
        return next;
      });

      if (isAuthenticated) {
        try {
          await api.delete(`/favoritos/${productId}`);
        } catch {
          // ignore
        }
      }
    },
    [isAuthenticated]
  );

  const toggleFavorite = useCallback(
    async (productId: string) => {
      if (favorites.includes(productId)) {
        await removeFavorite(productId);
      } else {
        await addFavorite(productId);
      }
    },
    [favorites, addFavorite, removeFavorite]
  );

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        loading,
        isFavorite,
        toggleFavorite,
        addFavorite,
        removeFavorite,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) {
    throw new Error("useFavorites must be used within a FavoritesProvider");
  }
  return ctx;
}
