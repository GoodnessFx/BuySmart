/**
 * BuySmart — Chinenye Esther Anoh client seed.
 *
 * Creates and ALWAYS keeps her client profile, invoice, receipt, and shipment
 * current in localStorage — even if she already had an account from an earlier
 * login.  The seed merges into the existing account by email so her client-
 * portal session always shows her data.
 *
 * Call seedChinenye() on every app load — safe to run repeatedly.
 */

import {
  saveClient,
  saveInvoice,
  saveReceipt,
  saveShipment,
  getStoredClients,
  getStoredInvoices,
  getStoredReceipts,
  getStoredShipments,
  findClientByEmail,
  type ClientProfile,
  type InvoiceRecord,
  type ReceiptRecord,
  type ShipmentItem,
} from './auth';

// ─── Canonical IDs ────────────────────────────────────────────────────────────
export const CHINENYE_CLIENT_ID       = 'client-chinenye-esther-anoh';
export const CHINENYE_CLIENT_CODE     = 'BSP-CL-2847';
export const CHINENYE_INVOICE_ID      = 'inv-chinenye-2024-001';
export const CHINENYE_INVOICE_NUMBER  = 'BSP-2026-001';
export const CHINENYE_RECEIPT_ID      = 'rec-chinenye-2024-001';
export const CHINENYE_RECEIPT_NUMBER  = 'BSP-REC-2026-001';
export const CHINENYE_SHIPMENT_ID     = 'ship-chinenye-wig-001';
export const CHINENYE_TRACKING_NUMBER = 'BSP-NG-CEA47';
export const CHINENYE_CARRIER_BARCODE = 'SF5168981159180';
export const CHINENYE_EMAIL           = 'chinenyeanoh@gmail.com';

// ─── Client profile ───────────────────────────────────────────────────────────
export const CHINENYE_CLIENT: ClientProfile = {
  id:               CHINENYE_CLIENT_ID,
  name:             'Chinenye Esther Anoh',
  email:            CHINENYE_EMAIL,
  phone:            '08012345678',
  whatsapp:         '+2348012345678',
  businessName:     '',
  alternatePhone:   '',
  alternateEmail:   '',
  address:          'Lagos, Nigeria',
  city:             'Lagos',
  state:            'Lagos State',
  categoryInterest: 'Hair, Beauty & Skincare',
  clientCode:       CHINENYE_CLIENT_CODE,
  signupMethod:     'manual',
  createdAt:        '2024-11-20',
  notes:            'VIP client. Receipt BSP-REC-2026-001 records NGN 2,100,000 received and NGN 222,400 previous payment/credit. NGN 79,280 original balance and NGN 28,400 supplier difference remain outstanding. First three items arrived in Lagos awaiting pickup; fourth item, Future Wig, estimated arrival Dec 20, 2026.',
};

