import { useState, useEffect, useCallback } from "react";
import { api } from "@/api/frisoldasApi";
import PainelGate from "@/components/painel/PainelGate";
import PainelDashboard from "@/components/painel/PainelDashboard";
import PainelConta from "@/components/painel/PainelConta";
import PainelClientes from "@/components/painel/PainelClientes";
import ImageUploadField from "@/components/painel/ImageUploadField";
import {
  Plus,
  Edit2,
  Trash2,
  Users,
  Tag,
  BookOpen,
  Save,
  X,
  ToggleLeft,
  ToggleRight,
  Grid3X3,
} from "lucide-react";

const tabs = ["Painel", "Clientes", "Vendedores", "Categorias", "Promoções", "Curiosidades", "Conta"];

const ICON_OPTIONS = ["Wrench", "Paintbrush", "Car", "Zap", "Shield", "Award", "Phone", "MapPin"];

function PainelContent() {
  const [activeTab, setActiveTab] = useState(0);
  const [vendedores, setVendedores] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [promocoes, setPromocoes] = useState([]);
  const [curiosidades, setCuriosidades] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [dashLoading, setDashLoading] = useState(false);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(() => {
    api.entities.Vendedor.list("-created_date", 100).then(setVendedores).catch(() => {});
    api.entities.Categoria.list("ordem", 50).then(setCategorias).catch(() => {});
    api.entities.Promocao.list("-created_date", 100).then(setPromocoes).catch(() => {});
    api.entities.Curiosidade.list("-created_date", 100).then(setCuriosidades).catch(() => {});
  }, []);

  const loadDashboard = useCallback(() => {
    setDashLoading(true);
    api.admin
      .dashboard()
      .then(setDashboard)
      .catch(() => setDashboard(null))
      .finally(() => setDashLoading(false));
  }, []);

  useEffect(() => {
    loadAll();
    loadDashboard();
  }, [loadAll, loadDashboard]);

  const openModal = (type, item = null) => {
    setModal(type);
    setForm(item ? { ...item } : {});
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modal === "vendedor") {
        if (form.id) await api.entities.Vendedor.update(form.id, form);
        else await api.entities.Vendedor.create({ ...form, ativo: true, atendimentos_pendentes: 0, avaliacao: form.avaliacao ?? 5 });
      } else if (modal === "categoria") {
        if (form.id) await api.entities.Categoria.update(form.id, form);
        else await api.entities.Categoria.create({
          ...form,
          ativa: true,
          slug: form.slug || (form.label || "").toLowerCase().replace(/\s+/g, "-"),
          ordem: form.ordem ?? categorias.length + 1,
        });
      } else if (modal === "promocao") {
        if (form.id) await api.entities.Promocao.update(form.id, form);
        else await api.entities.Promocao.create({ ...form, ativa: true });
      } else if (modal === "curiosidade") {
        if (form.id) await api.entities.Curiosidade.update(form.id, form);
        else await api.entities.Curiosidade.create({ ...form, ativa: true });
      }
      setModal(null);
      loadAll();
      if (activeTab === 0) loadDashboard();
    } catch (e) {
      alert(e.message || "Erro ao salvar");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (entity, id) => {
    if (!confirm("Deseja excluir este item?")) return;
    try {
      await api.entities[entity].delete(id);
      loadAll();
    } catch (e) {
      alert(e.message || "Erro ao excluir");
    }
  };

  const toggleAtivo = async (entity, item) => {
    if (entity === "Categoria") {
      await api.entities.Categoria.update(item.id, { ativa: !item.ativa });
    } else if (entity === "Vendedor") {
      await api.entities.Vendedor.update(item.id, { ativo: !item.ativo });
    } else {
      await api.entities[entity].update(item.id, { ativa: !item.ativa });
    }
    loadAll();
  };

  const modalTitle =
    modal === "vendedor"
      ? "Consultor"
      : modal === "categoria"
        ? "Categoria"
        : modal === "promocao"
          ? "Promoção"
          : "Curiosidade";

  return (
    <div className="px-4 py-4 max-w-lg mx-auto pb-8">
      <div className="flex gap-1 bg-gray-200 rounded-xl p-1 mb-5 overflow-x-auto">
        {tabs.map((t, i) => (
          <button key={t} type="button" onClick={() => setActiveTab(i)} className={`flex-shrink-0 px-2 py-2 rounded-lg text-[10px] font-semibold transition-all ${activeTab === i ? "bg-white text-frisblue shadow" : "text-gray-500"}`}>
            {t}
          </button>
        ))}
      </div>
      {activeTab === 0 && <PainelDashboard dashboard={dashboard} loading={dashLoading} />}
      {activeTab === 1 && <PainelClientes />}
      {/* VENDEDORES */}
        {activeTab === 2 && (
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

        {/* CATEGORIAS */}
        {activeTab === 3 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-gray-800 text-sm flex items-center gap-2"><Grid3X3 className="w-4 h-4 text-frisblue" /> Categorias</h2>
              <button type="button" onClick={() => openModal("categoria")} className="bg-frisblue text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> Adicionar
              </button>
            </div>
            <div className="space-y-2">
              {categorias.map((c) => (
                <div key={c.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
                    {c.imagem_url ? <img src={c.imagem_url} alt="" className="w-full h-full object-cover" /> : <span className="text-xs text-gray-400 flex items-center justify-center h-full">{c.label?.charAt(0)}</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-xs text-gray-800">{c.label}</p>
                    <p className="text-[10px] text-gray-500">{c.path}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => toggleAtivo("Categoria", c)} className={`p-1 rounded-lg ${c.ativa ? "text-green-500" : "text-gray-300"}`}>
                      {c.ativa ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                    </button>
                    <button type="button" onClick={() => openModal("categoria", c)} className="p-1.5 bg-blue-50 rounded-lg text-frisblue"><Edit2 className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => handleDelete("Categoria", c.id)} className="p-1.5 bg-red-50 rounded-lg text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      {/* PROMOÇÕES */}
        {activeTab === 4 && (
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
        {activeTab === 5 && (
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

      {activeTab === 6 && <PainelConta />}

      {/* MODAL */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center">
          <div className="bg-white rounded-t-3xl w-full max-w-md max-h-[85vh] overflow-y-auto p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-800">{form.id ? "Editar" : "Novo"} {modalTitle}</h3>
              <button onClick={() => setModal(null)} className="p-2 bg-gray-100 rounded-xl"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              {modal === "vendedor" && (
                <>
                  <input placeholder="Nome *" value={form.nome || ""} onChange={e => setForm({...form, nome: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                  <input placeholder="WhatsApp (ex: 552225244000) *" value={form.whatsapp || ""} onChange={e => setForm({...form, whatsapp: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                  <input placeholder="Especialidade" value={form.especialidade || ""} onChange={e => setForm({...form, especialidade: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                  <ImageUploadField label="Foto" value={form.foto_url} onChange={(url) => setForm({ ...form, foto_url: url })} />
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
                  <ImageUploadField label="Imagem" value={form.imagem_url} onChange={(url) => setForm({ ...form, imagem_url: url })} />
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={form.destaque || false} onChange={e => setForm({...form, destaque: e.target.checked})} className="rounded" />
                    Destaque na Home
                  </label>
                </>
              )}
              
              {modal === "categoria" && (
                <>
                  <input placeholder="Nome *" value={form.label || ""} onChange={e => setForm({...form, label: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                  <input placeholder="Slug" value={form.slug || ""} onChange={e => setForm({...form, slug: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                  <input placeholder="Link" value={form.path || "/consultar"} onChange={e => setForm({...form, path: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                  <select value={form.icon || "Wrench"} onChange={e => setForm({...form, icon: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm">
                    {ICON_OPTIONS.map((ic) => <option key={ic} value={ic}>{ic}</option>)}
                  </select>
                  <input placeholder="Cor (classes Tailwind)" value={form.color || ""} onChange={e => setForm({...form, color: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                  <input type="number" placeholder="Ordem" value={form.ordem ?? ""} onChange={e => setForm({...form, ordem: Number(e.target.value)})} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
                  <ImageUploadField label="Imagem" value={form.imagem_url} onChange={(url) => setForm({ ...form, imagem_url: url })} />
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
            <button type="button" disabled={saving} onClick={handleSave} className="w-full frisoldas-gradient text-white font-bold py-3.5 rounded-2xl mt-4 flex items-center justify-center gap-2">
              <Save className="w-4 h-4" /> {saving ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Painel() {
  return (
    <PainelGate>
      <PainelContent />
    </PainelGate>
  );
}
