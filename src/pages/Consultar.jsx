import { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import AppLayout from "@/components/layout/AppLayout";
import FrisHeader from "@/components/shared/FrisHeader";
import { ChevronRight, Star, Clock, MessageCircle, ShoppingCart, Mic, MicOff, Camera, X, Send, CheckCircle, Users } from "lucide-react";

function VendedorCard({ vendedor, onSelect }) {
  const stars = Math.round(vendedor.avaliacao || 5);
  const tempoStr = vendedor.tempo_medio_resposta
    ? vendedor.tempo_medio_resposta < 60
      ? `~${vendedor.tempo_medio_resposta}min`
      : `~${Math.round(vendedor.tempo_medio_resposta / 60)}h`
    : "~5min";

  return (
    <button
      onClick={() => onSelect(vendedor)}
      className="w-full bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center gap-3 text-left hover:shadow-md hover:border-frisblue/30 transition-all active:scale-98"
    >
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-frisblue to-blue-400 flex items-center justify-center flex-shrink-0 overflow-hidden">
        {vendedor.foto_url ? (
          <img src={vendedor.foto_url} alt={vendedor.nome} className="w-full h-full object-cover" />
        ) : (
          <span className="text-white font-black text-xl">{vendedor.nome?.charAt(0)}</span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-gray-800 text-sm truncate">{vendedor.nome}</p>
        {vendedor.especialidade && (
          <p className="text-xs text-gray-500 truncate">{vendedor.especialidade}</p>
        )}
        <div className="flex items-center gap-2 mt-1">
          <div className="flex items-center gap-0.5">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className={`w-3 h-3 ${i < stars ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
            ))}
          </div>
        </div>
      </div>
      <div className="flex-shrink-0 text-right">
        <div className={`text-[10px] font-bold px-2 py-0.5 rounded-full mb-1 ${
          vendedor.atendimentos_pendentes > 3 ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'
        }`}>
          {vendedor.atendimentos_pendentes || 0} pendentes
        </div>
        <div className="flex items-center gap-1 text-[10px] text-gray-500 justify-end">
          <Clock className="w-3 h-3" />
          {tempoStr}
        </div>
      </div>
    </button>
  );
}

export default function Consultar() {
  const [step, setStep] = useState("cadastro"); // cadastro | vendedores | tipo | mensagem | aguardo
  const [cliente, setCliente] = useState({ nome: "", telefone: "", veiculo: "" });
  const [vendedores, setVendedores] = useState([]);
  const [vendedorSelecionado, setVendedorSelecionado] = useState(null);
  const [tipoConsulta, setTipoConsulta] = useState(null);
  const [mensagem, setMensagem] = useState("");
  const [fotos, setFotos] = useState([]);
  const [gravando, setGravando] = useState(false);
  const [transcrevendo, setTranscrevendo] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (step === "vendedores") {
      base44.entities.Vendedor.filter({ ativo: true }, 'atendimentos_pendentes', 20)
        .then(setVendedores)
        .catch(() => {
          setVendedores([
            { id: "1", nome: "Douglas Guimarães", especialidade: "Autopeças em Geral", atendimentos_pendentes: 1, tempo_medio_resposta: 5, avaliacao: 5, whatsapp: "552225244000" },
            { id: "2", nome: "Carlos Alberto", especialidade: "Pintura & Lanternagem", atendimentos_pendentes: 3, tempo_medio_resposta: 8, avaliacao: 5, whatsapp: "552225244000" },
            { id: "3", nome: "Felipe Bezerra", especialidade: "Baterias & Elétrica", atendimentos_pendentes: 0, tempo_medio_resposta: 3, avaliacao: 5, whatsapp: "552225244001" },
          ]);
        });
    }
  }, [step]);

  const handleCadastro = (e) => {
    e.preventDefault();
    if (!cliente.nome || !cliente.telefone) return;
    setStep("vendedores");
  };

  const handleSelectVendedor = (v) => {
    setVendedorSelecionado(v);
    setStep("tipo");
  };

  const handleTipo = (tipo) => {
    setTipoConsulta(tipo);
    setStep("mensagem");
  };

  const handleGravar = async () => {
    if (gravando) {
      mediaRecorderRef.current?.stop();
      setGravando(false);
      return;
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mr = new MediaRecorder(stream);
    mediaRecorderRef.current = mr;
    audioChunksRef.current = [];
    mr.ondataavailable = (e) => audioChunksRef.current.push(e.data);
    mr.onstop = async () => {
      stream.getTracks().forEach(t => t.stop());
      const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      const audioFile = new File([blob], 'audio.webm', { type: 'audio/webm' });
      setTranscrevendo(true);
      const { file_url } = await base44.integrations.Core.UploadFile({ file: audioFile });
      const texto = await base44.integrations.Core.TranscribeAudio({ audio_url: file_url });
      const organizado = await base44.integrations.Core.InvokeLLM({
        prompt: `Organize a seguinte lista de peças de forma clara e estruturada para enviar a um vendedor de autopeças: "${texto}". Mantenha os itens em lista numerada, sem adicionar informações que não foram mencionadas.`,
      });
      setMensagem(prev => prev ? prev + "\n\n" + organizado : organizado);
      setTranscrevendo(false);
    };
    mr.start();
    setGravando(true);
  };

  const handleFoto = async (e) => {
    const files = Array.from(e.target.files || []);
    for (const file of files) {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setFotos(prev => [...prev, file_url]);
    }
  };

  const handleEnviar = async () => {
    if (!mensagem.trim() && fotos.length === 0) return;
    setEnviando(true);

    await base44.entities.Atendimento.create({
      cliente_nome: cliente.nome,
      cliente_telefone: cliente.telefone,
      vendedor_id: vendedorSelecionado.id,
      vendedor_nome: vendedorSelecionado.nome,
      tipo: tipoConsulta,
      mensagem,
      fotos_urls: fotos,
      status: "pendente",
    });

    // Incrementa atendimentos pendentes do vendedor
    base44.entities.Vendedor.update(vendedorSelecionado.id, {
      atendimentos_pendentes: (vendedorSelecionado.atendimentos_pendentes || 0) + 1
    }).catch(() => {});

    // Monta mensagem WhatsApp
    const emoji = tipoConsulta === "orcamento" ? "💰" : "🛒";
    const tipo = tipoConsulta === "orcamento" ? "ORÇAMENTO" : "COMPRA";
    let waMsg = `${emoji} *CONSULTA DE ${tipo} - Frisoldas App*\n\n`;
    waMsg += `👤 *Cliente:* ${cliente.nome}\n`;
    waMsg += `📱 *WhatsApp:* ${cliente.telefone}\n`;
    if (cliente.veiculo) waMsg += `🚗 *Veículo:* ${cliente.veiculo}\n`;
    waMsg += `\n📋 *Itens Solicitados:*\n${mensagem}`;
    if (fotos.length > 0) waMsg += `\n\n📷 *Fotos anexadas:* ${fotos.length} imagem(ns) enviada(s)`;

    const waNum = vendedorSelecionado.whatsapp?.replace(/\D/g, "") || "552225244000";
    const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(waMsg)}`;
    window.open(waUrl, "_blank");

    setEnviando(false);
    setStep("aguardo");
  };

  return (
    <AppLayout>
      <FrisHeader
        title={step === "cadastro" ? "Consultar Peça" : step === "vendedores" ? "Escolha seu Consultor" : step === "tipo" ? "Tipo de Consulta" : step === "mensagem" ? "Sua Solicitação" : "Aguardando..."}
        subtitle={step === "cadastro" ? "Atendimento direto pelo WhatsApp" : step === "vendedores" ? "Consultores treinados e dedicados" : undefined}
      />

      <div className="px-4 py-5 max-w-lg mx-auto">

        {/* STEP: CADASTRO */}
        {step === "cadastro" && (
          <form onSubmit={handleCadastro} className="space-y-4">
            <div className="bg-blue-50 rounded-2xl p-4 text-center mb-2">
              <Users className="w-8 h-8 text-frisblue mx-auto mb-2" />
              <p className="text-frisblue font-semibold text-sm">Consultores especializados prontos para atender você diretamente no WhatsApp!</p>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Seu Nome *</label>
              <input
                type="text"
                required
                value={cliente.nome}
                onChange={e => setCliente({ ...cliente, nome: e.target.value })}
                placeholder="Nome completo"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-frisblue/30 focus:border-frisblue"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">WhatsApp *</label>
              <input
                type="tel"
                required
                value={cliente.telefone}
                onChange={e => setCliente({ ...cliente, telefone: e.target.value })}
                placeholder="(22) 99999-9999"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-frisblue/30 focus:border-frisblue"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Veículo (opcional)</label>
              <input
                type="text"
                value={cliente.veiculo}
                onChange={e => setCliente({ ...cliente, veiculo: e.target.value })}
                placeholder="Ex: Chevrolet Onix 2022"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-frisblue/30 focus:border-frisblue"
              />
            </div>
            <button type="submit" className="w-full frisoldas-gradient text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg hover:opacity-90 transition-all">
              <MessageCircle className="w-5 h-5" />
              Escolher Consultor
              <ChevronRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* STEP: VENDEDORES */}
        {step === "vendedores" && (
          <div className="space-y-3">
            <p className="text-xs text-gray-500 mb-1">Olá, <span className="font-semibold text-gray-700">{cliente.nome}</span>! Selecione um consultor:</p>
            {vendedores.map(v => (
              <VendedorCard key={v.id} vendedor={v} onSelect={handleSelectVendedor} />
            ))}
          </div>
        )}

        {/* STEP: TIPO */}
        {step === "tipo" && vendedorSelecionado && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 bg-gray-50 rounded-2xl p-3">
              <div className="w-12 h-12 rounded-xl bg-frisblue flex items-center justify-center">
                <span className="text-white font-black text-lg">{vendedorSelecionado.nome?.charAt(0)}</span>
              </div>
              <div>
                <p className="font-bold text-sm text-gray-800">{vendedorSelecionado.nome}</p>
                <p className="text-xs text-gray-500">{vendedorSelecionado.especialidade}</p>
              </div>
            </div>
            <p className="text-sm font-semibold text-gray-700 text-center">O que você precisa?</p>
            <button
              onClick={() => handleTipo("orcamento")}
              className="w-full bg-white border-2 border-frisblue rounded-2xl p-5 text-left hover:bg-blue-50 transition-all active:scale-98"
            >
              <div className="text-2xl mb-1">💰</div>
              <p className="font-bold text-gray-800">Solicitar Orçamento</p>
              <p className="text-xs text-gray-500 mt-0.5">Receba valores e disponibilidade antes de decidir</p>
            </button>
            <button
              onClick={() => handleTipo("compra")}
              className="w-full bg-white border-2 border-gray-200 rounded-2xl p-5 text-left hover:border-frisblue hover:bg-blue-50 transition-all active:scale-98"
            >
              <div className="text-2xl mb-1">🛒</div>
              <p className="font-bold text-gray-800">Quero Comprar</p>
              <p className="text-xs text-gray-500 mt-0.5">Já sei o que preciso, quero finalizar a compra</p>
            </button>
          </div>
        )}

        {/* STEP: MENSAGEM */}
        {step === "mensagem" && (
          <div className="space-y-4">
            <div className="bg-blue-50 rounded-xl p-3 flex items-center gap-2">
              <span className="text-lg">{tipoConsulta === "orcamento" ? "💰" : "🛒"}</span>
              <div>
                <p className="text-xs font-semibold text-frisblue">
                  {tipoConsulta === "orcamento" ? "Orçamento" : "Compra"} com {vendedorSelecionado?.nome}
                </p>
                <p className="text-[10px] text-gray-500">Informe os itens que você precisa</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Descreva os itens necessários *</label>
              <textarea
                value={mensagem}
                onChange={e => setMensagem(e.target.value)}
                placeholder={"Ex:\n1. Filtro de óleo - Chevrolet Onix 1.0\n2. Pastilha de freio dianteira\n3. Correia dentada..."}
                rows={5}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-frisblue/30 focus:border-frisblue resize-none"
              />
            </div>

            {/* Audio */}
            <div className="flex gap-2">
              <button
                onClick={handleGravar}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all ${
                  gravando
                    ? 'bg-red-500 text-white animate-pulse'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {gravando ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                {gravando ? 'Parar Gravação' : transcrevendo ? 'Transcrevendo...' : 'Gravar Áudio'}
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200"
              >
                <Camera className="w-4 h-4" />
                Adicionar Foto
              </button>
              <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleFoto} className="hidden" />
            </div>

            {fotos.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                {fotos.map((url, i) => (
                  <div key={i} className="relative w-16 h-16 rounded-xl overflow-hidden">
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    <button
                      onClick={() => setFotos(prev => prev.filter((_, j) => j !== i))}
                      className="absolute top-0.5 right-0.5 bg-red-500 rounded-full w-4 h-4 flex items-center justify-center"
                    >
                      <X className="w-2.5 h-2.5 text-white" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={handleEnviar}
              disabled={enviando || (!mensagem.trim() && fotos.length === 0)}
              className="w-full frisoldas-gradient text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-all"
            >
              <Send className="w-5 h-5" />
              {enviando ? 'Enviando...' : 'Enviar pelo WhatsApp'}
            </button>
          </div>
        )}

        {/* STEP: AGUARDO */}
        {step === "aguardo" && (
          <div className="text-center py-8 space-y-4">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-10 h-10 text-green-500" />
            </div>
            <h2 className="font-black text-xl text-gray-800">Mensagem Enviada! ✅</h2>
            <p className="text-gray-500 text-sm leading-relaxed px-4">
              Sua consulta foi enviada para <span className="font-semibold text-gray-700">{vendedorSelecionado?.nome}</span> pelo WhatsApp. Você já será atendido em breve!
            </p>
            <div className="frisoldas-gradient rounded-2xl p-4 text-white text-sm">
              <p className="font-bold mb-1">⏳ Enquanto você aguarda...</p>
              <p className="text-blue-100 text-xs">Confira nossas promoções do dia e novidades automotivas!</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => { setStep("cadastro"); setMensagem(""); setFotos([]); setVendedorSelecionado(null); }}
                className="flex-1 border-2 border-frisblue text-frisblue font-bold py-3 rounded-2xl text-sm hover:bg-blue-50 transition-all"
              >
                Nova Consulta
              </button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}