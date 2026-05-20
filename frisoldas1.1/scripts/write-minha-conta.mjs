import { readFileSync, writeFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const head = readFileSync(path.join(root, "src/pages/MinhaConta.jsx"), "utf8").split("  if (!cliente) {")[0];

const body = `
  return (
    <AppLayout>
      <FrisHeader
        title="Minha Conta"
        subtitle={\`Olá, \${cliente.nome?.split(" ")[0] || "Cliente"}!\`}
      />

      <div className="px-4 py-5 space-y-4 max-w-lg mx-auto">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
          <motionSpinner />
        </motionSpinner>

        <div>
          <h2 className="font-bold text-gray-800 text-base flex items-center gap-2 mb-3">
            <ClipboardList className="w-4 h-4 text-frisblue" />
            Consultas e compras
          </h2>
          <label className="flex items-center gap-2 text-xs text-gray-600 mb-3 flex-wrap">
            <Calendar className="w-4 h-4 text-frisblue" />
            Filtrar por data
            <input
              type="date"
              value={filtroData}
              onChange={(e) => setFiltroData(e.target.value)}
              className="ml-auto border border-gray-200 rounded-lg px-2 py-1.5 text-xs"
            />
          </label>
          {filtroData && (
            <button type="button" onClick={() => setFiltroData("")} className="text-xs text-frisblue font-semibold mb-2">
              Limpar filtro
            </button>
          )}

          {carregandoHist ? (
            <div className="flex justify-center py-8">
              <div className="w-8 h-8 border-4 border-frisblue/30 border-t-frisblue rounded-full animate-spin" />
            </div>
          ) : historicoFiltrado.length === 0 ? (
            <motionSpinner />
          ) : (
            <div className="space-y-2">
              {historicoFiltrado.map((a) => {
                const conf = statusConfig[a.status] || statusConfig.pendente;
                const { data, hora } = formatDataHora(a.created_date);
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setPedidoSelecionado(a)}
                    className="w-full bg-white rounded-2xl border border-gray-100 shadow-sm p-3.5 text-left hover:border-frisblue/40"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-xs text-gray-800">
                          {a.tipo === "compra" ? "Compra" : "Orçamento"} · {a.vendedor_nome}
                        </p>
                        <p className="text-[10px] text-gray-500">{data} às {hora}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    </div>
                    <span className={\`inline-block mt-2 text-[10px] font-semibold px-2 py-0.5 rounded-full \${conf.color}\`}>
                      {conf.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {pedidoSelecionado && (
        <PedidoDetalheModal pedido={pedidoSelecionado} onClose={() => setPedidoSelecionado(null)} />
      )}
    </AppLayout>
  );
}
`;

const profileBlock = `          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 rounded-2xl frisoldas-gradient flex items-center justify-center">
              <span className="text-white font-black text-xl">{(cliente.nome || "C").charAt(0).toUpperCase()}</span>
            </div>
            <div>
              <p className="font-bold text-gray-800">{cliente.nome}</p>
              <p className="text-xs text-gray-500">{cliente.whatsapp}</p>
            </div>
          </div>
          {editando ? (
            <div className="space-y-3">
              <input type="text" placeholder="Nome *" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
              <input type="email" placeholder="E-mail" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
              <input type="tel" placeholder="WhatsApp *" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
              <input type="text" placeholder="Endereço (entregas)" value={form.endereco} onChange={(e) => setForm({ ...form, endereco: e.target.value })} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
              <input type="text" placeholder="Veículo" value={form.veiculo} onChange={(e) => setForm({ ...form, veiculo: e.target.value })} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm" />
              <motionSpinner />
            </div>
          ) : (
            <div className="space-y-2">
              {form.email && <p className="flex items-center gap-2 text-sm text-gray-600"><Mail className="w-4 h-4 text-frisblue" />{form.email}</p>}
              {form.endereco ? <p className="flex items-center gap-2 text-sm text-gray-600"><MapPin className="w-4 h-4 text-frisblue" />{form.endereco}</p> : <p className="text-xs text-gray-400">Adicione seu endereço em Editar perfil</p>}
              {form.veiculo && <p className="flex items-center gap-2 text-sm text-gray-600"><Car className="w-4 h-4 text-frisblue" />{form.veiculo}</p>}
              <button type="button" onClick={() => setEditando(true)} className="w-full border border-frisblue text-frisblue font-semibold py-2.5 rounded-xl text-sm mt-2">Editar perfil</button>
            </div>
          )}`;

const buttonsEdit = `              <div className="flex gap-2">
                <button type="button" onClick={() => setEditando(false)} className="flex-1 border border-gray-200 text-gray-600 font-semibold py-2.5 rounded-xl text-sm">Cancelar</button>
                <button type="button" disabled={salvando} onClick={handleSalvar} className="flex-1 frisoldas-gradient text-white font-bold py-2.5 rounded-xl text-sm">{salvando ? "Salvando..." : "Salvar"}</button>
              </div>`;

const emptyHist = `            <div className="bg-gray-50 rounded-2xl p-6 text-center">
              <MessageCircle className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500 text-sm">Nenhum pedido nesta data</p>
            </div>`;

let out = head + "  if (!cliente) {\n" + readFileSync(path.join(root, "src/pages/MinhaConta.jsx"), "utf8").split("  if (!cliente) {")[1].split("  return (")[0].split("  }\n\n  return (")[0] + "  }\n\n";

out += body
  .replace("<motionSpinner />", profileBlock)
  .replace("</motionSpinner>", "")
  .replace("<motionSpinner />", buttonsEdit)
  .replace("<motionSpinner />", emptyHist)
  .replace(/motionSpinner/g, "");

// fix broken tags from replace
out = out.replace(/        <>\n        <div>/g, "        <div>");
writeFileSync(path.join(root, "src/pages/MinhaConta.jsx"), out);
console.log("written");
