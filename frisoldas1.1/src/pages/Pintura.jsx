import { useState } from "react";
import { useCatalogRefresh } from "@/lib/useCatalogRefresh";
import { api } from "@/api/frisoldasApi";
import AppLayout from "@/components/layout/AppLayout";
import { Link } from "react-router-dom";
import { ChevronRight, Paintbrush, Layers, Droplets, Wrench, Shield, Star, MessageCircle } from "lucide-react";

const produtos = [
  { emoji: "🎨", categoria: "Tintas", nome: "Tintas Automotivas", desc: "Base água e solvente, todas as cores, preparadas na hora com correspondência exata para o seu veículo." },
  { emoji: "🔧", categoria: "Lixa", nome: "Lixas Automotivas", desc: "Completa linha de lixas P80, P120, P180, P220, P320, P400 e P600 para preparação perfeita de superfície." },
  { emoji: "✨", categoria: "Verniz", nome: "Vernizes & Clearcoat", desc: "Alto brilho, proteção UV e resistência química. Acabamento profissional para pinturas automotivas." },
  { emoji: "🛡️", categoria: "Primer", nome: "Primers & Fundos", desc: "Proteção anticorrosiva e melhor aderência para sua pintura automotiva durar muito mais." },
  { emoji: "💧", categoria: "Solvente", nome: "Thinner & Solventes", desc: "Linha completa de diluentes e redutores para todos os tipos de tinta automotiva." },
  { emoji: "🎭", categoria: "Mascaramento", nome: "Mascaramento", desc: "Fitas crepe, papéis e plásticos para mascaramento profissional durante a pintura." },
];

const servicos = [
  { icon: Paintbrush, title: "Tinta na Hora", desc: "Correspondência de cor em minutos usando equipamento digital de última geração" },
  { icon: Layers, title: "Linha Completa", desc: "Do primer ao verniz, tudo que o profissional precisa em um só lugar" },
  { icon: Droplets, title: "Todas as Marcas", desc: "Standox, Sherwin-Williams, Lazzuril e outras grandes marcas disponíveis" },
  { icon: Wrench, title: "Lanternagem", desc: "Maior linha de material de lanternagem da região serrana e interior do RJ" },
];

const latarias = [
  "Capôs e Aletas para todos os modelos",
  "Parachoques dianteiro e traseiro",
  "Portas e painéis laterais",
  "Tetos e para-lamas",
  "Kits de emborrachamento",
  "Retrovisores e faróis",
  "Grades dianteiras",
  "Friso e molduras decorativas",
];

