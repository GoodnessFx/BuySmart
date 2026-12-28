import { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };

export function InstallPrompt() {
  const [installEvent, setInstallEvent] = useState<InstallEvent | null>(null);
  const [open, setOpen] = useState(false);
  const [ios, setIos] = useState(false);
  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone) return;
    if (localStorage.getItem('buysmart_install_recorded') === '1') return;
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) && !('MSStream' in window);
    setIos(isIos);
    const handler = (event: Event) => { event.preventDefault(); setInstallEvent(event as InstallEvent); setOpen(true); };
    window.addEventListener('beforeinstallprompt', handler);
    const timer = window.setTimeout(() => { if (isIos) setOpen(true); }, 2200);
    return () => { window.removeEventListener('beforeinstallprompt', handler); window.clearTimeout(timer); };
  }, []);
  if (!open) return null;
  async function install() { if (installEvent) { await installEvent.prompt(); await installEvent.userChoice; localStorage.setItem('buysmart_install_recorded', '1'); setOpen(false); } }
  function dismiss() { localStorage.setItem('buysmart_install_recorded', '1'); setOpen(false); }
  return <div className="fixed inset-x-0 bottom-0 z-[70] p-3 sm:bottom-4 sm:left-auto sm:right-4 sm:max-w-sm"><div className="rounded-[28px] border border-[#C9A227]/30 bg-[#111111] p-5 text-white shadow-[0_20px_60px_rgba(0,0,0,0.3)]"><button onClick={dismiss} className="absolute right-6 top-6 text-white/60" aria-label="Close install prompt"><X className="h-4 w-4" /></button><div className="flex items-start gap-3"><img src="/brand/icon-192.png" alt="BuySmart" className="h-12 w-12 rounded-2xl object-contain" /><div><div className="text-xs font-bold uppercase tracking-[0.15em] text-[#C9A227]">BuySmart app</div><h2 className="mt-1 text-lg font-bold">Keep BuySmart one tap away</h2></div></div><p className="mt-3 text-sm leading-6 text-white/70">Get faster access to quotes, shipment tracking, invoices, and procurement guides.</p>{ios ? <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-3 text-sm leading-6 text-white/85">Tap <Share className="mx-1 inline h-4 w-4 text-[#C9A227]" /> Share, choose <b>Add to Home Screen</b>, then tap Add.</div> : <button onClick={install} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#C9A227] px-4 py-3 text-sm font-bold text-[#111111]"><Download className="h-4 w-4" /> Add to Home Screen</button>}</div></div>;
}
