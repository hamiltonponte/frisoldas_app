import { useState } from "react";
import { Star, X } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function AvaliacaoModal({ atendimento, onClose }) {
  const [nota, setNota] = useState(0);
  const [hover, setHover] = useState(0);
  const [comentario, setComentario] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [concluido, setConcluido] = useState(false);

  const handleSalvar = async () => {
    if (nota === 0) return;
    setSalvando(true);

    await base44.entities.Avaliacao.create({
      atendimento_id: atendimento.id,
      vendedor_id: atendimento.vendedor_id,
      cliente_nome: atendimento.cliente_nome,
      nota,
      comentario,
    }).catch(() => {});

    // Atualiza avaliação do vendedor
    try {
      const avaliacoes = await base44.entities.Avaliacao.filter({ vendedor_id: atendimento.vendedor_id });
      if (avaliacoes.length > 0) {
        const media = avaliacoes.reduce((acc, a) => acc + (a.nota || 5), 0) / avaliacoes.length;
        await base44.entities.Vendedor.update(atendimento.vendedor_id, { avaliacao: Math.round(media * 10) / 10 });
      }
    } catch {}

    await base44.entities.Atendimento.update(atendimento.id, { avaliado: true }).catch(() => {});

    setSalvando(false);
    setConcluido(true);
    setTimeout(onClose, 1500);
  };

  if (concluido) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
        <div className="bg-white rounded-3xl p-8 text-center mx-4">
          <div className="text-5xl mb-3">🙏</div>
          <h3 className="font-black text-xl text-gray-800">Obrigado!</h3>
          <p className="text-gray-500 text-sm mt-1">Sua avaliação foi enviada.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60">
      <div className="bg-white rounded-t-3xl w-full max-w-md p-6 pb-10">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-black text-lg text-gray-800">Avalie o Atendimento</h3>
            <p className="text-xs text-gray-500">Consultor: <span className="font-semibold">{atendimento.vendedor_nome}</span></p>
          </div>
          <button onClick={onClose} className="p-2 bg-gray-100 rounded-xl"><X className="w-4 h-4" /></button>
        </div>

        <div className="flex justify-center gap-3 mb-4">
          {[1, 2, 3, 4, 5].map(s => (
            <button
              key={s}
              onMouseEnter={() => setHover(s)}
              onMouseLeave={() => setHover(0)}
              onClick={() => setNota(s)}
            >
              <Star
                className={`w-10 h-10 transition-all ${s <= (hover || nota) ? 'text-yellow-400 fill-yellow-400 scale-110' : 'text-gray-200'}`}
              />
            </button>
          ))}
        </div>
        <p className="text-center text-xs text-gray-500 mb-4">
          {nota === 0 ? "Toque nas estrelas para avaliar" : nota === 5 ? "Excelente! 🌟" : nota === 4 ? "Muito bom! 👍" : nota === 3 ? "Regular 😐" : nota === 2 ? "Ruim 😕" : "Muito ruim 😞"}
        </p>

        <textarea
          placeholder="Deixe um comentário (opcional)..."
          value={comentario}
          onChange={e => setComentario(e.target.value)}
          rows={3}
          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-frisblue/30 resize-none mb-4"
        />

        <button
          onClick={handleSalvar}
          disabled={nota === 0 || salvando}
          className="w-full frisoldas-gradient text-white font-bold py-4 rounded-2xl disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {salvando ? "Enviando..." : "Enviar Avaliação ⭐"}
        </button>
      </div>
    </div>
  );
}