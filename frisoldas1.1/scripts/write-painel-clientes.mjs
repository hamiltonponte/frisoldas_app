import { writeFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const x = "motionSpinner";

const raw = `import { useEffect, useState, useCallback } from "react";
import { api } from "@/api/frisoldasApi";
import { Users, Mail, Phone, MapPin, Calendar, RefreshCw } from "lucide-react";

function formatCadastro(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function PainelClientes() {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    api.admin
      .listClientes()
      .then(setClientes)
      .catch(() => setClientes([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtrados = clientes.filter((c) => {
    if (!busca.trim()) return true;
    const q = busca.toLowerCase();
    return (
      (c.nome || "").toLowerCase().includes(q) ||
      (c.email || "").toLowerCase().includes(q) ||
      (c.whatsapp || c.telefone || "").includes(q)
    );
  });

  return (
    <${x} className="space-y-3">
      <${x} className="flex items-center justify-between gap-2">
        <h2 className="font-bold text-sm text-gray-800 flex items-center gap-2">
          <Users className="w-4 h-4 text-frisblue" />
          Clientes cadastrados ({clientes.length})
        </h2>
        <button
          type="button"
          onClick={load}
          className="p-2 rounded-lg bg-gray-100 text-gray-600"
          title="Atualizar lista"
        >
          <RefreshCw className={\`w-4 h-4 \${loading ? "animate-spin" : ""}\`} />
        </button>
      </${x}>

      <input
        type="search"
        placeholder="Buscar por nome, e-mail ou WhatsApp..."
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm"
      />

      {loading ? (
        <p className="text-sm text-gray-500 text-center py-8">Carregando...</p>
      ) : filtrados.length === 0 ? (
        <p className="text-sm text-gray-500 text-center py-8">Nenhum cliente encontrado.</p>
      ) : (
        <${x} className="space-y-2 max-h-[55vh] overflow-y-auto">
          {filtrados.map((c) => (
            <${x}
              key={c.id}
              className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 space-y-1.5"
            >
              <p className="font-semibold text-sm text-gray-800">{c.nome}</p>
              {c.email && (
                <p className="text-xs text-gray-600 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-frisblue" />
                  {c.email}
                </p>
              )}
              <p className="text-xs text-gray-600 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-frisblue" />
                {c.whatsapp || c.telefone}
              </p>
              {c.endereco && (
                <p className="text-xs text-gray-500 flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-frisblue flex-shrink-0 mt-0.5" />
                  {c.endereco}
                </p>
              )}
              <p className="text-[10px] text-gray-400 flex items-center gap-1 pt-1">
                <Calendar className="w-3 h-3" />
                Cadastro: {formatCadastro(c.created_date)}
              </p>
            </${x}>
          ))}
        </${x}>
      )}
    </${x}>
  );
}
`;

writeFileSync(
  path.join(root, "src/components/painel/PainelClientes.jsx"),
  raw.replaceAll(`<${x}`, "<motionSpinner").replaceAll(`</${x}>`, "</motionSpinner>").replaceAll("motionSpinner", "div")
);

console.log("ok");
