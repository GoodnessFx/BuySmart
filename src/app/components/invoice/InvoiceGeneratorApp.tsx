import { useEffect, useMemo, useState } from 'react';
import {
  Archive, Calculator, Check, ChevronDown, Download, FilePlus2, FileText, History,
  Home, Menu, Palette, Plus, Printer, ReceiptText, Search, Settings2, Share2, Trash2, X,
} from 'lucide-react';
import { downloadInvoicePDF, downloadReceiptPDF } from '../../lib/pdf';
import { getAuthUser, numberToWordsNaira, saveInvoice as saveOfficialInvoice, saveReceipt as saveOfficialReceipt } from '../../lib/auth';
import type { InvoiceRecord, ReceiptRecord } from '../../lib/auth';

type LineItem = { id: string; description: string; quantity: number; rate: number };
type Invoice = {
  id: string; number: string; date: string; dueDate: string; customer: string; email: string;
  phone: string; address: string; notes: string; currency: string; tax: number; discount: number;
  template: 'classic' | 'modern' | 'minimal'; items: LineItem[]; createdAt: string;
  documentType?: 'invoice' | 'receipt';
};

const KEY = 'buysmart_invoice_studio_v1';
const today = () => new Date().toISOString().slice(0, 10);
const money = (value: number, currency = 'NGN') => new Intl.NumberFormat('en-NG', { style: 'currency', currency, maximumFractionDigits: 2 }).format(value || 0);
const id = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
const nextNumber = (history: Invoice[], documentType: 'invoice' | 'receipt' = 'invoice') => `${documentType === 'receipt' ? 'BSP-RCPT' : 'BSP'}-${new Date().getFullYear()}-${String(history.length + 1).padStart(4, '0')}`;

function blankInvoice(history: Invoice[], documentType: 'invoice' | 'receipt' = 'invoice'): Invoice {
  return {
    id: id(), number: nextNumber(history, documentType), date: today(), dueDate: today(), customer: '', email: '', phone: '', address: '',
    notes: 'Thank you for choosing BuySmart Procurement Limited.', currency: 'NGN', tax: 0, discount: 0,
    template: 'modern', items: [{ id: id(), description: '', quantity: 1, rate: 0 }], createdAt: new Date().toISOString(), documentType,
  };
}

function getSaved(): Invoice[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') as Invoice[]; } catch { return []; }
}

