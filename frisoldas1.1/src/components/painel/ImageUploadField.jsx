import { useState } from "react";
import { Upload, X } from "lucide-react";
import { api } from "@/api/frisoldasApi";

export default function ImageUploadField({ label = "Imagem", value, onChange }) {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await api.integrations.Core.UploadFile({ file });
      onChange(file_url);
    } catch {
      alert("Erro ao enviar imagem. Tente novamente.");
    } finally {
      setUploading(false);
    }
  };

  const src = value && (value.startsWith("http") || value.startsWith("/")) ? value : null;

  return (
    <div>
      {label && <p className="text-xs font-semibold text-gray-600 mb-1.5">{label}</p>}
      {src && (
        <div className="relative mb-2 rounded-xl overflow-hidden h-28 bg-gray-100">
          <img src={src} alt="" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
      <label className="flex items-center justify-center gap-2 border-2 border-dashed border-gray-200 rounded-xl py-3 cursor-pointer hover:border-frisblue hover:bg-blue-50/50 transition-colors">
        <Upload className="w-4 h-4 text-frisblue" />
        <span className="text-xs font-semibold text-gray-600">
          {uploading ? "Enviando..." : src ? "Trocar imagem" : "Enviar imagem"}
        </span>
        <input type="file" accept="image/*" className="hidden" onChange={handleFile} disabled={uploading} />
      </label>
      <input
        type="text"
        placeholder="Ou cole a URL da imagem"
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs mt-2"
      />
    </div>
  );
}
