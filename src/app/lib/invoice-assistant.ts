import type { ClientProfile, InvoiceLine, InvoiceRecord, LineType } from './auth';

export const DEFAULT_INVOICE_TERMS =
  'Payment is due within 5 business days. Goods procurement commences immediately after deposit receipt.';

export type InvoiceRequestDetails = {
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  clientAddress: string;
  dueDate: string;
  notes: string;
  matchedClientId: string;
  lines: InvoiceLine[];
  warnings: string[];
};

type ParseInvoiceOptions = {
  clients?: ClientProfile[];
  today?: Date;
};

type CreateInvoiceDraftOptions = {
  invoiceNumber: string;
  today?: Date;
  terms?: string;
};

const AMOUNT_PATTERN =
  /(?:₦|NGN)\s*\(?\s*(\d{1,3}(?:,\d{3})+|\d{4,})(?:\.\d{1,2})?\s*\)?|\(\s*(\d{1,3}(?:,\d{3})+|\d{4,})(?:\.\d{1,2})?\s*\)|\b(\d{1,3}(?:,\d{3})+)\b/gi;
const INTRO_PATTERN =
  /^(?:(?:these|thsi|this)\s+are|here\s+are|the\s+following|please\s+find\s+below|items?|invoice\s+details?|details?)\s*(?:[:,.-]?\s*)?(?:(?:the\s+)?(?:few|feiuasl|following)\s*[:,.-]?)?\s*/i;
