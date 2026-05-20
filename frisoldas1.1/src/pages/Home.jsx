import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { api } from "@/api/frisoldasApi";
import AppLayout from "@/components/layout/AppLayout";
import { ChevronRight, Star, MessageCircle, Wrench, Paintbrush, Car, Shield, Clock, Award, Phone, MapPin, Zap } from "lucide-react";
import PecasCarrossel from "@/components/home/PecasCarrossel";
import { useCatalogRefresh } from "@/lib/useCatalogRefresh";


const ICON_MAP = { Wrench, Paintbrush, Car, Zap, Shield, Award, Phone, MapPin };

const defaultCategories = [
  { icon: "Wrench", label: "Autopeças", color: "bg-blue-50 text-frisblue", path: "/consultar" },
  { icon: "Paintbrush", label: "Tintas", color: "bg-purple-50 text-purple-700", path: "/pintura" },
  { icon: "Car", label: "Lanternagem", color: "bg-green-50 text-green-700", path: "/consultar" },
  { icon: "Zap", label: "Baterias", color: "bg-yellow-50 text-yellow-700", path: "/consultar" },
];

const diferenciais = [
  { icon: Shield, title: "Desde 1985", desc: "Mais de 40 anos de confiança na região serrana" },
  { icon: Award, title: "Maior Linha", desc: "Maior linha de latarias e parachoques da região serrana e interior do RJ" },
  { icon: Star, title: "Consultores Experts", desc: "Equipe altamente treinada e dedicada ao melhor atendimento" },
  { icon: Clock, title: "Resposta Rápida", desc: "Atendimento ágil diretamente no seu WhatsApp" },
];

