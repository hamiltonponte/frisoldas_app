import { Star, Clock, Users, MessageSquare } from "lucide-react";

export default function PainelDashboard({ dashboard, loading }) {
  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="w-8 h-8 border-4 border-frisblue/30 border-t-frisblue rounded-full animate-spin" />
      </div>
    );
  }
  if (!dashboard) {
    return <p className="text-sm text-gray-500 text-center py-8">Não foi possível carregar o painel.</p>;
  }
  const { totalClientes, totalAtendimentos, pendentes, ranking } = dashboard;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-white rounded-2xl p-3 border border-gray-100 shadow-sm text-center">
          <Users className="w-5 h-5 text-frisblue mx-auto mb-1" />
          <p className="text-xl font-black text-gray-800">{totalClientes}</p>
          <p className="text-[10px] text-gray-500">Clientes</p>
        </div>
        <div className="bg-white rounded-2xl p-3 border border-gray-100 shadow-sm text-center">
          <MessageSquare className="w-5 h-5 text-frisblue mx-auto mb-1" />
          <p className="text-xl font-black text-gray-800">{totalAtendimentos}</p>
          <p className="text-[10px] text-gray-500">Atendimentos</p>
        </div>
        <div className="bg-white rounded-2xl p-3 border border-gray-100 shadow-sm text-center">
          <Clock className="w-5 h-5 text-orange-500 mx-auto mb-1" />
          <p className="text-xl font-black text-gray-800">{pendentes}</p>
          <p className="text-[10px] text-gray-500">Pendentes</p>
        </div>
      </div>
      <h3 className="font-bold text-sm text-gray-800">Ranking de atendimento</h3>
      <div className="space-y-2">
        {ranking.map((v, i) => (
          <div key={v.id} className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-6 h-6 rounded-full bg-frisblue text-white text-xs font-bold flex items-center justify-center">{i + 1}</span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-xs text-gray-800 truncate">{v.nome}</p>
                <p className="text-[10px] text-gray-400">{v.totalAtendimentos} atend. · {v.pendentes} pend.</p>
              </div>
              <span className="flex items-center gap-0.5 text-frisyellow font-bold text-xs"><Star className="w-3 h-3 fill-frisyellow" /> {v.avaliacao ?? "—"}</span>
            </div>
            <div className="flex gap-3 text-[10px] text-gray-500 mb-2">
              <span className="flex items-center gap-0.5"><Clock className="w-3 h-3" /> Resp: {v.mediaRespostaMin != null ? v.mediaRespostaMin + " min" : "—"}</span>
              <span className="flex items-center gap-0.5"><Clock className="w-3 h-3" /> Fim: {v.mediaConclusaoMin != null ? v.mediaConclusaoMin + " min" : "—"}</span>
            </div>
            {v.avaliacoes?.length > 0 && (
              <div className="border-t border-gray-100 pt-2 space-y-1 max-h-24 overflow-y-auto">
                {v.avaliacoes.map((a) => (
                  <div key={a.id} className="text-[10px] text-gray-600">
                    <span className="font-semibold text-frisblue">{a.nota}★</span> {a.comentario || "Sem comentário"}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}