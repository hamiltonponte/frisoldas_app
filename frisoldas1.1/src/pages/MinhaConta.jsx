import { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import { api } from "@/api/frisoldasApi";
import AppLayout from "@/components/layout/AppLayout";
import FrisHeader from "@/components/shared/FrisHeader";
import PedidoDetalheModal from "@/components/perfil/PedidoDetalheModal";
import { getClienteLocal, saveClienteLocal } from "@/lib/clienteStorage";
import {
  User,
  Mail,
  Car,
  MapPin,
  ClipboardList,
  Calendar,
  ChevronRight,
  MessageCircle,
} from "lucide-react";

const statusConfig = {
  pendente: { label: "Aguardando", color: "bg-yellow-100 text-yellow-700" },
  em_andamento: { label: "Em andamento", color: "bg-blue-100 text-blue-700" },
  aguardando_avaliacao: { label: "Finalizando", color: "bg-purple-100 text-purple-700" },
  avaliacao_pendente: { label: "Avaliar", color: "bg-orange-100 text-orange-700" },
  visualizado: { label: "Visualizado", color: "bg-blue-100 text-blue-700" },
  respondido: { label: "Respondido", color: "bg-green-100 text-green-700" },
  concluido: { label: "Concluído", color: "bg-gray-100 text-gray-600" },
};

function formatDataHora(iso) {
  if (!iso) return { data: "—", hora: "—" };
  const d = new Date(iso);
  return {
    data: d.toLocaleDateString("pt-BR"),
    hora: d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
  };
}

export default function MinhaConta() {
  const [cliente, setCliente] = useState(null);
  const [editando, setEditando] = useState(false);
  const [form, setForm] = useState({
    nome: "",
    email: "",
    whatsapp: "",
    endereco: "",
    veiculo: "",
  });
  const [salvando, setSalvando] = useState(false);
  const [atendimentos, setAtendimentos] = useState([]);
  const [carregandoHist, setCarregandoHist] = useState(false);
  const [filtroData, setFiltroData] = useState("");
  const [pedidoSelecionado, setPedidoSelecionado] = useState(null);

  const carregarCliente = useCallback(() => {
    const c = getClienteLocal();
    setCliente(c);
    if (c) {
      setForm({
        nome: c.nome || "",
        email: c.email || "",
        whatsapp: c.whatsapp || "",
        endereco: c.endereco || "",
        veiculo: c.veiculo || "",
      });
    }
  }, []);

  const carregarHistorico = useCallback(async () => {
    const c = getClienteLocal();
    if (!c?.whatsapp) return;
    setCarregandoHist(true);
    try {
      const rows = await api.cliente.listAtendimentos(c.whatsapp);
      setAtendimentos(rows || []);
    } catch {
      setAtendimentos([]);
    } finally {
      setCarregandoHist(false);
    }
  }, []);

  useEffect(() => {
    carregarCliente();
    carregarHistorico();
    const onUpdate = () => {
      carregarCliente();
      carregarHistorico();
    };
    window.addEventListener("cliente_updated", onUpdate);
    return () => window.removeEventListener("cliente_updated", onUpdate);
  }, [carregarCliente, carregarHistorico]);

  const historicoFiltrado = useMemo(() => {
    if (!filtroData) return atendimentos;
    return atendimentos.filter((a) => {
      if (!a.created_date) return false;
      return a.created_date.slice(0, 10) === filtroData;
    });
  }, [atendimentos, filtroData]);

  const handleSalvar = async () => {
    if (!form.nome?.trim() || !form.whatsapp?.trim()) return;
    setSalvando(true);
    const payload = {
      nome: form.nome.trim(),
      email: form.email?.trim() || "",
      whatsapp: form.whatsapp.trim(),
      endereco: form.endereco?.trim() || "",
      veiculo: form.veiculo?.trim() || "",
    };
    saveClienteLocal(payload);
    try {
      await api.entities.Cliente.create(payload);
    } catch {
      /* mantém local */
    }
    setSalvando(false);
    setEditando(false);
    carregarHistorico();
  };

  if (!cliente) {
    return (
      <AppLayout>
        <FrisHeader title="Minha Conta" subtitle="Seu perfil e histórico" />
        <div className="px-4 py-10 text-center max-w-md mx-auto">
          <User className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600 text-sm mb-4">
            Complete o cadastro inicial para acessar seu perfil e ver consultas anteriores.
          </p>
          <Link
            to="/"
            className="inline-block frisoldas-gradient text-white font-bold px-6 py-3 rounded-2xl text-sm"
          >
            Voltar ao início
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <FrisHeader
        title="Minha Conta"
        subtitle={`Olá, ${cliente.nome?.split(" ")[0] || "Cliente"}!`}
      />

      <div className="px-4 py-5 space-y-4 max-w-lg mx-auto">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                    <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 rounded-2xl frisoldas-gradient flex items-center justify-center">
              <span className="text-white font-black text-xl">{(cliente.nome || "C").charAt(0).toUpperCase()}</span>
            </div>
            <div>
              <p className="font-bold text-gray-800">{cliente.nome}</p>
              <p className="text-xs text-gray-500">{cliente.whatsapp}</p>
            </div>
          </div>
          {editando ? (
            <div className="space-y-3">
              <input type="text" placeholder="Nome *" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
              <input type="email" placeholder="E-mail" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
              <input type="tel" placeholder="WhatsApp *" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
              <input type="text" placeholder="Endereço (entregas)" value={form.endereco} onChange={(e) => setForm({ ...form, endereco: e.target.value })} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
              <input type="text" placeholder="Veículo" value={form.veiculo} onChange={(e) => setForm({ ...form, veiculo: e.target.value })} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                            <div className="flex gap-2">
                <button type="button" onClick={() => setEditando(false)} className="flex-1 border border-gray-200 text-gray-600 font-semibold py-2.5 rounded-xl text-sm">Cancelar</button>
                <button type="button" disabled={salvando} onClick={handleSalvar} className="flex-1 frisoldas-gradient text-white font-bold py-2.5 rounded-xl text-sm">{salvando ? "Salvando..." : "Salvar"}</button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {form.email && <p className="flex items-center gap-2 text-sm text-gray-600"><Mail className="w-4 h-4 text-frisblue" />{form.email}</p>}
              {form.endereco ? <p className="flex items-center gap-2 text-sm text-gray-600"><MapPin className="w-4 h-4 text-frisblue" />{form.endereco}</p> : <p className="text-xs text-gray-400">Adicione seu endereço em Editar perfil</p>}
              {form.veiculo && <p className="flex items-center gap-2 text-sm text-gray-600"><Car className="w-4 h-4 text-frisblue" />{form.veiculo}</p>}
              <button type="button" onClick={() => setEditando(true)} className="w-full border border-frisblue text-frisblue font-semibold py-2.5 rounded-xl text-sm mt-2">Editar perfil</button>
            </div>
          )}
        </div>

        <div>
          <h2 className="font-bold text-gray-800 text-base flex items-center gap-2 mb-3">
            <ClipboardList className="w-4 h-4 text-frisblue" />
            Consultas e compras
          </h2>
          <label className="flex items-center gap-2 text-xs text-gray-600 mb-3 flex-wrap">
            <Calendar className="w-4 h-4 text-frisblue" />
            Filtrar por data
            <input
              type="date"
              value={filtroData}
              onChange={(e) => setFiltroData(e.target.value)}
              className="ml-auto border border-gray-200 rounded-lg px-2 py-1.5 text-xs"
            />
          </label>
          {filtroData && (
            <button type="button" onClick={() => setFiltroData("")} className="text-xs text-frisblue font-semibold mb-2">
              Limpar filtro
            </button>
          )}

          {carregandoHist ? (
            <div className="flex justify-center py-8">
              <div className="w-8 h-8 border-4 border-frisblue/30 border-t-frisblue rounded-full animate-spin" />
            </div>
          ) : historicoFiltrado.length === 0 ? (
                        <div className="bg-gray-50 rounded-2xl p-6 text-center">
              <MessageCircle className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500 text-sm">Nenhum pedido nesta data</p>
            </div>
          ) : (
            <div className="space-y-2">
              {historicoFiltrado.map((a) => {
                const conf = statusConfig[a.status] || statusConfig.pendente;
                const { data, hora } = formatDataHora(a.created_date);
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setPedidoSelecionado(a)}
                    className="w-full bg-white rounded-2xl border border-gray-100 shadow-sm p-3.5 text-left hover:border-frisblue/40"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-xs text-gray-800">
                          {a.tipo === "compra" ? "Compra" : "Orçamento"} · {a.vendedor_nome}
                        </p>
                        <p className="text-[10px] text-gray-500">{data} às {hora}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    </div>
                    <span className={`inline-block mt-2 text-[10px] font-semibold px-2 py-0.5 rounded-full ${conf.color}`}>
                      {conf.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {pedidoSelecionado && (
        <PedidoDetalheModal
          pedido={pedidoSelecionado}
          clienteWhatsapp={cliente?.whatsapp}
          onClose={() => setPedidoSelecionado(null)}
        />
      )}
    </AppLayout>
  );
}
