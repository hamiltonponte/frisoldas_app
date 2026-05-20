import { useEffect, useState, useCallback } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Home, Tag, Paintbrush, ShoppingBag, User, ShoppingCart } from "lucide-react";
import { isClienteCadastrado, getClienteLocal } from "@/lib/clienteStorage";
import { getCarrinhoCount } from "@/lib/carrinho";
import { api } from "@/api/frisoldasApi";
import CadastroModal from "@/components/cadastro/CadastroModal";
import CarrinhoDrawer from "@/components/carrinho/CarrinhoDrawer";
import AvaliacaoObrigatoriaModal from "@/components/avaliacao/AvaliacaoObrigatoriaModal";

const navItems = [
  { path: "/", icon: Home, label: "Início" },
  { path: "/promocoes", icon: Tag, label: "Promoções" },
  { path: "/pintura", icon: Paintbrush, label: "Pintura" },
  { path: "/consultar", icon: ShoppingBag, label: "Consultar" },
  { path: "/minha-conta", icon: User, label: "Minha Conta" },
];

export default function AppLayout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [cadastroOk, setCadastroOk] = useState(() => isClienteCadastrado());
  const [showCarrinho, setShowCarrinho] = useState(false);
  const [carrinhoCount, setCarrinhoCount] = useState(0);
  const [avaliacaoPendente, setAvaliacaoPendente] = useState(null);

  const carregarAvaliacaoPendente = useCallback(async () => {
    const c = getClienteLocal();
    if (!c?.whatsapp) {
      setAvaliacaoPendente(null);
      return;
    }
    try {
      const pend = await api.cliente.avaliacaoPendente(c.whatsapp);
      setAvaliacaoPendente(pend || null);
    } catch {
      setAvaliacaoPendente(null);
    }
  }, []);

  useEffect(() => {
    const sync = () => setCadastroOk(isClienteCadastrado());
    sync();
    window.addEventListener("cliente_updated", sync);
    return () => window.removeEventListener("cliente_updated", sync);
  }, []);

  useEffect(() => {
    if (cadastroOk) carregarAvaliacaoPendente();
  }, [cadastroOk, location.pathname, carregarAvaliacaoPendente]);

  useEffect(() => {
    if (!cadastroOk) return undefined;

    const onVisible = async () => {
      if (document.visibilityState !== "visible") return;
      const c = getClienteLocal();
      const atendimentoId = sessionStorage.getItem("frisoldas_aguarda_avaliacao");
      if (!c?.whatsapp || !atendimentoId) return;
      try {
        await api.cliente.marcarAvaliacaoRetorno(c.whatsapp, atendimentoId);
        sessionStorage.removeItem("frisoldas_aguarda_avaliacao");
        await carregarAvaliacaoPendente();
      } catch {
        /* ignora */
      }
    };

    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [cadastroOk, carregarAvaliacaoPendente]);

  useEffect(() => {
    const token = searchParams.get("avaliar");
    if (token) {
      navigate(`/avaliar/${token}`, { replace: true });
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, navigate, setSearchParams]);

  useEffect(() => {
    const update = () => setCarrinhoCount(getCarrinhoCount());
    update();
    window.addEventListener("carrinho_updated", update);
    return () => window.removeEventListener("carrinho_updated", update);
  }, []);

  const handleCadastroComplete = () => {
    setCadastroOk(true);
  };

  const handleAvaliacaoComplete = () => {
    setAvaliacaoPendente(null);
    window.dispatchEvent(new Event("cliente_updated"));
  };

  const bloqueadoPorAvaliacao = cadastroOk && avaliacaoPendente && location.pathname !== "/avaliar";

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {!cadastroOk && <CadastroModal onComplete={handleCadastroComplete} />}

      {bloqueadoPorAvaliacao && (
        <AvaliacaoObrigatoriaModal atendimento={avaliacaoPendente} onComplete={handleAvaliacaoComplete} />
      )}

      {cadastroOk && !bloqueadoPorAvaliacao && (
        <>
          {carrinhoCount > 0 && (
            <button
              onClick={() => setShowCarrinho(true)}
              className="fixed bottom-24 right-4 z-40 frisoldas-gradient text-white rounded-full w-14 h-14 flex items-center justify-center shadow-xl"
            >
              <ShoppingCart className="w-6 h-6" />
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-black rounded-full w-5 h-5 flex items-center justify-center">
                {carrinhoCount > 9 ? "9+" : carrinhoCount}
              </span>
            </button>
          )}

          {children}

          <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-lg">
            <div className="flex items-center justify-around px-2 py-2 max-w-md mx-auto">
              {navItems.map(({ path, icon: Icon, label }) => {
                const active = location.pathname === path;
                return (
                  <Link
                    key={path}
                    to={path}
                    className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-all ${
                      active ? "text-frisblue" : "text-gray-400 hover:text-frisblue"
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${active ? "stroke-2" : "stroke-1.5"}`} />
                    <span className={`text-[10px] font-medium ${active ? "font-bold" : ""}`}>{label}</span>
                    {active && <div className="w-1 h-1 rounded-full bg-frisblue mt-0.5" />}
                  </Link>
                );
              })}
            </div>
          </nav>

          {showCarrinho && <CarrinhoDrawer onClose={() => setShowCarrinho(false)} />}
        </>
      )}
    </div>
  );
}
