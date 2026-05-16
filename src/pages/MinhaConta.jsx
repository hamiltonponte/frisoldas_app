import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import AppLayout from "@/components/layout/AppLayout";
import FrisHeader from "@/components/shared/FrisHeader";
import { User, Phone, Car, ClipboardList, CheckCircle, Clock, MessageCircle, LogOut } from "lucide-react";

const statusConfig = {
  pendente: { label: "Aguardando", color: "bg-yellow-100 text-yellow-700", icon: Clock },
  visualizado: { label: "Visualizado", color: "bg-blue-100 text-blue-700", icon: CheckCircle },
  respondido: { label: "Respondido", color: "bg-green-100 text-green-700", icon: MessageCircle },
  concluido: { label: "Concluído", color: "bg-gray-100 text-gray-600", icon: CheckCircle },
};

export default function MinhaConta() {
  const [user, setUser] = useState(null);
  const [atendimentos, setAtendimentos] = useState([]);
  const [editando, setEditando] = useState(false);
  const [form, setForm] = useState({ nome: "", telefone: "", veiculo: "", email: "" });

  useEffect(() => {
    base44.auth.me().then(u => {
      if (u) {
        setUser(u);
        setForm({ nome: u.full_name || "", telefone: u.telefone || "", veiculo: u.veiculo || "", email: u.email || "" });
        // Busca atendimentos pelo email
        base44.entities.Atendimento.filter({ cliente_telefone: u.telefone }, '-created_date', 10)
          .then(setAtendimentos).catch(() => {});
      }
    }).catch(() => {});
  }, []);

  const handleSalvar = async () => {
    await base44.auth.updateMe({ telefone: form.telefone, veiculo: form.veiculo });
    setEditando(false);
  };

  if (!user) {
    return (
      <AppLayout>
        <FrisHeader title="Minha Conta" subtitle="Faça login para acessar" />
        <div className="px-4 py-8 text-center">
          <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-10 h-10 text-frisblue" />
          </div>
          <h2 className="font-bold text-gray-800 text-lg mb-2">Acesse sua conta</h2>
          <p className="text-gray-500 text-sm mb-6">Faça login para ver seu histórico de consultas e gerenciar seu perfil.</p>
          <button
            onClick={() => base44.auth.redirectToLogin()}
            className="frisoldas-gradient text-white font-bold px-8 py-3.5 rounded-2xl shadow-lg inline-flex items-center gap-2"
          >
            <User className="w-4 h-4" />
            Entrar / Cadastrar
          </button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <FrisHeader title="Minha Conta" subtitle={`Olá, ${user.full_name?.split(' ')[0] || 'Cliente'}!`} />

      <div className="px-4 py-5 space-y-4">
        {/* Perfil */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 rounded-2xl frisoldas-gradient flex items-center justify-center">
              <span className="text-white font-black text-xl">{(user.full_name || "C").charAt(0).toUpperCase()}</span>
            </div>
            <div>
              <p className="font-bold text-gray-800">{user.full_name}</p>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>
          </div>

          {editando ? (
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-gray-600 block mb-1">WhatsApp</label>
                <input
                  type="tel"
                  value={form.telefone}
                  onChange={e => setForm({ ...form, telefone: e.target.value })}
                  placeholder="(22) 99999-9999"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-frisblue/30"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 block mb-1">Veículo</label>
                <input
                  type="text"
                  value={form.veiculo}
                  onChange={e => setForm({ ...form, veiculo: e.target.value })}
                  placeholder="Ex: Chevrolet Onix 2022"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-frisblue/30"
                />
              </div>
              <div className="flex gap-2">
                <button onClick={() => setEditando(false)} className="flex-1 border border-gray-200 text-gray-600 font-semibold py-2.5 rounded-xl text-sm">Cancelar</button>
                <button onClick={handleSalvar} className="flex-1 frisoldas-gradient text-white font-bold py-2.5 rounded-xl text-sm">Salvar</button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {form.telefone && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="w-4 h-4 text-frisblue" />
                  {form.telefone}
                </div>
              )}
              {form.veiculo && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Car className="w-4 h-4 text-frisblue" />
                  {form.veiculo}
                </div>
              )}
              <button
                onClick={() => setEditando(true)}
                className="w-full border border-frisblue text-frisblue font-semibold py-2.5 rounded-xl text-sm hover:bg-blue-50 transition-all mt-2"
              >
                Editar Perfil
              </button>
            </div>
          )}
        </div>

        {/* Histórico */}
        <div>
          <h2 className="font-bold text-gray-800 text-base mb-3 flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-frisblue" />
            Minhas Consultas
          </h2>
          {atendimentos.length === 0 ? (
            <div className="bg-gray-50 rounded-2xl p-6 text-center">
              <MessageCircle className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500 text-sm">Nenhuma consulta ainda</p>
              <p className="text-gray-400 text-xs mt-0.5">Suas consultas aparecerão aqui</p>
            </div>
          ) : (
            <div className="space-y-3">
              {atendimentos.map((a, i) => {
                const conf = statusConfig[a.status] || statusConfig.pendente;
                const Icon = conf.icon;
                return (
                  <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-3.5">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-semibold text-xs text-gray-800">{a.vendedor_nome}</p>
                        <p className="text-[10px] text-gray-500 capitalize">{a.tipo}</p>
                      </div>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 ${conf.color}`}>
                        <Icon className="w-3 h-3" />
                        {conf.label}
                      </span>
                    </div>
                    {a.mensagem && (
                      <p className="text-[10px] text-gray-500 line-clamp-2 border-t border-gray-50 pt-2">{a.mensagem}</p>
                    )}
                    <p className="text-[9px] text-gray-400 mt-1.5">
                      {a.created_date ? new Date(a.created_date).toLocaleDateString('pt-BR') : ''}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Logout */}
        <button
          onClick={() => base44.auth.logout("/")}
          className="w-full flex items-center justify-center gap-2 border border-gray-200 text-gray-600 py-3 rounded-2xl text-sm hover:bg-gray-50"
        >
          <LogOut className="w-4 h-4" />
          Sair da conta
        </button>
      </div>
    </AppLayout>
  );
}