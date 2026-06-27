import { useState, useRef, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';

function getYoutubeLinks(query) {
  const searches = [
    query,
    `${query} explained`,
    `${query} tutorial`,
    `${query} algorithm visualization`,
  ];
  return searches.map(s => ({
    label: s,
    url: `https://www.youtube.com/results?search_query=${encodeURIComponent(s)}`
  }));
}

const AskPage = () => {
  const [messages, setMessages] = useState([
    { role: 'ai', content: 'Hi! I\'m your AI Coding Assistant 🧠\n\nAsk me anything about:\n• Data Structures & Algorithms\n• Mathematics, Physics, Chemistry, Biology\n• Your uploaded notes\n• Code explanations & complexity\n\nI\'ll provide explanations, code examples, complexity analysis, and YouTube video suggestions!' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastQuery, setLastQuery] = useState('');
  const messagesEndRef = useRef(null);
  const token = useAuthStore(state => state.token);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const QUICK_PROMPTS = [
    'Explain Binary Search with code',
    'What is Dynamic Programming?',
    'Time complexity of merge sort',
    'Explain Dijkstra\'s algorithm',
    'How does Newton\'s second law work?',
    'Explain Big O notation',
  ];

  const handleSubmit = async (e, overrideQuery) => {
    if (e) e.preventDefault();
    const query = overrideQuery || input;
    if (!query.trim() || isLoading) return;

    setLastQuery(query);
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: query }, { role: 'ai', content: '', streaming: true }]);
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:8000/api/rag/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ query, top_k: 5 })
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let aiContent = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        for (const line of chunk.split('\n\n')) {
          if (line.startsWith('data: ') && line.slice(6) !== '[DONE]') {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) {
                aiContent += data.content;
                setMessages(prev => {
                  const msgs = [...prev];
                  msgs[msgs.length - 1] = { role: 'ai', content: aiContent, streaming: true };
                  return msgs;
                });
              }
            } catch {}
          }
        }
      }
      // Mark streaming done
      setMessages(prev => {
        const msgs = [...prev];
        msgs[msgs.length - 1] = { role: 'ai', content: aiContent, streaming: false, query };
        return msgs;
      });
    } catch {
      setMessages(prev => {
        const msgs = [...prev];
        msgs[msgs.length - 1] = { role: 'ai', content: '⚠️ Could not connect. Make sure Ollama is running with `ollama serve`.', streaming: false };
        return msgs;
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="chat-layout" style={{ height: '100vh' }}>
      <div className="page-header">
        <div className="page-title">💬 Ask Assistant</div>
        <div className="page-subtitle">RAG + Ollama — Explanations, Code, Complexity & YouTube Links</div>
      </div>

      <div className="chat-messages">
        {messages.map((msg, i) => (
          <div key={i} className={`chat-message ${msg.role === 'user' ? 'user' : ''}`}>
            <div className={`chat-avatar ${msg.role === 'ai' ? 'ai' : 'user'}`}>
              {msg.role === 'ai' ? '🧠' : '👤'}
            </div>
            <div style={{ flex: 1, maxWidth: '680px' }}>
              <div className={`chat-bubble ${msg.role === 'ai' ? 'ai' : 'user'}`}>
                {msg.content === '' && isLoading ? (
                  <span><span className="typing-dot"></span><span className="typing-dot"></span><span className="typing-dot"></span></span>
                ) : (
                  <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit', margin: 0 }}>{msg.content}</pre>
                )}
              </div>
              {/* YouTube suggestions for AI messages */}
              {msg.role === 'ai' && !msg.streaming && msg.query && (
                <div style={{ marginTop: '0.6rem', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {getYoutubeLinks(msg.query).slice(0, 3).map((link, li) => (
                    <a key={li} href={link.url} target="_blank" rel="noopener noreferrer"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', background: 'rgba(255,68,68,0.12)', border: '1px solid rgba(255,68,68,0.25)', borderRadius: '20px', fontSize: '0.75rem', color: '#ff6b6b', textDecoration: 'none', transition: 'all 0.15s' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,68,68,0.2)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,68,68,0.12)'}>
                      ▶ {link.label.length > 30 ? link.label.slice(0, 30) + '…' : link.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick prompts */}
      {messages.length <= 1 && (
        <div style={{ padding: '0 2.5rem 1rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {QUICK_PROMPTS.map((p, i) => (
            <button key={i} onClick={() => handleSubmit(null, p)}
              style={{ padding: '0.45rem 0.9rem', background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: '20px', color: 'var(--text-muted)', fontSize: '0.8rem', fontFamily: 'inherit', cursor: 'pointer', transition: 'all 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(99,102,241,0.5)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
              {p}
            </button>
          ))}
        </div>
      )}

      <div className="chat-input-area">
        <form onSubmit={handleSubmit} className="chat-input-row">
          <input className="chat-input" value={input} onChange={e => setInput(e.target.value)}
            placeholder="Ask about DSA, Math, Physics, your notes, code..." disabled={isLoading} />
          <button type="submit" className="chat-send-btn" disabled={!input.trim() || isLoading}>➤</button>
        </form>
        <div style={{ textAlign: 'center', marginTop: '0.5rem', fontSize: '0.72rem', color: 'var(--text-dim)' }}>
          Powered by Ollama (Mistral) + FAISS RAG · 100% Offline · YouTube links open in browser
        </div>
      </div>
    </div>
  );
};

export default AskPage;
