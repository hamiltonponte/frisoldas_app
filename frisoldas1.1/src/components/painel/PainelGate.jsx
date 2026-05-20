import { useState, useEffect, useCallback } from "react";
import { api, getAdminToken } from "@/api/frisoldasApi";
import { LogOut } from "lucide-react";

export default function PainelGate({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const verify = useCallback(() => {
    if (!getAdminToken()) {
      setChecking(false);
      return;
    }
    api.admin
      .me()
      .then((u) => {
        if (u.role !== "admin") throw new Error();
        setUser(u);
      })
      .catch(() => api.admin.logout())
      .finally(() => setChecking(false));
  }, []);

  useEffect(() => {
    verify();
  }, [verify]);

  useEffect(() => {
    const onRefresh = () => verify();
    window.addEventListener("painel-user-updated", onRefresh);
    return () => window.removeEventListener("painel-user-updated", onRefresh);
  }, [verify]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      const u = await api.admin.login(loginForm.username, loginForm.password);
      setUser(u);
    } catch (err) {
      const msg = err.message || "";
      if (msg === "Not Found" || err.status === 404) {
        setLoginError("API não encontrada. Pare o servidor antigo e rode: npm run dev (na pasta frisoldas1.1)");
      } else {
        setLoginError(msg || "Usuário ou senha inválidos");
      }
    } finally {
      setLoginLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="w-10 h-10 border-4 border-frisblue/30 border-t-frisblue rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen frisoldas-gradient flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-8">
          <img src="https://www.frisoldas.com.br/wp-content/uploads/2025/06/NOVA-LOGO-SEM-FUNDO-1.png.webp" alt="Frisoldas" className="h-12 mx-auto mb-6 object-contain" />
          <h1 className="text-xl font-black text-gray-800 text-center mb-1">Painel Administrativo</h1>
          <p className="text-[11px] text-gray-500 text-center mb-2">
            Acesso padrão: usuário <strong>admin</strong> · senha <strong>admin123</strong>
          </p>
          <form onSubmit={handleLogin} className="space-y-3 mt-2">
            <input type="text" required placeholder="Usuário" value={loginForm.username} onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm" />
            <input type="password" required placeholder="Senha" value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm" />
            {loginError && <p className="text-red-500 text-xs text-center">{loginError}</p>}
            <button type="submit" disabled={loginLoading} className="w-full frisoldas-gradient text-white font-bold py-3.5 rounded-2xl">{loginLoading ? "Entrando..." : "Entrar"}</button>
          </form>
          <a href="/" className="block text-center text-xs text-gray-400 mt-4">← Voltar ao app</a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div>
          <p className="text-xs text-gray-400">Painel Frisoldas</p>
          <p className="font-bold text-gray-800 text-sm">{user.full_name || user.username}</p>
          <p className="text-[10px] text-gray-400">@{user.username || user.email}</p>
        </div>
        <button type="button" onClick={() => { api.admin.logout(); setUser(null); }} className="flex items-center gap-1 text-sm text-red-500 font-semibold">
          <LogOut className="w-4 h-4" /> Sair
        </button>
      </header>
      {children}
    </div>
  );
}
