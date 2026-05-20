import { readFileSync, writeFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const p = path.join(path.dirname(fileURLToPath(import.meta.url)), "../src/pages/Consultar.jsx");
let s = readFileSync(p, "utf8");

s = s.replace(
  /\s*\{\/\* STEP: TIPO \*\/\}[\s\S]*?\{\/\* STEP: MENSAGEM \*\/\}/,
  "\n\n        {/* STEP: MENSAGEM */}"
);

const headerOld = `            <motionSpinner className="bg-blue-50 rounded-xl p-3 flex items-center gap-2">
              <span className="text-lg">{tipoConsulta === "orcamento" ? "💰" : "🛒"}</span>
              <div>
                <p className="text-xs font-semibold text-frisblue">{tipoConsulta === "orcamento" ? "Orçamento" : "Compra"} com {vendedorSelecionado?.nome}</p>
                <p className="text-[10px] text-gray-500">Informe os itens que você precisa</p>
              </div>
            </motionSpinner>`.replaceAll("motionSpinner", "motionSpinner");

const headerNew = `            <div className="bg-blue-50 rounded-xl p-3 flex items-center gap-2">
              <span className="text-lg">💰</span>
              <motionSpinner>
                <p className="text-xs font-semibold text-frisblue">Consulta de peças com {vendedorSelecionado?.nome}</p>
                <p className="text-[10px] text-gray-500">Orçamento válido por 5 dias · avalie ao final do atendimento</p>
              </motionSpinner>
            </motionSpinner>`.replaceAll("motionSpinner", "div");

s = s.replace(
  /            <div className="bg-blue-50 rounded-xl p-3 flex items-center gap-2">\s*<span className="text-lg">\{tipoConsulta[\s\S]*?Informe os itens que você precisa<\/p>\s*<\/motionSpinner>\s*<\/motionSpinner>/,
  headerNew
);

s = s.replace(
  /            <div className="bg-blue-50 rounded-xl p-3 flex items-center gap-2">\s*<span className="text-lg">\{tipoConsulta[\s\S]*?Informe os itens que você precisa<\/p>\s*<\/div>\s*<\/motionSpinner>/,
  headerNew
);

// try simpler replace for header
if (s.includes("tipoConsulta")) {
  s = s.replace(
    `<span className="text-lg">{tipoConsulta === "orcamento" ? "💰" : "🛒"}</span>
              <div>
                <p className="text-xs font-semibold text-frisblue">{tipoConsulta === "orcamento" ? "Orçamento" : "Compra"} com {vendedorSelecionado?.nome}</p>
                <p className="text-[10px] text-gray-500">Informe os itens que você precisa</p>
              </div>`,
    `<span className="text-lg">💰</span>
              <div>
                <p className="text-xs font-semibold text-frisblue">Consulta de peças com {vendedorSelecionado?.nome}</p>
                <p className="text-[10px] text-gray-500">Orçamento válido por 5 dias · avalie ao final do atendimento</p>
              </motionSpinner>`.replace("</motionSpinner>", "</motionSpinner>").replace("motionSpinner", "div")
  );
  s = s.replace("</motionSpinner>", "</div>").replace("<motionSpinner>", "<div>");
}

s = s.replace(/\s*\{\/\* Avaliação \*\/\}[\s\S]*?Avaliar Atendimento[\s\S]*?\)\}\s*\n/, "\n");

s = s.replace(
  /\s*\{showAvaliacao && atendimentoCriado && \([\s\S]*?AvaliacaoModal[\s\S]*?\)\}\s*/,
  "\n"
);

if (!s.includes("showAvisoModal && vendedorSelecionado")) {
  s = s.replace(
    "    </AppLayout>",
    `      {showAvisoModal && vendedorSelecionado && (
        <ConsultaAvisoModal
          vendedorNome={vendedorSelecionado.nome}
          onContinuar={handleContinuarAviso}
          onFechar={handleFecharAviso}
        />
      )}
    </AppLayout>`
  );
}

s = s.replaceAll("setShowAvaliacao(false)", "setShowAvisoModal(false)");

const aguardoInsert = `            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-left mx-2">
              <p className="text-xs text-amber-900"><strong>Orçamento:</strong> valores válidos por 5 dias corridos.</p>
            </div>

            <div className="bg-blue-50 border border-frisblue/20 rounded-2xl p-3 text-left mx-2">
              <p className="text-xs text-gray-700 flex items-start gap-2">
                <Star className="w-4 h-4 text-frisblue fill-frisyellow flex-shrink-0 mt-0.5" />
                <span>Ao final do atendimento, você será convidado a <strong>avaliar no app</strong>. Sua opinião é essencial para mantermos um ótimo atendimento.</span>
              </p>
            </div>

`;

if (!s.includes("valores válidos por 5 dias corridos")) {
  s = s.replace(
    /Sua consulta foi enviada para[\s\S]*?pelo WhatsApp\.\s*<\/p>/,
    (m) => m + "\n            </p>\n\n" + aguardoInsert.trim().replace(/^            /gm, "")
  );
  // fix double </p> if broken - read and fix manually
}

writeFileSync(p, s);
console.log("tipo removed:", !s.includes('step === "tipo"'));
console.log("tipoConsulta:", s.includes("tipoConsulta"));
console.log("modal:", s.includes("ConsultaAvisoModal"));
