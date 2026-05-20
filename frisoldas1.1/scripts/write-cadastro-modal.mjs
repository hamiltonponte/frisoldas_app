import { writeFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const d = "motionSpinner";

writeFileSync(
  path.join(root, "src/components/cadastro/CadastroModal.jsx"),
  `import { useState } from "react";
import { saveClienteLocal, isClienteCadastrado } from "@/lib/clienteStorage";
import { api } from "@/api/frisoldasApi";
import { User, Mail, Phone } from "lucide-react";

export default function CadastroModal({ onComplete }) {
  const [form, setForm] = useState({ nome: "", email: "", whatsapp: "" });
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro("");
    if (!form.nome?.trim() || !form.whatsapp?.trim() || !form.email?.trim()) {
      setErro("Preencha nome, e-mail e WhatsApp para continuar.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        nome: form.nome.trim(),
        email: form.email.trim().toLowerCase(),
        whatsapp: form.whatsapp.trim(),
      };
      const saved = await api.entities.Cliente.create(payload);
      const cliente = {
        ...payload,
        id: saved?.id,
        created_date: saved?.created_date,
      };
      if (!isClienteCadastrado(cliente)) {
        throw new Error("Dados incompletos");
      }
      saveClienteLocal(cliente);
      onComplete?.(cliente);
    } catch {
      setErro(
        "Não foi possível concluir o cadastro. Verifique se o servidor está rodando (npm run dev) e tente novamente."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <${d} className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70 backdrop-blur-sm">
      <${d} className="bg-white rounded-t-3xl w-full max-w-md p-6 pb-10">
        <${d} className="mb-5">
          <h2 className="font-black text-xl text-gray-800">Bem-vindo à Frisoldas! 👋</h2>
          <p className="text-xs text-gray-500 mt-1">
            Cadastro obrigatório para usar o app. Seus dados ficam disponíveis para nossa equipe.
          </p>
        </${d}>

        <form onSubmit={handleSubmit} className="space-y-3">
          <${d} className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              required
              placeholder="Nome completo *"
              value={form.nome}
              onChange={(e) => setForm({ ...form, nome: e.target.value })}
              className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-frisblue/30 focus:border-frisblue"
            />
          </${d}>

          <${d} className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="email"
              required
              placeholder="E-mail *"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-frisblue/30 focus:border-frisblue"
            />
          </${d}>

          <${d} className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="tel"
              required
              placeholder="(22) 99999-9999 *"
              value={form.whatsapp}
              onChange={(e) => {
                const digits = e.target.value.replace(/\\D/g, "").slice(0, 11);
                let masked = digits;
                if (digits.length > 0) masked = "(" + digits.slice(0, 2);
                if (digits.length >= 3) masked += ") " + digits.slice(2, 7);
                if (digits.length >= 8) masked += "-" + digits.slice(7, 11);
                setForm({ ...form, whatsapp: masked });
              }}
              className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-frisblue/30 focus:border-frisblue"
            />
          </${d}>

          {erro && <p className="text-red-500 text-xs text-center">{erro}</p>}

          <button
            type="submit"
            disabled={saving}
            className="w-full frisoldas-gradient text-white font-bold py-4 rounded-2xl mt-2 shadow-lg hover:opacity-90 transition-all disabled:opacity-60"
          >
            {saving ? "Cadastrando..." : "Entrar no App 🚀"}
          </button>
        </form>
      </${d}>
    </${d}>
  );
}
`.replaceAll(`<${d}`, "<div").replaceAll(`</${d}>`, "</div>")
);

console.log("ok");
