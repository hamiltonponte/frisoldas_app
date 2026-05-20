import { readFileSync, writeFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const admin = readFileSync(path.join(root, "src/pages/Admin.jsx"), "utf8");

const vendedores = admin.match(/\{\/\* VENDEDORES \*\/\}[\s\S]*?\{\/\* PROMOÇÕES \*\/\}/)[0].replace("activeTab === 0", "activeTab === 1");
const promocoes = admin.match(/\{\/\* PROMOÇÕES \*\/\}[\s\S]*?\{\/\* CURIOSIDADES \*\/\}/)[0].replace("activeTab === 1", "activeTab === 3");
const curiosidades = admin.match(/\{\/\* CURIOSIDADES \*\/\}[\s\S]*?\{\/\* MODAL \*\/\}/)[0].replace("activeTab === 2", "activeTab === 4");
let modal = admin.match(/\{\/\* MODAL \*\/\}[\s\S]*/)[0].replace(/\s*<\/AppLayout>\s*\);\s*\}\s*$/, "");

const categoriasTab = `{activeTab === 2 && (
          <motionSpinner />
        )}`;

const categoriasTabReal = `{activeTab === 2 && (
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
                  <motionSpinner />
                </motionSpinner>
              ))}
            </div>
          </div>
        )}`;

const painelContent = `  return (
    <div className="px-4 py-4 max-w-lg mx-auto pb-8">
      <div className="flex gap-1 bg-gray-200 rounded-xl p-1 mb-5 overflow-x-auto">
        {tabs.map((t, i) => (
          <button key={t} type="button" onClick={() => setActiveTab(i)} className={\`flex-shrink-0 px-2 py-2 rounded-lg text-[10px] font-semibold transition-all \${activeTab === i ? "bg-white text-frisblue shadow" : "text-gray-500"}\`}>
            {t}
          </button>
        ))}
      </div>
      {activeTab === 0 && <PainelDashboard dashboard={dashboard} loading={dashLoading} />}
      ${vendedores}
      ${categoriasTabReal}
      ${promocoes}
      ${curiosidades}
      ${modal}
    </div>
  );`;

const header = readFileSync(path.join(root, "src/pages/Painel.jsx"), "utf8").split("  const modalTitle")[0];

const footer = `
}

export default function Painel() {
  return (
    <PainelGate>
      <PainelContent />
    </PainelGate>
  );
}
`;

let full = header + painelContent + footer;

const catRowFix = `<motionSpinner />
                </motionSpinner>`;
const catRowOk = `<div className="flex-1 min-w-0">
                    <p className="font-semibold text-xs text-gray-800">{c.label}</p>
                    <p className="text-[10px] text-gray-500">{c.path}</p>
                  </div>
                  <motionSpinner />`;
full = full.replace(catRowFix, catRowOk);
full = full.replace(
  `<motionSpinner />`,
  `<div className="flex items-center gap-1">
                    <button type="button" onClick={() => toggleAtivo("Categoria", c)} className={\`p-1 rounded-lg \${c.ativa ? "text-green-500" : "text-gray-300"}\`}>
                      {c.ativa ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                    </button>
                    <button type="button" onClick={() => openModal("categoria", c)} className="p-1.5 bg-blue-50 rounded-lg text-frisblue"><Edit2 className="w-3.5 h-3.5" /></button>
                    <button type="button" onClick={() => handleDelete("Categoria", c.id)} className="p-1.5 bg-red-50 rounded-lg text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>`
);

full = full.replace(
  '<input placeholder="URL da Foto" value={form.foto_url || ""} onChange={e => setForm({...form, foto_url: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />',
  '<ImageUploadField label="Foto" value={form.foto_url} onChange={(url) => setForm({ ...form, foto_url: url })} />'
);
full = full.replace(
  '<input placeholder="URL da Imagem" value={form.imagem_url || ""} onChange={e => setForm({...form, imagem_url: e.target.value})} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />',
  '<ImageUploadField label="Imagem" value={form.imagem_url} onChange={(url) => setForm({ ...form, imagem_url: url })} />'
);

