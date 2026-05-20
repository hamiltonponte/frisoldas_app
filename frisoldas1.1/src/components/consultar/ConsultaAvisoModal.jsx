import { Calendar, Star, X } from "lucide-react";

export default function ConsultaAvisoModal({ vendedorNome, onContinuar, onFechar, loading }) {
  return (
    <div className="fixed inset-0 z-[110] flex items-end justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-white rounded-t-3xl w-full max-w-md p-6 pb-8 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 mb-4">
          <h2 className="font-black text-xl text-gray-800 leading-tight">
            Antes de continuar
          </h2>
          {onFechar && (
            <button
              type="button"
              onClick={onFechar}
              className="p-2 rounded-xl bg-gray-100 text-gray-500 flex-shrink-0"
              aria-label="Fechar"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {vendedorNome && (
          <p className="text-sm text-gray-600 mb-4">
            Consultor: <span className="font-semibold text-frisblue">{vendedorNome}</span>
          </p>
        )}

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-4">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-5 h-5 text-amber-600 flex-shrink-0" />
            <p className="font-bold text-sm text-amber-900">Validade do orçamento</p>
          </div>
          <p className="text-sm text-amber-900/90 leading-relaxed">
            Os valores de orçamento têm validade de{" "}
            <strong>5 dias corridos</strong> a partir da data do orçamento. Depois desse prazo,
            preços e disponibilidade podem mudar.
          </p>
        </div>

        <div className="bg-blue-50 border border-frisblue/20 rounded-2xl p-4 mb-6">
          <div className="flex items-center gap-2 mb-2">
            <Star className="w-5 h-5 text-frisblue fill-frisyellow flex-shrink-0" />
            <p className="font-bold text-sm text-frisblue">Sua avaliação importa</p>
          </div>
          <p className="text-sm text-gray-700 leading-relaxed">
            Ao final do atendimento no WhatsApp, será muito importante que você avalie a
            experiência no app. Isso nos ajuda a manter um{" "}
            <strong>ótimo atendimento</strong> e a melhorar continuamente o serviço da equipe
            Frisoldas.
          </p>
        </div>

        <button
          type="button"
          onClick={onContinuar}
          disabled={loading}
          className="w-full frisoldas-gradient text-white font-bold py-4 rounded-2xl shadow-lg hover:opacity-90 transition-all disabled:opacity-60"
        >
          {loading ? "Abrindo WhatsApp..." : "Entendi, abrir WhatsApp"}
        </button>
      </div>
    </div>
  );
}