export function InvoiceGeneratorApp() {
  const isAdmin = getAuthUser()?.role === 'admin';
  const isInvoiceSubdomain = typeof window !== 'undefined' && window.location.hostname.toLowerCase().startsWith('invoice.');
  if (!isAdmin && !isInvoiceSubdomain) {
    return <div className="flex min-h-screen items-center justify-center bg-[#fafaf8] p-6"><div className="w-full max-w-md rounded-3xl border border-[#ece8df] bg-white p-8 text-center shadow-sm"><img src="/brand/icon-192.png" alt="BuySmart" className="mx-auto h-16 w-16 rounded-2xl" /><h1 className="mt-5 text-xl font-black text-[#111111]">Admin access required</h1><p className="mt-2 text-sm leading-6 text-[#66615b]">Invoice Studio is available from the secure BuySmart Management Desk after you sign in.</p><a href="/login" className="mt-6 inline-flex rounded-2xl bg-[#111111] px-5 py-3 text-sm font-bold text-white">Go to admin login</a></div></div>;
  }
  const [history, setHistory] = useState<Invoice[]>([]);
  const [invoice, setInvoice] = useState<Invoice>(() => blankInvoice([]));
  const [documentType, setDocumentType] = useState<'invoice' | 'receipt'>('invoice');
  const [section, setSection] = useState<'new' | 'history'>('new');
  const [sidebar, setSidebar] = useState(true);
  const [notice, setNotice] = useState('');
  const [installEvent, setInstallEvent] = useState<((...args: any[]) => Promise<void>) | null>(null);

  useEffect(() => {
    const stored = getSaved();
    const requestedType = new URLSearchParams(window.location.search).get('document') === 'receipt' ? 'receipt' : 'invoice';
    setHistory(stored); setDocumentType(requestedType); setInvoice(blankInvoice(stored, requestedType));
    const capture = (event: Event) => { event.preventDefault(); setInstallEvent(() => (event as Event & { prompt: () => Promise<void> }).prompt); };
    window.addEventListener('beforeinstallprompt', capture); return () => window.removeEventListener('beforeinstallprompt', capture);
  }, []);

  const subtotal = useMemo(() => invoice.items.reduce((total, item) => total + (Number(item.quantity) || 0) * (Number(item.rate) || 0), 0), [invoice.items]);
  const discountAmount = subtotal * (Number(invoice.discount) || 0) / 100;
  const taxAmount = (subtotal - discountAmount) * (Number(invoice.tax) || 0) / 100;
  const total = Math.max(0, subtotal - discountAmount + taxAmount);
  const update = (patch: Partial<Invoice>) => setInvoice((current) => ({ ...current, ...patch }));
  const updateItem = (itemId: string, patch: Partial<LineItem>) => update({ items: invoice.items.map((item) => item.id === itemId ? { ...item, ...patch } : item) });
  const addItem = () => update({ items: [...invoice.items, { id: id(), description: '', quantity: 1, rate: 0 }] });
  const removeItem = (itemId: string) => update({ items: invoice.items.length === 1 ? invoice.items : invoice.items.filter((item) => item.id !== itemId) });

  function saveInvoice() {
    if (!invoice.customer.trim()) { setNotice('Add a customer name before saving.'); return; }
    if (!invoice.items.some((item) => item.description.trim() && item.rate > 0)) { setNotice('Add at least one priced item before saving.'); return; }
    const saved = [{ ...invoice, documentType, createdAt: new Date().toISOString() }, ...history.filter((item) => item.id !== invoice.id)];
    setHistory(saved); localStorage.setItem(KEY, JSON.stringify(saved)); setNotice(`${invoice.number} saved to ${documentType} history.`);
    const lines = invoice.items.map((item) => ({ id: item.id, type: 'goods' as const, description: item.description || 'Service line', quantity: Number(item.quantity) || 1, rate: Number(item.rate) || 0, amount: (Number(item.quantity) || 0) * (Number(item.rate) || 0) }));
    if (documentType === 'invoice') {
      saveOfficialInvoice({ id: invoice.id, invoiceNumber: invoice.number, clientName: invoice.customer, clientPhone: invoice.phone, clientWhatsApp: invoice.phone, clientEmail: invoice.email, clientAddress: invoice.address, currency: invoice.currency, exchangeRate: 1, exchangeRateDate: invoice.date, previousBalance: 0, discount: discountAmount, terms: invoice.notes, lines, subtotal, total, amountPaid: 0, status: 'Unpaid', paymentLink: '', createdAt: invoice.date, dueDate: invoice.dueDate, notes: invoice.notes });
    } else {
      saveOfficialReceipt({ id: invoice.id, receiptNumber: invoice.number, invoiceNumber: invoice.number.replace('BSP-RCPT', 'BSP'), clientName: invoice.customer, clientPhone: invoice.phone, clientEmail: invoice.email, paymentMethod: 'Bank Transfer', referenceNumber: invoice.number, amountPaid: total, amountInWords: numberToWordsNaira(total), balanceRemaining: 0, paymentFor: lines.map((line) => line.description).join(', '), paymentDate: invoice.date, receivedBy: 'BuySmart Procurement Limited', status: 'Confirmed', notes: invoice.notes, createdAt: invoice.createdAt });
    }
  }

  function startNew(type: 'invoice' | 'receipt' = documentType) { setDocumentType(type); setInvoice(blankInvoice(history, type)); setSection('new'); setNotice(''); }
  function openSaved(item: Invoice) { setDocumentType(item.documentType || 'invoice'); setInvoice(item); setSection('new'); setNotice(`Editing ${item.number}.`); }
  function deleteSaved(itemId: string) { const saved = history.filter((item) => item.id !== itemId); setHistory(saved); localStorage.setItem(KEY, JSON.stringify(saved)); }
  async function install() {
    if (installEvent) { await installEvent(); setNotice('BuySmart Invoice Studio is ready on your home screen.'); return; }
    setNotice(/iphone|ipad|ipod/i.test(navigator.userAgent) ? 'Tap Share in your browser, then choose “Add to Home Screen”.' : 'Use your browser menu and choose “Install BuySmart Invoice Studio”.');
  }
  function printInvoice() { window.print(); }
  async function downloadOfficialPdf() {
    const lines = invoice.items.map((item) => ({
      id: item.id, type: 'goods' as const, description: item.description || 'Service line', quantity: Number(item.quantity) || 1,
      rate: Number(item.rate) || 0, amount: (Number(item.quantity) || 0) * (Number(item.rate) || 0),
    }));
    if (documentType === 'receipt') {
      const receipt = {
        id: invoice.id, receiptNumber: invoice.number, invoiceNumber: invoice.number.replace('BSP-RCPT', 'BSP'), clientName: invoice.customer,
        clientPhone: invoice.phone, clientEmail: invoice.email, paymentMethod: 'Bank Transfer' as const, referenceNumber: invoice.number,
        amountPaid: total, amountInWords: '', balanceRemaining: 0, paymentFor: invoice.items.filter((item) => item.description).map((item) => item.description).join(', ') || 'BuySmart procurement services',
        paymentDate: invoice.date, receivedBy: 'BuySmart Procurement Limited', status: 'Confirmed' as const, notes: invoice.notes, createdAt: invoice.createdAt,
      } satisfies ReceiptRecord;
      await downloadReceiptPDF(receipt, { items: lines.map((line) => ({ description: line.description, quantity: line.quantity, amount: line.amount })), subtotal, total });
    } else {
      const official = {
        id: invoice.id, invoiceNumber: invoice.number, clientName: invoice.customer, clientPhone: invoice.phone, clientWhatsApp: invoice.phone,
        clientEmail: invoice.email, clientAddress: invoice.address, currency: invoice.currency, exchangeRate: 1, exchangeRateDate: invoice.date,
        previousBalance: 0, discount: discountAmount, terms: invoice.notes, lines, subtotal, total, amountPaid: 0, status: 'Unpaid' as const,
        paymentLink: '', createdAt: invoice.date, dueDate: invoice.dueDate, notes: invoice.notes,
      } satisfies InvoiceRecord;
      await downloadInvoicePDF(official);
    }
    setNotice(`Official ${documentType} PDF downloaded with BuySmart branding.`);
  }

  return <div className="min-h-screen bg-[#f5f7fb] text-[#172033]" style={{ fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif' }}>
    <header className="no-print sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-[#e7eaf0] bg-white px-4 md:px-7">
      <div className="flex items-center gap-3"><button onClick={() => setSidebar(!sidebar)} className="rounded-xl p-2 hover:bg-[#f2f4f8]" aria-label="Toggle menu"><Menu className="h-5 w-5" /></button><div className="flex items-center gap-2"><img src="/brand/icon-192.png" className="h-9 w-9 rounded-xl" alt="BuySmart" /><div><div className="text-sm font-black tracking-tight">BuySmart</div><div className="text-[10px] font-bold uppercase tracking-[.16em] text-[#8b95a7]">Invoice Studio</div></div></div></div>
      <div className="flex items-center gap-2"><button onClick={install} className="hidden rounded-xl border border-[#dce1ea] px-3 py-2 text-xs font-bold text-[#42516b] hover:bg-[#f7f8fa] sm:inline-flex"><Home className="mr-2 h-4 w-4" /> Add to home screen</button><button onClick={() => startNew('receipt')} className="inline-flex rounded-xl border border-[#dce1ea] px-3 py-2 text-xs font-bold text-[#42516b] hover:bg-[#f7f8fa]"><Check className="mr-2 h-4 w-4" /> Receipt</button><button onClick={() => startNew('invoice')} className="inline-flex items-center gap-2 rounded-xl bg-[#1264d6] px-3 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#0d55b9]"><FilePlus2 className="h-4 w-4" /> Invoice</button></div>
    </header>
    <div className="flex">
      {sidebar && <aside className="no-print fixed inset-y-[72px] z-20 w-[244px] border-r border-[#e7eaf0] bg-white p-4 md:sticky md:top-[72px] md:h-[calc(100vh-72px)]"><div className="mb-5 rounded-2xl bg-[#f1f6ff] p-4"><div className="text-xs font-bold text-[#1264d6]">Create professional invoices</div><p className="mt-1 text-[11px] leading-5 text-[#66738a]">Build, save, print and share invoices from one simple workspace.</p></div><nav className="space-y-1"><button onClick={() => setSection('new')} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold ${section === 'new' ? 'bg-[#1264d6] text-white' : 'text-[#59677f] hover:bg-[#f4f6fa]'}`}><ReceiptText className="h-4 w-4" /> Create invoice</button><button onClick={() => setSection('history')} className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold ${section === 'history' ? 'bg-[#1264d6] text-white' : 'text-[#59677f] hover:bg-[#f4f6fa]'}`}><History className="h-4 w-4" /> Invoice history <span className="ml-auto rounded-full bg-black/10 px-2 py-0.5 text-[10px]">{history.length}</span></button></nav><div className="absolute bottom-5 left-4 right-4 rounded-2xl border border-[#e6eaf1] p-3"><div className="flex items-center gap-2 text-xs font-bold"><Settings2 className="h-4 w-4 text-[#1264d6]" /> BuySmart settings</div><p className="mt-1 text-[10px] leading-4 text-[#8290a6]">Your drafts are saved privately in this browser.</p></div></aside>}
      <main className={`min-w-0 flex-1 p-4 md:p-7 ${sidebar ? '' : 'w-full'}`}>
        <div className="mx-auto max-w-[1380px]">
          <div className="no-print mb-6 flex flex-wrap items-end justify-between gap-4"><div><div className="mb-2 flex items-center gap-2 text-xs font-bold text-[#1264d6]"><FileText className="h-4 w-4" /> Billing / Document Studio</div><h1 className="text-2xl font-black tracking-tight md:text-3xl">{section === 'new' ? `Create ${documentType}` : 'Document history'}</h1><p className="mt-1 text-sm text-[#758196]">{section === 'new' ? `Make a polished ${documentType} in minutes.` : 'Find and reuse your saved invoices and receipts.'}</p></div>{notice && <div className="rounded-xl border border-[#bfe8d0] bg-[#effbf3] px-4 py-2 text-xs font-bold text-[#247645]">{notice}</div>}</div>
          {section === 'history' ? <HistoryView history={history} onOpen={openSaved} onDelete={deleteSaved} onNew={startNew} /> : <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_480px]">
            <section className="no-print space-y-5">
              <Panel title="Invoice details" icon={<FileText className="h-4 w-4" />}><div className="grid gap-4 sm:grid-cols-2"><Field label="Invoice number"><input value={invoice.number} onChange={(e) => update({ number: e.target.value })} /></Field><Field label="Currency"><select value={invoice.currency} onChange={(e) => update({ currency: e.target.value })}><option value="NGN">Nigerian Naira (₦)</option><option value="USD">US Dollar ($)</option><option value="GBP">British Pound (£)</option></select></Field><Field label="Invoice date" type="date" value={invoice.date} onChange={(value) => update({ date: value })} /><Field label="Due date" type="date" value={invoice.dueDate} onChange={(value) => update({ dueDate: value })} /></div></Panel>
              <Panel title="Customer information" icon={<Archive className="h-4 w-4" />}><div className="grid gap-4 sm:grid-cols-2"><Field label="Customer name" value={invoice.customer} onChange={(value) => update({ customer: value })} placeholder="Customer or company name" /><Field label="Email address" value={invoice.email} onChange={(value) => update({ email: value })} placeholder="customer@email.com" /><Field label="Phone / WhatsApp" value={invoice.phone} onChange={(value) => update({ phone: value })} placeholder="080 000 0000" /><Field label="Billing / delivery address" value={invoice.address} onChange={(value) => update({ address: value })} placeholder="Customer address" /></div></Panel>
              <Panel title="Items and services" icon={<Calculator className="h-4 w-4" />}><div className="hidden grid-cols-[1fr_80px_130px_34px] gap-3 border-b border-[#edf0f4] pb-2 text-[10px] font-black uppercase tracking-wider text-[#8994a7] sm:grid"><span>Description</span><span>Qty</span><span>Rate</span><span /></div><div className="space-y-3">{invoice.items.map((item) => <div key={item.id} className="grid gap-2 sm:grid-cols-[1fr_80px_130px_34px]"><input value={item.description} onChange={(e) => updateItem(item.id, { description: e.target.value })} placeholder="Product or service" /><input type="number" min="0" value={item.quantity} onChange={(e) => updateItem(item.id, { quantity: Number(e.target.value) })} /><input type="number" min="0" value={item.rate} onChange={(e) => updateItem(item.id, { rate: Number(e.target.value) })} placeholder="0.00" /><button onClick={() => removeItem(item.id)} className="rounded-xl p-2 text-[#a0a9b8] hover:bg-red-50 hover:text-red-600" aria-label="Remove item"><Trash2 className="mx-auto h-4 w-4" /></button></div>)}</div><button onClick={addItem} className="mt-4 inline-flex items-center gap-2 rounded-xl border border-dashed border-[#bfc9d9] px-3 py-2 text-xs font-bold text-[#1264d6] hover:border-[#1264d6] hover:bg-[#f4f8ff]"><Plus className="h-4 w-4" /> Add line item</button></Panel>
              <Panel title="Totals and notes" icon={<Calculator className="h-4 w-4" />}><div className="grid gap-4 sm:grid-cols-3"><Field label="Tax (%)" type="number" value={String(invoice.tax)} onChange={(value) => update({ tax: Number(value) })} /><Field label="Discount (%)" type="number" value={String(invoice.discount)} onChange={(value) => update({ discount: Number(value) })} /><Field label="Template"><select value={invoice.template} onChange={(e) => update({ template: e.target.value as Invoice['template'] })}><option value="modern">Modern blue</option><option value="classic">Classic gold</option><option value="minimal">Minimal clean</option></select></Field></div><div className="mt-4"><label className="mb-1 block text-[11px] font-black uppercase tracking-wider text-[#68758a]">Notes / payment terms</label><textarea value={invoice.notes} onChange={(e) => update({ notes: e.target.value })} rows={3} placeholder="Payment terms, thank you message or bank details" /></div></Panel>
              <div className="flex flex-wrap gap-3"><button onClick={saveInvoice} className="inline-flex items-center gap-2 rounded-xl bg-[#1264d6] px-5 py-3 text-sm font-black text-white shadow-sm hover:bg-[#0d55b9]"><Check className="h-4 w-4" /> Save {documentType}</button><button onClick={downloadOfficialPdf} className="inline-flex items-center gap-2 rounded-xl border border-[#c9a227] bg-[#fffaf0] px-5 py-3 text-sm font-bold text-[#745b0e] hover:bg-[#fff3d4]"><Download className="h-4 w-4" /> Official PDF</button><button onClick={printInvoice} className="inline-flex items-center gap-2 rounded-xl border border-[#d9dfe8] bg-white px-5 py-3 text-sm font-bold text-[#44526a] hover:bg-[#f7f8fa]"><Printer className="h-4 w-4" /> Print preview</button><button onClick={install} className="inline-flex items-center gap-2 rounded-xl border border-[#d9dfe8] bg-white px-5 py-3 text-sm font-bold text-[#44526a] hover:bg-[#f7f8fa] sm:hidden"><Home className="h-4 w-4" /> Install app</button></div>
            </section>
            <InvoicePreview invoice={invoice} subtotal={subtotal} discountAmount={discountAmount} taxAmount={taxAmount} total={total} onPrint={printInvoice} /></div>}
        </div>
      </main>
    </div>
  </div>;
}

