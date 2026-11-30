import React, { useEffect, useState } from 'react';
import { Bot, Send, X, RefreshCw } from 'lucide-react';
import { BorderGlowButton } from '../ui/BorderGlow';

interface Message {
  sender: 'user' | 'ai';
  text: string;
}

export const DevOpsAiDrawer: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener('forkline:open-ai', handleOpen);
    return () => window.removeEventListener('forkline:open-ai', handleOpen);
  }, []);
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'ai',
      text: 'Autonomous DevOps Pilot online. Telemetry inspection and auto-healing active.'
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
      <BorderGlowButton
        onClick={() => setIsOpen(true)}
        size="md"
        variant="accent"
        borderRadius={28}
        className="fixed bottom-5 right-5 z-40 font-sans shadow-lg"
      >
        <Bot className="w-4 h-4" />
        <span>AI Pilot</span>
      </BorderGlowButton>

      {isOpen && (
        <div className="fixed inset-y-3 right-3 w-full max-w-[360px] z-50 dash-card flex flex-col font-mono text-xs overflow-hidden shadow-2xl">
          <div className="px-5 py-3.5 border-b bw-border flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Bot className="w-4 h-4 bw-text" />
              <span className="font-bold bw-text tracking-wider uppercase text-xs">AI PILOT</span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg bw-btn-secondary cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 border-b bw-border bw-subtle flex flex-wrap gap-1.5">
            <button
              onClick={() => handleSend('Check cluster health')}
              className="px-2.5 py-1 rounded-md bw-btn-secondary text-[10px] cursor-pointer"
            >
              Health
            </button>
            <button
              onClick={() => handleSend('Switch traffic')}
              className="px-2.5 py-1 rounded-md bw-btn-primary text-[10px] font-bold cursor-pointer"
            >
              Switch Traffic
            </button>
            <button
              onClick={() => handleSend('Simulate failure')}
              className="px-2.5 py-1 rounded-md bw-btn-secondary text-[10px] cursor-pointer"
            >
              Chaos Test
            </button>
            <button
              onClick={() => handleSend('Rollback')}
              className="px-2.5 py-1 rounded-md bw-btn-secondary text-[10px] cursor-pointer"
            >
              Rollback
            </button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-3">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-lg text-xs leading-relaxed ${
                  m.sender === 'user' ? 'ml-6 bw-badge-solid' : 'mr-3 bw-subtle bw-text'
                }`}
              >
                {m.text}
              </div>
            ))}
            {isLoading && (
              <div className="p-2 bw-text-secondary flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Evaluating telemetry...</span>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 border-t bw-border flex items-center gap-2"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Query or command..."
              className="flex-1 px-3 py-2 rounded-lg bw-input text-xs"
            />
            <button
              type="submit"
              disabled={isLoading || !query.trim()}
              className="p-2.5 rounded-lg bw-btn-primary cursor-pointer disabled:opacity-35"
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
