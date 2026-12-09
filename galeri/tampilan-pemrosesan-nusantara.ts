import { API_BASE } from "@/const";
import { useCallback, useEffect, useState } from "react";

type GalleryUser = {
  id: string;
  email: string;
  name: string;
  role: "admin" | "editor" | "member";
  quota_bytes: string | number;
  used_bytes: string | number;
};

export function useAuth() {
  const [user, setUser] = useState<GalleryUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!API_BASE) {
      setError("URL API GALERI belum dikonfigurasi. Isi secret GALERI_API_URL pada GitHub Actions.");
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const response = await fetch(`${API_BASE}/api/v1/me`, { credentials: "include", cache: "no-store" });
      if (!response.ok) {
        setUser(null);
        return null;
      }
      const data = await response.json();
      const mapped: GalleryUser = { ...data, name: data.display_name || data.email?.split("@")[0] || "Pengguna" };
      setUser(mapped);
      setError(null);
      return mapped;
    } catch {
      setUser(null);
      setError("Tidak dapat terhubung ke server GALERI.");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const logout = useCallback(async () => {
    if (API_BASE) await fetch(`${API_BASE}/api/v1/logout`, { method: "POST", credentials: "include" }).catch(() => undefined);
    setUser(null);
  }, []);

  return { user, loading, error, refresh, logout, isAuthenticated: Boolean(user) };
}
