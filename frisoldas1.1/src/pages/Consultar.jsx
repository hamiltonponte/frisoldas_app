import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/api/frisoldasApi";
import AppLayout from "@/components/layout/AppLayout";
import FrisHeader from "@/components/shared/FrisHeader";
import ConsultaVeiculoModal from "@/components/consultar/ConsultaVeiculoModal";
import ConsultaAvisoModal from "@/components/consultar/ConsultaAvisoModal";
import { Star, Clock, MessageCircle } from "lucide-react";
import { getClienteLocal } from "@/lib/clienteStorage";
import { useCatalogRefresh } from "@/lib/useCatalogRefresh";

const AGUARDA_AVALIACAO_KEY = "frisoldas_aguarda_avaliacao";

function buildWhatsAppConsultaSimples({ cliente, veiculo, vendedorNome }) {
  return (
    `Olá! Sou *${cliente.nome}* (Frisoldas App)\n\n` +
    `🚗 *Veículo:* ${veiculo.modelo}\n` +
    `⚙️ *Motorização:* ${veiculo.motorizacao}\n` +
    `📅 *Ano:* ${veiculo.ano}\n\n` +
    `Preciso de peças para este carro. Você pode me ajudar?\n\n` +
    `📱 *Meu WhatsApp:* ${cliente.whatsapp || cliente.telefone}\n` +
    `_Consultor: ${vendedorNome}_`
  );
}

function VendedorCard({ vendedor, dispon, onSelect }) {
  const stars = Math.round(vendedor.avaliacao || 5);
  const tempoStr =
    vendedor.tempo_medio_resposta && vendedor.tempo_medio_resposta > 0
      ? vendedor.tempo_medio_resposta < 60
        ? `~${Math.round(vendedor.tempo_medio_resposta)}min`
        : `~${Math.round(vendedor.tempo_medio_resposta / 60)}h`
      : "Novo";

  return (
    <button
      type="button"
      onClick={() => onSelect(vendedor)}
      className="w-full bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center gap-3 text-left hover:shadow-md hover:border-frisblue/30 transition-all active:scale-98"
    >
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-frisblue to-blue-400 flex items-center justify-center flex-shrink-0 overflow-hidden">
        {vendedor.foto_url ? (
          <img src={vendedor.foto_url} alt={vendedor.nome} className="w-full h-full object-cover" />
        ) : (
          <span className="text-white font-black text-xl">{vendedor.nome?.charAt(0)}</span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-gray-800 text-sm truncate">{vendedor.nome}</p>
        <div className="flex items-center gap-0.5 mt-1">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`w-3 h-3 ${i < stars ? "text-yellow-400 fill-yellow-400" : "text-gray-200"}`}
            />
          ))}
          <span className="text-[10px] text-gray-400 ml-1">
            ({Number(vendedor.avaliacao || 5).toFixed(1)})
          </span>
        </div>
      </div>
      <div className="flex-shrink-0 text-right">
        {dispon?.em_atendimento ? (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full mb-1 bg-orange-100 text-orange-700 block">
            Em atendimento
          </span>
        ) : (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full mb-1 bg-green-100 text-green-700 block">
            Disponível
          </span>
        )}
        {(dispon?.fila ?? 0) > 0 && (
          <span className="text-[10px] text-gray-500 block">{dispon.fila} na fila</span>
        )}
        <div className="flex items-center gap-1 text-[10px] text-gray-500 justify-end">
          <Clock className="w-3 h-3" />
          {tempoStr}
        </div>
      </div>
    </button>
  );
}

