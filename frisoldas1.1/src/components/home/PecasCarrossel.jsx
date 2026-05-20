import { useEffect, useRef, useState } from "react";

const pecas = [
  {
    nome: "Amortecedores",
    img: "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?w=300&h=300&fit=crop&q=80",
    emoji: "🔩",
  },
  {
    nome: "Pastilhas de Freio",
    img: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=300&h=300&fit=crop&q=80",
    emoji: "🛑",
  },
  {
    nome: "Filtro de Ar",
    img: "https://images.unsplash.com/photo-1609618486664-a8afc54a2e37?w=300&h=300&fit=crop&q=80",
    emoji: "💨",
  },
  {
    nome: "Filtro de Óleo",
    img: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=300&fit=crop&q=80",
    emoji: "🛢️",
  },
  {
    nome: "Tintas Automotivas",
    img: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=300&h=300&fit=crop&q=80",
    emoji: "🎨",
  },
  {
    nome: "Vernizes",
    img: "https://images.unsplash.com/photo-1615397349754-cfa2066a298e?w=300&h=300&fit=crop&q=80",
    emoji: "✨",
  },
];

export default function PecasCarrossel() {
  const ref = useRef(null);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIdx(i => {
        const next = (i + 1) % pecas.length;
        if (ref.current) {
          const cardWidth = ref.current.children[0]?.offsetWidth + 12 || 124;
          ref.current.scrollTo({ left: next * cardWidth, behavior: "smooth" });
        }
        return next;
      });
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="mt-5 px-4">
      <h2 className="font-bold text-gray-800 text-base mb-3">🔧 Nossas Categorias</h2>
      <div ref={ref} className="flex gap-3 overflow-x-auto pb-3 scrollbar-hide scroll-smooth">
        {pecas.map((peca, i) => (
          <div key={i} className="flex-shrink-0 w-28 bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
            <div className="h-24 w-full overflow-hidden bg-gray-100 flex items-center justify-center">
              <img
                src={peca.img}
                alt={peca.nome}
                className="w-full h-full object-cover"
                onError={e => {
                  e.target.style.display = "none";
                  e.target.parentNode.innerHTML = `<span style="font-size:2rem">${peca.emoji}</span>`;
                }}
              />
            </div>
            <div className="p-2 text-center">
              <p className="text-[10px] font-bold text-gray-700 leading-tight">{peca.nome}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}