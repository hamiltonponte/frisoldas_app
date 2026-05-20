export function getSpeechRecognition() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

/**
 * Transcrição em tempo real enquanto o usuário fala (Chrome, Edge, Safari).
 * @returns {{ start: Function, stop: Function, getText: Function } | null}
 */
export function createLiveTranscriber({ lang = "pt-BR", onInterim } = {}) {
  const SR = getSpeechRecognition();
  if (!SR) return null;

  const rec = new SR();
  rec.lang = lang;
  rec.continuous = true;
  rec.interimResults = true;
  let finalText = "";

  rec.onresult = (event) => {
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const chunk = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalText += `${chunk} `;
      } else {
        interim += chunk;
      }
    }
    const combined = `${finalText}${interim}`.trim();
    onInterim?.(combined);
  };

  return {
    start: () => {
      finalText = "";
      rec.start();
    },
    stop: () => {
      try {
        rec.stop();
      } catch {
        /* já parado */
      }
    },
    abort: () => {
      try {
        rec.abort();
      } catch {
        /* ignore */
      }
    },
    getText: () => finalText.trim(),
    instance: rec,
  };
}