// ─── Invoice ──────────────────────────────────────────────────────────────────
export const CHINENYE_INVOICE: InvoiceRecord = {
  id:               CHINENYE_INVOICE_ID,
  invoiceNumber:    CHINENYE_INVOICE_NUMBER,
  clientId:         CHINENYE_CLIENT_ID,
  clientName:       'Chinenye Esther Anoh',
  clientPhone:      '+234 810 638 9304',
  clientWhatsApp:   '+2348012345678',
  clientEmail:      CHINENYE_EMAIL,
  clientAddress:    'Nkopikanti junction, Enugu',
  currency:         'NGN',
  exchangeRate:     1580,
  exchangeRateDate: '20 Nov 2024',
  previousBalance:  0,
  discount:         0,
  terms:            'Payment due on receipt. All goods are sourced directly from verified suppliers in China and shipped via air freight.',
  lines: [
    {
      id:          'line-cea-001',
      type:        'goods',
      description: 'SDD Italian curls — 30 inches, 3 bundles; 6 by 6 closure, 26 inches',
      quantity:    3,
      weight:      undefined,
      rate:        undefined,
      amount:      450000,
    },
    {
      id:          'line-cea-002',
      type:        'goods',
      description: 'SDD raw bones straight — 40 inches, 3 bundles; 38 inches, 6 by 6 closure',
      quantity:    3,
      weight:      undefined,
      rate:        undefined,
      amount:      865000,
    },
    {
      id:          'line-cea-003',
      type:        'goods',
      description: 'SDD raw deep wave — 40 inches, 4 bundles',
      quantity:    4,
      weight:      undefined,
      rate:        undefined,
      amount:      683280,
    },
    {
      id:          'line-cea-004',
      type:        'goods',
      description: 'Futura wig',
      quantity:    10,
      weight:      undefined,
      rate:        undefined,
      amount:      283400,
    },
    {
      id:          'line-cea-005',
      type:        'service',
      description: 'Procurement Fee',
      quantity:    1,
      weight:      undefined,
      rate:        undefined,
      amount:      120000,
    },
    {
      id:          'line-cea-006',
      type:        'adjustment',
      description: 'Outstanding from supplier (miscalculated difference) — UNPAID',
      quantity:    1,
      weight:      undefined,
      rate:        undefined,
      amount:      28400,
    },
  ],
  subtotal:     2430080,
  total:        2430080,
  amountPaid:   2322400,
  status:       'Partial',
  paymentLink:  '',
  createdAt:    '16 Dec 2026',
  dueDate:      '06 Dec 2026',
  notes:        'Receipt BSP-REC-2026-001 records NGN 2,100,000 received on 16 Dec 2026 and NGN 222,400 previous payment/credit. Original invoice balance: NGN 79,280. Outstanding from supplier (miscalculated difference): NGN 28,400 unpaid. Total balance remaining: NGN 107,680. First three items arrived in Lagos and are awaiting pickup; fourth item, Future Wig, estimated arrival Dec 20, 2026.',
};

// ─── Receipt ──────────────────────────────────────────────────────────────────
export const CHINENYE_RECEIPT: ReceiptRecord = {
  id:               CHINENYE_RECEIPT_ID,
  receiptNumber:    CHINENYE_RECEIPT_NUMBER,
  invoiceNumber:    CHINENYE_INVOICE_NUMBER,
  clientName:       'Chinenye Esther Anoh',
  clientPhone:      '+234 810 638 9304',
  clientEmail:      CHINENYE_EMAIL,
  paymentMethod:    'Bank Transfer',
  bankName:         'OPay Digital Services Limited',
  referenceNumber:  '',
  amountPaid:       2100000,
  amountInWords:    'Two Million One Hundred Thousand Naira Only',
  balanceRemaining: 107680,
  paymentFor:       'Invoice BSP-2026-001 — listed goods and procurement fee\nPrevious payment/credit: NGN 222,400\nOriginal invoice balance remaining: NGN 79,280\nOutstanding from supplier (miscalculated difference): NGN 28,400 (UNPAID)\nTotal balance remaining: NGN 107,680',
  paymentDate:      '16 Dec 2026',
  receivedBy:       'BuySmart Operations Desk',
  status:           'Confirmed',
  notes:            'NGN 2,100,000 received and confirmed on 16 Dec 2026. A previous payment/credit of NGN 222,400 is included in the invoice settlement. The original invoice balance is NGN 79,280; the separate NGN 28,400 supplier difference remains unpaid. Total balance remaining: NGN 107,680.',
  createdAt:        '2026-12-16T12:40:00.000Z',
};

