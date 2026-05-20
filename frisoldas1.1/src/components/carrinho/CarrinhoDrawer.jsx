import { useState, useEffect } from "react";
import { X, ShoppingCart, Trash2, MapPin, Store, Send } from "lucide-react";
import { getCarrinho, removeCarrinho, clearCarrinho } from "@/lib/carrinho";
import { getClienteLocal } from "@/lib/clienteStorage";
import { api } from "@/api/frisoldasApi";

export default function CarrinhoDrawer({ onClose }) {
  const [itens, setItens] = useState([]);
  const [modalidade, setModalidade] = useState(null); // "entrega" | "retirada"
  const [step, setStep] = useState("lista"); // lista | modalidade | confirmado
  const [enviando, setEnviando] = useState(false);
  const [vendedores, setVendedores] = useState([]);
  const [vendedorId, setVendedorId] = useState(null);

  useEffect(() => {
    setItens(getCarrinho());
    api.entities.Vendedor.list('tempo_medio_resposta', 5)
      .then(vs => { setVendedores(vs); if (vs.length > 0) setVendedorId(vs[0].id); })
      .catch(() => {});
  }, []);

  const total = itens.reduce((acc, i) => acc + (i.preco_por * (i.quantidade || 1)), 0);

  const handleEnviar = async () => {
    if (!modalidade) { setStep("modalidade"); return; }
    setEnviando(true);
    const cliente = getClienteLocal() || {};
    const vendedor = vendedores.find(v => v.id === vendedorId) || vendedores[0];

    const listaTexto = itens.map(i => `• ${i.titulo} (x${i.quantidade || 1}) - R$ ${(i.preco_por * (i.quantidade || 1)).toFixed(2)}`).join("\n");
    const totalTexto = `R$ ${total.toFixed(2)}`;

    const atendimento = await api.entities.Atendimento.create({
      cliente_nome: cliente.nome || "Cliente",
      cliente_telefone: cliente.whatsapp || "",
      cliente_email: cliente.email || "",
      cliente_endereco: cliente.endereco || "",
      vendedor_id: vendedor?.id || "",
      vendedor_nome: vendedor?.nome || "",
      tipo: "compra",
      modalidade_entrega: modalidade,
      itens_carrinho: itens,
      mensagem: listaTexto,
      status: "pendente",
    }).catch(() => null);

    const emoji = "🛒";
    let msg = `${emoji} *PEDIDO VIA APP - Frisoldas*\n\n`;
    if (atendimento?.codigo_ref) msg += `🔖 *Atendimento:* #AT-${atendimento.codigo_ref}\n\n`;
    msg += `📅 *Validade do orçamento:* 5 dias corridos a partir desta data.\n\n`;
    msg += `👤 *Cliente:* ${cliente.nome || "Cliente"}\n`;
    msg += `📱 *WhatsApp:* ${cliente.whatsapp || ""}\n`;
    if (cliente.endereco) msg += `📍 *Endereço:* ${cliente.endereco}\n`;
    msg += `\n📦 *Modalidade:* ${modalidade === "entrega" ? "🚚 ENTREGA" : "🏪 RETIRADA NA LOJA"}\n`;
    msg += `\n🛍️ *Itens do Pedido:*\n${listaTexto}\n`;
    msg += `\n💰 *Total: ${totalTexto}*`;

    const waNum = vendedor?.whatsapp?.replace(/\D/g, "") || "552225244000";
    window.open(`https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`, "_blank");

    clearCarrinho();
    setEnviando(false);
    setStep("confirmado");
  };

  if (step === "confirmado") {
    return (
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60">
        <div className="bg-white rounded-t-3xl w-full max-w-md p-6 pb-10 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">✅</span>
          </div>
          <h3 className="font-black text-xl text-gray-800 mb-2">Pedido Enviado!</h3>
          <p className="text-gray-500 text-sm mb-6">Seu pedido foi enviado pelo WhatsApp. Em breve nosso consultor entrará em contato!</p>
          <button onClick={onClose} className="w-full frisoldas-gradient text-white font-bold py-3.5 rounded-2xl">Fechar</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60">
      <div className="bg-white rounded-t-3xl w-full max-w-md max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-frisblue" />
            <h3 className="font-black text-gray-800">Meu Carrinho</h3>
            <span className="bg-frisblue text-white text-xs font-bold px-2 py-0.5 rounded-full">{itens.length}</span>
          </div>
          <button onClick={onClose} className="p-2 bg-gray-100 rounded-xl"><X className="w-4 h-4" /></button>
        </div>

        {itens.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <ShoppingCart className="w-12 h-12 text-gray-200 mb-3" />
            <p className="text-gray-500 text-sm">Seu carrinho está vazio</p>
            <button onClick={onClose} className="mt-4 text-frisblue font-semibold text-sm">Ver Promoções</button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {itens.map((item, i) => (
                <div key={i} className="bg-gray-50 rounded-xl p-3 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-xs text-gray-800 truncate">{item.titulo}</p>
                    <p className="text-[10px] text-gray-500">Qtd: {item.quantidade || 1}</p>
                    <p className="text-frisblue font-bold text-sm">R$ {(item.preco_por * (item.quantidade || 1)).toFixed(2)}</p>
                  </div>
                  <button onClick={() => { removeCarrinho(i); setItens(getCarrinho()); }} className="p-1.5 bg-red-50 rounded-lg text-red-400">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              <div className="bg-frisblue/5 rounded-xl p-3 flex items-center justify-between">
                <span className="font-bold text-gray-700 text-sm">Total</span>
                <span className="font-black text-frisblue text-lg">R$ {total.toFixed(2)}</span>
              </div>
            </div>

            {/* Modalidade */}
            <div className="p-4 border-t border-gray-100 space-y-3">
              <p className="text-xs font-bold text-gray-700 text-center">Como deseja receber?</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setModalidade("entrega")}
                  className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border-2 transition-all ${modalidade === "entrega" ? "border-frisblue bg-blue-50 text-frisblue" : "border-gray-200 text-gray-500"}`}
                >
                  <MapPin className="w-5 h-5" />
                  <span className="text-xs font-bold">🚚 Entrega</span>
                </button>
                <button
                  onClick={() => setModalidade("retirada")}
                  className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border-2 transition-all ${modalidade === "retirada" ? "border-frisblue bg-blue-50 text-frisblue" : "border-gray-200 text-gray-500"}`}
                >
                  <Store className="w-5 h-5" />
                  <span className="text-xs font-bold">🏪 Retirada</span>
                </button>
              </div>
              <button
                onClick={handleEnviar}
                disabled={!modalidade || enviando}
                className="w-full frisoldas-gradient text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
                {enviando ? "Enviando..." : "Enviar Pedido pelo WhatsApp"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}