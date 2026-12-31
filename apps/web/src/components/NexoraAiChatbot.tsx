'use client';

import React, { useState } from 'react';
import { Bot, MessageSquare, Send, ShoppingBag, X } from 'lucide-react';
import { apiFetch } from '../lib/api';

interface ChatMessage {
  sender: 'bot' | 'user';
  text: string;
}

export function NexoraAiChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: 'bot',
      text: 'Namaste! Main Nexora AI Concierge hoon. Pricing (2%–20% Offers), Websites/Apps, Bihar/India GST, Jobs/Internships, Affiliate Program ya Direct Order — sab kuch yahin pooch sakte hain!',
    },
  ]);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'chat' | 'order'>('chat');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [planId, setPlanId] = useState('plan-m-flagship-ai');
  const [sending, setSending] = useState(false);

  const sendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? input).trim();
    if (!text) return;
    setMessages((prev) => [...prev, { sender: 'user', text }]);
    if (!textToSend) setInput('');
    setSending(true);
    try {
      const res = await apiFetch<{ reply: string }>('/chatbot/message', {
        method: 'POST',
        body: JSON.stringify({ message: text, action: 'chat' }),
      }, false);
      if (res.success && res.data) {
        setMessages((prev) => [...prev, { sender: 'bot', text: res.data!.reply }]);
      }
    } catch {
      setMessages((prev) => [...prev, { sender: 'bot', text: 'API offline hai — start-agency.ps1 run karein.' }]);
    } finally {
      setSending(false);
    }
  };

  const handleDirectOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await apiFetch<{ reply: string }>('/chatbot/message', {
        method: 'POST',
        body: JSON.stringify({
          message: 'Direct order from chatbot',
          action: 'quick_order',
          customerName,
          customerEmail,
          customerPhone,
          planId,
        }),
      }, false);
      if (res.success && res.data) {
        setMessages((prev) => [...prev, { sender: 'bot', text: res.data!.reply }]);
        setMode('chat');
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="no-print" style={{ position: 'fixed', bottom: 20, right: 20, zIndex: 80 }}>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="btn btn-primary"
          style={{
            borderRadius: 999,
            padding: '12px 18px',
            boxShadow: '0 14px 32px rgba(20, 44, 75, 0.28)',
          }}
        >
          <Bot size={18} /> Nexora AI Concierge & Order
        </button>
      ) : (
        <div
          className="panel"
          style={{
            width: 360,
            maxWidth: 'calc(100vw - 32px)',
            padding: 0,
            overflow: 'hidden',
            boxShadow: '0 24px 54px rgba(15, 23, 42, 0.28)',
          }}
        >
          <div
            style={{
              background: 'linear-gradient(135deg, #142C4B 0%, #356FC1 100%)',
              color: '#fff',
              padding: '12px 14px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bot size={18} />
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 700 }}>Nexora AI & WhatsApp Bot</div>
                <div style={{ fontSize: 10.5, opacity: 0.85 }}>Instant Answers • Direct Order • Call Booking</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}
              aria-label="Close Chatbot"
            >
              <X size={18} />
            </button>
          </div>

          <div style={{ display: 'flex', gap: 6, padding: '8px 12px', borderBottom: '1px solid var(--color-border)', background: '#f7f9fc' }}>
            <button type="button" className={`btn ${mode === 'chat' ? 'btn-navy' : 'btn-outline'}`} style={{ flex: 1, padding: '5px 8px', fontSize: 11.5 }} onClick={() => setMode('chat')}>
              <MessageSquare size={13} /> Ask AI
            </button>
            <button type="button" className={`btn ${mode === 'order' ? 'btn-navy' : 'btn-outline'}`} style={{ flex: 1, padding: '5px 8px', fontSize: 11.5 }} onClick={() => setMode('order')}>
              <ShoppingBag size={13} /> Direct Order / Book
            </button>
          </div>

          {mode === 'chat' ? (
            <>
              <div style={{ height: 250, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {messages.map((m, i) => (
                  <div
                    key={i}
                    style={{
                      alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                      background: m.sender === 'user' ? '#356FC1' : '#EAF1FA',
                      color: m.sender === 'user' ? '#fff' : '#142C4B',
                      padding: '8px 11px',
                      borderRadius: 10,
                      fontSize: 12.5,
                      maxWidth: '85%',
                      lineHeight: 1.45,
                    }}
                  >
                    {m.text}
                  </div>
                ))}
              </div>
              <div style={{ padding: '6px 12px', display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {['20% Offer & GST?', 'Jobs & Internships?', 'Affiliate Program?'].map((q) => (
                  <button key={q} type="button" className="badge" style={{ cursor: 'pointer', border: 'none' }} onClick={() => sendMessage(q)}>
                    {q}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
                style={{ display: 'flex', gap: 6, padding: 10, borderTop: '1px solid var(--color-border)' }}
              >
                <input
                  className="input"
                  style={{ padding: '7px 10px', fontSize: 12.5 }}
                  placeholder="Ask anything or request order..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <button type="submit" className="btn btn-primary" style={{ padding: '7px 12px' }} disabled={sending}>
                  <Send size={14} />
                </button>
              </form>
            </>
          ) : (
            <form onSubmit={handleDirectOrder} style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <input className="input" required placeholder="Your Name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
              <input className="input" type="email" required placeholder="Email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} />
              <input className="input" required placeholder="WhatsApp / Phone" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
              <select className="select" value={planId} onChange={(e) => setPlanId(e.target.value)}>
                <option value="plan-m-flagship-ai">Flagship AI Growth OS ($1,999/mo)</option>
                <option value="plan-o-web-starter">Website Starter ($599 One-Time)</option>
                <option value="plan-o-corp-website">Enterprise Website ($2,999 One-Time)</option>
                <option value="plan-o-mobile-app">iOS & Android Mobile App ($6,999 One-Time)</option>
                <option value="plan-m-smm-starter">Social Media Starter ($399/mo)</option>
              </select>
              <button type="submit" className="btn btn-primary" disabled={sending}>
                {sending ? 'Processing...' : 'Confirm Order & Book Call'}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
