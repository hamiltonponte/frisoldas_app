const pecas = [
  {
    nome: "Amortecedores",
    img: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=300&fit=crop",
    emoji: "🔩"
  },
  {
    nome: "Pastilhas de Freio",
    img: "https://images.unsplash.com/photo-1600706432502-77a0e2e32790?w=300&h=300&fit=crop",
    emoji: "🛑"
  },
  {
    nome: "Filtro de Ar",
    img: "https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=300&h=300&fit=crop",
    emoji: "💨"
  },
  {
    nome: "Filtro de Óleo",
    img: "https://images.unsplash.com/photo-1632823471565-1ecdf5c6da2e?w=300&h=300&fit=crop",
    emoji: "🛢️"
  },
  {
    nome: "Tintas Automotivas",
    img: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=300&h=300&fit=crop",
    emoji: "🎨"
  },
  {
    nome: "Pistolas de Pintura",
    img: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=300&h=300&fit=crop",
    emoji: "🔫"
  },
];

export default function PecasCarrossel() {
  return (
    <div className="mt-5 px-4">
      <h2 className="font-bold text-gray-800 text-base mb-3">🔧 Nossas Categorias</h2>
      <div className="flex gap-3 overflow-x-auto pb-3 scrollbar-hide">
        {pecas.map((peca, i) => (
          <div key={i} className="flex-shrink-0 w-28 bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
            <div className="h-24 w-full overflow-hidden bg-gray-100">
              <img
                src={peca.img}
                alt={peca.nome}
                className="w-full h-full object-cover"
                onError={e => {
                  e.target.style.display = "none";
                  e.target.nextSibling.style.display = "flex";
                }}
              />
              <div style={{ display: "none" }} className="w-full h-full items-center justify-center text-3xl bg-blue-50">
                {peca.emoji}
              </div>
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