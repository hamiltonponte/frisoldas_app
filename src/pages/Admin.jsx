import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import AppLayout from "@/components/layout/AppLayout";
import FrisHeader from "@/components/shared/FrisHeader";
import { Plus, Edit2, Trash2, Users, Tag, BookOpen, Save, X, ToggleLeft, ToggleRight } from "lucide-react";

const tabs = ["Vendedores", "Promoções", "Curiosidades"];

export default function Admin() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [vendedores, setVendedores] = useState([]);
  const [promocoes, setPromocoes] = useState([]);
  const [curiosidades, setCuriosidades] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});

  useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
      if (u?.role === "admin") loadAll();
    }).catch(() => {});
  }, []);

  const loadAll = () => {
    base44.entities.Vendedor.list('-created_date', 50).then(setVendedores).catch(() => {});
    base44.entities.Promocao.list('-created_date', 50).then(setPromocoes).catch(() => {});
    base44.entities.Curiosidade.list('-created_date', 50).then(setCuriosidades).catch(() => {});
  };

  const openModal = (type, item = null) => {
    setModal(type);
    setForm(item ? { ...item } : {});
  };

  const handleSave = async () => {
    if (modal === "vendedor") {
      if (form.id) await base44.entities.Vendedor.update(form.id, form);
      else await base44.entities.Vendedor.create({ ...form, ativo: true, atendimentos_pendentes: 0, avaliacao: 5 });
    } else if (modal === "promocao") {
      if (form.id) await base44.entities.Promocao.update(form.id, form);
      else await base44.entities.Promocao.create({ ...form, ativa: true });
    } else if (modal === "curiosidade") {
      if (form.id) await base44.entities.Curiosidade.update(form.id, form);
      else await base44.entities.Curiosidade.create({ ...form, ativa: true });
    }
    setModal(null);
    loadAll();
  };

  const handleDelete = async (entity, id) => {
    if (!confirm("Deseja excluir este item?")) return;
    await base44.entities[entity].delete(id);
    loadAll();
  };

  const toggleAtivo = async (entity, item) => {
    const field = entity === "Vendedor" ? "ativo" : "ativa";
    await base44.entities[entity].update(item.id, { [field]: !item[field] });
    loadAll();
  };

  if (!user || user.role !== "admin") {
    return (
      <AppLayout>
        <FrisHeader title="Painel Admin" />
        <div className="px-4 py-8 text-center">
          <p className="text-gray-500">Acesso restrito a administradores.</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <FrisHeader title="Painel Admin" subtitle="Gerencie vendedores, promoções e conteúdo" />
      <div className="px-4 py-4">
        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-5">
          {tabs.map((t, i) => (
            <button key={t} onClick={() => setActiveTab(i)} className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${activeTab === i ? 'bg-white text-frisblue shadow' : 'text-gray-500'}`}>
              {t}
            </button>
          ))}
        </div>

        {/* VENDEDORES */}
        {activeTab === 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-gray-800 text-sm flex items-center gap-2"><Users className="w-4 h-4 text-frisblue" /> Consultores</h2>
              <button onClick={() => openModal("vendedor")} className="bg-frisblue text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> Adicionar
              </button>
            </div>
            <div className="space-y-2">
              {vendedores.map(v => (
                <div key={v.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-frisblue flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {v.foto_url ? <img src={v.foto_url} alt="" className="w-full h-full object-cover" /> : <span className="text-white font-black">{v.nome?.charAt(0)}</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-xs text-gray-800 truncate">{v.nome}</p>
                    <p className="text-[10px] text-gray-500">{v.especialidade}</p>
                    <p className="text-[10px] text-gray-400">{v.atendimentos_pendentes || 0} pendentes · {v.whatsapp}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => toggleAtivo("Vendedor", v)} className={`p-1 rounded-lg ${v.ativo ? 'text-green-500' : 'text-gray-300'}`}>
                      {v.ativo ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                    </button>
                    <button onClick={() => openModal("vendedor", v)} className="p-1.5 bg-blue-50 rounded-lg text-frisblue"><Edit2 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => handleDelete("Vendedor", v.id)} className="p-1.5 bg-red-50 rounded-lg text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PROMOÇÕES */}
        {activeTab === 1 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-gray-800 text-sm flex items-center gap-2"><Tag className="w-4 h-4 text-frisblue" /> Promoções</h2>
              <button onClick={() => openModal("promocao")} className="bg-frisblue text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> Adicionar
              </button>
            </div>
            <div className="space-y-2">
              {promocoes.map(p => (
                <div key={p.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-xs text-gray-800 truncate">{p.titulo}</p>
                    <p className="text-[10px] text-gray-500">R$ {Number(p.preco_por).toFixed(2)} · Cód: {p.codigo}</p>
                    <p className="text-[10px] text-gray-400 capitalize">{p.categoria}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => toggleAtivo("Promocao", p)} className={`p-1 rounded-lg ${p.ativa ? 'text-green-500' : 'text-gray-300'}`}>
                      {p.ativa ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                    </button>
                    <button onClick={() => openModal("promocao", p)} className="p-1.5 bg-blue-50 rounded-lg text-frisblue"><Edit2 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => handleDelete("Promocao", p.id)} className="p-1.5 bg-red-50 rounded-lg text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CURIOSIDADES */}
        {activeTab === 2 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-gray-800 text-sm flex items-center gap-2"><BookOpen className="w-4 h-4 text-frisblue" /> Curiosidades & Novidades</h2>
              <button onClick={() => openModal("curiosidade")} className="bg-frisblue text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> Adicionar
              </button>
            </div>
            <div className="space-y-2">
              {curiosidades.map(c => (
                <div key={c.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-xs text-gray-800">{c.titulo}</p>
                      <p className="text-[10px] text-gray-500 line-clamp-2 mt-0.5">{c.conteudo}</p>
                      <span className="text-[9px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-md mt-1 inline-block capitalize">{c.tipo}</span>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button onClick={() => toggleAtivo("Curiosidade", c)} className={`p-1 rounded-lg ${c.ativa ? 'text-green-500' : 'text-gray-300'}`}>
                        {c.ativa ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                      </button>
                      <button onClick={() => openModal("curiosidade", c)} className="p-1.5 bg-blue-50 rounded-lg text-frisblue"><Edit2 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => handleDelete("Curiosidade", c.id)} className="p-1.5 bg-red-50 rounded-lg text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* MODAL */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center">
          <div className="bg-white rounded-t-3xl w-full max-w-md max-h-[85vh] overflow-y-auto p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-800">{form.id ? "Editar" : "Novo"} {modal === "vendedor" ? "Consultor" : modal === "promocao" ? "Promoção" : "Curiosidade"}</h3>
              <button onClick={() => setModal(null)} className="p-2 bg-gray-100 rounded-xl"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              {modal === "vendedor" && (
                <>
                  <input placeholder="Nome *" value={form.nome || ""} onChange={e => setForm({...form, nome: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                  <input placeholder="WhatsApp (ex: 552225244000) *" value={form.whatsapp || ""} onChange={e => setForm({...form, whatsapp: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                  <input placeholder="Especialidade" value={form.especialidade || ""} onChange={e => setForm({...form, especialidade: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                  <input placeholder="URL da Foto" value={form.foto_url || ""} onChange={e => setForm({...form, foto_url: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                  <div className="flex gap-2">
                    <input type="number" placeholder="Tempo médio (min)" value={form.tempo_medio_resposta || ""} onChange={e => setForm({...form, tempo_medio_resposta: Number(e.target.value)})} className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                    <input type="number" placeholder="Avaliação (0-5)" min="0" max="5" value={form.avaliacao || ""} onChange={e => setForm({...form, avaliacao: Number(e.target.value)})} className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                  </div>
                </>
              )}
              {modal === "promocao" && (
                <>
                  <input placeholder="Título *" value={form.titulo || ""} onChange={e => setForm({...form, titulo: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                  <textarea placeholder="Descrição" value={form.descricao || ""} onChange={e => setForm({...form, descricao: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" rows={2} />
                  <input placeholder="Código do produto" value={form.codigo || ""} onChange={e => setForm({...form, codigo: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                  <div className="flex gap-2">
                    <input type="number" placeholder="Preço De" value={form.preco_de || ""} onChange={e => setForm({...form, preco_de: Number(e.target.value)})} className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                    <input type="number" placeholder="Preço Por *" value={form.preco_por || ""} onChange={e => setForm({...form, preco_por: Number(e.target.value)})} className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                  </div>
                  <select value={form.categoria || "autopecas"} onChange={e => setForm({...form, categoria: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm">
                    <option value="autopecas">Autopeças</option>
                    <option value="pintura">Pintura</option>
                    <option value="lanternagem">Lanternagem</option>
                    <option value="baterias">Baterias</option>
                    <option value="acessorios">Acessórios</option>
                    <option value="estetica">Estética</option>
                  </select>
                  <input placeholder="URL da Imagem" value={form.imagem_url || ""} onChange={e => setForm({...form, imagem_url: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={form.destaque || false} onChange={e => setForm({...form, destaque: e.target.checked})} className="rounded" />
                    Destaque na Home
                  </label>
                </>
              )}
              {modal === "curiosidade" && (
                <>
                  <input placeholder="Título *" value={form.titulo || ""} onChange={e => setForm({...form, titulo: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                  <textarea placeholder="Conteúdo *" value={form.conteudo || ""} onChange={e => setForm({...form, conteudo: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" rows={3} />
                  <select value={form.tipo || "curiosidade"} onChange={e => setForm({...form, tipo: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm">
                    <option value="curiosidade">Curiosidade</option>
                    <option value="novidade">Novidade</option>
                    <option value="dica">Dica</option>
                    <option value="promocao_dia">Promoção do Dia</option>
                  </select>
                </>
              )}
            </div>
            <button onClick={handleSave} className="w-full frisoldas-gradient text-white font-bold py-3.5 rounded-2xl mt-4 flex items-center justify-center gap-2">
              <Save className="w-4 h-4" /> Salvar
            </button>
          </div>
        </div>
      )}
    </AppLayout>
  );
}