import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getStoredClients,
  getStoredInvoices,
  saveClient,
  saveInvoice,
  type ClientProfile,
  type ReceiptRecord,
} from './auth.ts';
import {
  createInvoiceDraft,
  DEFAULT_INVOICE_TERMS,
  getInvoiceDraftIssues,
  parseInvoiceRequest,
} from './invoice-assistant.ts';
import { getInvoicePaidAfterReceipt, parsePaymentMessage } from './receipt-assistant.ts';

const sampleRequest = `name Chinenye Esther Anoh
these are the few
*SDD Italian curls*
30 inches 3 bundles
6 by 6 closure 26 inches
(450,000)

*SDD raw bonestraight*
40 inches 3 bundles
38 inches 6 by 6 Closure (865,000)

*SDD raw deep wave*
40 inches 4 bundles (683,280)

10 pieces of Futura wig (283,400)`;

test('parses the supplied hair invoice into four grouped goods lines', () => {
  const parsed = parseInvoiceRequest(sampleRequest, { today: new Date('2026-11-25T12:00:00Z') });

  assert.equal(parsed.clientName, 'Chinenye Esther Anoh');
  assert.equal(parsed.lines.length, 4);
  assert.deepEqual(parsed.lines.map((line) => line.amount), [450000, 865000, 683280, 283400]);
  assert.deepEqual(parsed.lines.map((line) => line.quantity), [3, 3, 4, 10]);
  assert.ok(parsed.lines.every((line) => line.type === 'goods'));
  assert.match(parsed.lines[0].description, /6 by 6 closure[,;]?\s+26 inches/);
  assert.match(parsed.lines[1].description, /38 inches[,;]?\s+6 by 6 closure/i);
  assert.equal(parsed.warnings.length, 0);

  const draft = createInvoiceDraft(
    { ...parsed, clientPhone: '08012345678' },
    { invoiceNumber: 'BSP-2026-001', today: new Date('2026-11-25T12:00:00Z') }
  );
  assert.equal(draft.subtotal, 2281680);
  assert.equal(draft.total, 2281680);
  assert.equal(draft.status, 'Unpaid');
  assert.equal(draft.terms, DEFAULT_INVOICE_TERMS);
  assert.deepEqual(getInvoiceDraftIssues(draft), []);
});

test('extracts labeled contact details, dates, notes, and an existing client', () => {
  const client: ClientProfile = {
    id: 'client-existing',
    name: 'Chinenye Esther Anoh',
    email: 'old@example.com',
    phone: '08011111111',
    clientCode: 'BSP-CL-1001',
    signupMethod: 'manual',
    createdAt: '2026-01-01',
  };
  const parsed = parseInvoiceRequest(
    `Client name: Chinenye Esther Anoh\nPhone: 080 1234 5678\nEmail: NEW@example.com\nAddress: 10 Allen Avenue, Ikeja\nDue date: 02/12/2026\nNotes: Call before delivery\nAir freight (NGN 150,000)`,
    { clients: [client], today: new Date('2026-11-25T12:00:00Z') }
  );

  assert.equal(parsed.clientPhone, '080 1234 5678');
  assert.equal(parsed.clientEmail, 'new@example.com');
  assert.equal(parsed.clientAddress, '10 Allen Avenue, Ikeja');
  assert.equal(parsed.dueDate, '2026-12-02');
  assert.equal(parsed.notes, 'Call before delivery');
  assert.equal(parsed.matchedClientId, client.id);
  assert.equal(parsed.lines[0].type, 'freight');
  assert.equal(parsed.lines[0].amount, 150000);
  assert.equal(parsed.warnings.length, 0);
});

test('keeps dimensions and specifications out of the amount and quantity parsing', () => {
  const parsed = parseInvoiceRequest(
    'Name: Ada Lovelace\nRaw bone straight 40 inches, 4 bundles; 38 inches 6 by 6 closure — ₦683,280'
  );

  assert.equal(parsed.clientName, 'Ada Lovelace');
  assert.equal(parsed.lines.length, 1);
  assert.equal(parsed.lines[0].quantity, 4);
  assert.equal(parsed.lines[0].amount, 683280);
  assert.match(parsed.lines[0].description, /6 by 6 closure/);
});

test('handles a run-on client message and unpunctuated phone label', () => {
  const parsed = parseInvoiceRequest(
    'name Chinenye Esther Anoh thsi are the feiuasl *SDD Italian curls*\n30 inches 3 bundles\n6 by 6 closure 26 inches\n(450,000)\nPhone 08012345678'
  );

  assert.equal(parsed.clientName, 'Chinenye Esther Anoh');
  assert.equal(parsed.clientPhone, '08012345678');
  assert.equal(parsed.lines.length, 1);
  assert.match(parsed.lines[0].description, /^SDD Italian curls/);
  assert.doesNotMatch(parsed.lines[0].description, /thsi are|feiuasl|Phone/);
  assert.equal(parsed.warnings.length, 0);
});

