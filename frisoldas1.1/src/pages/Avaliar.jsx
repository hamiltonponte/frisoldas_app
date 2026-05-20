import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "@/api/frisoldasApi";
import AvaliacaoObrigatoriaModal from "@/components/avaliacao/AvaliacaoObrigatoriaModal";

export default function Avaliar() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    api.cliente
      .getAvaliacaoInfo(token)
      .then((data) => setInfo(data))
      .catch(() => setInfo(null))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-frisblue/30 border-t-frisblue rounded-full animate-spin" />
      </div>
    );
  }

  if (!info || info.alreadyRated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-50 text-center">
        <p className="text-gray-600 mb-4">
          {info?.alreadyRated ? "Você já avaliou este atendimento." : "Link inválido ou expirado."}
        </p>
        <button
          type="button"
          onClick={() => navigate("/")}
          className="frisoldas-gradient text-white font-bold px-6 py-3 rounded-2xl"
        >
          Ir para o início
        </button>
      </div>
    );
  }

  const atendimento = {
    id: info.atendimento_id,
    vendedor_nome: info.vendedor_nome,
    cliente_nome: info.cliente_nome,
    avaliacao_token: token,
  };

  return (
    <AvaliacaoObrigatoriaModal
      atendimento={atendimento}
      onComplete={() => navigate("/", { replace: true })}
    />
  );
}