export default function Home() {
  const [categorias, setCategorias] = useState([]);
  const [promocoes, setPromocoes] = useState([]);
  const [curiosidades, setCuriosidades] = useState([]);
  const [curIdx, setCurIdx] = useState(0);
  const promoRef = useRef(null);
  const promoIdxRef = useRef(0);

  useCatalogRefresh(() => {
    api.entities.Categoria.filter({ ativa: true }, "ordem", 20)
      .then((rows) => setCategorias([...rows].sort((a, b) => (a.ordem || 0) - (b.ordem || 0))))
      .catch(() => setCategorias([]));
    api.entities.Promocao.filter({ ativa: true, destaque: true }, "-created_date", 20)
      .then(setPromocoes)
      .catch(() => setPromocoes([]));
    api.entities.Curiosidade.filter({ ativa: true }, "-created_date", 20)
      .then(setCuriosidades)
      .catch(() => setCuriosidades([]));
  }, []);

  useEffect(() => {
    if (curiosidades.length === 0) return;
    const interval = setInterval(() => {
      setCurIdx(i => (i + 1) % curiosidades.length);
    }, 9000);
    return () => clearInterval(interval);
  }, [curiosidades]);

  const defaultCuriosidades = [
    { titulo: "Você sabia?", conteudo: "Trocar o óleo regularmente aumenta em até 50% a vida útil do motor do seu veículo." },
    { titulo: "Dica Frisoldas", conteudo: "Verificar a pressão dos pneus mensalmente melhora o consumo de combustível em até 3%." },
    { titulo: "Novidade Automotiva", conteudo: "A Frisoldas conta com a maior linha de latarias e parachoques da região serrana do RJ!" },
    { titulo: "Pintura Perfeita", conteudo: "Trabalhamos com preparação de tintas na hora, garantindo a cor exata do seu veículo." },
  ];

  const displayCuriosidades = curiosidades.length > 0 ? curiosidades : defaultCuriosidades;

  const defaultPromos = [
    { titulo: "Amortecedor Dianteiro", preco_por: 129.90, preco_de: 189.90, codigo: "AM001", _img: "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=300&h=200&fit=crop&q=80" },
    { titulo: "Pastilha de Freio Dianteira", preco_por: 89.90, preco_de: 130.00, codigo: "PF002", _img: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=300&h=200&fit=crop&q=80" },
    { titulo: "Filtro de Ar", preco_por: 34.90, preco_de: 55.00, codigo: "FA003", _img: "https://images.unsplash.com/photo-1609618486664-a8afc54a2e37?w=300&h=200&fit=crop&q=80" },
    { titulo: "Filtro de Óleo Universal", preco_por: 29.90, preco_de: 45.00, codigo: "FO004", _img: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=200&fit=crop&q=80" },
    { titulo: "Tinta Automotiva 900ml", preco_por: 119.90, preco_de: 160.00, codigo: "TA005", _img: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=300&h=200&fit=crop&q=80" },
  ];
  const displayPromos = promocoes.length > 0 ? promocoes : defaultPromos;
  const displayCategories = categorias.length > 0 ? categorias : defaultCategories;

  useEffect(() => {
    if (!displayPromos.length) return;
    const interval = setInterval(() => {
      promoIdxRef.current = (promoIdxRef.current + 1) % displayPromos.length;
      if (promoRef.current) {
        const cardWidth = promoRef.current.children[0]?.offsetWidth + 12 || 162;
        promoRef.current.scrollTo({ left: promoIdxRef.current * cardWidth, behavior: "smooth" });
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [displayPromos.length]);

  return (
    <AppLayout>
      {/* Hero */}
      <div className="frisoldas-gradient-dark text-white relative overflow-hidden">
        <div className="relative px-5 pt-14 pb-8">
          <div className="flex items-center justify-between mb-4">
            <img
              src="https://www.frisoldas.com.br/wp-content/uploads/2025/06/NOVA-LOGO-SEM-FUNDO-1.png.webp"
              alt="Frisoldas"
              className="h-12 object-contain brightness-0 invert"
              onError={(e) => { e.target.style.display='none'; }}
            />
            <a href="tel:2225244000" className="flex items-center gap-1.5 bg-white/15 backdrop-blur-sm rounded-full px-3 py-1.5 text-xs font-medium">
              <Phone className="w-3.5 h-3.5" />
              22 2524-4000
            </a>
          </div>
          <h1 className="text-3xl font-black leading-tight mb-2">
            Autopeças e tintas<br />com quem entende!
          </h1>
          <p className="text-blue-200 text-sm mb-6">
            Desde 1985 – referência em autopeças na região serrana do RJ
          </p>
          <Link
            to="/consultar"
            className="inline-flex items-center gap-2 bg-frisyellow text-gray-900 font-bold px-6 py-3 rounded-2xl shadow-lg text-sm hover:bg-yellow-400 transition-all pulse-blue"
          >
            <MessageCircle className="w-4 h-4" />
            Consultar Peça Agora
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Categories */}
      <div className="px-4 -mt-4 relative z-10">
        <div className="grid grid-cols-4 gap-2">
          {displayCategories.map((cat) => {
            const Icon = ICON_MAP[cat.icon] || Wrench;
            const label = cat.label;
            const color = cat.color || "bg-blue-50 text-frisblue";
            const path = cat.path || "/consultar";
            return (
              <Link key={cat.id || cat.slug || label} to={path} className="bg-white rounded-2xl p-3 flex flex-col items-center gap-1.5 shadow-sm border border-gray-100 hover:shadow-md transition-all active:scale-95">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden ${cat.imagem_url ? "" : color}`}>
                  {cat.imagem_url ? (
                    <img src={cat.imagem_url} alt={label} className="w-full h-full object-cover" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                </div>
                <span className="text-[10px] font-semibold text-gray-700 text-center leading-tight">{label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Curiosidade Rotativa */}
      <div className="mx-4 mt-4">
        <div className="frisoldas-gradient rounded-2xl p-5 text-white min-h-[130px] relative overflow-hidden">
          <div className="absolute top-3 right-3 text-[10px] text-blue-200 font-medium uppercase tracking-widest">💡 Você Sabia?</div>
          <h3 className="font-bold text-lg mt-5 mb-2 leading-snug">{displayCuriosidades[curIdx % displayCuriosidades.length]?.titulo}</h3>
          <p className="text-blue-100 text-sm leading-relaxed">{displayCuriosidades[curIdx % displayCuriosidades.length]?.conteudo}</p>
          <div className="flex gap-1.5 mt-4">
            {displayCuriosidades.slice(0, 5).map((_, i) => (
              <div key={i} className={`h-1.5 rounded-full transition-all ${i === curIdx % displayCuriosidades.length ? 'w-5 bg-white' : 'w-1.5 bg-white/40'}`} />
            ))}
          </div>
        </div>
      </div>

      <PecasCarrossel />

      {/* Promoções destaque */}
      {(promocoes.length > 0 || true) && (
        <div className="mt-5 px-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-gray-800 text-base">🔥 Promoções do Dia</h2>
            <Link to="/promocoes" className="text-frisblue text-xs font-semibold flex items-center gap-0.5">
              Ver todas <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
          <div ref={promoRef} className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide scroll-smooth">
            {displayPromos.map((p, i) => (
              <div key={i} className="min-w-[150px] bg-white rounded-2xl p-3 border border-gray-100 shadow-sm flex-shrink-0">
                <div className="rounded-xl h-20 mb-2 overflow-hidden bg-gray-100">
                  <img
                    src={p.imagem_url || p._img}
                    alt={p.titulo}
                    className="w-full h-full object-cover"
                    onError={e => { e.target.parentNode.style.background = "#eff6ff"; e.target.style.display = "none"; }}
                  />
                </div>
                <p className="text-xs font-semibold text-gray-800 leading-tight mb-1 line-clamp-2">{p.titulo}</p>
                {p.preco_de && <p className="text-[10px] text-gray-400 line-through">R$ {Number(p.preco_de).toFixed(2)}</p>}
                <p className="text-frisblue font-black text-sm">R$ {Number(p.preco_por).toFixed(2)}</p>
                {p.codigo && <p className="text-[9px] text-gray-400 mt-0.5">Cód: {p.codigo}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Destaque Pintura */}
      <div className="mx-4 mt-4">
        <Link to="/pintura">
          <div className="paint-gradient rounded-2xl p-4 text-white relative overflow-hidden">
            <div className="absolute right-0 top-0 bottom-0 w-28 flex items-center justify-center opacity-20">
              <Paintbrush className="w-24 h-24" />
            </div>
            <div className="relative">
              <span className="text-[10px] font-bold uppercase tracking-widest text-pink-200">🎨 Especialidade</span>
              <h3 className="text-lg font-black mt-1 leading-tight">Tintas &<br/>Pintura Automotiva</h3>
              <p className="text-white/80 text-xs mt-1 mb-3">Preparação de tintas na hora · Lixas · Lanternagem</p>
              <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm rounded-full px-3 py-1.5 text-xs font-semibold">
                Ver produtos <ChevronRight className="w-3 h-3" />
              </div>
            </div>
          </div>
        </Link>
      </div>

      {/* Diferenciais */}
      <div className="px-4 mt-5">
        <h2 className="font-bold text-gray-800 text-base mb-3">Por que escolher a Frisoldas?</h2>
        <div className="grid grid-cols-2 gap-3">
          {diferenciais.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-white rounded-2xl p-3.5 border border-gray-100 shadow-sm">
              <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center mb-2">
                <Icon className="w-5 h-5 text-frisblue" />
              </div>
              <h4 className="font-bold text-xs text-gray-800 mb-0.5">{title}</h4>
              <p className="text-[10px] text-gray-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Unidades */}
      <div className="mx-4 mt-5 mb-2">
        <div className="bg-frisblue rounded-2xl p-4 text-white">
          <h3 className="font-bold text-sm mb-3 flex items-center gap-2"><MapPin className="w-4 h-4" /> Nossas Unidades</h3>
          <div className="space-y-2">
            <div className="bg-white/10 rounded-xl p-2.5">
              <p className="font-semibold text-xs">Matriz</p>
              <p className="text-blue-200 text-[11px]">Av. Gov. Roberto Silveira, 2638 – Cons. Paulino, Nova Friburgo</p>
              <a href="https://wa.me/552225244000" target="_blank" rel="noreferrer" className="text-frisyellow text-[11px] font-bold mt-0.5 block">📱 22 2524-4000</a>
            </div>
            <div className="bg-white/10 rounded-xl p-2.5">
              <p className="font-semibold text-xs">Unidade Olaria</p>
              <p className="text-blue-200 text-[11px]">R. Jardel Hottz, 438 – Pqe. São Clemente, Nova Friburgo</p>
              <a href="https://wa.me/552225244001" target="_blank" rel="noreferrer" className="text-frisyellow text-[11px] font-bold mt-0.5 block">📱 22 2524-4001</a>
            </div>
            <div className="bg-white/10 rounded-xl p-2.5">
              <p className="font-semibold text-xs">🚧 Em Breve – Cordeiro!</p>
              <p className="text-blue-200 text-[11px]">Nova unidade Frisoldas chegando em Cordeiro – RJ. Fique ligado!</p>
            </div>
          </div>
          <div className="mt-3 text-center">
            <p className="text-blue-200 text-[10px]">Segunda a Sexta: 08h – 18h · Sábado: 08h – 13h</p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}