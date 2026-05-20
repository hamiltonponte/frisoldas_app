import { useState, useEffect } from "react";
import { api } from "@/api/frisoldasApi";
import AppLayout from "@/components/layout/AppLayout";
import FrisHeader from "@/components/shared/FrisHeader";
import { Tag, Wrench, Paintbrush, Car, Zap, Star, Search, ShoppingCart, Check } from "lucide-react";
import { addCarrinho } from "@/lib/carrinho";
import { useCatalogRefresh } from "@/lib/useCatalogRefresh";

const categorias = [
  { id: "todos", label: "Todos" },
  { id: "autopecas", label: "Autopeças" },
  { id: "pintura", label: "Pintura" },
  { id: "lanternagem", label: "Lanternagem" },
  { id: "baterias", label: "Baterias" },
  { id: "acessorios", label: "Acessórios" },
  { id: "estetica", label: "Estética" },
];

const catIcons = {
  autopecas: Wrench,
  pintura: Paintbrush,
  lanternagem: Car,
  baterias: Zap,
  acessorios: Star,
  estetica: Star,
};

const defaultPromocoes = [
  { titulo: "Filtro de Óleo Universal", descricao: "Compatível com os principais modelos", preco_por: 29.90, preco_de: 45.00, codigo: "FO001", categoria: "autopecas" },
  { titulo: "Pastilha de Freio Dianteira", descricao: "Alta performance e durabilidade", preco_por: 89.90, preco_de: 130.00, codigo: "PF002", categoria: "autopecas" },
  { titulo: "Tinta Automotiva Base Água 900ml", descricao: "Todas as cores disponíveis", preco_por: 119.90, preco_de: 159.90, codigo: "TA003", categoria: "pintura" },
  { titulo: "Kit Lixa Automotiva P80/P120/P220", descricao: "Para preparação de superfície", preco_por: 34.90, preco_de: 55.00, codigo: "KL004", categoria: "lanternagem" },
  { titulo: "Bateria 60Ah Selada", descricao: "Garantia de 12 meses", preco_por: 389.90, preco_de: 459.90, codigo: "BA005", categoria: "baterias" },
  { titulo: "Verniz Automotivo 900ml", descricao: "Alto brilho e proteção UV", preco_por: 89.90, preco_de: 119.90, codigo: "VA006", categoria: "pintura" },
  { titulo: "Parachoque Dianteiro Onix", descricao: "Original e de qualidade", preco_por: 299.90, preco_de: 420.00, codigo: "PD007", categoria: "lanternagem" },
  { titulo: "Faixa de Borracha Porta", descricao: "Universal todos os modelos", preco_por: 49.90, preco_de: 70.00, codigo: "FB008", categoria: "acessorios" },
];

function AddCartButton({ item }) {
  const [added, setAdded] = useState(false);

  const handleAdd = (e) => {
    e.stopPropagation();
    addCarrinho(item);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <button
      onClick={handleAdd}
      className={`mt-2 w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
        added ? "bg-green-500 text-white" : "bg-frisblue text-white hover:bg-frisblue/90"
      }`}
    >
      {added ? <Check className="w-3.5 h-3.5" /> : <ShoppingCart className="w-3.5 h-3.5" />}
      {added ? "Adicionado!" : "Adicionar"}
    </button>
  );
}

export default function Promocoes() {
  const [promocoes, setPromocoes] = useState([]);
  const [catAtiva, setCatAtiva] = useState("todos");
  const [busca, setBusca] = useState("");
  const [loading, setLoading] = useState(true);

  useCatalogRefresh(() => {
    setLoading(true);
    api.entities.Promocao.filter({ ativa: true }, "-created_date", 100)
      .then((data) => {
        setPromocoes(data || []);
        setLoading(false);
      })
      .catch(() => {
        setPromocoes([]);
        setLoading(false);
      });
  }, []);

  const filtradas = promocoes.filter(p => {
    const matchCat = catAtiva === "todos" || p.categoria === catAtiva;
    const matchBusca = !busca || p.titulo?.toLowerCase().includes(busca.toLowerCase()) || p.codigo?.toLowerCase().includes(busca.toLowerCase());
    return matchCat && matchBusca;
  });

  const desconto = (de, por) => Math.round(((de - por) / de) * 100);

  return (
    <AppLayout>
      <FrisHeader title="Promoções do Dia" subtitle="Ofertas atualizadas diariamente" />

      <div className="px-4 py-4">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar por nome ou código..." className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-frisblue/30 focus:border-frisblue" />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
          {categorias.map(cat => (
            <button key={cat.id} onClick={() => setCatAtiva(cat.id)} className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${catAtiva === cat.id ? 'bg-frisblue text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
              {cat.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3">
            {[...Array(4)].map((_, i) => <div key={i} className="bg-gray-100 rounded-2xl h-56 animate-pulse" />)}
          </div>
        ) : (
          <>
            <p className="text-xs text-gray-500 mb-3">{filtradas.length} produto(s) encontrado(s)</p>
            <div className="grid grid-cols-2 gap-3">
              {filtradas.map((p, i) => {
                const Icon = catIcons[p.categoria] || Tag;
                const desc = p.preco_de ? desconto(p.preco_de, p.preco_por) : null;
                return (
                  <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 h-28 flex items-center justify-center relative">
                      {p.imagem_url ? <img src={p.imagem_url} alt={p.titulo} className="w-full h-full object-cover" /> : <Icon className="w-12 h-12 text-frisblue/30" />}
                      {desc && <div className="absolute top-2 right-2 bg-red-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-lg">-{desc}%</div>}
                    </div>
                    <div className="p-3">
                      <p className="text-xs font-bold text-gray-800 leading-tight mb-1 line-clamp-2">{p.titulo}</p>
                      {p.descricao && <p className="text-[10px] text-gray-400 mb-1.5 line-clamp-1">{p.descricao}</p>}
                      {p.preco_de && <p className="text-[10px] text-gray-400 line-through">R$ {Number(p.preco_de).toFixed(2)}</p>}
                      <p className="text-frisblue font-black text-base">R$ {Number(p.preco_por).toFixed(2)}</p>
                      {p.codigo && <span className="bg-gray-100 text-gray-600 text-[9px] font-mono px-2 py-0.5 rounded-md mt-1 inline-block">Cód: {p.codigo}</span>}
                      <AddCartButton item={p} />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}