// ─── Shipment ────────────────────────────────────────────────────────────────
export const CHINENYE_SHIPMENT: ShipmentItem = {
  id:               CHINENYE_SHIPMENT_ID,
  trackingNumber:   CHINENYE_TRACKING_NUMBER,
  clientName:       'Chinenye Esther Anoh',
  clientEmail:      CHINENYE_EMAIL,
  clientPhone:      '08012345678',
  origin:           'Guangzhou, China',
  destination:      'Lagos, Nigeria',
  mode:             'air',
  status:           'Arrived in Lagos',
  weight:           0.8,
  description:      'First three items; fourth item: Future Wig',
  estimatedArrival: 'Dec 20, 2026',
  lastUpdated:      'Dec 16, 2026 — first three items arrived in Lagos; awaiting pickup',
  staffNotes:       'First three items have arrived in Lagos and are awaiting pickup. Fourth item, Future Wig, is estimated to arrive Dec 20, 2026. Carrier barcode: SF5168981159180',
  progressPercent:  80,
  currentLocation:  'Lagos, Nigeria — first three items awaiting pickup',
  assignedClientId:   CHINENYE_CLIENT_ID,
  assignedClientCode: CHINENYE_CLIENT_CODE,
  stages: [
    { label: 'Order approved',        done: true,  date: 'Nov 20' },
    { label: 'Sourced in China',       done: true,  date: undefined },
    { label: 'Arrived at warehouse',   done: true,  date: undefined },
    { label: 'Cargo flight booked',    done: true,  date: undefined },
    { label: 'Arrived in Lagos',       done: true,  date: 'Dec 16, 2026' },
    { label: 'Ready for pickup',       done: false, date: undefined },
    { label: 'Delivered',              done: false, date: undefined },
  ],
};

// ─── Seed ─────────────────────────────────────────────────────────────────────
/**
 * Always keeps Chinenye's records current.
 *
 * Key behaviour:
 * 1. If she already has an account from a prior login (different ID, same email)
 *    we MERGE her data into that existing account so the portal session finds her
 *    records via email-matching.
 * 2. The invoice, receipt and shipment are ALWAYS written (upsert) so they can
 *    never go missing even when the browser's localStorage is cleared.
 * 3. We also stamp the invoice/receipt/shipment with the REAL client ID that the
 *    portal session resolves to, so ID-based matching works too.
 */
export function seedChinenye(): void {
  try {
    // ── 1. Resolve the real client record for this browser ───────────────────
    // If she signed in before this seed was deployed, her account was auto-
    // created with a random ID.  Find it by email and merge so the portal
    // session's email-match always finds her records.
    const existing = findClientByEmail(CHINENYE_EMAIL);
    const resolvedId   = existing?.id   || CHINENYE_CLIENT_ID;
    const resolvedCode = existing?.clientCode || CHINENYE_CLIENT_CODE;

    // Merge — keep any name/phone the client filled in themselves, but always
    // upgrade her record with the full display name and client code.
    const mergedClient: ClientProfile = {
      ...CHINENYE_CLIENT,
      id:         resolvedId,
      clientCode: resolvedCode,
      name: (existing?.name && existing.name !== 'chinenyeanoh' && existing.name !== CHINENYE_EMAIL.split('@')[0])
              ? existing.name
              : CHINENYE_CLIENT.name,
      phone: (existing?.phone && existing.phone !== '0810 013 0714')
               ? existing.phone
               : CHINENYE_CLIENT.phone,
      whatsapp: (existing?.whatsapp && existing.whatsapp !== '0810 013 0714' && existing.whatsapp !== '+2348100130714')
                  ? existing.whatsapp
                  : CHINENYE_CLIENT.whatsapp,
    };
    // Always write — saveClient upserts by id OR email, so this updates in place.
    saveClient(mergedClient);

    // ── 2. Always upsert invoice ─────────────────────────────────────────────
    // Stamp with BOTH the resolved client ID and email so every match path hits.
    saveInvoice({
      ...CHINENYE_INVOICE,
      clientId:    resolvedId,
      clientEmail: CHINENYE_EMAIL,
    });

    // ── 3. Always upsert receipt ─────────────────────────────────────────────
    saveReceipt({
      ...CHINENYE_RECEIPT,
      clientEmail: CHINENYE_EMAIL,
    });

    // ── 4. Always upsert shipment ────────────────────────────────────────────
    saveShipment({
      ...CHINENYE_SHIPMENT,
      assignedClientId:   resolvedId,
      assignedClientCode: resolvedCode,
      clientEmail:        CHINENYE_EMAIL,
    });

  } catch {
    // Never crash the app if localStorage is unavailable.
  }
}
