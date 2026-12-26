import React, { useState } from 'react';
import { BotMessageSquare, Send, ShieldAlert } from 'lucide-react';
import { useUmmah } from '../context/UmmahContext';
import { NoorMarkdown } from './NoorMarkdown';

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

const STARTER_PROMPTS = [
  'Explain the meaning and themes of Surah Al-Asr with Quranic context.',
  'What do Sahih al-Bukhari and Sahih Muslim teach about kindness to neighbours?',
  'Explain the difference between Fard, Wajib, and Sunnah across recognised schools.',
  'Break down the Arabic root س-ل-م (S-L-M) and related Quranic vocabulary.',
  'Summarise the lessons of patience from the story of Prophet Yusuf عليه السلام.',
];

export function NoorAISection() {
  const { preferences, getToken } = useUmmah();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendQuestion = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const nextHistory = [...messages, { role: 'user' as const, text: trimmed }];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const token = await getToken();
      const res = await fetch('/api/noor/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          question: trimmed,
          history: messages,
          language: preferences.preferredLanguage,
        }),
      });
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (!contentType.includes('application/json')) {
        throw new Error(
          res.status === 404
            ? 'Noor AI endpoint (/api/noor/ask) was not found on this deployment. Please redeploy the latest version with the api/ serverless function.'
            : `Noor AI returned an unexpected response (HTTP ${res.status}).`
        );
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Noor AI could not respond.');
      }
      setMessages([...nextHistory, { role: 'model', text: data.answer }]);
    } catch (err: any) {
      setError(err.message || 'Unable to reach Noor AI.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  return (
    <div className="space-y-6">
      <header className="rounded-3xl bg-[#022C22] text-[#F8F5EC] p-6 sm:p-8 border border-[#C6A45C]/25 islamic-geometric-bg">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs text-[#C6A45C]">Source-Grounded Islamic Research Companion</p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1 flex items-center gap-2.5">
              <BotMessageSquare className="w-7 h-7 text-[#C6A45C]" />
              <span>NOOR AI</span>
            </h1>
            <p className="text-sm text-[#D8E2DD] mt-2 max-w-2xl">
              Built exclusively for Islam and Islam-related questions—explore the Quran, Hadith collections, Islamic concepts, Prophets&apos; stories, and Arabic vocabulary in any language.
            </p>
          </div>
        </div>

        <div className="mt-5 p-3.5 rounded-xl bg-[#011F1A]/80 border border-[#C6A45C]/25 flex items-start gap-3 text-xs text-[#D8E2DD]">
          <ShieldAlert className="w-4 h-4 text-[#C6A45C] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Islamic-Only Scope &amp; Scholarly Guardrail:</strong> Noor AI responds solely to Islamic questions and declines unrelated topics. It provides educational summaries distinguishing Quran, Hadith, and scholarly opinions without issuing Fatwas.
          </p>
        </div>
      </header>

      {/* Starter Prompts */}
      {messages.length === 0 && (
        <section className="space-y-3">
          <p className="text-xs font-medium text-[#2D473F] dark:text-[#C5D1CC]">
            Suggested Starting Questions
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                onClick={() => sendQuestion(prompt)}
                className="text-left p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 hover:border-[#C6A45C] text-sm leading-relaxed transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Conversation Feed */}
      <section className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-5 sm:p-6 space-y-5 min-h-[340px] flex flex-col justify-between">
        <div className="space-y-4 overflow-y-auto max-h-[520px] pr-1">
          {messages.length === 0 && (
            <p className="text-sm text-[#2D473F] dark:text-[#C5D1CC] py-12 text-center">
              Ask a question below to begin your session with Noor AI.
            </p>
          )}

          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`p-4 sm:p-5 rounded-2xl ${
                msg.role === 'user'
                  ? 'bg-[#064E3B] text-[#FFFFFF] ml-auto max-w-2xl'
                  : 'bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/12 dark:border-[#C6A45C]/20 mr-auto max-w-3xl'
              }`}
            >
              <p className="text-[11px] font-semibold mb-1.5 text-[#C6A45C]">
                {msg.role === 'user' ? 'You' : 'Noor AI'}
              </p>
              {msg.role === 'model' ? (
                <NoorMarkdown content={msg.text} />
              ) : (
                <div className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</div>
              )}
            </div>
          ))}

          {loading && (
            <div className="p-4 rounded-2xl bg-[#F8F5EC] dark:bg-[#011F1A] max-w-sm text-xs text-[#2D473F] dark:text-[#C5D1CC]">
              Reviewing verified sources and preparing a structured explanation...
            </div>
          )}

          {error && (
            <div className="p-4 rounded-2xl border border-red-400/50 bg-red-50 dark:bg-red-950/30 text-xs text-red-800 dark:text-red-200">
              {error}
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="pt-4 border-t border-[#064E3B]/10 dark:border-[#C6A45C]/15 flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Noor AI in English, Arabic, Urdu, Tamil..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/15 dark:border-[#C6A45C]/20 text-sm focus:outline-none focus:border-[#C6A45C]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#064E3B] text-[#FFFFFF] text-sm font-semibold hover:bg-[#022C22] disabled:opacity-50"
          >
            <Send className="w-4 h-4 text-[#C6A45C]" />
            <span>Ask</span>
          </button>
        </form>
      </section>
    </div>
  );
}
