import React, { useState } from 'react';
import { Bot, Send, X, Sparkles, RefreshCw } from 'lucide-react';

interface Message {
  sender: 'user' | 'ai';
  text: string;
}

export const DevOpsAiDrawer: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'ai',
      text: "Autonomous DevOps Pilot online. Telemetry inspection and cluster auto-healing active. What operation shall we run?"
    }
  ]);

  const handleSend = async (textToSend?: string) => {
    const q = textToSend || query;
    if (!q.trim() || isLoading) return;

    const userMsg: Message = { sender: 'user', text: q };
    setMessages((prev) => [...prev, userMsg]);
    setQuery('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q })
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { sender: 'ai', text: data.reply || 'No response.' }]);
    } catch (e: any) {
      setMessages((prev) => [...prev, { sender: 'ai', text: `Error: ${e.message}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Liquid Glass Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-5 right-5 z-40 px-4 py-2.5 rounded-2xl liquid-btn-glass text-[#00ff66] font-mono text-xs font-bold flex items-center gap-2 shadow-[0_0_25px_rgba(0,255,102,0.28)] cursor-pointer"
      >
        <Sparkles className="w-4 h-4 text-[#00ff66]" />
        <span>AI PILOT</span>
      </button>

      {/* Frosted Liquid Glass Slide-out Drawer */}
      {isOpen && (
        <div className="fixed inset-y-3 right-3 w-full max-w-[360px] z-50 rounded-3xl liquid-glass flex flex-col font-mono text-xs animate-in slide-in-from-right duration-150 overflow-hidden">
          {/* Drawer Header */}
          <div className="px-5 py-4 border-b border-[#00ff66]/15 flex items-center justify-between bg-white/[0.03]">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-xl liquid-badge-green flex items-center justify-center">
                <Bot className="w-4 h-4 text-[#00ff66]" />
              </div>
              <span className="font-bold text-white tracking-wider uppercase text-xs">AI PILOT</span>
              <span className="w-2 h-2 rounded-full bg-[#00ff66] shadow-[0_0_8px_#00ff66]" />
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-xl liquid-btn-glass text-emerald-100/70 hover:text-[#00ff66] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Action Liquid Glass Chips */}
          <div className="p-3 border-b border-[#00ff66]/15 bg-black/30 flex flex-wrap gap-1.5">
            <button
              onClick={() => handleSend('Check cluster health')}
              className="px-2.5 py-1 rounded-lg liquid-btn-glass text-[10px] text-white cursor-pointer"
            >
              Health
            </button>
            <button
              onClick={() => handleSend('Switch traffic')}
              className="px-2.5 py-1 rounded-lg liquid-badge-green text-[10px] font-bold cursor-pointer"
            >
              Switch Traffic
            </button>
            <button
              onClick={() => handleSend('Simulate failure')}
              className="px-2.5 py-1 rounded-lg liquid-glass-subtle hover:border-[#00ff66]/50 text-[10px] text-[#bef264] cursor-pointer"
            >
              Chaos Test
            </button>
            <button
              onClick={() => handleSend('Rollback')}
              className="px-2.5 py-1 rounded-lg liquid-glass-subtle hover:border-[#00ff66]/50 text-[10px] text-emerald-300 cursor-pointer"
            >
              Rollback
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-2xl text-xs leading-relaxed ${
                  m.sender === 'user'
                    ? 'ml-6 liquid-badge-green text-white border-[#00ff66]/35'
                    : 'mr-3 liquid-glass-subtle text-emerald-50/90'
                }`}
              >
                {m.text}
              </div>
            ))}
            {isLoading && (
              <div className="p-2 text-emerald-200/70 flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#00ff66]" />
                <span>Evaluating telemetry...</span>
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 border-t border-[#00ff66]/15 bg-black/40 flex items-center gap-2"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Query or command..."
              className="flex-1 px-3.5 py-2 rounded-xl liquid-input text-xs text-white"
            />
            <button
              type="submit"
              disabled={isLoading || !query.trim()}
              className="p-2.5 rounded-xl liquid-btn-green cursor-pointer disabled:opacity-35"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default DevOpsAiDrawer;
