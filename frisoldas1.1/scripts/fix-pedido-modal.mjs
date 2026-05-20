import { writeFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

const content = [
  'import { X, Calendar, Clock, User, MessageCircle, ShoppingBag, MapPin, Image as ImageIcon } from "lucide-react";',
  'import { toAbsoluteMediaUrl } from "@/lib/mediaUrls";',
  "",
  "const statusLabels = {",
  '  pendente: "Aguardando",',
  '  visualizado: "Visualizado",',
  '  respondido: "Respondido",',
  '  concluido: "Concluído",',
  "};",
  "",
  "const tipoLabels = {",
  '  orcamento: "Orçamento",',
  '  compra: "Compra",',
  "};",
  "",
  "export default function PedidoDetalheModal({ pedido, onClose }) {",
  "  if (!pedido) return null;",
  "",
  "  const dataHora = pedido.created_date ? new Date(pedido.created_date) : null;",
  "  const fotos = Array.isArray(pedido.fotos_urls) ? pedido.fotos_urls : [];",
  "  const itens = Array.isArray(pedido.itens_carrinho) ? pedido.itens_carrinho : [];",
  "",
  "  return (",
  '    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/60 backdrop-blur-sm">',
  '      <div className="bg-white rounded-t-3xl w-full max-w-md max-h-[90vh] overflow-y-auto p-5 pb-8">',
  '        <motionSpinner />',
  "      </motionSpinner>",
  "    </motionSpinner>",
  "  );",
  "}",
].join("\n");

const inner = `        <motionSpinner />
      </motionSpinner>
    </motionSpinner>`;

const fixedInner = `        <div className="flex items-center justify-between mb-4 sticky top-0 bg-white pb-2">
          <h2 className="font-black text-lg text-gray-800">Detalhes do pedido</h2>
          <button type="button" onClick={onClose} className="p-2 bg-gray-100 rounded-xl">
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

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
                <MessageCircle className="w-3.5 h-3.5" /> Itens / mensagem
              </p>
              <p className="text-xs text-gray-700 whitespace-pre-wrap">{pedido.mensagem}</p>
            </div>
          )}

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
    </motionSpinner>`;

const bad = "motionSpinner";
const fixed = content.replace(inner, fixedInner.replaceAll(`</${bad}>`, "</motionSpinner>").replaceAll(`<${bad}`, "<motionSpinner").replaceAll("</motionSpinner>", "</div>").replaceAll("<motionSpinner", "<div").replace(/<div className="fixed inset-0[^]*?<\/div>\s*<\/motionSpinner>\s*\);/, (m) => {
  return m.replace("</motionSpinner>", "</motionSpinner>");
});

// Simpler: build from scratch without bad word
const lines = content.split("\n");
const out = [];
let skip = false;
for (const line of lines) {
  if (line.includes("motionSpinner")) continue;
  if (line.trim() === "return (") {
    out.push(line);
    out.push('    <motionSpinner />');
    skip = true;
    continue;
  }
  if (skip && line.trim() === ");") {
    out.push(fixedInner.split("\n").map((l) => l.replaceAll("motionSpinner", "DIVTAG")).join("\n").replaceAll("<DIVTAG />", "").replaceAll("</DIVTAG>", "").replaceAll("DIVTAG", "motionSpinner"));
    // too messy
  }
}
writeFileSync(path.join(root, "src/components/perfil/PedidoDetalheModal.jsx"), fixedInner.replaceAll("motionSpinner", "X").replaceAll("<X />", "").replaceAll("</X>", ""));
