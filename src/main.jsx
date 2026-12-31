import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Bot, Plus, MessageSquare, Image, Video, Settings, Send, Sparkles, Menu, X } from 'lucide-react';
import './style.css';

function App() {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [menu, setMenu] = useState(false);

  function sendMessage(e) {
    e.preventDefault();
    const value = message.trim();
    if (!value) return;
    setMessages(old => [...old, { role: 'user', text: value }]);
    setMessage('');
    setMessages(old => [...old, { role: 'user', text: value }, {
      role: 'system',
      text: 'La interfaz de My AI ya está preparada. Para activar las respuestas reales falta conectar un motor de IA gratuito o de código abierto en el servidor.'
    }]);
  }

  return <div className="app-shell">
    <aside className={menu ? 'sidebar open' : 'sidebar'}>
      <div className="brand"><div className="brand-icon"><Sparkles size={20}/></div><span>My AI</span><button className="mobile-close" onClick={() => setMenu(false)}><X/></button></div>
      <button className="new-chat" onClick={() => setMessages([])}><Plus size={18}/> Nueva conversación</button>
      <div className="nav-label">ESPACIO DE TRABAJO</div>
      <button className="nav-item active"><MessageSquare size={18}/> Chat</button>
      <button className="nav-item"><Image size={18}/> Crear imágenes <span className="soon">PRONTO</span></button>
      <button className="nav-item"><Video size={18}/> Crear vídeos <span className="soon">PRONTO</span></button>
      <div className="sidebar-bottom"><button className="nav-item"><Settings size={18}/> Configuración</button><div className="profile"><div className="avatar">M</div><div><strong>Mi espacio</strong><small>Cuenta personal</small></div></div></div>
    </aside>
    <main className="main">
      <header><button className="menu-button" onClick={() => setMenu(!menu)}><Menu/></button><div className="status"><span className="status-dot"/> MY AI <span className="version">VERSIÓN 0.1</span></div><button className="header-button"><Settings size={18}/></button></header>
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
        </div> : <div className="messages">{messages.map((m,i) => <div key={i} className={'message '+m.role}><div className="message-avatar">{m.role === 'user' ? 'T' : <Sparkles size={16}/>}</div><div>{m.text}</div></div>)}</div>}
      </section>
      <div className="composer-wrap"><form className="composer" onSubmit={sendMessage}><textarea value={message} onChange={e => setMessage(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(e); } }} placeholder="Escribe lo que quieras preguntar..." rows="1"/><button className="send" type="submit" aria-label="Enviar"><Send size={18}/></button></form><div className="disclaimer">My AI puede cometer errores. Comprueba la información importante.</div></div>
    </main>
  </div>;
}

createRoot(document.getElementById('root')).render(<App/>);