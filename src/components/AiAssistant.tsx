'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bot, X, Send, Loader2, ShoppingCart, Check } from 'lucide-react';
import { useSession } from '@/lib/auth-client';
import { addToCartAction } from '@/lib/actions/cart';
import { addToGuestCart, notifyCartOptimistic } from '@/lib/guest-cart';
import toast from 'react-hot-toast';

interface AiProduct {
  id: string;
  name: string;
  brand: string | null;
  category: string;
  price: number;
  discountPrice: number | null;
  stock: number;
  image: string | null;
  isPreorder: boolean;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  products?: AiProduct[];
}

const SUGGESTIONS = [
  '20 hajarer moddhe bhalo phone konta?',
  'সেরা ক্যামেরা ফোন কোনটা?',
  'Best earbuds under 3000 taka',
  'Delivery charge koto?',
];

export default function AiAssistant() {
  const { data: session } = useSession();
  const isAdmin = (session?.user as { role?: string } | undefined)?.role === 'admin';
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [cartState, setCartState] = useState<Record<string, 'adding' | 'added'>>({});
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Assalamu alaikum! Ami Mobile Village AI assistant. Budget ba pochondo bolun — Bangla, Banglish ba English e — ami dokaner real product theke sajiye dicchi.',
    },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy, open]);

  const send = async (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text || busy) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text }]);
    setBusy(true);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
      const res = await fetch(`${baseUrl}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'AI assistant ekhon available na.');
      }
      setMessages((m) => [
        ...m,
        { role: 'assistant', text: data.data.answer, products: data.data.products ?? [] },
      ]);
    } catch (error) {
      setMessages((m) => [
        ...m,
        {
          role: 'assistant',
          text:
            error instanceof Error && error.message
              ? error.message
              : 'Sorry, ekhon uttor dite parchi na. Shop page theke product dekhun, ba dokane jogajog korun.',
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const addToCart = async (p: AiProduct) => {
    if (isAdmin || p.stock <= 0 || cartState[p.id]) return;
    // Instant optimistic feedback — user sees it the moment they tap,
    // while the server call runs in the background.
    setCartState((s) => ({ ...s, [p.id]: 'adding' }));
    toast.success('Cart-e add hoyeche ✓', { id: `cart-${p.id}` });
    if (session?.user) notifyCartOptimistic(1);
    try {
      if (!session?.user) {
        addToGuestCart(p.id, 1, {
          id: p.id, name: p.name, price: p.price,
          discountPrice: p.discountPrice, images: p.image ? [p.image] : [], stock: p.stock,
        });
      } else {
        const res = await addToCartAction(p.id, 1);
        if (!res.success) throw new Error(res.message || 'Failed');
        window.dispatchEvent(new Event('mv-cart-changed'));
      }
      setCartState((s) => ({ ...s, [p.id]: 'added' }));
      setTimeout(() => setCartState((s) => { const n = { ...s }; delete n[p.id]; return n; }), 2000);
    } catch {
      if (session?.user) notifyCartOptimistic(-1);
      setCartState((s) => { const n = { ...s }; delete n[p.id]; return n; });
      toast.error('Cart-e add kora jayni. Abar try korun.', { id: `cart-${p.id}` });
    }
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open AI shop assistant"
          className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-emerald-700"
        >
          <Bot className="h-5 w-5" /> AI Assistant
        </button>
      )}

      {open && (
        <section
          aria-label="AI shop assistant chat"
          className="fixed bottom-0 right-0 z-50 flex h-[min(600px,92dvh)] w-full max-w-[100vw] flex-col overflow-x-hidden bg-white shadow-2xl sm:bottom-5 sm:right-5 sm:w-[380px] sm:max-w-[calc(100vw-2.5rem)] sm:rounded-3xl sm:border sm:border-slate-200"
        >
          <header className="flex items-center justify-between rounded-t-3xl bg-emerald-600 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot className="h-6 w-6" />
              <div>
                <p className="text-sm font-bold leading-tight">Mobile Village AI</p>
                <p className="text-[11px] leading-tight text-emerald-100">Bangla • Banglish • English</p>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close AI assistant"
              className="rounded-full p-1.5 transition hover:bg-emerald-500">
              <X className="h-5 w-5" />
            </button>
          </header>

          <div ref={scrollRef} className="min-w-0 flex-1 space-y-3 overflow-x-hidden overflow-y-auto bg-slate-50 px-3 py-3">
            {messages.map((m, i) => (
              <div key={i} className={`flex min-w-0 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`min-w-0 ${m.role === 'user' ? 'max-w-[85%]' : 'w-full max-w-full'}`}>
                  <div
                    className={`whitespace-pre-wrap break-words [overflow-wrap:anywhere] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      m.role === 'user'
                        ? 'rounded-br-md bg-emerald-600 text-white'
                        : 'rounded-bl-md border border-slate-200 bg-white text-slate-800'
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.products && m.products.length > 0 && (
                    <div className="mt-2 space-y-2">
                      {m.products.map((p) => {
                        const price = p.discountPrice ?? p.price;
                        const out = p.stock <= 0 && !p.isPreorder;
                        return (
                          <article key={p.id} className="flex min-w-0 max-w-full gap-3 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-sm">
                            {p.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={p.image} alt={p.name} loading="lazy" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                            ) : (
                              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[10px] text-slate-400">No Image</div>
                            )}
                            <div className="min-w-0 flex-1">
                              <Link href={`/allproduct/${p.id}`} onClick={() => setOpen(false)}
                                className="line-clamp-2 break-words [overflow-wrap:anywhere] text-[13px] font-bold leading-snug text-slate-900 hover:text-emerald-700">
                                {p.name}
                              </Link>
                              <p className="mt-0.5 text-[11px] text-slate-500">
                                {out ? 'Out of stock' : p.stock > 0 ? `In stock (${p.stock})` : 'Pre-order'}
                              </p>
                              <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
                                <span className="text-sm font-extrabold text-slate-900">
                                  ৳{Number(price).toLocaleString()}
                                  {p.discountPrice && (
                                    <span className="ml-1 text-[11px] font-normal text-slate-400 line-through">
                                      ৳{Number(p.price).toLocaleString()}
                                    </span>
                                  )}
                                </span>
                                {!isAdmin && (
                                  <button type="button" onClick={() => addToCart(p)} disabled={out || !!cartState[p.id]}
                                    aria-label={`Add ${p.name} to cart`} aria-live="polite"
                                    className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-white transition disabled:cursor-not-allowed ${cartState[p.id] === 'added' ? 'bg-emerald-700' : 'bg-emerald-600 hover:bg-emerald-700'} ${out ? 'disabled:bg-slate-300' : ''}`}>
                                    {cartState[p.id] === 'adding' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : cartState[p.id] === 'added' ? <Check className="h-3.5 w-3.5" /> : <ShoppingCart className="h-3.5 w-3.5" />}
                                    {cartState[p.id] === 'adding' ? 'Adding…' : cartState[p.id] === 'added' ? 'Added ✓' : 'Add to Cart'}
                                  </button>
                                )}
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {busy && (
              <div className="flex items-center gap-2 text-sm text-slate-500" aria-live="polite">
                <Loader2 className="h-4 w-4 animate-spin" /> Uttor sajacchi…
              </div>
            )}
            {messages.length <= 1 && !busy && (
              <div className="flex flex-wrap gap-2 pt-1">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => send(s)}
                    className="rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-50">
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); send(); }}
            className="flex items-center gap-2 border-t border-slate-200 bg-white px-3 py-2.5"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={500}
              placeholder="Budget / phone er naam likhun…"
              aria-label="Message AI assistant"
              className="min-w-0 flex-1 rounded-full border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
            <button type="submit" disabled={busy || !input.trim()} aria-label="Send message"
              className="shrink-0 rounded-full bg-emerald-600 p-2.5 text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300">
              {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            </button>
          </form>
        </section>
      )}
    </>
  );
}