export default function Consultar() {
  const navigate = useNavigate();
  const clienteLocal = getClienteLocal();
  const [showVeiculoModal, setShowVeiculoModal] = useState(true);
  const [veiculo, setVeiculo] = useState(null);
  const [vendedores, setVendedores] = useState([]);
  const [disponMap, setDisponMap] = useState({});
  const [vendedorSelecionado, setVendedorSelecionado] = useState(null);
  const [showAvisoModal, setShowAvisoModal] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const cliente = {
    nome: clienteLocal?.nome || "",
    email: clienteLocal?.email || "",
    whatsapp: clienteLocal?.whatsapp || clienteLocal?.telefone || "",
    telefone: clienteLocal?.whatsapp || clienteLocal?.telefone || "",
  };

  const carregarVendedores = useCallback(() => {
    api.entities.Vendedor.list("atendimentos_pendentes", 50)
      .then((vs) => {
        const sorted = [...vs].sort((a, b) => {
          const ta = a.tempo_medio_resposta || 9999;
          const tb = b.tempo_medio_resposta || 9999;
          if (ta !== tb) return ta - tb;
          return (b.avaliacao || 5) - (a.avaliacao || 5);
        });
        setVendedores(sorted);
      })
      .catch(() => setVendedores([]));
    api.vendedores.disponibilidade().then(setDisponMap).catch(() => setDisponMap({}));
  }, []);

  useEffect(() => {
    if (veiculo) carregarVendedores();
  }, [veiculo, carregarVendedores]);

  useCatalogRefresh(() => {
    if (veiculo) carregarVendedores();
  }, [veiculo, carregarVendedores]);

  const handleVeiculoConsultar = (dadosVeiculo) => {
    setVeiculo(dadosVeiculo);
    setShowVeiculoModal(false);
  };

  const handleSelectVendedor = (v) => {
    setVendedorSelecionado(v);
    setShowAvisoModal(true);
  };

  const handleContinuarAviso = async () => {
    if (!vendedorSelecionado || !veiculo) return;
    setEnviando(true);
    setShowAvisoModal(false);

    const waMsg = buildWhatsAppConsultaSimples({
      cliente,
      veiculo,
      vendedorNome: vendedorSelecionado.nome,
    });

    try {
      const atendimento = await api.entities.Atendimento.create({
        cliente_nome: cliente.nome,
        cliente_telefone: cliente.whatsapp,
        cliente_email: cliente.email,
        vendedor_id: vendedorSelecionado.id,
        vendedor_nome: vendedorSelecionado.nome,
        tipo: "consulta",
        status: "em_andamento",
        veiculo_modelo: veiculo.modelo,
        veiculo_motorizacao: veiculo.motorizacao,
        veiculo_ano: veiculo.ano,
        mensagem: waMsg,
      });

      sessionStorage.setItem(AGUARDA_AVALIACAO_KEY, atendimento.id);

      api.entities.Vendedor.update(vendedorSelecionado.id, {
        atendimentos_pendentes: (vendedorSelecionado.atendimentos_pendentes || 0) + 1,
      }).catch(() => {});
    } catch {
      /* WhatsApp segue mesmo se API falhar */
    }

    const waNum = vendedorSelecionado.whatsapp?.replace(/\D/g, "") || "552225244000";
    window.open(`https://wa.me/${waNum}?text=${encodeURIComponent(waMsg)}`, "_blank");

    setEnviando(false);
    navigate("/", { replace: true });
  };

  const handleFecharAviso = () => {
    setShowAvisoModal(false);
    setVendedorSelecionado(null);
  };

  return (
    <AppLayout>
      <FrisHeader
        title={veiculo ? "Escolha seu Consultor" : "Consultar Peças"}
        subtitle={veiculo ? "Mais rápidos aparecem primeiro" : "Informe seu veículo para começar"}
      />

      <div className="px-4 py-5 max-w-lg mx-auto">
        {!veiculo ? (
          <div className="text-center py-12">
            <MessageCircle className="w-12 h-12 text-frisblue mx-auto mb-3 opacity-60" />
            <p className="text-sm text-gray-500">Toque em Consultar para informar seu veículo.</p>
            <button
              type="button"
              onClick={() => setShowVeiculoModal(true)}
              className="mt-4 frisoldas-gradient text-white font-bold px-6 py-3 rounded-2xl text-sm"
            >
              Informar veículo
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="bg-blue-50 rounded-xl p-3 text-xs text-gray-700">
              <p className="font-semibold text-frisblue">{veiculo.modelo}</p>
              <p>
                {veiculo.motorizacao} · {veiculo.ano}
              </p>
              <button
                type="button"
                onClick={() => setShowVeiculoModal(true)}
                className="text-frisblue font-semibold mt-1"
              >
                Alterar veículo
              </button>
            </div>
            <p className="text-xs text-gray-500">
              Olá, <span className="font-semibold text-gray-700">{cliente.nome}</span>! Selecione um
              consultor:
            </p>
            {vendedores.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-8">
                Nenhum consultor disponível. Cadastre consultores no painel admin.
              </p>
            ) : (
              vendedores.map((v) => (
                <VendedorCard key={v.id} vendedor={v} dispon={disponMap[v.id]} onSelect={handleSelectVendedor} />
              ))
            )}
          </div>
        )}
      </div>

      <ConsultaVeiculoModal
        open={showVeiculoModal}
        onClose={() => {
          if (veiculo) setShowVeiculoModal(false);
          else navigate("/");
        }}
        onConsultar={handleVeiculoConsultar}
      />

      {showAvisoModal && vendedorSelecionado && (
        <ConsultaAvisoModal
          vendedorNome={vendedorSelecionado.nome}
          onContinuar={handleContinuarAviso}
          onFechar={handleFecharAviso}
          loading={enviando}
        />
      )}
    </AppLayout>
  );
}
