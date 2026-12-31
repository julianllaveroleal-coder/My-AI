import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Bot, Plus, MessageSquare, Image, Video, Settings, Send, Sparkles, Menu, X, Trash2, LoaderCircle, SquarePen } from 'lucide-react';
import './style.css';

const STORAGE_KEY = 'my-ai-conversations-v1';
const welcomeMessage = '¡Hola! Soy My AI. Ya puedo conversar contigo cuando el servidor tenga activo el motor de inteligencia artificial. ¿Qué te gustaría hacer hoy?';

function readSaved() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}

function App() {
  const [chats, setChats] = useState(readSaved);
  const [activeId, setActiveId] = useState(() => readSaved()[0]?.id || 'main');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [menu, setMenu] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const bottomRef = useRef(null);
  const abortRef = useRef(null);

  const activeChat = chats.find(c => c.id === activeId) || { id: activeId, title: 'Nueva conversación', messages: [] };
  const messages = activeChat.messages || [];

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(chats)); } catch {}
  }, [chats]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, loading]);

  function updateChat(id, updater) {
    setChats(old => {
      const exists = old.some(c => c.id === id);
      if (!exists) return [...old, updater({ id, title: 'Nueva conversación', messages: [] })];
      return old.map(c => c.id === id ? updater(c) : c);
    });
  }

  function newChat() {
    abortRef.current?.abort();
    const id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
    setChats(old => [{ id, title: 'Nueva conversación', messages: [] }, ...old]);
    setActiveId(id);
    setMessage('');
    setError('');
    setLoading(false);
    setMenu(false);
  }

  async function sendMessage(e) {
    e?.preventDefault();
    const text = message.trim();
    if (!text || loading) return;
    const userMessage = { role: 'user', content: text, id: String(Date.now()) };
    const nextMessages = [...messages, userMessage];
    const title = text.length > 34 ? text.slice(0, 34) + '…' : text;
    updateChat(activeId, c => ({ ...c, title: c.messages?.length ? c.title : title, messages: [...(c.messages || []), userMessage] }));
    setMessage('');
    setError('');
    setNotice('');
    setLoading(true);
    const assistantId = 'assistant-' + Date.now();
    updateChat(activeId, c => ({ ...c, messages: [...(c.messages || []), { role: 'assistant', content: '', id: assistantId }] }));
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages.map(m => ({ role: m.role, content: m.content })) }),
        signal: controller.signal
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error || 'No se ha podido conectar con My AI.');
      }
      if (!response.body) throw new Error('El navegador no ha recibido una respuesta.');
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let answer = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        updateChat(activeId, c => ({ ...c, messages: (c.messages || []).map(m => m.id === assistantId ? { ...m, content: answer } : m) }));
      }
      answer += decoder.decode();
      if (!answer.trim()) throw new Error('La IA no ha devuelto texto. Inténtalo de nuevo.');
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Ha ocurrido un error.');
        updateChat(activeId, c => ({ ...c, messages: (c.messages || []).filter(m => m.id !== assistantId) }));
      }
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  }

  function clearHistory() {
    if (!window.confirm('¿Quieres borrar todas las conversaciones guardadas en este dispositivo?')) return;
    abortRef.current?.abort();
    setChats([]);
    setActiveId('main');
    setError('');
    setNotice('Historial eliminado de este dispositivo.');
  }

  return <div className="app-shell">
    <aside className={menu ? 'sidebar open' : 'sidebar'}>
      <div className="brand"><div className="brand-icon"><Sparkles size={20}/></div><span>My AI</span><button className="mobile-close" onClick={() => setMenu(false)} aria-label="Cerrar menú"><X/></button></div>
      <button className="new-chat" onClick={newChat}><Plus size={18}/> Nueva conversación</button>
      <div className="nav-label">ESPACIO DE TRABAJO</div>
      <button className="nav-item active"><MessageSquare size={18}/> Chat</button>
      <div className="nav-item muted"><Image size={18}/> Crear imágenes <span className="soon">PRONTO</span></div>
      <div className="nav-item muted"><Video size={18}/> Crear vídeos <span className="soon">PRONTO</span></div>
      <div className="nav-label history-label">CONVERSACIONES</div>
      <div className="history-list">{chats.slice(0,12).map(chat => <button key={chat.id} className={'history-item '+(chat.id===activeId?'selected':'')} onClick={() => {setActiveId(chat.id);setMenu(false);setError('')}}><MessageSquare size={14}/><span>{chat.title || 'Nueva conversación'}</span></button>)}</div>
      <div className="sidebar-bottom">
        <button className="nav-item" onClick={clearHistory}><Trash2 size={17}/> Borrar historial</button>
        <div className="profile"><div className="avatar">M</div><div><strong>Mi espacio</strong><small>Conversaciones en este dispositivo</small></div></div>
      </div>
    </aside>
    <main className="main">
      <header><button className="menu-button" onClick={() => setMenu(!menu)} aria-label="Abrir menú"><Menu/></button><div className="status"><span className="status-dot"/> MY AI <span className="version">0.2</span></div><button className="header-button" onClick={() => setNotice('La configuración avanzada llegará en una próxima actualización.')} aria-label="Configuración"><Settings size={18}/></button></header>
      <section className="conversation">
        {messages.length === 0 ? <div className="welcome">
          <div className="welcome-mark"><Bot size={34}/><span className="spark">✦</span></div>
          <div className="eyebrow">TU INTELIGENCIA, A TU MANERA</div>
          <h1>¿En qué puedo<br/><em>ayudarte hoy?</em></h1>
          <p>Pregunta, aprende, crea y descubre nuevas ideas.<br/>Todo empieza con una conversación.</p>
          <div className="suggestions">
            <button onClick={() => setMessage('Explícame algo nuevo de forma sencilla')}><Sparkles size={17}/> Aprende algo nuevo</button>
            <button onClick={() => setMessage('Ayúdame a desarrollar una idea')}><MessageSquare size={17}/> Desarrolla una idea</button>
          </div>
        </div> : <div className="messages">{messages.map((m,i) => <div key={m.id || i} className={'message '+m.role}><div className="message-avatar">{m.role === 'user' ? 'T' : <Sparkles size={16}/>}</div><div className="message-content">{m.content || (loading && m.role === 'assistant' ? <span className="typing"><i/><i/><i/></span> : '')}</div></div>)}<div ref={bottomRef}/></div>}
      </section>
      <div className="composer-wrap">
        {error && <div className="error-note">{error}</div>}
        {notice && <div className="notice-note">{notice}</div>}
        <form className="composer" onSubmit={sendMessage}><textarea value={message} onChange={e => setMessage(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(e); } }} placeholder="Escribe lo que quieras preguntar..." rows="1" disabled={loading}/>{loading ? <button className="send stop" type="button" onClick={() => abortRef.current?.abort()} aria-label="Detener respuesta"><SquarePen size={17}/></button> : <button className="send" type="submit" aria-label="Enviar" disabled={!message.trim()}><Send size={18}/></button>}</form>
        <div className="disclaimer">My AI puede cometer errores. Comprueba la información importante.</div>
      </div>
    </main>
  </div>;
}

createRoot(document.getElementById('root')).render(<App/>);