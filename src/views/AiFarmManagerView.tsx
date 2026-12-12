import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { agriMindApi } from '../services/apiClient';
import type { ChatMessage, FarmAppState, LanguageCode } from '../types';

interface AiFarmManagerViewProps {
  state: FarmAppState;
  language: LanguageCode;
  onAddChatMessages: (userMsg: ChatMessage, assistantMsg: ChatMessage) => void;
  onClearChat: () => void;
}

const SUGGESTED_QUESTIONS = [
  'Which crop is suitable for my soil?',
  'How much water does my crop need?',
  'Explain my crop health report.',
  'Estimate my cultivation profit.',
  'What should I do this week?',
];

export const AiFarmManagerView: React.FC<AiFarmManagerViewProps> = ({
  state,
  language,
  onAddChatMessages,
  onClearChat,
}) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setErrorMsg(null);
    setLoading(true);
    setInput('');

    const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: nowLabel,
    };

    try {
      const reply = await agriMindApi.sendAgentChat(trimmed, state, language);
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now() + 1}`,
        role: 'assistant',
        text: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      onAddChatMessages(userMsg, assistantMsg);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach AI Farm Manager.');
      setInput(trimmed);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-headline text-[24px] leading-8 font-semibold text-on-surface">
              AI Farm Manager
            </h1>
            <span className="px-2.5 py-0.5 rounded bg-warning-container text-on-warning-container text-[11px] font-medium">
              Demo Assistant (FastAPI Ready)
            </span>
          </div>
          <p className="text-[14px] text-on-surface-variant mt-0.5">
            Contextual prototype assistant using your farm profile — structured for future Gemini API via FastAPI backend.
          </p>
        </div>
        <button
          type="button"
          onClick={onClearChat}
          className="px-3.5 py-2 rounded border border-outline-variant bg-surface-container-lowest text-[13px] font-medium text-on-surface hover:bg-surface-container-low whitespace-nowrap shrink-0"
        >
          Reset Conversation
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Chat Column */}
        <div className="lg:col-span-2 bg-surface-container-lowest border border-outline-variant/60 rounded-lg shadow-sm flex flex-col min-h-[500px] max-h-[680px]">
          <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
            {state.chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col gap-1 max-w-[85%] ${
                  msg.role === 'user' ? 'self-end items-end' : 'self-start items-start'
                }`}
              >
                <span className="text-[11px] text-on-surface-variant">
                  {msg.role === 'user' ? state.profile.farmerName : 'AgriMind Assistant'} · {msg.timestamp}
                </span>
                <div
                  className={`px-4 py-3 rounded-lg text-[14px] leading-6 whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low border border-outline-variant/50 text-on-surface'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="self-start px-4 py-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-[13px] text-on-surface-variant">
                Preparing contextual response from farm telemetry...
              </div>
            )}
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mx-5 mb-3 p-3 rounded bg-error-container text-on-error-container text-[12px]"
            >
              {errorMsg}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="p-4 border-t border-outline-variant/50 flex items-center gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about suitable crops, irrigation, health reports, or profits..."
              aria-label="Ask AI Farm Manager"
              className="flex-1 rounded border border-outline-variant bg-surface px-3.5 py-2.5 text-[14px] text-on-surface focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded bg-primary text-on-primary text-[14px] font-medium hover:bg-primary/90 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Send</span>
            </button>
          </form>
        </div>

        {/* Context & Suggested Questions */}
        <div className="flex flex-col gap-4">
          <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm flex flex-col gap-3">
            <h2 className="font-headline text-[16px] font-semibold text-on-surface">
              Suggested Questions
            </h2>
            <div className="flex flex-col gap-2">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={loading}
                  onClick={() => void sendMessage(q)}
                  className="p-3 rounded bg-surface-container-low border border-outline-variant/40 hover:border-primary/50 text-left text-[13px] text-on-surface transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </article>

          <article className="bg-surface-container-lowest border border-outline-variant/60 rounded-lg p-5 shadow-sm flex flex-col gap-2.5 text-[13px]">
            <h2 className="font-headline text-[16px] font-semibold text-on-surface">
              Farm Context Panel
            </h2>
            <div className="flex justify-between py-1 border-b border-outline-variant/40">
              <span className="text-on-surface-variant">Farm &amp; Area</span>
              <span className="font-medium text-on-surface tabular-nums">
                {state.profile.farmName} ({state.profile.totalAcres} Ac)
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-outline-variant/40">
              <span className="text-on-surface-variant">Location</span>
              <span className="font-medium text-on-surface">{state.profile.location}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-outline-variant/40">
              <span className="text-on-surface-variant">Primary Crop</span>
              <span className="font-medium text-on-surface">
                {state.profile.currentCrop} (Day {state.profile.cycleDay})
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-outline-variant/40">
              <span className="text-on-surface-variant">Soil NPK &amp; pH</span>
              <span className="font-medium tabular-nums text-on-surface">
                {state.soil.nitrogen}/{state.soil.phosphorus}/{state.soil.potassium} · pH {state.soil.ph}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-on-surface-variant">Latest Screening</span>
              <span className="font-medium text-primary">
                {state.screenings[0]?.healthScore ?? 88}/100
              </span>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
};
