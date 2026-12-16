import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Bot,
  Calendar,
  CheckCircle2,
  FileText,
  Loader2,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Save,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import { formatNaira, type ClientProfile, type InvoiceRecord, type LineType } from '../../lib/auth';
import {
  createInvoiceDraft,
  findMatchingClient,
  getInvoiceDraftIssues,
  parseInvoiceRequest,
  type InvoiceRequestDetails,
} from '../../lib/invoice-assistant';

const inputStyle =
  'block w-full rounded-2xl border border-[#DED9CF] bg-white px-4 py-3 text-sm text-[#111111] outline-none transition focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10';
const labelStyle = 'mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#66615B]';

const LINE_LABELS: Record<LineType, string> = {
  goods: 'Goods',
  freight: 'Freight',
  customs: 'Customs',
  packing: 'Packing',
  service: 'Service',
  exchange: 'Exchange',
  adjustment: 'Supplier Adjustment',
};

const SAMPLE_REQUEST = `Name: Chinenye Esther Anoh
These are the items:

SDD Italian curls
30 inches, 3 bundles
6 by 6 closure, 26 inches
(450,000)

SDD raw bonestraight
40 inches, 3 bundles
38 inches, 6 by 6 closure
(865,000)

SDD raw deep wave
40 inches, 4 bundles
(683,280)

10 pieces of Futura wig
(283,400)`;

type AssistantDetails = {
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  clientAddress: string;
  dueDate: string;
  notes: string;
};

type AdminInvoiceAssistantProps = {
  clients: ClientProfile[];
  invoiceNumber: string;
  defaultDueDate: string;
  onSave: (draft: InvoiceRecord) => InvoiceRecord;
};

function emptyDetails(defaultDueDate: string): AssistantDetails {
  return {
    clientName: '',
    clientPhone: '',
    clientEmail: '',
    clientAddress: '',
    dueDate: defaultDueDate,
    notes: '',
  };
}

