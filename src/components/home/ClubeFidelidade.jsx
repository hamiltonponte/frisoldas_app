import { Gift, Star, ShoppingBag, Info, CheckCircle, XCircle } from "lucide-react";
import { useState } from "react";

export default function ClubeFidelidade() {
  const [expandido, setExpandido] = useState(false);

  return (
    <div className="mx-4 mt-5">
      <div className="rounded-2xl overflow-hidden shadow-md border border-yellow-200">
        {/* Header */}
        <div className="gold-gradient p-4 text-white">
          <div className="flex items-center gap-2 mb-1">
            <Star className="w-5 h-5 fill-white text-white" />
            <span className="font-black text-lg">Clube Fidelidade Frisoldas</span>
          </div>
          <p className="text-yellow-100 text-xs">Compre, acumule pontos e ganhe prêmios!</p>
        </div>

        {/* Corpo */}
        <div className="bg-white p-4 space-y-3">
          {/* Como funciona */}
          <div className="bg-yellow-50 rounded-xl p-3">
            <p className="text-xs font-bold text-yellow-800 mb-2 flex items-center gap-1.5">
              <ShoppingBag className="w-3.5 h-3.5" /> Como funciona?
            </p>
            <p className="text-xs text-yellow-700 leading-relaxed">
              A cada compra acima de <span className="font-black">R$ 50,00</span> você acumula pontos que podem ser trocados por <span className="font-bold">prêmios ou descontos</span> nas próximas compras.
            </p>
          </div>

          {/* Pontuação exemplo */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { valor: "R$ 50", pontos: "1 pt" },
              { valor: "R$ 150", pontos: "3 pts" },
              { valor: "R$ 500", pontos: "10 pts" },
            ].map((item, i) => (
              <div key={i} className="bg-gray-50 rounded-xl p-2 text-center">
                <p className="text-xs font-black text-frisblue">{item.pontos}</p>
                <p className="text-[10px] text-gray-500">{item.valor}</p>
              </div>
            ))}
          </div>

          {/* Resgates */}
          <div className="flex items-center gap-2">
            <Gift className="w-4 h-4 text-yellow-600 flex-shrink-0" />
            <p className="text-xs text-gray-600">Troque seus pontos por <span className="font-bold text-gray-800">descontos, brindes e produtos exclusivos</span>.</p>
          </div>

          {/* Quem pode participar */}
          <button
            onClick={() => setExpandido(!expandido)}
            className="w-full flex items-center justify-between bg-blue-50 rounded-xl px-3 py-2.5 text-xs font-semibold text-frisblue"
          >
            <span className="flex items-center gap-1.5"><Info className="w-3.5 h-3.5" /> Quem pode participar?</span>
            <span>{expandido ? "▲" : "▼"}</span>
          </button>

          {expandido && (
            <div className="space-y-2 text-xs">
              <div className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                <p className="text-gray-700"><span className="font-bold">Clientes balcão</span> – que realizam compras presencialmente em nossas lojas.</p>
              </div>
              <div className="flex items-start gap-2">
                <XCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-gray-700"><span className="font-bold">Clientes ativados</span> (revendedores e atacado) <span className="font-semibold text-red-500">não participam</span> do clube.</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3 border border-gray-200">
                <p className="text-[11px] text-gray-500 leading-relaxed">
                  📋 <span className="font-semibold text-gray-700">Inscrição manual:</span> A participação no Clube Fidelidade é realizada <span className="font-bold">pelos administradores da Frisoldas</span>. Procure um de nossos atendentes na loja para solicitar seu cadastro.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}