const METADATA_LINE_PATTERN =
  /^\s*(?:(?:client|customer)(?:'s)?\s+)?(?:phone|whatsapp|mobile|tel|telephone|email|e-mail|address|due\s+date|notes?)\b/i;
const SUMMARY_LINE_PATTERN = /^\s*(?:sub\s*total|subtotal|grand\s+total|total|balance|amount\s+paid|discount)\s*:/i;

function cleanInlineText(value: string): string {
  return value
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/^[\s•–—-]+|[\s•–—-]+$/g, '')
    .trim();
}

function cleanDescription(lines: string[]): string {
  const joined = lines
    .map((line) => cleanInlineText(line))
    .filter(Boolean)
    .join('; ')
    .replace(INTRO_PATTERN, '')
    .replace(/^(?:the\s+)?(?:few|feiuasl|following)\b\s*[:,;.-]?\s*/i, '')
    .replace(/^[,;:\s]+/, '')
    .replace(/(?:amount|total|price|cost)\s*:?\s*$/i, '')
    .replace(/[;,:\s]+$/, '');
  return cleanInlineText(joined);
}

function parseAmount(value: string): number {
  const parsed = Number(value.replace(/,/g, ''));
  return Number.isFinite(parsed) ? parsed : 0;
}

function extractClientName(text: string): string {
  const match = text.match(
    /(?:^|\n)\s*(?:(?:client|customer)(?:'s)?\s+name|name)\s*(?:is\b|:|=)?\s*([^\n]+)/i
  );
  if (!match) return '';

  return cleanInlineText(
    match[1].split(/\b(?:these\s+are|thsi\s+are|this\s+is|here\s+are|the\s+following|items?|invoice|details?|please|phone|whatsapp|email|address|due\s+date)\b/i)[0]
  );
}

function extractLabeledValue(text: string, labels: string): string {
  const match = text.match(
    new RegExp(`(?:^|\\n)\\s*(?:${labels})\\s*(?:is\\b|:|=)?\\s*([^\\n]+)`, 'i')
  );
  return match ? cleanInlineText(match[1]) : '';
}

function extractPhone(text: string): string {
  const match = text.match(
    /(?:^|\n)[^\n]*?\b(?:phone|whatsapp|mobile|tel|telephone)\s*(?:number)?\s*(?:is\b|:|=)?\s*(\+?[\d\s().-]{7,20})/i
  );
  return match ? cleanInlineText(match[1]) : '';
}

function extractEmail(text: string): string {
  const match = text.match(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i);
  return match ? match[0].toLowerCase() : '';
}

function normalizeDueDate(value: string, today: Date): string {
  if (!value) return addDays(today, 7);
  const iso = value.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);
  if (iso) return `${iso[1]}-${iso[2].padStart(2, '0')}-${iso[3].padStart(2, '0')}`;

  const local = value.match(/\b(\d{1,2})[/-](\d{1,2})[/-](\d{4})\b/);
  if (local) return `${local[3]}-${local[2].padStart(2, '0')}-${local[1].padStart(2, '0')}`;
  return addDays(today, 7);
}

function addDays(date: Date, days: number): string {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next.toISOString().slice(0, 10);
}

function normalizeClientName(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

function normalizePhone(value: string): string {
  return value.replace(/\D/g, '');
}

export function findMatchingClient(
  details: Pick<InvoiceRequestDetails, 'clientName' | 'clientPhone' | 'clientEmail' | 'matchedClientId'>,
  clients: ClientProfile[]
): ClientProfile | undefined {
  const name = normalizeClientName(details.clientName);
  const phone = normalizePhone(details.clientPhone);
  const email = details.clientEmail.trim().toLowerCase();

  return (
    clients.find((client) => client.id === details.matchedClientId) ||
    (email ? clients.find((client) => (client.email || '').toLowerCase() === email) : undefined) ||
    (phone ? clients.find((client) => normalizePhone(client.phone) === phone) : undefined) ||
    (name ? clients.find((client) => normalizeClientName(client.name) === name) : undefined)
  );
}

function inferQuantity(description: string): number {
  const explicit = description.match(/\b(?:qty|quantity)\s*[:=]?\s*(\d+(?:\.\d+)?)\b/i);
  if (explicit) return Number(explicit[1]);
  const counted = description.match(
    /\b(\d+(?:\.\d+)?)\s*(?:pieces?|pcs|units?|bundles?|sets?|cartons?|boxes?|bags?|items?)\b/i
  );
  return counted ? Number(counted[1]) : 1;
}

function inferLineType(description: string): LineType {
  if (/\b(?:freight|shipping|air\s+cargo|sea\s+cargo|courier)\b/i.test(description)) return 'freight';
  if (/\b(?:customs|clearance|port|terminal|duty|duties)\b/i.test(description)) return 'customs';
  if (/\b(?:packing|crating|protective\s+packaging)\b/i.test(description)) return 'packing';
  if (/\b(?:exchange|conversion|fx)\b/i.test(description)) return 'exchange';
  if (/\b(?:service|inspection|sourcing|procurement\s+fee|agency\s+fee|consultation)\b/i.test(description)) {
    return 'service';
  }
  return 'goods';
}

function stripNamePrefix(line: string, clientName: string): string {
  const prefix = line.match(
    /^\s*(?:(?:client|customer)(?:'s)?\s+name|name)\s*(?:is\b|:|=)?\s*/i
  );
  if (!prefix) return line;

  const remainder = line.slice(prefix[0].length);
  if (clientName && remainder.toLowerCase().startsWith(clientName.toLowerCase())) {
    return remainder.slice(clientName.length);
  }
  return '';
}

function isOnlyIntro(value: string): boolean {
  const withoutIntro = cleanInlineText(value).replace(INTRO_PATTERN, '');
  return !withoutIntro || /^(?:few|items?|details?|products?|goods?)$/i.test(withoutIntro);
}

/** Parse pasted invoice notes into the same line model used by the invoice desk. */
export function parseInvoiceRequest(
  input: string,
  options: ParseInvoiceOptions = {}
): InvoiceRequestDetails {
  const today = options.today || new Date();
  const text = input.replace(/\r/g, '').trim();
  const clientName = extractClientName(text);
  const clientPhone = extractPhone(text);
  const clientEmail = extractEmail(text);
  const clientAddress = extractLabeledValue(
    text,
    "(?:client(?:'s)?\\s+)?address|delivery\\s+address|location"
  );
  const dueDate = normalizeDueDate(extractLabeledValue(text, 'due(?:\\s+date)?'), today);
  const notes = extractLabeledValue(text, 'notes?|remarks?|payment\\s+terms');
  const lines: InvoiceLine[] = [];
  const warnings: string[] = [];
  let pending: string[] = [];

  text.split('\n').forEach((rawLine) => {
    const line = stripNamePrefix(rawLine, clientName);
    if (!line.trim() || METADATA_LINE_PATTERN.test(line) || SUMMARY_LINE_PATTERN.test(line)) return;

    const matches = Array.from(line.matchAll(AMOUNT_PATTERN));
    if (matches.length === 0) {
      pending.push(line);
      return;
    }

    let cursor = 0;
    matches.forEach((match) => {
      pending.push(line.slice(cursor, match.index));
      const amount = parseAmount(match[1] || match[2] || match[3] || '0');
      const description = cleanDescription(pending);
      if (amount > 0) {
        const quantity = Math.max(1, inferQuantity(description));
        lines.push({
          id: `ai-line-${lines.length + 1}-${Date.now().toString(36)}`,
          type: inferLineType(description),
          description: description || 'Invoice item',
          quantity,
          rate: amount / quantity,
          amount,
        });
        if (!description) warnings.push('An amount was found without an item description.');
      }
      pending = [];
      cursor = (match.index || 0) + match[0].length;
    });

    const remainder = line.slice(cursor);
    if (remainder.trim()) pending.push(remainder);
  });

  const remainingText = cleanDescription(pending);
  if (remainingText && !isOnlyIntro(remainingText)) {
    warnings.push(`No amount was found for: ${remainingText}`);
  }

  const matchedClient = findMatchingClient({ clientName, clientPhone, clientEmail, matchedClientId: '' }, options.clients || []);

  return {
    clientName,
    clientPhone,
    clientEmail,
    clientAddress,
    dueDate,
    notes,
    matchedClientId: matchedClient?.id || '',
    lines,
    warnings,
  };
}

/** Turn reviewed details into a complete invoice record for the existing save flow. */
export function createInvoiceDraft(
  details: InvoiceRequestDetails,
  options: CreateInvoiceDraftOptions
): InvoiceRecord {
  const today = options.today || new Date();
  const subtotal = Math.round(details.lines.reduce((sum, line) => sum + line.amount, 0) * 100) / 100;

  return {
    id: '',
    invoiceNumber: options.invoiceNumber,
    clientId: details.matchedClientId || '',
    clientName: details.clientName.trim(),
    clientPhone: details.clientPhone.trim(),
    clientWhatsApp: details.clientPhone.trim(),
    clientEmail: details.clientEmail.trim().toLowerCase(),
    clientAddress: details.clientAddress.trim(),
    currency: 'NGN',
    exchangeRate: 1550,
    exchangeRateDate: today.toISOString().slice(0, 10),
    previousBalance: 0,
    discount: 0,
    terms: options.terms || DEFAULT_INVOICE_TERMS,
    lines: details.lines,
    subtotal,
    total: subtotal,
    amountPaid: 0,
    status: 'Unpaid',
    paymentLink: '',
    createdAt: today.toISOString().slice(0, 10),
    dueDate: details.dueDate || addDays(today, 7),
    notes: details.notes.trim(),
  };
}

export function getInvoiceDraftIssues(draft: InvoiceRecord | null): string[] {
  if (!draft) return ['Paste the client and item details first.'];
  const issues: string[] = [];
  if (!draft.clientName.trim()) issues.push('What is the client’s full name?');
  if (normalizePhone(draft.clientPhone).length < 7) issues.push('What is the client’s phone or WhatsApp number?');
  if (draft.lines.length === 0) issues.push('Add at least one item with a price.');
  if (draft.lines.some((line) => !line.description.trim())) issues.push('Give every item a description.');
  if (draft.lines.some((line) => !(line.amount > 0))) issues.push('Every item needs an amount greater than zero.');
  if (!(draft.total > 0)) issues.push('The invoice total must be greater than zero.');
  return issues;
}