test('reports missing required information and unpriced text instead of inventing values', () => {
  const parsed = parseInvoiceRequest('SDD Italian curls 30 inches 3 bundles\n6 by 6 closure 26 inches');

  assert.equal(parsed.lines.length, 0);
  assert.ok(parsed.warnings.some((warning) => warning.includes('No amount was found')));
  const draft = createInvoiceDraft(parsed, { invoiceNumber: 'BSP-2026-001' });
  const issues = getInvoiceDraftIssues(draft);
  assert.ok(issues.some((issue) => issue.includes('full name')));
  assert.ok(issues.some((issue) => issue.includes('phone or WhatsApp')));
  assert.ok(issues.some((issue) => issue.includes('item with a price')));
});

test('stores the assistant draft through the existing invoice and client storage', () => {
  const values = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
      clear: () => values.clear(),
    },
  });

  try {
    const parsed = parseInvoiceRequest(sampleRequest);
    const draft = createInvoiceDraft(
      { ...parsed, clientPhone: '08012345678' },
      { invoiceNumber: 'BSP-2026-001' }
    );
    draft.id = 'inv-assistant-test';
    saveInvoice(draft);
    saveClient({
      id: 'client-assistant-test',
      name: draft.clientName,
      email: '',
      phone: draft.clientPhone,
      whatsapp: draft.clientPhone,
      clientCode: 'BSP-CL-1001',
      signupMethod: 'manual',
      createdAt: draft.createdAt,
    });

    assert.equal(getStoredInvoices().length, 1);
    assert.equal(getStoredInvoices()[0].total, 2281680);
    assert.equal(getStoredInvoices()[0].lines.length, 4);
    assert.equal(getStoredClients()[0].name, 'Chinenye Esther Anoh');
  } finally {
    delete (globalThis as { localStorage?: unknown }).localStorage;
  }
});

test('extracts explicit payment details without guessing missing amounts', () => {
  const parsed = parsePaymentMessage(
    'Amount received: NGN 150,000\nPayment method: Bank transfer via OPay\nReference: TXN12345678\nPayment date: 2026-12-16',
    new Date('2026-12-17T12:00:00Z')
  );

  assert.equal(parsed.amountPaid, 150000);
  assert.equal(parsed.paymentMethod, 'Bank Transfer');
  assert.equal(parsed.bankName, 'OPay');
  assert.equal(parsed.referenceNumber, 'TXN12345678');
  assert.equal(parsed.paymentDate, '2026-12-16');
  assert.deepEqual(parsed.warnings, []);

  const invalidDate = parsePaymentMessage(
    'Amount received: NGN 150,000\nPayment date: 2026-02-30',
    new Date('2026-12-17T12:00:00Z')
  );
  assert.equal(invalidDate.paymentDate, '2026-12-17');
  assert.ok(invalidDate.warnings.some((warning) => warning.includes('date is invalid')));

  const missingAmount = parsePaymentMessage(
    'Invoice total: NGN 150,000\nBalance: NGN 40,000',
    new Date('2026-12-17T12:00:00Z')
  );
  assert.equal(missingAmount.amountPaid, null);
  assert.ok(missingAmount.warnings.some((warning) => warning.includes('positive amount')));
});

test('keeps unreceipted invoice credits when recording or editing a confirmed payment', () => {
  const invoice = { invoiceNumber: 'INV-1', total: 500000, amountPaid: 322400 };
  const previousPayment: ReceiptRecord = {
    id: 'receipt-1',
    receiptNumber: 'REC-1',
    invoiceNumber: 'INV-1',
    clientName: 'Ada Lovelace',
    clientPhone: '',
    clientEmail: '',
    paymentMethod: 'Bank Transfer',
    referenceNumber: 'TXN-1',
    amountPaid: 100000,
    amountInWords: '',
    balanceRemaining: 400000,
    paymentFor: '',
    paymentDate: '2026-12-01',
    receivedBy: '',
    status: 'Confirmed',
    createdAt: '2026-12-01',
  };
  const newPayment: ReceiptRecord = {
    ...previousPayment,
    id: 'receipt-2',
    receiptNumber: 'REC-2',
    referenceNumber: 'TXN-2',
    amountPaid: 25000,
  };

  assert.equal(getInvoicePaidAfterReceipt(invoice, [previousPayment], newPayment), 347400);
  assert.equal(
    getInvoicePaidAfterReceipt(invoice, [previousPayment, newPayment], { ...newPayment, amountPaid: 30000 }),
    327400
  );
  assert.equal(
    getInvoicePaidAfterReceipt(
      { invoiceNumber: 'INV-2', total: 100000, amountPaid: 5000 },
      [previousPayment],
      { ...newPayment, id: previousPayment.id, invoiceNumber: 'INV-2', amountPaid: 20000 }
    ),
    25000
  );
});
