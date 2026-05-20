import { useState } from "react";
import { Car, X } from "lucide-react";

export default function ConsultaVeiculoModal({ open, onClose, onConsultar }) {
  const [veiculo, setVeiculo] = useState({
    modelo: "",
    motorizacao: "",
    ano: "",
  });

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!veiculo.modelo?.trim() || !veiculo.motorizacao?.trim() || !veiculo.ano?.trim()) return;
    onConsultar({
      modelo: veiculo.modelo.trim(),
      motorizacao: veiculo.motorizacao.trim(),
      ano: veiculo.ano.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-[105] flex items-end justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-white rounded-t-3xl w-full max-w-md p-6 pb-8 shadow-xl">
        <div className="flex items-start justify-between gap-3 mb-4">
          <h2 className="font-black text-xl text-gray-800">Seu veículo</h2>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-gray-100 text-gray-500"
              aria-label="Fechar"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <p className="text-xs text-gray-500 mb-4 flex items-start gap-2">
          <Car className="w-4 h-4 text-frisblue flex-shrink-0 mt-0.5" />
          Informe os dados para o consultor preparar seu atendimento no WhatsApp.
        </p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            required
            autoFocus
            placeholder="Ex: Chevrolet Onix"
            value={veiculo.modelo}
            onChange={(e) => setVeiculo({ ...veiculo, modelo: e.target.value })}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-frisblue/30"
          />
          <input
            type="text"
            required
            placeholder="Ex: 1.0 Turbo Flex"
            value={veiculo.motorizacao}
            onChange={(e) => setVeiculo({ ...veiculo, motorizacao: e.target.value })}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-frisblue/30"
          />
          <input
            type="text"
            required
            inputMode="numeric"
            maxLength={4}
            placeholder="Ex: 2022"
            value={veiculo.ano}
            onChange={(e) => setVeiculo({ ...veiculo, ano: e.target.value.replace(/\D/g, "").slice(0, 4) })}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-frisblue/30"
          />
          <button
            type="submit"
            className="w-full frisoldas-gradient text-white font-bold py-4 rounded-2xl shadow-lg hover:opacity-90 mt-2"
          >
            Consultar
          </button>
        </form>
      </div>
    </div>
  );
}
