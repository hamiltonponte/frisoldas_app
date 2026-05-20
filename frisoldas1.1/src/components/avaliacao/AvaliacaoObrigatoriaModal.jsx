import { useState } from "react";
import { Star } from "lucide-react";
import { api } from "@/api/frisoldasApi";

const PROBLEMAS = [
  { id: "nao_achou", label: "Não encontrou a peça" },
  { id: "demora", label: "Demora no atendimento" },
  { id: "preco", label: "Preço" },
  { id: "atendimento", label: "Atendimento ruim" },
];

export default function AvaliacaoObrigatoriaModal({ atendimento, onComplete }) {
  const [nota, setNota] = useState(0);
  const [hover, setHover] = useState(0);
  const [encontrouPeca, setEncontrouPeca] = useState("");
  const [rapidez, setRapidez] = useState("");
  const [retornaria, setRetornaria] = useState("");
  const [problema, setProblema] = useState("");
  const [comentario, setComentario] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  const token = atendimento?.avaliacao_token;

  const handleSalvar = async () => {
    if (nota === 0) return;
    setSalvando(true);
    setErro("");
    try {
      const body = {
        nota,
        comentario,
        encontrou_peca: encontrouPeca || undefined,
        rapidez: rapidez || undefined,
        retornaria: retornaria || undefined,
        problema: problema || undefined,
      };
      if (token) {
        await api.cliente.submitAvaliacao(token, body);
      } else {
        await api.entities.Avaliacao.create({
          atendimento_id: atendimento.id,
          vendedor_id: atendimento.vendedor_id,
          cliente_nome: atendimento.cliente_nome,
          ...body,
        });
      }
      onComplete?.();
    } catch (e) {
      setErro(e.message || "Não foi possível enviar. Tente novamente.");
    } finally {
      setSalvando(false);
    }
  };

  const simNao = (value, set) => (
    <div className="flex gap-2">
      {["sim", "nao"].map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => set(v)}
          className={`flex-1 py-2 rounded-xl text-xs font-semibold border ${
            value === v
              ? "border-frisblue bg-blue-50 text-frisblue"
              : "border-gray-200 text-gray-600"
          }`}
        >
          {v === "sim" ? "Sim" : "Não"}
        </button>
      ))}
    </div>
  );

  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center bg-black/80 backdrop-blur-sm">
      <div className="bg-white rounded-t-3xl w-full max-w-md max-h-[92vh] overflow-y-auto p-6 pb-10">
        <h2 className="font-black text-xl text-gray-800 mb-1">Avalie o atendimento</h2>
        <p className="text-xs text-gray-500 mb-4">
          Consultor: <strong>{atendimento?.vendedor_nome}</strong>. Sua avaliação é obrigatória para continuar usando o app.
        </p>

        <div className="flex justify-center gap-2 mb-4">
          {[1, 2, 3, 4, 5].map((s) => (
            <button
              key={s}
              type="button"
              onMouseEnter={() => setHover(s)}
              onMouseLeave={() => setHover(0)}
              onClick={() => setNota(s)}
            >
              <Star
                className={`w-10 h-10 transition-all ${
                  s <= (hover || nota) ? "text-yellow-400 fill-yellow-400" : "text-gray-200"
                }`}
              />
            </button>
          ))}
        </div>

        {nota >= 4 && (
          <div className="space-y-3 mb-4">
            <div>
              <p className="text-xs font-semibold text-gray-700 mb-1.5">Encontrou sua peça?</p>
              {simNao(encontrouPeca, setEncontrouPeca)}
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-700 mb-1.5">Atendimento rápido?</p>
              {simNao(rapidez, setRapidez)}
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-700 mb-1.5">Voltaria a comprar?</p>
              {simNao(retornaria, setRetornaria)}
            </div>
          </div>
        )}

        {nota > 0 && nota <= 2 && (
          <div className="space-y-3 mb-4">
            <p className="text-xs font-semibold text-gray-700">O que aconteceu?</p>
            <div className="flex flex-wrap gap-2">
              {PROBLEMAS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setProblema(p.id)}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-semibold border ${
                    problema === p.id
                      ? "border-red-400 bg-red-50 text-red-700"
                      : "border-gray-200 text-gray-600"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <textarea
          placeholder="Comentário (opcional)..."
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
          rows={3}
          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm mb-4 resize-none"
        />

        {erro && <p className="text-red-500 text-xs text-center mb-2">{erro}</p>}

        <button
          type="button"
          onClick={handleSalvar}
          disabled={nota === 0 || salvando}
          className="w-full frisoldas-gradient text-white font-bold py-4 rounded-2xl disabled:opacity-50"
        >
          {salvando ? "Enviando..." : "Enviar avaliação e continuar"}
        </button>
      </div>
    </div>
  );
}
