import { useEffect, useCallback } from "react";
import { useLocation } from "react-router-dom";

/**
 * Recarrega dados do catálogo ao entrar na rota e ao voltar para a aba (ex.: após editar no painel).
 */
export function useCatalogRefresh(loadFn, deps = []) {
  const location = useLocation();
  const load = useCallback(loadFn, deps);

  useEffect(() => {
    load();
  }, [location.pathname, load]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [load]);

  return load;
}
