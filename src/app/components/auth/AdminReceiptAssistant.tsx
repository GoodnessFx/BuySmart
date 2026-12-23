import { useMemo, useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, MessageSquareText, ReceiptText, ShieldCheck } from 'lucide-react';
import {
  formatNaira,
  numberToWordsNaira,
  type InvoiceRecord,
  type ReceiptRecord,
} from '../../lib/auth';
import { parsePaymentMessage } from '../../lib/receipt-assistant';

const inputStyle =
  'block w-full rounded-2xl border border-[#DED9CF] bg-white px-4 py-3 text-sm text-[#111111] outline-none transition focus:border-[#C9A227] focus:ring-2 focus:ring-[#C9A227]/10';
const labelStyle = 'mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#66615B]';
const today = () => new Date().toISOString().slice(0, 10);

type AdminReceiptAssistantProps = {
  invoices: InvoiceRecord[];
  receipts: ReceiptRecord[];
  receiptNumber: string;
  onPrepare: (draft: ReceiptRecord) => void;
};

export function AdminReceiptAssistant({
  invoices,
  receipts,
  receiptNumber,
  onPrepare,
}: AdminReceiptAssistantProps) {
  const [message, setMessage] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<ReceiptRecord['paymentMethod'] | ''>('');
  const [bankName, setBankName] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [paymentDate, setPaymentDate] = useState(today);
  const [analyzed, setAnalyzed] = useState(false);

  const parsed = useMemo(() => parsePaymentMessage(message), [message]);
  const invoice = invoices.find((item) => item.invoiceNumber === invoiceNumber);
  const amountPaid = Number(amount);
  const balanceBefore = invoice ? Math.max(0, invoice.total - invoice.amountPaid) : 0;
  const balanceAfter = Math.max(0, balanceBefore - amountPaid);
  const overpayment = invoice && amountPaid > balanceBefore;
  const duplicateReference = Boolean(
    referenceNumber.trim() &&
      receipts.some(
        (receipt) => receipt.referenceNumber.trim().toLowerCase() === referenceNumber.trim().toLowerCase()
      )
  );
  const validationIssues = [
    !invoice ? 'Select the invoice this payment belongs to.' : '',
    !Number.isFinite(amountPaid) || amountPaid <= 0 ? 'Enter a payment amount greater than zero.' : '',
    overpayment ? `The amount is greater than the current balance of ${formatNaira(balanceBefore)}.` : '',
    !paymentMethod ? 'Confirm the payment method.' : '',
    !paymentDate ? 'Confirm the payment date.' : '',
    duplicateReference ? 'This transaction reference is already on a saved receipt.' : '',
  ].filter(Boolean);

  const handleAnalyze = () => {
    setAmount(parsed.amountPaid === null ? '' : String(parsed.amountPaid));
    setPaymentMethod(parsed.paymentMethod);
    setBankName(parsed.bankName);
    setReferenceNumber(parsed.referenceNumber);
    setPaymentDate(parsed.paymentDate || today());
    setAnalyzed(true);
  };

  const handlePrepare = () => {
    if (!invoice || !paymentMethod || validationIssues.length > 0) return;

    onPrepare({
      id: '',
      receiptNumber,
      invoiceNumber: invoice.invoiceNumber,
      clientName: invoice.clientName,
      clientPhone: invoice.clientPhone,
      clientEmail: invoice.clientEmail,
      paymentMethod,
      bankName,
      referenceNumber: referenceNumber.trim(),
      amountPaid,
      amountInWords: numberToWordsNaira(amountPaid),
      balanceRemaining: balanceAfter,
      paymentFor: `Payment received for Invoice #${invoice.invoiceNumber}`,
      paymentDate,
      receivedBy: 'BuySmart Procurement Limited (Founder & Management Desk)',
      status: 'Confirmed',
      notes: message.trim() ? `Source message:\n${message.trim()}` : '',
      createdAt: today(),
    });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="rounded-3xl border border-[#ECE8DF] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-start gap-4">
          <div className="rounded-2xl bg-[#C9A227]/10 p-3 text-[#9A7615]">
            <MessageSquareText className="h-6 w-6" />
          </div>
          <div>
            <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A7615]">
              Founder workflow
            </p>
            <h1 className="text-2xl font-extrabold text-[#111111]">Payment Message Assistant</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-[#66615B]">
              Paste a payment message, select its invoice, and check the extracted details. This local
              assistant prepares a receipt draft; it does not save or send anything until you review it.
            </p>
          </div>
        </div>
        <div className="mt-5 flex items-start gap-2 rounded-2xl bg-[#F7F5F0] p-4 text-xs leading-5 text-[#55514A]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#9A7615]" />
          <p>
            The message is processed in this browser only. This is a rule-based helper, not a connected AI
            model or WhatsApp/Telegram bot.
          </p>
        </div>
      </header>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-5 rounded-3xl border border-[#ECE8DF] bg-white p-6 shadow-sm">
          <div>
            <label className={labelStyle} htmlFor="payment-message">
              Payment message
            </label>
            <textarea
              id="payment-message"
              className={`${inputStyle} min-h-44 resize-y`}
              value={message}
              onChange={(event) => {
                setMessage(event.target.value);
                setAnalyzed(false);
              }}
              placeholder={'Invoice: BSP-2026-001\nAmount received: NGN 150,000\nPayment method: Bank transfer\nReference: TXN12345678'}
            />
            <p className="mt-2 text-xs text-[#77716A]">
              Use an explicit amount label, such as “Amount received: ₦150,000”. No amount is guessed.
            </p>
          </div>
          <div>
            <label className={labelStyle} htmlFor="payment-invoice">
              Match invoice
            </label>
            <select
              id="payment-invoice"
              className={inputStyle}
              value={invoiceNumber}
              onChange={(event) => setInvoiceNumber(event.target.value)}
            >
              <option value="">Select an invoice…</option>
              {invoices.map((item) => (
                <option key={item.id} value={item.invoiceNumber}>
                  {item.invoiceNumber} — {item.clientName}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={!message.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#111111] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#292929] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <MessageSquareText className="h-4 w-4" />
            Read payment message
          </button>
          {analyzed && parsed.warnings.length > 0 && (
            <div className="space-y-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              {parsed.warnings.map((warning) => (
                <p key={warning} className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  {warning}
                </p>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-5 rounded-3xl border border-[#ECE8DF] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <ReceiptText className="h-5 w-5 text-[#9A7615]" />
            <h2 className="font-bold text-[#111111]">Review receipt details</h2>
          </div>
          <div>
            <label className={labelStyle} htmlFor="payment-amount">Amount received (NGN)</label>
            <input
              id="payment-amount"
              className={inputStyle}
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="Enter exact amount"
            />
          </div>
          <div>
            <label className={labelStyle} htmlFor="payment-method">Payment method</label>
            <select
              id="payment-method"
              className={inputStyle}
              value={paymentMethod}
              onChange={(event) => setPaymentMethod(event.target.value as ReceiptRecord['paymentMethod'] | '')}
            >
              <option value="">Confirm method…</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Paystack">Paystack</option>
              <option value="Flutterwave">Flutterwave</option>
              <option value="Cash">Cash</option>
              <option value="POS">POS</option>
            </select>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelStyle} htmlFor="payment-reference">Reference (optional)</label>
              <input
                id="payment-reference"
                className={inputStyle}
                value={referenceNumber}
                onChange={(event) => setReferenceNumber(event.target.value)}
                placeholder="Transaction reference"
              />
            </div>
            <div>
              <label className={labelStyle} htmlFor="payment-date">Payment date</label>
              <input
                id="payment-date"
                className={inputStyle}
                type="date"
                value={paymentDate}
                onChange={(event) => setPaymentDate(event.target.value)}
              />
            </div>
          </div>
          {bankName && <p className="text-xs text-[#66615B]">Bank/wallet mentioned: {bankName}</p>}

          {invoice && (
            <div className="space-y-2 rounded-2xl bg-[#F7F5F0] p-4 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-[#66615B]">Invoice balance before payment</span>
                <strong>{formatNaira(balanceBefore)}</strong>
              </div>
              <div className="flex justify-between gap-3 border-t border-[#E8E2D6] pt-2">
                <span className="text-[#66615B]">Balance after this payment</span>
                <strong>{formatNaira(balanceAfter)}</strong>
              </div>
            </div>
          )}

          {validationIssues.length > 0 && (
            <ul className="space-y-1 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">
              {validationIssues.map((issue) => <li key={issue}>{issue}</li>)}
            </ul>
          )}

          <button
            type="button"
            onClick={handlePrepare}
            disabled={validationIssues.length > 0}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C9A227] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#AF8B1E] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCircle2 className="h-4 w-4" />
            Open receipt draft for final review
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
