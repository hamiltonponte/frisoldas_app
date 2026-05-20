import { useEffect, useState } from "react";
import { X, Calendar, Clock, User, MessageCircle, ShoppingBag, MapPin, Image as ImageIcon } from "lucide-react";
import { toAbsoluteMediaUrl } from "@/lib/mediaUrls";
import { api } from "@/api/frisoldasApi";

const statusLabels = {
  pendente: "Aguardando",
  em_andamento: "Em andamento",
  aguardando_avaliacao: "Finalizando",
  avaliacao_pendente: "Aguardando avaliação",
  visualizado: "Visualizado",
  respondido: "Respondido",
  concluido: "Concluído",
};

const tipoLabels = {
  orcamento: "Orçamento",
  compra: "Compra",
};

function formatMsgTime(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function PedidoDetalheModal({ pedido, clienteWhatsapp, onClose }) {
  const [mensagens, setMensagens] = useState([]);
  const [loadingMsg, setLoadingMsg] = useState(false);

  useEffect(() => {
    if (!pedido?.id || !clienteWhatsapp) return;
    setLoadingMsg(true);
    api.cliente
      .listMensagens(pedido.id, clienteWhatsapp)
      .then(setMensagens)
      .catch(() => setMensagens([]))
      .finally(() => setLoadingMsg(false));
  }, [pedido?.id, clienteWhatsapp]);

  if (!pedido) return null;

  const dataHora = pedido.created_date ? new Date(pedido.created_date) : null;
  const fotos = Array.isArray(pedido.fotos_urls) ? pedido.fotos_urls : [];
  const itens = Array.isArray(pedido.itens_carrinho) ? pedido.itens_carrinho : [];
  const validade = pedido.orcamento_valido_ate
    ? new Date(pedido.orcamento_valido_ate).toLocaleDateString("pt-BR")
    : null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-t-3xl w-full max-w-md max-h-[90vh] overflow-y-auto p-5 pb-8">
        <div className="flex items-center justify-between mb-4 sticky top-0 bg-white pb-2 z-10">
          <h2 className="font-black text-lg text-gray-800">Detalhes do atendimento</h2>
          <button type="button" onClick={onClose} className="p-2 bg-gray-100 rounded-xl">
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {pedido.codigo_ref && (
          <p className="text-xs text-frisblue font-semibold mb-2">#AT-{pedido.codigo_ref}</p>
        )}

        {dataHora && (
          <div className="flex gap-3 text-xs text-gray-600 mb-4">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {dataHora.toLocaleDateString("pt-BR")}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {dataHora.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
        )}

        <div className="space-y-3 text-sm">
          <div className="flex flex-wrap gap-2">
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-100 text-frisblue">
              {tipoLabels[pedido.tipo] || pedido.tipo}
            </span>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">
              {statusLabels[pedido.status] || pedido.status}
            </span>
          </div>

          {validade && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-2">
              Orçamento válido até <strong>{validade}</strong> (5 dias corridos).
            </p>
          )}

          {pedido.vendedor_nome && (
            <p className="flex items-center gap-2 text-gray-700">
              <User className="w-4 h-4 text-frisblue flex-shrink-0" />
              Consultor: <strong>{pedido.vendedor_nome}</strong>
            </p>
          )}

          {pedido.modalidade_entrega && (
            <p className="flex items-center gap-2 text-gray-600 text-xs">
              <MapPin className="w-4 h-4 text-frisblue" />
              {pedido.modalidade_entrega === "entrega" ? "Entrega" : "Retirada na loja"}
            </p>
          )}

          {pedido.mensagem && (
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-xs font-semibold text-gray-600 mb-1 flex items-center gap-1">
                <MessageCircle className="w-3.5 h-3.5" /> Solicitação inicial
              </p>
              <p className="text-xs text-gray-700 whitespace-pre-wrap">{pedido.mensagem}</p>
            </div>
          )}

          <div className="bg-gray-50 rounded-xl p-3">
            <p className="text-xs font-semibold text-gray-600 mb-2">Conversa com o consultor</p>
            {loadingMsg ? (
              <p className="text-xs text-gray-400">Carregando mensagens...</p>
            ) : mensagens.length === 0 ? (
              <p className="text-xs text-gray-400">
                As mensagens do WhatsApp aparecerão aqui após o atendimento ser conectado.
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {mensagens.map((m) => (
                  <div
                    key={m.id}
                    className={`text-xs rounded-xl px-3 py-2 max-w-[90%] ${
                      m.autor === "cliente"
                        ? "ml-auto bg-frisblue text-white"
                        : "mr-auto bg-white border border-gray-200 text-gray-800"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{m.texto}</p>
                    <p
                      className={`text-[9px] mt-1 ${
                        m.autor === "cliente" ? "text-blue-100" : "text-gray-400"
                      }`}
                    >
                      {m.autor === "cliente" ? "Você" : "Consultor"} · {formatMsgTime(m.data)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {itens.length > 0 && (
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-xs font-semibold text-gray-600 mb-2 flex items-center gap-1">
                <ShoppingBag className="w-3.5 h-3.5" /> Itens do carrinho
              </p>
              <ul className="space-y-1.5">
                {itens.map((item, idx) => (
                  <li key={idx} className="text-xs text-gray-700 flex justify-between gap-2">
                    <span>{item.titulo || item.nome} (x{item.quantidade || 1})</span>
                    {item.preco_por != null && (
                      <span className="font-semibold">
                        R$ {Number(item.preco_por * (item.quantidade || 1)).toFixed(2)}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {fotos.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-600 mb-2 flex items-center gap-1">
                <ImageIcon className="w-3.5 h-3.5" /> Fotos ({fotos.length})
              </p>
              <div className="grid grid-cols-3 gap-2">
                {fotos.map((url, i) => (
                  <a
                    key={i}
                    href={toAbsoluteMediaUrl(url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="aspect-square rounded-xl overflow-hidden border border-gray-100"
                  >
                    <img src={toAbsoluteMediaUrl(url)} alt="" className="w-full h-full object-cover" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full mt-5 border border-gray-200 text-gray-700 font-semibold py-3 rounded-2xl"
        >
          Fechar
        </button>
      </div>
    </div>
  );
}