export function AdminInvoiceAssistant({
  clients,
  invoiceNumber,
  defaultDueDate,
  onSave,
}: AdminInvoiceAssistantProps) {
  const [requestText, setRequestText] = useState('');
  const [details, setDetails] = useState<AssistantDetails>(() => emptyDetails(defaultDueDate));
  const [analysis, setAnalysis] = useState<InvoiceRequestDetails | null>(null);
  const [assistantMessage, setAssistantMessage] = useState(
    'Paste the client name and item details below. I’ll organize them into an invoice for you to check.'
  );
  const [reviewOpen, setReviewOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const draft = useMemo(() => {
    if (!analysis) return null;
    const matchedClient = findMatchingClient({ ...details, matchedClientId: '' }, clients);
    return createInvoiceDraft(
      {
        ...analysis,
        ...details,
        matchedClientId: matchedClient?.id || '',
      },
      { invoiceNumber }
    );
  }, [analysis, clients, details, invoiceNumber]);

  const issues = useMemo(() => getInvoiceDraftIssues(draft), [draft]);

  useEffect(() => {
    if (!reviewOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !saving) setReviewOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [reviewOpen, saving]);

  const updateDetail = (key: keyof AssistantDetails, value: string) => {
    setDetails((current) => ({ ...current, [key]: value }));
    setSaveError('');
  };

  const handleParse = () => {
    if (!requestText.trim()) {
      setAssistantMessage('Please paste the client name and item details first.');
      return;
    }

    const parsed = parseInvoiceRequest(requestText, { clients });
    const seed = {
      ...parsed,
      clientName: details.clientName.trim() || parsed.clientName,
      clientPhone: details.clientPhone.trim() || parsed.clientPhone,
      clientEmail: details.clientEmail.trim() || parsed.clientEmail,
      matchedClientId: '',
    };
    const matchedClient = findMatchingClient(seed, clients);

    setAnalysis({ ...parsed, matchedClientId: matchedClient?.id || parsed.matchedClientId });
    setDetails({
      clientName: seed.clientName || matchedClient?.name || '',
      clientPhone: seed.clientPhone || matchedClient?.whatsapp || matchedClient?.phone || '',
      clientEmail: seed.clientEmail || matchedClient?.email || '',
      clientAddress: details.clientAddress.trim() || parsed.clientAddress || matchedClient?.address || '',
      dueDate: parsed.dueDate || defaultDueDate,
      notes: details.notes.trim() || parsed.notes || '',
    });
    setSaveError('');

    if (parsed.lines.length === 0) {
      setAssistantMessage('I couldn’t find any priced items yet. Add each item with its amount, such as “Futura wig (283,400)”.');
    } else {
      setAssistantMessage(
        `I found ${parsed.lines.length} invoice ${parsed.lines.length === 1 ? 'line' : 'lines'} totaling ${formatNaira(
          parsed.lines.reduce((sum, line) => sum + line.amount, 0)
        )}. Complete any missing client details, then review the invoice.`
      );
    }
  };

  const handleReset = () => {
    setRequestText('');
    setDetails(emptyDetails(defaultDueDate));
    setAnalysis(null);
    setReviewOpen(false);
    setSaveError('');
    setAssistantMessage('Paste the client name and item details below. I’ll organize them into an invoice for you to check.');
  };

  const handleConfirm = () => {
    if (!draft || issues.length > 0 || saving) return;
    setSaving(true);
    setSaveError('');
    try {
      const saved = onSave(draft);
      setReviewOpen(false);
      setRequestText('');
      setDetails(emptyDetails(defaultDueDate));
      setAnalysis(null);
      setAssistantMessage(`Invoice ${saved.invoiceNumber} was saved. The official preview is open so you can check and download it.`);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'The invoice could not be saved. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#C9A227]/30 bg-[#FBF6E8] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#6B5515]">
            <Sparkles className="h-3.5 w-3.5 text-[#C9A227]" /> Private admin assistant
          </div>
          <h1 style={{ fontFamily: "'Sora', sans-serif" }} className="text-2xl font-extrabold text-[#111111]">
            AI Invoice Assistant
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-[#66615B]">
            Turn pasted client notes into an official BuySmart invoice. Nothing is saved until you review and confirm it.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#DED9CF] bg-white px-4 py-3 text-xs font-bold text-[#4A4A4A] transition hover:border-[#C9A227] cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" /> Start another invoice
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
        <section className="overflow-hidden rounded-3xl border border-[#ECE8DF] bg-white shadow-sm">
          <div className="border-b border-[#ECE8DF] bg-[#111111] px-5 py-4 text-white sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#C9A227]/15 text-[#C9A227]">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold">Invoice details</h2>
                <p className="text-[11px] text-white/60">Paste the message exactly as you received it.</p>
              </div>
            </div>
          </div>

          <div className="space-y-5 p-5 sm:p-6">
            <div className="flex items-start gap-3 rounded-2xl border border-[#C9A227]/20 bg-[#FBF6E8] p-4">
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#C9A227] text-white">
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <p className="text-xs leading-5 text-[#5F501F]">{assistantMessage}</p>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label htmlFor="ai-invoice-request" className={labelStyle}>
                  Client &amp; item message
                </label>
                <button
                  type="button"
                  onClick={() => setRequestText(SAMPLE_REQUEST)}
                  className="text-[11px] font-bold text-[#8A6C12] hover:text-[#111111] cursor-pointer"
                >
                  Use example
                </button>
              </div>
              <textarea
                id="ai-invoice-request"
                value={requestText}
                onChange={(event) => setRequestText(event.target.value)}
                rows={11}
                className={`${inputStyle} resize-y font-mono text-xs leading-5`}
                placeholder={'Name: Client name\nPhone: 08012345678\n\nItem name, size and quantity\n(amount)\n\nNext item (amount)'}
              />
              <p className="mt-2 text-[11px] leading-5 text-[#8C827A]">
                Include one amount per item. Dimensions such as “30 inches” and “6 by 6 closure” stay in the description.
              </p>
            </div>

            <button
              type="button"
              onClick={handleParse}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#111111] px-5 py-3.5 text-xs font-bold text-white shadow-sm transition hover:opacity-90 cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-[#C9A227]" /> Organize invoice details
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="border-t border-[#ECE8DF] pt-5">
              <h3 className="mb-4 text-xs font-extrabold uppercase tracking-wider text-[#111111]">Client details</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ai-client-name" className={labelStyle}>Full name</label>
                  <div className="relative">
                    <UserRound className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#A39A8F]" />
                    <input
                      id="ai-client-name"
                      value={details.clientName}
                      onChange={(event) => updateDetail('clientName', event.target.value)}
                      className={`${inputStyle} pl-10`}
                      placeholder="Chinenye Esther Anoh"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="ai-client-phone" className={labelStyle}>Phone / WhatsApp</label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#A39A8F]" />
                    <input
                      id="ai-client-phone"
                      type="tel"
                      inputMode="tel"
                      value={details.clientPhone}
                      onChange={(event) => updateDetail('clientPhone', event.target.value)}
                      className={`${inputStyle} pl-10`}
                      placeholder="08012345678"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="ai-client-email" className={labelStyle}>Email <span className="font-normal normal-case text-[#A39A8F]">(optional)</span></label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#A39A8F]" />
                    <input
                      id="ai-client-email"
                      type="email"
                      value={details.clientEmail}
                      onChange={(event) => updateDetail('clientEmail', event.target.value)}
                      className={`${inputStyle} pl-10`}
                      placeholder="client@example.com"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="ai-due-date" className={labelStyle}>Due date</label>
                  <div className="relative">
                    <Calendar className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#A39A8F]" />
                    <input
                      id="ai-due-date"
                      type="date"
                      value={details.dueDate}
                      onChange={(event) => updateDetail('dueDate', event.target.value)}
                      className={`${inputStyle} pl-10`}
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="ai-client-address" className={labelStyle}>Address <span className="font-normal normal-case text-[#A39A8F]">(optional)</span></label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#A39A8F]" />
                    <input
                      id="ai-client-address"
                      value={details.clientAddress}
                      onChange={(event) => updateDetail('clientAddress', event.target.value)}
                      className={`${inputStyle} pl-10`}
                      placeholder="Delivery or billing address"
                    />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="ai-invoice-notes" className={labelStyle}>Notes <span className="font-normal normal-case text-[#A39A8F]">(optional)</span></label>
                  <textarea
                    id="ai-invoice-notes"
                    value={details.notes}
                    onChange={(event) => updateDetail('notes', event.target.value)}
                    rows={2}
                    className={`${inputStyle} resize-y`}
                    placeholder="Any note to keep with this invoice"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-[#ECE8DF] bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-6 lg:self-start">
          <div className="flex items-center justify-between gap-3 border-b border-[#ECE8DF] pb-4">
            <div className="flex items-center gap-2.5">
              <FileText className="h-5 w-5 text-[#C9A227]" />
              <div>
                <h2 className="text-sm font-extrabold text-[#111111]">Invoice preview</h2>
                <p className="text-[11px] text-[#8C827A]">{draft?.invoiceNumber || invoiceNumber} • Not saved yet</p>
              </div>
            </div>
            <span className="rounded-full bg-[#F3F0E9] px-2.5 py-1 text-[10px] font-bold uppercase text-[#8C827A]">Draft</span>
          </div>

          {!draft ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-6 py-10 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FAF7EF] text-[#C9A227]">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-sm font-extrabold text-[#111111]">Your invoice will appear here</h3>
              <p className="mt-2 max-w-xs text-xs leading-5 text-[#8C827A]">
                Paste the client message and select “Organize invoice details” to build the first draft.
              </p>
            </div>
          ) : (
            <div className="pt-5">
              <div className="rounded-2xl bg-[#FAFAF8] p-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C827A]">Invoice to</span>
                <div className="mt-1 text-sm font-extrabold text-[#111111]">{draft.clientName || 'Client name needed'}</div>
                <div className="mt-1 text-xs text-[#66615B]">{draft.clientPhone || 'Phone / WhatsApp needed'}</div>
                {draft.clientEmail && <div className="text-xs text-[#66615B]">{draft.clientEmail}</div>}
                {draft.clientAddress && <div className="mt-1 text-xs leading-5 text-[#66615B]">{draft.clientAddress}</div>}
              </div>

              {analysis && analysis.warnings.length > 0 && (
                <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-5 text-amber-900">
                  <div className="flex items-center gap-2 font-bold"><AlertCircle className="h-4 w-4" /> Please check the source message</div>
                  <ul className="mt-1.5 list-disc pl-5">
                    {analysis.warnings.map((warning) => <li key={warning}>{warning}</li>)}
                  </ul>
                </div>
              )}

              <div className="mt-5 overflow-hidden rounded-2xl border border-[#ECE8DF]">
                <div className="grid grid-cols-[1fr_auto] gap-3 bg-[#F5F3EE] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#8C827A]">
                  <span>Item</span><span>Amount</span>
                </div>
                {draft.lines.length === 0 ? (
                  <p className="px-3 py-6 text-center text-xs text-[#8C827A]">No priced items found yet.</p>
                ) : (
                  <div className="divide-y divide-[#ECE8DF]">
                    {draft.lines.map((line) => (
                      <div key={line.id} className="grid grid-cols-[1fr_auto] gap-3 px-3 py-3">
                        <div className="min-w-0">
                          <div className="text-xs font-semibold leading-5 text-[#111111]">{line.description}</div>
                          <div className="mt-1 text-[10px] text-[#8C827A]">{LINE_LABELS[line.type]} • Qty {line.quantity}</div>
                        </div>
                        <div className="text-xs font-bold text-[#111111]">{formatNaira(line.amount)}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-end justify-between gap-4 rounded-2xl bg-[#111111] p-4 text-white">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C9A227]">Invoice total</span>
                  <div className="mt-1 text-[11px] text-white/55">Due {draft.dueDate || 'date needed'}</div>
                </div>
                <div className="text-right text-xl font-black">{formatNaira(draft.total)}</div>
              </div>

              {issues.length > 0 && (
                <div className="mt-4 rounded-2xl border border-[#E8D7B5] bg-[#FFFBF2] p-4">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#6B5515]">
                    <AlertCircle className="h-4 w-4 text-[#C9A227]" /> I still need a few details
                  </div>
                  <ul className="mt-2 space-y-1 pl-5 text-[11px] leading-5 text-[#6B5515]">
                    {issues.map((issue) => <li key={issue} className="list-disc">{issue}</li>)}
                  </ul>
                </div>
              )}

              {issues.length === 0 && (
                <div className="mt-4 flex items-start gap-2 rounded-2xl border border-green-200 bg-green-50 p-3 text-[11px] leading-5 text-green-900">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  Details are complete. Review every line before saving the invoice.
                </div>
              )}

              <button
                type="button"
                disabled={issues.length > 0}
                onClick={() => { setSaveError(''); setReviewOpen(true); }}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#C9A227] px-5 py-3.5 text-xs font-extrabold text-[#111111] transition hover:bg-[#D8B23A] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
              >
                Review invoice <ArrowRight className="h-4 w-4" />
              </button>
              <p className="mt-3 text-center text-[10px] leading-4 text-[#8C827A]">
                Uses the existing invoice number sequence, client folder, storage, and official PDF generator.
              </p>
            </div>
          )}
        </section>
      </div>

      {reviewOpen && draft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="ai-review-title">
          <div className="my-6 w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#ECE8DF] p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#C9A227]/15 text-[#C9A227]">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h2 id="ai-review-title" className="text-base font-extrabold text-[#111111]">Review before saving</h2>
                  <p className="mt-1 text-xs text-[#66615B]">Check the client, items, amounts, and due date.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReviewOpen(false)}
                disabled={saving}
                aria-label="Close invoice review"
                className="rounded-xl p-2 text-[#8C827A] hover:bg-[#FAFAF8] hover:text-[#111111] disabled:opacity-40 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[65vh] space-y-5 overflow-y-auto p-5 sm:p-6">
              <div className="flex flex-col gap-3 rounded-2xl bg-[#FAFAF8] p-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#8C827A]">Invoice to</span>
                  <div className="mt-1 text-sm font-extrabold text-[#111111]">{draft.clientName}</div>
                  <div className="text-xs text-[#66615B]">{draft.clientPhone}</div>
                  {draft.clientEmail && <div className="text-xs text-[#66615B]">{draft.clientEmail}</div>}
                  {draft.clientAddress && <div className="mt-1 text-xs text-[#66615B]">{draft.clientAddress}</div>}
                </div>
                <div className="sm:text-right">
                  <div className="text-xs font-bold text-[#111111]">{draft.invoiceNumber}</div>
                  <div className="mt-1 text-[11px] text-[#66615B]">Date: {draft.createdAt}</div>
                  <div className="text-[11px] text-[#66615B]">Due: {draft.dueDate}</div>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#ECE8DF]">
                <div className="grid grid-cols-[1fr_54px_110px] gap-2 bg-[#F5F3EE] px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#8C827A] sm:grid-cols-[1fr_90px_130px]">
                  <span>Description</span><span className="text-center">Qty</span><span className="text-right">Amount</span>
                </div>
                <div className="divide-y divide-[#ECE8DF]">
                  {draft.lines.map((line) => (
                    <div key={line.id} className="grid grid-cols-[1fr_54px_110px] gap-2 px-3 py-3 text-xs sm:grid-cols-[1fr_90px_130px]">
                      <div className="font-semibold leading-5 text-[#111111]">{line.description}</div>
                      <div className="text-center text-[#66615B]">{line.quantity}</div>
                      <div className="text-right font-bold text-[#111111]">{formatNaira(line.amount)}</div>
                    </div>
                  ))}
                </div>
              </div>

              {draft.notes && (
                <div className="rounded-2xl border border-[#ECE8DF] p-4 text-xs leading-5 text-[#66615B]">
                  <span className="font-bold text-[#111111]">Notes:</span> {draft.notes}
                </div>
              )}

              <div className="flex items-center justify-between gap-4 rounded-2xl bg-[#111111] p-4 text-white">
                <span className="text-xs font-bold uppercase tracking-wider text-[#C9A227]">Total due</span>
                <span className="text-2xl font-black">{formatNaira(draft.total)}</span>
              </div>

              <div className="flex items-start gap-2 rounded-2xl bg-[#FBF6E8] p-3 text-[11px] leading-5 text-[#6B5515]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A227]" />
                Confirming saves this invoice in the app and opens the official preview with a PDF download button.
              </div>

              {saveError && <p className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700">{saveError}</p>}
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-[#ECE8DF] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <button
                type="button"
                onClick={() => setReviewOpen(false)}
                disabled={saving}
                className="rounded-2xl border border-[#DED9CF] px-5 py-3 text-xs font-bold text-[#4A4A4A] hover:border-[#C9A227] disabled:opacity-40 cursor-pointer"
              >
                Back to edit
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#111111] px-6 py-3 text-xs font-extrabold text-white hover:opacity-90 disabled:cursor-wait disabled:opacity-60 cursor-pointer"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin text-[#C9A227]" /> : <Save className="h-4 w-4 text-[#C9A227]" />}
                {saving ? 'Saving invoice…' : 'Confirm & save invoice'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
