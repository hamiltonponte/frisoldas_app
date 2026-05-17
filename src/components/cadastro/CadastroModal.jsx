import { useState } from "react";
import { saveClienteLocal } from "@/lib/clienteStorage";
import { X, User, Mail, Phone, MapPin } from "lucide-react";

export default function CadastroModal({ onClose }) {
  const [form, setForm] = useState({ nome: "", email: "", whatsapp: "", endereco: "" });
  const [saving, setSaving] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.nome || !form.whatsapp) return;
    setSaving(true);
    saveClienteLocal(form);
    setSaving(false);
    onClose(form);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-t-3xl w-full max-w-md p-6 pb-10 animate-in slide-in-from-bottom duration-300">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-black text-xl text-gray-800">Bem-vindo à Frisoldas! 👋</h2>
            <p className="text-xs text-gray-500 mt-0.5">Cadastre-se para começar a consultar</p>
          </div>
          <button onClick={() => onClose(null)} className="p-2 bg-gray-100 rounded-xl">
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              required
              placeholder="Nome completo *"
              value={form.nome}
              onChange={e => setForm({ ...form, nome: e.target.value })}
              className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-frisblue/30 focus:border-frisblue"
            />
          </div>

          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="email"
              placeholder="E-mail *"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-frisblue/30 focus:border-frisblue"
            />
          </div>

          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="tel"
              required
              placeholder="(22) 99999-9999"
              value={form.whatsapp}
              onChange={e => {
                const digits = e.target.value.replace(/\D/g, "").slice(0, 11);
                let masked = digits;
                if (digits.length > 0) masked = "(" + digits.slice(0, 2);
                if (digits.length >= 3) masked += ") " + digits.slice(2, 7);
                if (digits.length >= 8) masked += "-" + digits.slice(7, 11);
                setForm({ ...form, whatsapp: masked });
              }}
              className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-frisblue/30 focus:border-frisblue"
            />
          </div>

          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Endereço (para entregas)"
              value={form.endereco}
              onChange={e => setForm({ ...form, endereco: e.target.value })}
              className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-frisblue/30 focus:border-frisblue"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full frisoldas-gradient text-white font-bold py-4 rounded-2xl mt-2 shadow-lg hover:opacity-90 transition-all"
          >
            Entrar no App 🚀
          </button>
        </form>
      </div>
    </div>
  );
}