function Panel({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) { return <div className="rounded-2xl border border-[#e5e9f0] bg-white p-5 shadow-[0_4px_18px_rgba(19,38,70,.03)]"><div className="mb-5 flex items-center gap-2 text-sm font-black"><span className="rounded-lg bg-[#eaf2ff] p-2 text-[#1264d6]">{icon}</span>{title}</div>{children}</div>; }
function Field({ label, value = '', onChange, type = 'text', placeholder, children }: { label: string; value?: string; onChange?: (value: string) => void; type?: string; placeholder?: string; children?: React.ReactNode }) { return <label className="block"><span className="mb-1 block text-[11px] font-black uppercase tracking-wider text-[#68758a]">{label}</span>{children || <input type={type} value={value} onChange={(e) => onChange?.(e.target.value)} placeholder={placeholder} />}</label>; }

function InvoicePreview({ invoice, subtotal, discountAmount, taxAmount, total, onPrint }: { invoice: Invoice; subtotal: number; discountAmount: number; taxAmount: number; total: number; onPrint: () => void }) { return <section className="xl:sticky xl:top-[96px] xl:self-start"><div className="no-print mb-3 flex items-center justify-between"><div><div className="text-sm font-black">Live preview</div><div className="text-xs text-[#8290a6]">This is how your invoice will look when printed.</div></div><button onClick={onPrint} className="rounded-xl p-2 text-[#60708b] hover:bg-white" title="Print invoice"><Download className="h-4 w-4" /></button></div><div className={`invoice-paper overflow-hidden bg-white shadow-[0_12px_45px_rgba(22,39,70,.12)] ${invoice.template === 'classic' ? 'border-t-8 border-[#c9a227]' : invoice.template === 'minimal' ? 'border-t-4 border-[#172033]' : 'border-t-8 border-[#1264d6]'}`}><div className="p-7 sm:p-9"><div className="flex items-start justify-between gap-5"><div><img src="/brand/logo.png" className="mb-3 h-12 w-auto max-w-[180px] object-contain object-left" alt="BuySmart Procurement Limited" /><div className="max-w-[190px] text-[10px] leading-4 text-[#8290a6]">6 Bassey Street, Egbeda, Lagos, Nigeria<br />+234 810 013 0714<br />buysmartprocurementlimited@gmail.com</div></div><div className="text-right"><div className="text-3xl font-black tracking-tight text-[#172033]">INVOICE</div><div className="mt-2 text-xs font-bold text-[#1264d6]">{invoice.number || 'BSP-2026-0001'}</div><div className="mt-3 text-[10px] leading-5 text-[#8290a6]">Issue date: <b className="text-[#39465c]">{invoice.date || '—'}</b><br />Due date: <b className="text-[#39465c]">{invoice.dueDate || '—'}</b></div></div></div><div className="my-8 grid grid-cols-2 gap-4 border-y border-[#edf0f4] py-4"><div><div className="mb-1 text-[9px] font-black uppercase tracking-[.14em] text-[#9aa4b5]">Bill to</div><div className="text-sm font-black">{invoice.customer || 'Customer name'}</div><div className="mt-1 whitespace-pre-line text-[10px] leading-4 text-[#718096]">{invoice.email}{invoice.phone ? `\n${invoice.phone}` : ''}{invoice.address ? `\n${invoice.address}` : ''}</div></div><div className="text-right"><div className="mb-1 text-[9px] font-black uppercase tracking-[.14em] text-[#9aa4b5]">Payment status</div><div className="inline-flex rounded-full bg-[#eaf7ef] px-2.5 py-1 text-[10px] font-black text-[#26804a]">UNPAID</div></div></div><table className="w-full text-left"><thead><tr className="border-b-2 border-[#172033] text-[9px] font-black uppercase tracking-wider text-[#6d7a90]"><th className="pb-2">Description</th><th className="w-12 pb-2 text-center">Qty</th><th className="w-24 pb-2 text-right">Rate</th><th className="w-24 pb-2 text-right">Amount</th></tr></thead><tbody>{invoice.items.map((item) => <tr key={item.id} className="border-b border-[#edf0f4] text-[11px]"><td className="py-3 font-bold">{item.description || 'Item description'}</td><td className="py-3 text-center text-[#617087]">{item.quantity}</td><td className="py-3 text-right text-[#617087]">{money(item.rate, invoice.currency)}</td><td className="py-3 text-right font-black">{money(item.quantity * item.rate, invoice.currency)}</td></tr>)}</tbody></table><div className="mt-6 ml-auto max-w-[230px] space-y-2 text-xs"><div className="flex justify-between text-[#718096]"><span>Subtotal</span><b className="text-[#172033]">{money(subtotal, invoice.currency)}</b></div>{invoice.discount > 0 && <div className="flex justify-between text-[#718096]"><span>Discount ({invoice.discount}%)</span><b className="text-red-500">-{money(discountAmount, invoice.currency)}</b></div>}{invoice.tax > 0 && <div className="flex justify-between text-[#718096]"><span>Tax ({invoice.tax}%)</span><b className="text-[#172033]">{money(taxAmount, invoice.currency)}</b></div>}<div className="mt-3 flex justify-between border-t-2 border-[#172033] pt-3 text-sm font-black"><span>Total</span><span className="text-[#1264d6]">{money(total, invoice.currency)}</span></div></div><div className="mt-12 border-t border-[#edf0f4] pt-4 text-[10px] leading-4 text-[#718096]"><b className="text-[#172033]">Notes</b><br />{invoice.notes || 'Thank you for your business.'}</div><div className="mt-8 text-center text-[9px] font-bold uppercase tracking-[.18em] text-[#a4adbb]">Thank you for choosing BuySmart</div></div></div></section>; }

function HistoryView({ history, onOpen, onDelete, onNew }: { history: Invoice[]; onOpen: (item: Invoice) => void; onDelete: (id: string) => void; onNew: () => void }) { return <div className="rounded-2xl border border-[#e5e9f0] bg-white p-5 shadow-sm"><div className="mb-5 flex flex-wrap items-center justify-between gap-3"><div className="relative w-full max-w-sm"><Search className="absolute left-3 top-3 h-4 w-4 text-[#9aa4b5]" /><input className="pl-9" placeholder="Search invoice history" /></div><button onClick={onNew} className="inline-flex items-center gap-2 rounded-xl bg-[#1264d6] px-4 py-2.5 text-xs font-black text-white"><Plus className="h-4 w-4" /> New invoice</button></div>{history.length === 0 ? <div className="py-20 text-center"><History className="mx-auto h-10 w-10 text-[#b5bfce]" /><h3 className="mt-3 font-black">No invoices yet</h3><p className="mt-1 text-sm text-[#8290a6]">Saved invoices will appear here for quick reuse.</p></div> : <div className="divide-y divide-[#edf0f4]">{history.map((item) => { const amount = item.items.reduce((sum, line) => sum + line.quantity * line.rate, 0); return <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><div className="text-sm font-black">{item.number}</div><div className="mt-1 text-xs text-[#8290a6]">{item.customer || 'Unnamed customer'} · {item.date}</div></div><div className="flex items-center gap-3"><span className="text-sm font-black">{money(amount, item.currency)}</span><button onClick={() => onOpen(item)} className="rounded-lg border border-[#dce2eb] px-3 py-2 text-xs font-bold text-[#1264d6]">Open</button><button onClick={() => onDelete(item.id)} className="rounded-lg p-2 text-[#9aa4b5] hover:bg-red-50 hover:text-red-600" aria-label="Delete invoice"><Trash2 className="h-4 w-4" /></button></div></div>; })}</div>}</div>; }