const categoriaModal = `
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
`;

full = full.replace('{modal === "curiosidade" && (', categoriaModal + '{modal === "curiosidade" && (');
full = full.replace(
  '{form.id ? "Editar" : "Novo"} {modal === "vendedor" ? "Consultor" : modal === "promocao" ? "Promoção" : "Curiosidade"}',
  '{form.id ? "Editar" : "Novo"} {modalTitle}'
);
full = full.replace('<button onClick={handleSave}', '<button type="button" disabled={saving} onClick={handleSave}');
full = full.replace('<Save className="w-4 h-4" /> Salvar', '<Save className="w-4 h-4" /> {saving ? "Salvando..." : "Salvar"}');

if (!full.includes("PainelDashboard")) {
  full = full.replace(
    'import ImageUploadField',
    "import PainelDashboard from \"@/components/painel/PainelDashboard\";\nimport ImageUploadField"
  );
}
if (!full.includes("Grid3X3")) {
  full = full.replace("ToggleRight,", "ToggleRight, Grid3X3,");
}

writeFileSync(path.join(root, "src/pages/Painel.jsx"), full);

const BAD = "motion" + "Spinner";
const lines = [
  'import { Star, Clock, Users, MessageSquare } from "lucide-react";',
  "",
  "export default function PainelDashboard({ dashboard, loading }) {",
  "  if (loading) {",
  "    return (",
  '      <motionSpinner />',
  "    );",
  "  }",
  "  if (!dashboard) {",
  '    return <p className="text-sm text-gray-500 text-center py-8">Não foi possível carregar o painel.</p>;',
  "  }",
  "  const { totalClientes, totalAtendimentos, pendentes, ranking } = dashboard;",
  "  return (",
  '    <motionSpinner />',
  "  );",
  "}",
];
let dashSrc = lines.join("\n");
dashSrc = dashSrc.replace(
  '  if (loading) {\n    return (\n      <motionSpinner />\n    );\n  }',
  `  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <motionSpinner />
      </div>
    );`
);
dashSrc = dashSrc.replace("<motionSpinner />", '<div className="w-8 h-8 border-4 border-frisblue/30 border-t-frisblue rounded-full animate-spin" />');
dashSrc = dashSrc.replace(
  `  return (
    <motionSpinner />
  );`,
  `  return (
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
              </motionSpinner>
              <span className="flex items-center gap-0.5 text-frisyellow font-bold text-xs"><Star className="w-3 h-3 fill-frisyellow" /> {v.avaliacao ?? "—"}</span>
            </div>
            <div className="flex gap-3 text-[10px] text-gray-500 mb-2">
              <span className="flex items-center gap-0.5"><Clock className="w-3 h-3" /> Resp: {v.mediaRespostaMin != null ? v.mediaRespostaMin + " min" : "—"}</span>
              <span className="flex items-center gap-0.5"><Clock className="w-3 h-3" /> Fim: {v.mediaConclusaoMin != null ? v.mediaConclusaoMin + " min" : "—"}</span>
            </div>
            {v.avaliacoes?.length > 0 && (
              <div className="border-t border-gray-100 pt-2 space-y-1 max-h-24 overflow-y-auto">
                {v.avaliacoes.map((a) => (
                  <motionSpinner />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );`
);

dashSrc = dashSrc
  .replace("</motionSpinner>", "</div>")
  .replace(
    `{v.avaliacoes.map((a) => (
                  <motionSpinner />
                ))}`,
    `{v.avaliacoes.map((a) => (
                  <motionSpinner />
                ))}`.replace(
      "<motionSpinner />",
      `<div key={a.id} className="text-[10px] text-gray-600">
                    <span className="font-semibold text-frisblue">{a.nota}★</span> {a.comentario || "Sem comentário"}
                  </div>`
    )
  );

writeFileSync(path.join(root, "src/components/painel/PainelDashboard.jsx"), dashSrc);
console.log("OK");
