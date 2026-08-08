import { useEffect, useMemo, useRef, useState } from 'react';

const Recognition = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

export default function VoiceAssistant({
  labels,
  speechLanguage,
  summaryText,
  checklistText,
  onTranscript,
}) {
  const recognitionRef = useRef(null);
  const [listening, setListening] = useState(false);
  const [lastTranscript, setLastTranscript] = useState('');
  const [status, setStatus] = useState(Recognition ? labels.voiceReady : labels.voiceUnavailable);

  const available = Boolean(Recognition);

  const speak = (text) => {
    if (!text || typeof window === 'undefined' || !window.speechSynthesis) {
      setStatus(labels.voiceUnavailable);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = speechLanguage;
    utterance.rate = 1;
    utterance.pitch = 1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setStatus(labels.voiceSpeaking);
  };

  useEffect(() => {
    if (!Recognition) {
      setStatus(labels.voiceUnavailable);
      return undefined;
    }

    const recognition = new Recognition();
    recognition.lang = speechLanguage;
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onstart = () => {
      setListening(true);
      setStatus(labels.voiceListening);
    };

    recognition.onresult = async (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim() || '';
      if (!transcript) {
        return;
      }

      setLastTranscript(transcript);
      setStatus(labels.voiceProcessing);

      const response = await onTranscript(transcript);
      if (response) {
        speak(response);
      }
    };

    recognition.onerror = (event) => {
      setListening(false);
      setStatus(`${labels.voiceError}: ${event.error}`);
    };

    recognition.onend = () => {
      setListening(false);
      setStatus(labels.voiceReady);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
      recognitionRef.current = null;
    };
  }, [Recognition, onTranscript, speechLanguage, labels]);

  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = speechLanguage;
    }
  }, [speechLanguage]);

  const canSpeak = useMemo(() => Boolean(typeof window !== 'undefined' && window.speechSynthesis), []);

  function startListening() {
    if (!recognitionRef.current) {
      setStatus(labels.voiceUnavailable);
      return;
    }

    try {
      recognitionRef.current.start();
    } catch {
      setStatus(labels.voiceUnavailable);
    }
  }

  function stopListening() {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }

  return (
    <section className="rounded-3xl border border-white/10 bg-slate-950/55 p-6 shadow-glow backdrop-blur-xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-white">{labels.voiceTitle}</h2>
          <p className="mt-1 text-sm text-slate-300">{labels.voiceSubtitle}</p>
        </div>
        <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-slate-200">
          {status}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={listening ? stopListening : startListening}
          className="rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-70"
          disabled={!available}
        >
          {listening ? labels.stopListening : labels.startListening}
        </button>
        <button
          type="button"
          onClick={() => speak(summaryText)}
          className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-70"
          disabled={!canSpeak}
        >
          {labels.speakSummary}
        </button>
        <button
          type="button"
          onClick={() => speak(checklistText)}
          className="rounded-full border border-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-70"
          disabled={!canSpeak}
        >
          {labels.speakChecklist}
        </button>
      </div>

      <p className="mt-4 text-sm leading-7 text-slate-300">{labels.voiceHint}</p>
      <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
        <p className="text-xs uppercase tracking-[0.25em] text-slate-400">{labels.voiceLastTranscript}</p>
        <p className="mt-2 min-h-[1.75rem] text-sm text-white">{lastTranscript || '—'}</p>
      </div>
    </section>
  );
}