export default function Pintura() {
  const [promocoesPintura, setPromocoesPintura] = useState([]);

  useCatalogRefresh(() => {
    api.entities.Promocao.filter({ ativa: true, categoria: "pintura" }, "-created_date", 20)
      .then(setPromocoesPintura)
      .catch(() => setPromocoesPintura([]));
  }, []);

  return (
    <AppLayout>
      {/* Hero Pintura */}
      <div className="relative overflow-hidden" style={{ background: "linear-gradient(135deg, #1a237e 0%, #1a3fa0 40%, #7b1fa2 80%, #c2185b 100%)" }}>
        <div className="absolute inset-0 opacity-10">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="absolute rounded-full"
              style={{
                width: `${80 + i * 30}px`, height: `${80 + i * 30}px`,
                background: `rgba(255,255,255,0.3)`,
                top: `${i * 15}%`, right: `${i * 5}%`,
              }}
            />
          ))}
        </div>
        <div className="relative px-5 pt-14 pb-8 text-white">
          <div className="flex items-center gap-2 mb-3">
            <img
              src="https://www.frisoldas.com.br/wp-content/uploads/2025/06/NOVA-LOGO-SEM-FUNDO-1.png.webp"
              alt="Frisoldas"
              className="h-9 object-contain brightness-0 invert"
              onError={(e) => { e.target.style.display='none'; }}
            />
          </div>
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-3 py-1 text-xs font-semibold mb-3">
            <Paintbrush className="w-3.5 h-3.5" />
            Especialistas em Pintura Automotiva
          </div>
          <h1 className="text-3xl font-black leading-tight mb-2">
            🎨 Pintura &<br/>Lanternagem
          </h1>
          <p className="text-white/80 text-sm mb-5 leading-relaxed">
            Tinta preparada na hora · Maior linha de latarias da região serrana e interior do RJ
          </p>
          <Link
            to="/consultar"
            className="inline-flex items-center gap-2 bg-white text-purple-900 font-bold px-5 py-3 rounded-2xl shadow-lg text-sm hover:bg-gray-100 transition-all"
          >
            <MessageCircle className="w-4 h-4" />
            Consultar com Especialista
          </Link>
        </div>
      </div>

      {/* Outdoor Pintura */}
      <div className="mx-4 -mt-4 relative z-10 mb-5">
        <div className="bg-white rounded-2xl shadow-xl p-4 border border-purple-100">
          <div className="text-center">
            <div className="text-4xl mb-2">🎨</div>
            <h2 className="font-black text-lg text-gray-800">Preparação de Tinta na Hora</h2>
            <p className="text-gray-500 text-xs mt-1 mb-3">Tecnologia de correspondência de cores – a tinta certa para o seu carro em minutos</p>
            <div className="grid grid-cols-3 gap-2 mb-3">
              {["Base Água", "Esmalte", "Poliuretano"].map(t => (
                <div key={t} className="bg-purple-50 rounded-xl py-2 text-center">
                  <p className="text-xs font-bold text-purple-800">{t}</p>
                </div>
              ))}
            </div>
            <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-xl p-3 text-white text-xs font-semibold">
              ✅ Cor exata garantida para o seu veículo!
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 space-y-5">
        {/* Serviços */}
        <div>
          <h2 className="font-bold text-gray-800 text-base mb-3">Nossos Serviços</h2>
          <div className="grid grid-cols-2 gap-3">
            {servicos.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-white rounded-2xl p-3.5 border border-gray-100 shadow-sm">
                <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center mb-2">
                  <Icon className="w-5 h-5 text-purple-700" />
                </div>
                <h4 className="font-bold text-xs text-gray-800 mb-0.5">{title}</h4>
                <p className="text-[10px] text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Produtos */}
        <div>
          <h2 className="font-bold text-gray-800 text-base mb-3">🛍️ Linha de Produtos</h2>
          <div className="space-y-2.5">
            {produtos.map((p, i) => (
              <div key={i} className="bg-white rounded-2xl p-3.5 border border-gray-100 shadow-sm flex items-start gap-3">
                <span className="text-2xl">{p.emoji}</span>
                <div>
                  <p className="font-bold text-xs text-gray-800">{p.nome}</p>
                  <p className="text-[10px] text-gray-500 mt-0.5 leading-relaxed">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Promoções Pintura */}
        {promocoesPintura.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-gray-800 text-base">🔥 Ofertas em Pintura</h2>
              <Link to="/promocoes" className="text-frisblue text-xs font-semibold flex items-center gap-0.5">
                Ver todas <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {promocoesPintura.map((p, i) => (
                <div key={i} className="min-w-[150px] bg-white rounded-2xl p-3 border border-purple-100 shadow-sm flex-shrink-0">
                  <p className="text-xs font-bold text-gray-800 line-clamp-2 mb-1">{p.titulo}</p>
                  {p.preco_de && <p className="text-[10px] text-gray-400 line-through">R$ {Number(p.preco_de).toFixed(2)}</p>}
                  <p className="text-purple-700 font-black text-sm">R$ {Number(p.preco_por).toFixed(2)}</p>
                  {p.codigo && <p className="text-[9px] text-gray-400 mt-0.5">Cód: {p.codigo}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Maior Linha Latarias - OUTDOOR */}
        <div>
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-5 text-white relative overflow-hidden">
            <div className="absolute inset-0 opacity-5">
              <div className="absolute top-0 right-0 w-40 h-40 bg-white rounded-full -translate-y-20 translate-x-20" />
            </div>
            <div className="relative">
              <div className="text-3xl mb-2">🚗</div>
              <h3 className="font-black text-lg leading-tight mb-2">
                Maior Linha de Latarias, Parachoques e Material de Lanternagem
              </h3>
              <p className="text-gray-300 text-xs leading-relaxed mb-4">
                Da região serrana e interior do estado do Rio de Janeiro. Encontre tudo que precisa para reparo e estética do seu veículo.
              </p>
              <div className="grid grid-cols-2 gap-2 mb-4">
                {latarias.slice(0, 6).map((item, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-[10px] text-gray-300">
                    <div className="w-1.5 h-1.5 rounded-full bg-frisyellow flex-shrink-0" />
                    {item}
                  </div>
                ))}
              </div>
              <Link
                to="/consultar"
                className="inline-flex items-center gap-2 bg-frisyellow text-gray-900 font-bold px-4 py-2.5 rounded-xl text-xs hover:bg-yellow-400 transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                Consultar Peça
              </Link>
            </div>
          </div>
        </div>

        {/* Consultores */}
        <div className="mb-2">
          <div className="frisoldas-gradient rounded-2xl p-4 text-white">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-5 h-5" />
              <h3 className="font-bold text-sm">Consultores Especializados</h3>
            </div>
            <p className="text-blue-100 text-xs leading-relaxed mb-3">
              Nossa equipe é altamente treinada e dedicada. Cada consultor tem conhecimento técnico para oferecer o melhor produto para sua necessidade, com total segurança e confiança.
            </p>
            <div className="flex items-center gap-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 text-frisyellow fill-frisyellow" />
              ))}
              <span className="text-blue-100 text-xs ml-1">Atendimento 5 estrelas</span>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}