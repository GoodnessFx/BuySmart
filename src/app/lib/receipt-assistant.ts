import type { InvoiceRecord, ReceiptRecord } from './auth';

export type PaymentMessageDetails = {
  amountPaid: number | null;
  referenceNumber: string;
  paymentMethod: ReceiptRecord['paymentMethod'] | '';
  bankName: string;
  paymentDate: string;
  warnings: string[];
};

function toIsoDate(value: string): string {
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  return parsed.getFullYear() === year && parsed.getMonth() === month - 1 && parsed.getDate() === day
    ? value
    : '';
}

export function parsePaymentMessage(message: string, today = new Date()): PaymentMessageDetails {
  const amountMatch = message.match(
    /\b(?:amount\s+(?:received|paid)|received|paid)\s*(?:is\b|:|=)?\s*(?:NGN\s*|₦\s*)?([\d,]+(?:\.\d{1,2})?)/i
  );
  const amountPaid = amountMatch ? Number(amountMatch[1].replace(/,/g, '')) : null;
  const warnings: string[] = [];

  if (amountPaid === null || !Number.isFinite(amountPaid) || amountPaid <= 0) {
    warnings.push('Could not find a positive amount. Enter the exact amount received in the review field.');
  }

  const referenceMatch = message.match(
    /\b(?:reference|ref|transaction\s*id|transfer\s*id)\s*(?:is\b|:|=|#)?\s*([A-Z0-9-]{4,})/i
  );
  const paymentMethod = /\bpaystack\b/i.test(message)
    ? 'Paystack'
    : /\bflutterwave\b/i.test(message)
      ? 'Flutterwave'
      : /\bpos\b/i.test(message)
        ? 'POS'
        : /\bcash\b/i.test(message)
          ? 'Cash'
          : /\b(?:bank\s+transfer|transfer|opay|bank)\b/i.test(message)
            ? 'Bank Transfer'
            : '';
  const bankMatch = message.match(/\b(opay|moniepoint|palmpay|access\s+bank|gtbank|zenith\s+bank|uba)\b/i);
  const dateMatch = message.match(
    /\b(?:payment\s+date|date\s+received|received\s+on)\s*(?:is\b|:|=)?\s*(\d{4}-\d{2}-\d{2})\b/i
  );
  const parsedDate = dateMatch ? toIsoDate(dateMatch[1]) : '';
  if (dateMatch && !parsedDate) warnings.push('The payment date is invalid; check it before saving.');

  return {
    amountPaid: amountPaid !== null && Number.isFinite(amountPaid) && amountPaid > 0 ? amountPaid : null,
    referenceNumber: referenceMatch?.[1] ?? '',
    paymentMethod,
    bankName: bankMatch?.[1] ?? '',
    paymentDate: parsedDate || today.toISOString().slice(0, 10),
    warnings,
  };
}

export function getInvoicePaidAfterReceipt(
  invoice: Pick<InvoiceRecord, 'invoiceNumber' | 'total' | 'amountPaid'>,
  receipts: ReceiptRecord[],
  currentReceipt: ReceiptRecord
): number {
  const previousReceipt = receipts.find(
    (receipt) =>
      receipt.id === currentReceipt.id &&
      receipt.invoiceNumber.toLowerCase() === invoice.invoiceNumber.toLowerCase() &&
      receipt.status === 'Confirmed'
  );
  const confirmedOtherReceipts = receipts
    .filter(
      (receipt) =>
        receipt.id !== currentReceipt.id &&
        receipt.invoiceNumber.toLowerCase() === invoice.invoiceNumber.toLowerCase() &&
        receipt.status === 'Confirmed'
    )
    .reduce((sum, receipt) => sum + Number(receipt.amountPaid || 0), 0);
  const invoicePaidWithoutEditedReceipt = Math.max(
    0,
    Number(invoice.amountPaid || 0) - Number(previousReceipt?.amountPaid || 0)
  );
  const paidBeforeCurrentReceipt = Math.max(invoicePaidWithoutEditedReceipt, confirmedOtherReceipts);

  return Math.min(invoice.total, paidBeforeCurrentReceipt + Number(currentReceipt.amountPaid || 0));
}
