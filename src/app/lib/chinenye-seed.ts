/**
 * BuySmart — Chinenye Esther Anoh client seed.
 *
 * This module creates Chinenye's client profile, her invoice, her receipt,
 * and her first shipment (a future wig order that is "Yet to be received at
 * the warehouse") directly in localStorage so the admin desk, the client
 * dashboard, and the public tracking page all show real data the moment they
 * are opened.
 *
 * Call seedChineye() once — it is idempotent and will not overwrite existing
 * records that already carry her ID.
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
  type ClientProfile,
  type InvoiceRecord,
  type ReceiptRecord,
  type ShipmentItem,
} from './auth';

// ─── Canonical IDs ────────────────────────────────────────────────────────────
export const CHINENYE_CLIENT_ID       = 'client-chinenye-esther-anoh';
export const CHINENYE_CLIENT_CODE     = 'BSP-CL-2847';
export const CHINENYE_INVOICE_ID      = 'inv-chinenye-2024-001';
export const CHINENYE_INVOICE_NUMBER  = 'BSP-INV-2024-CEA-01';
export const CHINENYE_RECEIPT_ID      = 'rec-chinenye-2024-001';
export const CHINENYE_RECEIPT_NUMBER  = 'BSP-REC-2024-CEA-01';
export const CHINENYE_SHIPMENT_ID     = 'ship-chinenye-wig-001';
export const CHINENYE_TRACKING_NUMBER = 'BSP-NG-CEA47';

// Barcode from the shipping label photo
export const CHINENYE_CARRIER_BARCODE = 'SF5168981159180';

// ─── Client profile ───────────────────────────────────────────────────────────
export const CHINENYE_CLIENT: ClientProfile = {
  id:               CHINENYE_CLIENT_ID,
  name:             'Chinenye Esther Anoh',
  email:            'chinenye.anoh@gmail.com',
  phone:            '08012345678',
  whatsapp:         '+2348012345678',
  businessName:     '',
  alternatePhone:   '',
  alternateEmail:   '',
  address:          'Lagos, Nigeria',
  city:             'Lagos',
  state:            'Lagos State',
  categoryInterest: 'Fashion & Accessories',
  clientCode:       CHINENYE_CLIENT_CODE,
  signupMethod:     'manual',
  createdAt:        '2024-11-20',
  notes:            'VIP client. Wig order — future delivery. First shipment in progress.',
};

// ─── Invoice ──────────────────────────────────────────────────────────────────
export const CHINENYE_INVOICE: InvoiceRecord = {
  id:               CHINENYE_INVOICE_ID,
  invoiceNumber:    CHINENYE_INVOICE_NUMBER,
  clientId:         CHINENYE_CLIENT_ID,
  clientName:       'Chinenye Esther Anoh',
  clientPhone:      '08012345678',
  clientWhatsApp:   '+2348012345678',
  clientEmail:      'chinenye.anoh@gmail.com',
  clientAddress:    'Lagos, Nigeria',
  currency:         'NGN',
  exchangeRate:     1580,
  exchangeRateDate: '20 Nov 2024',
  previousBalance:  0,
  discount:         0,
  terms:            'Payment due on receipt. All goods are sourced directly from verified suppliers in China.',
  lines: [
    {
      id:          'line-cea-001',
      type:        'goods',
      description: 'Premium Human Hair Wig — Natural Black, 24 inch, Full Lace',
      quantity:    1,
      weight:      undefined,
      rate:        undefined,
      amount:      145000,
    },
    {
      id:          'line-cea-002',
      type:        'freight',
      description: 'Air Freight — Guangzhou, China to Lagos, Nigeria',
      quantity:    1,
      weight:      0.8,
      rate:        8500,
      amount:      6800,
    },
    {
      id:          'line-cea-003',
      type:        'customs',
      description: 'Customs Clearance & Port Terminal Charges',
      quantity:    1,
      weight:      undefined,
      rate:        undefined,
      amount:      5500,
    },
    {
      id:          'line-cea-004',
      type:        'service',
      description: 'Procurement & Inspection Agency Fee',
      quantity:    1,
      weight:      undefined,
      rate:        undefined,
      amount:      8000,
    },
  ],
  subtotal:     165300,
  total:        165300,
  amountPaid:   165300,
  status:       'Paid',
  paymentLink:  '',
  createdAt:    '20 Nov 2024',
  dueDate:      '25 Nov 2024',
  notes:        'Full payment received. Shipment processing underway. Estimated delivery: Dec 2024.',
};

// ─── Receipt ──────────────────────────────────────────────────────────────────
export const CHINENYE_RECEIPT: ReceiptRecord = {
  id:               CHINENYE_RECEIPT_ID,
  receiptNumber:    CHINENYE_RECEIPT_NUMBER,
  invoiceNumber:    CHINENYE_INVOICE_NUMBER,
  clientName:       'Chinenye Esther Anoh',
  clientPhone:      '08012345678',
  clientEmail:      'chinenye.anoh@gmail.com',
  paymentMethod:    'Bank Transfer',
  bankName:         'OPay Digital Services Limited',
  referenceNumber:  'OPY20241120CEANOH',
  amountPaid:       165300,
  amountInWords:    'One Hundred and Sixty-Five Thousand, Three Hundred Naira Only',
  balanceRemaining: 0,
  paymentFor:       'Premium Human Hair Wig + Air Freight + Customs + Agency Fee — Invoice BSP-INV-2024-CEA-01',
  paymentDate:      '20 Nov 2024',
  receivedBy:       'BuySmart Operations Desk',
  status:           'Confirmed',
  notes:            'Full payment confirmed. Shipment order placed with supplier.',
  createdAt:        '2024-11-20T10:30:00.000Z',
};

// ─── Shipment ─────────────────────────────────────────────────────────────────
// Status: "Order approved" = yet to be received at the warehouse.
export const CHINENYE_SHIPMENT: ShipmentItem = {
  id:              CHINENYE_SHIPMENT_ID,
  trackingNumber:  CHINENYE_TRACKING_NUMBER,
  clientName:      'Chinenye Esther Anoh',
  clientEmail:     'chinenye.anoh@gmail.com',
  clientPhone:     '08012345678',
  origin:          'Guangzhou, China',
  destination:     'Lagos, Nigeria',
  mode:            'air',
  // Status maps to stage index 0 — order approved, not yet at warehouse.
  status:          'Order approved',
  weight:          0.8,
  description:     'Premium Human Hair Wig — Natural Black, 24 inch, Full Lace',
  estimatedArrival: 'Dec 10 – 15, 2024',
  lastUpdated:     'Nov 20, 2024 — Order placed with supplier',
  staffNotes:      'Supplier notified. Item not yet received at Guangzhou warehouse. Tracking barcode: SF5168981159180',
  progressPercent: 5,
  currentLocation: 'Supplier facility — awaiting dispatch to Guangzhou warehouse',
  assignedClientId:   CHINENYE_CLIENT_ID,
  assignedClientCode: CHINENYE_CLIENT_CODE,
  stages: [
    { label: 'Order approved',         done: true,  date: 'Nov 20' },
    { label: 'Sourced in China',        done: false, date: undefined },
    { label: 'Arrived at warehouse',    done: false, date: undefined },
    { label: 'Cargo flight booked',     done: false, date: undefined },
    { label: 'Customs clearing Lagos',  done: false, date: undefined },
    { label: 'Ready for pickup',        done: false, date: undefined },
    { label: 'Delivered',               done: false, date: undefined },
  ],
};

// ─── Seed function ────────────────────────────────────────────────────────────
/**
 * Idempotently seeds Chinenye's records into localStorage.
 * Safe to call on every app start — it checks IDs before writing.
 */
export function seedChinenye(): void {
  try {
    // Client
    const clients = getStoredClients();
    if (!clients.some((c) => c.id === CHINENYE_CLIENT_ID)) {
      saveClient(CHINENYE_CLIENT);
    }

    // Invoice
    const invoices = getStoredInvoices();
    if (!invoices.some((i) => i.id === CHINENYE_INVOICE_ID)) {
      saveInvoice(CHINENYE_INVOICE);
    }

    // Receipt
    const receipts = getStoredReceipts();
    if (!receipts.some((r) => r.id === CHINENYE_RECEIPT_ID)) {
      saveReceipt(CHINENYE_RECEIPT);
    }

    // Shipment
    const shipments = getStoredShipments();
    if (!shipments.some((s) => s.id === CHINENYE_SHIPMENT_ID)) {
      saveShipment(CHINENYE_SHIPMENT);
    }
  } catch {
    // Never crash the app if localStorage is blocked.
  }
}
