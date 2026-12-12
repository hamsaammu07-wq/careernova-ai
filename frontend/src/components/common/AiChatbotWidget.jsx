import { useEffect, useRef, useState } from 'react';
import { Bot, MessageSquare, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { chatbotService } from '../../services/chatbotService';
import { getApiErrorMessage } from '../../services/apiClient';

const INITIAL_PROMPTS = [
  'What active jobs are available?',
  'How does resume ATS analysis work?',
  'What skills should I improve?',
  'How do I track my applications?',
];

export default function AiChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [modeLabel, setModeLabel] = useState('CareerNova AI Assistant');
  const [prompts, setPrompts] = useState(INITIAL_PROMPTS);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Hi! I am the CareerNova AI Assistant. Ask me about live job openings, PDF resume scoring, skill gaps, or application tracking.',
    },
  ]);

  const listEndRef = useRef(null);

  useEffect(() => {
    if (open && listEndRef.current) {
      listEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, messages, loading]);

  const submitQuery = async (rawText) => {
    const trimmed = String(rawText || '').trim();
    if (!trimmed || loading) {
      return;
    }
    if (trimmed.length > 1000) {
      setError('Please keep your message under 1000 characters.');
      return;
    }

    setError('');
    const userMsg = { id: `u-${Date.now()}`, role: 'user', content: trimmed };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const result = await chatbotService.sendMessage(
        trimmed,
        nextHistory.filter((m) => m.id !== 'welcome').slice(-10)
      );
      if (result?.analysisLabel) {
        setModeLabel(result.analysisLabel);
      }
      if (Array.isArray(result?.suggestedPrompts) && result.suggestedPrompts.length > 0) {
        setPrompts(result.suggestedPrompts);
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: result?.reply || 'Unable to generate a response right now.',
        },
      ]);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to reach CareerNova AI Assistant right now.'));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submitQuery(input);
  };

  const handleReset = () => {
    setError('');
    setInput('');
    setPrompts(INITIAL_PROMPTS);
    setModeLabel('CareerNova AI Assistant');
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content:
          'Hi! I am the CareerNova AI Assistant. Ask me about live job openings, PDF resume scoring, skill gaps, or application tracking.',
      },
    ]);
  };

  return (
    <div className="chatbot-root">
      {open && (
        <section
          className="chatbot-panel"
          role="dialog"
          aria-label="CareerNova AI Assistant"
        >
          <header className="chatbot-panel__header">
            <div className="chatbot-panel__title-wrap">
              <span className="chatbot-panel__avatar" aria-hidden="true">
                <Bot size={18} />
              </span>
              <div>
                <h2 className="chatbot-panel__title">CareerNova AI Assistant</h2>
                <p className="chatbot-panel__subtitle">{modeLabel}</p>
              </div>
            </div>
            <div className="chatbot-panel__header-actions">
              <button
                type="button"
                className="chatbot-icon-btn"
                onClick={handleReset}
                aria-label="Reset conversation"
                title="Reset conversation"
              >
                <RotateCcw size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="chatbot-icon-btn"
                onClick={() => setOpen(false)}
                aria-label="Close AI Assistant"
                title="Close"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          </header>

          <div className="chatbot-panel__messages" aria-live="polite">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`chatbot-bubble chatbot-bubble--${msg.role}`}
              >
                {msg.content}
              </div>
            ))}
            {loading && (
              <div className="chatbot-bubble chatbot-bubble--assistant chatbot-bubble--typing">
                Thinking...
              </div>
            )}
            <div ref={listEndRef} />
          </div>

          <div className="chatbot-prompts">
            {prompts.slice(0, 3).map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="chatbot-prompt-chip"
                onClick={() => submitQuery(prompt)}
                disabled={loading}
              >
                {prompt}
              </button>
            ))}
          </div>

          {error && (
            <div className="chatbot-error" role="alert">
              {error}
            </div>
          )}

          <form className="chatbot-form" onSubmit={handleSubmit}>
            <input
              type="text"
              className="chatbot-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about jobs, skills, or resumes..."
              aria-label="Ask CareerNova AI Assistant"
              maxLength={1000}
              disabled={loading}
            />
            <button
              type="submit"
              className="chatbot-send-btn"
              disabled={loading || !input.trim()}
              aria-label="Send message"
            >
              <Send size={15} aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="chatbot-launcher"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Close AI Career Assistant' : 'Open AI Career Assistant'}
      >
        {open ? <X size={19} aria-hidden="true" /> : <MessageSquare size={19} aria-hidden="true" />}
        <span>{open ? 'Close Chat' : 'AI Assistant'}</span>
        {!open && <Sparkles size={14} aria-hidden="true" />}
      </button>
    </div>
  );
}
