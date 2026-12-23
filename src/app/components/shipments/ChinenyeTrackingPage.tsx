/**
 * BuySmart — Chinenye Esther Anoh Order Tracking Page
 *
 * Public page at /track?id=BSP-NG-CEA47
 * Also accessible from the client dashboard (My Active Shipments tab).
 *
 * Layout matches the reference design:
 * - Find Your Order search bar (pre-filled)
 * - Order header with status badge, Invoice + Print buttons
 * - Delivery Progress bar with 4 milestone nodes
 * - Order Timeline with dated steps
 * - Tracking Information card
 * - Invoice breakdown
 * - Shipping Address + Payment Method side-by-side
 * - Need Help footer
 */

import { useState, useCallback } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  Printer,
  MapPin,
  Package,
  Plane,
  CreditCard,
  MessageCircle,
  Phone,
  ShoppingBag,
  Search,
  Copy,
  FileText,
  AlertCircle,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import type { LineType } from '../../lib/auth';
import {
  downloadInvoicePDF,
  downloadReceiptPDF,
  getBuySmartLogoBase64,
  type ReceiptPDFOptions,
} from '../../lib/pdf';
import {
  CHINENYE_SHIPMENT,
  CHINENYE_INVOICE,
  CHINENYE_RECEIPT,
  CHINENYE_CLIENT,
  CHINENYE_CARRIER_BARCODE,
  CHINENYE_TRACKING_NUMBER,
  CHINENYE_EMAIL,
} from '../../lib/chinenye-seed';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function ngn(amount: number): string {
  return 'NGN\u00A0' + amount.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const TRACKER_UPDATED = '16 Dec 2026';
const FOURTH_ITEM_ETA = '20 Dec 2026';
const TRACKER_STATUS = 'First 3 arrived in Lagos — awaiting pickup';
const RECEIPT_CATEGORY_BY_LINE_TYPE: Record<LineType, string> = {
  goods: 'Goods Purchase',
  freight: 'Air Freight',
  customs: 'Customs & Clearing',
  packing: 'Packing & Crating',
  service: 'Agency Service Fee',
  exchange: 'Exchange Conversion Charges',
  adjustment: 'Supplier Difference Adjustment',
};
const CHINENYE_RECEIPT_PDF_OPTIONS: ReceiptPDFOptions = {
  items: CHINENYE_INVOICE.lines.filter((line) => line.type !== 'service').map((line) => ({
    description: line.description,
    category: RECEIPT_CATEGORY_BY_LINE_TYPE[line.type],
    quantity: line.weight ? `${line.weight} kg` : `${line.quantity} unit`,
    amount: line.amount,
  })),
  subtotal: 2310080,
  procurementFee: 120000,
  total: 2430080,
  previousPaymentCredit: 222400,
  balanceBreakdown: [
    { label: 'Original invoice balance:', amount: 79280 },
    { label: 'Supplier difference remaining:', amount: 28400 },
  ],
  dueDate: CHINENYE_INVOICE.dueDate,
  clientAddress: CHINENYE_INVOICE.clientAddress,
  showSettlementAccount: true,
  accountName: 'Kingsley Glory (Buysmart)',
  accountNameAdditional: 'BUYSMART PROCUREMENT LIMITED',
};

const MILESTONES = [
  { label: 'Order placed',       date: 'Nov 20' },
  { label: 'First 3 arrived',    date: 'Dec 16' },
  { label: 'Awaiting pickup',    date: 'Dec 16' },
  { label: 'Future Wig ETA',     date: 'Dec 20' },
];
const ACTIVE_MILESTONE = 2;

// Full timeline steps
const TIMELINE = [
  {
    label: 'Order Placed',
    sub: 'Your order has been received',
    date: '2024-11-20 10:30 AM',
    done: true,
    active: false,
  },
  {
    label: 'First three items arrived in Lagos',
    sub: 'The first three items are awaiting pickup',
    date: TRACKER_UPDATED,
    done: true,
    active: false,
  },
  {
    label: 'Awaiting pickup',
    sub: 'First three items are in Lagos and waiting for pickup',
    date: TRACKER_UPDATED,
    done: false,
    active: true,
  },
  {
    label: 'Fourth item — Future Wig',
    sub: `Estimated arrival: ${FOURTH_ITEM_ETA}`,
    date: FOURTH_ITEM_ETA,
    done: false,
    active: false,
  },
];

// ─── PDF Generator — matches reference image layout ───────────────────────────

async function generateTrackingPDF(): Promise<void> {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pw = doc.internal.pageSize.getWidth();   // 210
  const ph = doc.internal.pageSize.getHeight();  // 297

  // ── Watermark ──────────────────────────────────────────────────────────────
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.setTextColor(244, 241, 234);
  doc.text('BUYSMART PROCUREMENT LIMITED', pw / 2, 140, { align: 'center', angle: 32 });
  doc.setFontSize(18);
  doc.setTextColor(240, 237, 230);
  doc.text('OFFICIAL ORDER TRACKING DOCUMENT', pw / 2, 154, { align: 'center', angle: 32 });

  // ── Gold top bar ───────────────────────────────────────────────────────────
  doc.setFillColor(201, 162, 39);
  doc.rect(0, 0, pw, 5, 'F');

  // ── Logo + company header ──────────────────────────────────────────────────
  const logo = await getBuySmartLogoBase64();
  let tx = 20;
  if (logo) { try { doc.addImage(logo, 'PNG', 20, 10, 20, 20); tx = 44; } catch {} }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(17, 17, 17);
  doc.text('BUYSMART', tx, 16);
  doc.setFontSize(8);
  doc.setTextColor(201, 162, 39);
  doc.text('PROCUREMENT LIMITED', tx, 21);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(100, 100, 100);
  doc.text('RC Registered • 6 Bassey Street, Egbeda, Lagos', tx, 25.5);
  doc.text('Tel: 0810 013 0714 | buysmartprocurementlimited@gmail.com', tx, 29.5);

  // ── Page title (right) ─────────────────────────────────────────────────────
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(17, 17, 17);
  doc.text('Track Your Order', pw - 20, 18, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text('Enter your order details to check the current status', pw - 20, 23.5, { align: 'right' });

  // ── Divider ────────────────────────────────────────────────────────────────
  doc.setDrawColor(220, 220, 220);
  doc.line(20, 36, pw - 20, 36);

  let y = 44;

  // ── Order header card ──────────────────────────────────────────────────────
  doc.setFillColor(252, 251, 248);
  doc.roundedRect(20, y - 4, pw - 40, 22, 2, 2, 'F');
  doc.setDrawColor(220, 215, 200);
  doc.roundedRect(20, y - 4, pw - 40, 22, 2, 2, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(17, 17, 17);
  doc.text(`Order ${CHINENYE_TRACKING_NUMBER}`, 26, y + 3);

  // Status badge
  doc.setFillColor(254, 243, 199);
  doc.roundedRect(26, y + 6, 58, 6, 1, 1, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(146, 64, 14);
  doc.text('Partially Arrived', 55, y + 10, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text(`Updated ${TRACKER_UPDATED}`, 26, y + 15.5);

  // Invoice reference (right side)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(17, 17, 17);
  doc.text(`Invoice ${CHINENYE_INVOICE.invoiceNumber}`, pw - 26, y + 4, { align: 'right' });

  y += 28;

  // ── Delivery Progress ──────────────────────────────────────────────────────
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(17, 17, 17);
  doc.text('Delivery Progress', 20, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 100, 100);
  doc.text(`First three items awaiting pickup. Future Wig ETA: ${FOURTH_ITEM_ETA}`, 20, y + 4.5);

  y += 10;

  // Progress track
  const trackY = y + 6;
  const trackX1 = 28;
  const trackX2 = pw - 28;
  const trackW = trackX2 - trackX1;
  const gap = trackW / (MILESTONES.length - 1);

  // Full grey track
  doc.setDrawColor(220, 215, 200);
  doc.setLineWidth(2.5);
  doc.line(trackX1, trackY, trackX2, trackY);

  // Gold progress through the current pickup-waiting milestone.
  const progressX = trackX1 + gap * ACTIVE_MILESTONE;
  doc.setDrawColor(201, 162, 39);
  doc.line(trackX1, trackY, progressX, trackY);
  doc.setLineWidth(0.3);

  // Nodes + labels
  MILESTONES.forEach((m, i) => {
    const cx = trackX1 + gap * i;
    const done = i < ACTIVE_MILESTONE;
    const active = i === ACTIVE_MILESTONE;

    if (done) {
      doc.setFillColor(201, 162, 39);
      doc.circle(cx, trackY, 3, 'F');
      // Checkmark
      doc.setDrawColor(255, 255, 255);
      doc.setLineWidth(0.7);
      doc.line(cx - 1.3, trackY, cx - 0.3, trackY + 1.3);
      doc.line(cx - 0.3, trackY + 1.3, cx + 1.5, trackY - 1);
      doc.setLineWidth(0.3);
    } else if (active) {
      doc.setFillColor(255, 255, 255);
      doc.circle(cx, trackY, 2.5, 'F');
      doc.setDrawColor(201, 162, 39);
      doc.setLineWidth(0.7);
      doc.circle(cx, trackY, 2.5, 'S');
      doc.setLineWidth(0.3);
    } else {
      doc.setFillColor(240, 237, 232);
      doc.circle(cx, trackY, 2.5, 'F');
    }

    // Label
    doc.setFont('helvetica', done || active ? 'bold' : 'normal');
    doc.setFontSize(7);
    doc.setTextColor(done ? 17 : active ? 146 : 150, done ? 17 : active ? 64 : 150, done ? 17 : active ? 14 : 150);
    doc.text(m.label, cx, trackY + 7, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(active ? 146 : 150, active ? 64 : 150, active ? 14 : 150);
    doc.text(m.date, cx, trackY + 10.5, { align: 'center' });
  });

  y += 24;

  // ── Order Timeline ─────────────────────────────────────────────────────────
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(17, 17, 17);
  doc.text('Order Timeline', 20, y);
  y += 7;

  TIMELINE.forEach((step, i) => {
    const circleX = 24.5;
    const isLast = i === TIMELINE.length - 1;

    // Circle
    if (step.done) {
      doc.setFillColor(201, 162, 39);
      doc.circle(circleX, y - 0.5, 2.5, 'F');
      doc.setDrawColor(255, 255, 255);
      doc.setLineWidth(0.6);
      doc.line(circleX - 1.2, y - 0.5, circleX - 0.2, y + 0.8);
      doc.line(circleX - 0.2, y + 0.8, circleX + 1.4, y - 1.5);
      doc.setLineWidth(0.3);
    } else if (step.active) {
      doc.setFillColor(255, 255, 255);
      doc.circle(circleX, y - 0.5, 2.5, 'F');
      doc.setDrawColor(201, 162, 39);
      doc.setLineWidth(0.7);
      doc.circle(circleX, y - 0.5, 2.5, 'S');
      doc.setLineWidth(0.3);
    } else {
      doc.setFillColor(220, 215, 200);
      doc.circle(circleX, y - 0.5, 2, 'F');
    }

    // Connector
    if (!isLast) {
      doc.setDrawColor(220, 215, 200);
      doc.setLineWidth(0.5);
      doc.line(circleX, y + 2.5, circleX, y + 9);
      doc.setLineWidth(0.3);
    }

    // Text
    const faded = !step.done && !step.active;
    doc.setFont('helvetica', step.active ? 'bold' : 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(faded ? 160 : 17, faded ? 160 : 17, faded ? 160 : 17);
    doc.text(step.label, 30, y);

    if (step.badge) {
      doc.setFillColor(254, 243, 199);
      doc.roundedRect(30 + doc.getTextWidth(step.label) + 2, y - 3.5, 14, 5, 1, 1, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.5);
      doc.setTextColor(146, 64, 14);
      doc.text(step.badge, 30 + doc.getTextWidth(step.label) + 9, y - 0.5, { align: 'center' });
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 100, 100);
    doc.text(step.sub, 30, y + 4);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(faded ? 170 : 100, faded ? 170 : 100, faded ? 170 : 100);
    doc.text(step.date, pw - 20, y, { align: 'right' });

    y += 12;
  });

  y += 2;

  // ── Tracking Information ───────────────────────────────────────────────────
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(17, 17, 17);
  doc.text('Tracking Information', 20, y);
  y += 6;

  doc.setFillColor(252, 251, 248);
  doc.roundedRect(20, y - 3, pw - 40, 32, 2, 2, 'F');
  doc.setDrawColor(220, 215, 200);
  doc.roundedRect(20, y - 3, pw - 40, 32, 2, 2, 'S');

  const col2 = pw / 2 + 4;

  // Left column
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 100, 100);
  doc.text('SF Express', 26, y + 3);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(17, 17, 17);
  doc.text('Carrier', 26, y + 7.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 100, 100);
  doc.text('Tracking #', 26, y + 13);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(201, 162, 39);
  doc.text(CHINENYE_CARRIER_BARCODE, 26, y + 17.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 100, 100);
  doc.text('Status', 26, y + 23);
  doc.setFillColor(254, 243, 199);
  doc.roundedRect(26, y + 24.5, 67, 5, 1, 1, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(146, 64, 14);
  doc.text('Arrived in Lagos — awaiting pickup', 59.5, y + 27.5, { align: 'center' });

  // Right column
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 100, 100);
  doc.text('Last Update', col2, y + 3);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(17, 17, 17);
  const lastUpdateLines = doc.splitTextToSize(TRACKER_STATUS, (pw / 2) - 14) as string[];
  lastUpdateLines.forEach((l, li) => doc.text(l, col2, y + 7.5 + li * 4));

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 100, 100);
  doc.text('Estimated Delivery', col2, y + 18);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(17, 17, 17);
  doc.text(`Future Wig: ${FOURTH_ITEM_ETA}`, col2, y + 22.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 100, 100);
  doc.text('Last Location', col2, y + 27.5);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(17, 17, 17);
  doc.text(CHINENYE_SHIPMENT.destination, col2, y + 31.5);

  y += 36;

  // ── Invoice Breakdown ──────────────────────────────────────────────────────
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(17, 17, 17);
  doc.text('Invoice Breakdown', 20, y);
  y += 6;

  // Table header
  doc.setFillColor(245, 244, 240);
  doc.rect(20, y - 2, pw - 40, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(17, 17, 17);
  doc.text('Item', 25, y + 2.5);
  doc.text('Amount', pw - 25, y + 2.5, { align: 'right' });
  y += 9;

  CHINENYE_INVOICE.lines.forEach((line, i) => {
    if (i % 2 === 1) {
      doc.setFillColor(252, 251, 248);
      doc.rect(20, y - 2.5, pw - 40, 11, 'F');
    }
    const descLines = doc.splitTextToSize(line.description, pw - 80) as string[];
    doc.setFont('helvetica', i === 0 ? 'bold' : 'normal');
    doc.setFontSize(8);
    doc.setTextColor(17, 17, 17);
    doc.text(descLines[0], 25, y + 1.5);

    const catMap = RECEIPT_CATEGORY_BY_LINE_TYPE;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 100, 100);
    const detail = catMap[line.type] || line.type;
    const qty = line.weight ? ` • ${line.weight} kg` : line.quantity > 1 ? ` • Qty: ${line.quantity}` : '';
    doc.text(detail + qty, 25, y + 6);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(17, 17, 17);
    doc.text(ngn(line.amount), pw - 25, y + 1.5, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(100, 100, 100);
    doc.text(ngn(line.amount) + ' total', pw - 25, y + 6, { align: 'right' });

    y += 12;
    doc.setDrawColor(240, 237, 232);
    doc.line(20, y - 2, pw - 20, y - 2);
  });

  // Total row
  y += 2;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text(`${CHINENYE_INVOICE.lines.length} items`, 25, y);
  doc.setFontSize(10);
  doc.setTextColor(17, 17, 17);
  doc.text('Total:', pw - 60, y);
  doc.setFontSize(13);
  doc.setTextColor(176, 126, 16);
  doc.text(ngn(CHINENYE_INVOICE.total), pw - 20, y, { align: 'right' });

  y += 10;

  // ── Shipping Address + Payment Method (side by side) ──────────────────────
  if (y + 36 > ph - 30) { doc.addPage(); y = 20; }

  const halfW = (pw - 48) / 2;

  // Shipping box
  doc.setFillColor(252, 251, 248);
  doc.roundedRect(20, y, halfW, 34, 2, 2, 'F');
  doc.setDrawColor(220, 215, 200);
  doc.roundedRect(20, y, halfW, 34, 2, 2, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 100, 100);
  doc.text('\u{1F4CD} Shipping Address', 26, y + 6);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(17, 17, 17);
  doc.text(CHINENYE_CLIENT.name, 26, y + 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(80, 80, 80);
  doc.text(CHINENYE_CLIENT.address || 'Lagos, Nigeria', 26, y + 17);
  doc.text(CHINENYE_CLIENT.state || 'Lagos State', 26, y + 21.5);
  doc.text('Nigeria', 26, y + 26);
  doc.text(CHINENYE_CLIENT.phone, 26, y + 30);

  // Payment box
  const payX = 20 + halfW + 8;
  doc.setFillColor(252, 251, 248);
  doc.roundedRect(payX, y, halfW, 34, 2, 2, 'F');
  doc.setDrawColor(220, 215, 200);
  doc.roundedRect(payX, y, halfW, 34, 2, 2, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 100, 100);
  doc.text('\u{1F4B3} Payment Method', payX + 6, y + 6);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(17, 17, 17);
  doc.text('Bank Transfer', payX + 6, y + 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(80, 80, 80);
  doc.text('Via OPay Digital Services', payX + 6, y + 17);
  doc.text(`Ref: ${CHINENYE_RECEIPT.referenceNumber}`, payX + 6, y + 21.5);
  doc.text(`Paid: ${ngn(CHINENYE_RECEIPT.amountPaid)}`, payX + 6, y + 26);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(146, 64, 14);
  doc.text(`Balance due: ${ngn(CHINENYE_RECEIPT.balanceRemaining)}`, payX + 6, y + 31);

  y += 42;

  // ── Need Help footer ───────────────────────────────────────────────────────
  if (y + 22 > ph - 20) { doc.addPage(); y = 20; }

  doc.setFillColor(252, 251, 248);
  doc.roundedRect(20, y, pw - 40, 20, 2, 2, 'F');
  doc.setDrawColor(220, 215, 200);
  doc.roundedRect(20, y, pw - 40, 20, 2, 2, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(17, 17, 17);
  doc.text('Need Help With Your Order?', pw / 2, y + 7, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 100, 100);
  doc.text('Our support team is here to help you at any questions.', pw / 2, y + 12, { align: 'center' });
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(201, 162, 39);
  doc.text('Contact Support: 0810 013 0714 | wa.me/2348100130714', pw / 2, y + 17, { align: 'center' });

  // ── Page footer seal ───────────────────────────────────────────────────────
  const sealY = ph - 14;
  if (logo) { try { doc.addImage(logo, 'PNG', pw / 2 - 5, sealY - 20, 10, 10); } catch {} }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(201, 162, 39);
  doc.text('BUYSMART PROCUREMENT LIMITED', pw / 2, sealY - 2, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(140, 140, 140);
  doc.text('OFFICIAL MANAGEMENT SEAL • RC REGISTERED • LAGOS, NIGERIA', pw / 2, sealY + 1.5, { align: 'center' });

  doc.save(`BuySmart-Tracking-${CHINENYE_TRACKING_NUMBER}.pdf`);
}

// ─── Component ────────────────────────────────────────────────────────────────

export function ChinenyeTrackingPage() {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [searchId,  setSearchId]  = useState(CHINENYE_TRACKING_NUMBER);
  const [searchEmail, setSearchEmail] = useState(CHINENYE_EMAIL);

  const trackingUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/track?id=${CHINENYE_TRACKING_NUMBER}`
    : `https://buysmart.ng/track?id=${CHINENYE_TRACKING_NUMBER}`;

  const copyLink = useCallback(() => {
    navigator.clipboard.writeText(trackingUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  }, [trackingUrl]);

  const handleDownload = useCallback(async () => {
    setDownloading(true);
    try { await generateTrackingPDF(); }
    finally { setDownloading(false); }
  }, []);

  const handleInvoiceDownload = useCallback(async () => {
    setDownloading(true);
    try { await downloadInvoicePDF(CHINENYE_INVOICE); }
    finally { setDownloading(false); }
  }, []);

  const handleReceiptDownload = useCallback(async () => {
    setDownloading(true);
    try {     await downloadReceiptPDF(CHINENYE_RECEIPT, CHINENYE_RECEIPT_PDF_OPTIONS); }
    finally { setDownloading(false); }
  }, []);

  // Progress through the current pickup-waiting milestone.
  const progressPct = Math.round((ACTIVE_MILESTONE / (MILESTONES.length - 1)) * 100);

  return (
    <div className="min-h-screen bg-[#F7F6F3]" style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* ── Page title ── */}
      <div className="bg-white border-b border-[#E5E2DA] py-6 text-center">
        <h1 className="text-2xl font-extrabold text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
          Track Your Order
        </h1>
        <p className="text-sm text-[#66615B] mt-1">Enter your order details to check the current status</p>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">

        {/* ── Find Your Order card ── */}
        <div className="rounded-2xl border border-[#E5E2DA] bg-white p-5">
          <p className="text-xs font-bold text-[#111111] mb-0.5">Find Your Order</p>
          <p className="text-xs text-[#8C827A] mb-4">Enter your order ID and email address to track your order</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
            <div>
              <label className="text-[11px] font-semibold text-[#66615B] block mb-1">Order ID</label>
              <input
                value={searchId}
                onChange={e => setSearchId(e.target.value)}
                className="w-full rounded-xl border border-[#DED9CF] bg-[#FAFAF8] px-3 py-2.5 text-sm text-[#111111] outline-none focus:border-[#C9A227]"
                placeholder="BSP-NG-CEA47"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-[#66615B] block mb-1">Email Address</label>
              <input
                value={searchEmail}
                onChange={e => setSearchEmail(e.target.value)}
                className="w-full rounded-xl border border-[#DED9CF] bg-[#FAFAF8] px-3 py-2.5 text-sm text-[#111111] outline-none focus:border-[#C9A227]"
                placeholder="email@example.com"
              />
            </div>
          </div>
          <button className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#111111] text-white py-2.5 text-sm font-semibold hover:bg-[#333] transition">
            <Search className="h-4 w-4" /> Track Order
          </button>
        </div>

        {/* ── Order header ── */}
        <div className="rounded-2xl border border-[#E5E2DA] bg-white p-5">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-extrabold text-[#111111]" style={{ fontFamily: "'Sora', sans-serif" }}>
                  Order {CHINENYE_TRACKING_NUMBER}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] px-2.5 py-0.5 text-[11px] font-bold">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B] animate-pulse" />
                  Partially Arrived
                </span>
              </div>
              <p className="text-xs text-[#8C827A] mt-1">Updated {TRACKER_UPDATED}</p>
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <button
                onClick={handleInvoiceDownload}
                disabled={downloading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DED9CF] bg-white px-3 py-1.5 text-xs text-[#4A4A4A] hover:bg-[#FAFAF8] transition disabled:opacity-60"
              >
                <FileText className="h-3.5 w-3.5" /> Invoice
              </button>
              <button
                onClick={handleReceiptDownload}
                disabled={downloading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DED9CF] bg-white px-3 py-1.5 text-xs text-[#4A4A4A] hover:bg-[#FAFAF8] transition disabled:opacity-60"
              >
                <Download className="h-3.5 w-3.5" /> Receipt
              </button>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DED9CF] bg-white px-3 py-1.5 text-xs text-[#4A4A4A] hover:bg-[#FAFAF8] transition disabled:opacity-60"
              >
                <Printer className="h-3.5 w-3.5" /> Print
              </button>
            </div>
          </div>

          {/* Delivery Progress */}
          <div>
            <div className="flex flex-col gap-1 mb-1 sm:flex-row sm:justify-between">
              <p className="text-xs font-bold text-[#111111]">Delivery Progress</p>
              <p className="text-[11px] text-[#8C827A]">First three items awaiting pickup · Future Wig ETA: {FOURTH_ITEM_ETA}</p>
            </div>
            <div className="w-full bg-[#E5E2DA] rounded-full h-2 mb-5 overflow-hidden">
              <div
                className="h-full bg-[#C9A227] transition-all duration-700"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="grid grid-cols-4 gap-1 text-center">
              {MILESTONES.map((m, i) => {
                const done = i < ACTIVE_MILESTONE;
                const active = i === ACTIVE_MILESTONE;
                return (
                  <div key={m.label} className="flex flex-col items-center gap-1">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center border-2 text-xs font-bold transition ${
                      done
                        ? 'bg-[#C9A227] border-[#C9A227] text-white'
                        : active
                          ? 'bg-white border-[#C9A227] text-[#92400E]'
                          : 'bg-white border-[#DED9CF] text-[#9C9690]'
                    }`}>
                      {done ? <CheckCircle2 className="h-4 w-4" /> : active ? <Clock className="h-4 w-4" /> : i + 1}
                    </div>
                    <p className={`text-[10px] font-semibold leading-tight ${done || active ? 'text-[#111111]' : 'text-[#9C9690]'}`}>{m.label}</p>
                    <p className="text-[9px] text-[#9C9690]">{m.date}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Order Timeline ── */}
        <div className="rounded-2xl border border-[#E5E2DA] bg-white p-5">
          <h2 className="text-sm font-bold text-[#111111] mb-5">Order Timeline</h2>
          <div>
            {TIMELINE.map((step, i) => (
              <div key={step.label} className="relative flex gap-3">
                {i < TIMELINE.length - 1 && (
                  <div className={`absolute left-[11px] top-6 w-0.5 h-full -translate-x-1/2 ${step.done ? 'bg-[#C9A227]' : 'bg-[#E5E2DA]'}`} />
                )}
                <div className="relative z-10 flex-shrink-0 mt-0.5">
                  {step.done ? (
                    <div className="h-6 w-6 rounded-full bg-[#C9A227] flex items-center justify-center">
                      <CheckCircle2 className="h-3.5 w-3.5 text-white" />
                    </div>
                  ) : step.active ? (
                    <div className="h-6 w-6 rounded-full border-2 border-[#C9A227] bg-white flex items-center justify-center">
                      <span className="h-2 w-2 rounded-full bg-[#C9A227] animate-pulse" />
                    </div>
                  ) : (
                    <div className="h-6 w-6 rounded-full border-2 border-[#E5E2DA] bg-[#FAFAF8]" />
                  )}
                </div>
                <div className={`pb-6 flex-1 flex justify-between items-start gap-2 ${!step.done && !step.active ? 'opacity-45' : ''}`}>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className={`text-sm font-semibold ${step.active ? 'text-[#92400E]' : 'text-[#111111]'}`}>{step.label}</p>
                      {step.badge && (
                        <span className="text-[10px] font-bold bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] rounded-full px-2 py-0.5">
                          {step.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#66615B] mt-0.5">{step.sub}</p>
                  </div>
                  <p className="text-xs text-[#8C827A] flex-shrink-0 mt-0.5">{step.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5E2DA] bg-white p-5">
          <h2 className="text-sm font-bold text-[#111111] mb-4">Shipment Status</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] p-4">
              <p className="text-xs font-bold text-[#166534]">First 3 items</p>
              <p className="text-sm font-semibold text-[#111111] mt-1">Arrived in Lagos</p>
              <p className="text-xs text-[#4A4A4A] mt-1">Waiting for pickup · Updated {TRACKER_UPDATED}</p>
            </div>
            <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-4">
              <p className="text-xs font-bold text-[#92400E]">Fourth item — Future Wig</p>
              <p className="text-sm font-semibold text-[#111111] mt-1">Estimated arrival: {FOURTH_ITEM_ETA}</p>
              <p className="text-xs text-[#4A4A4A] mt-1">This item is still in transit.</p>
            </div>
          </div>
        </div>

        {/* ── Tracking Information ── */}
        <div className="rounded-2xl border border-[#E5E2DA] bg-white p-5">
          <h2 className="text-sm font-bold text-[#111111] mb-4">Tracking Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Package className="h-4 w-4 text-[#8C827A]" />
                  <p className="text-xs font-semibold text-[#111111]">SF Express</p>
                </div>
                <p className="text-xs font-mono text-[#C9A227] ml-6">Tracking # {CHINENYE_CARRIER_BARCODE}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#8C827A] uppercase tracking-wider mb-1">Status</p>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] rounded-full px-2.5 py-1">
                  <AlertCircle className="h-3 w-3" /> Arrived in Lagos — awaiting pickup
                </span>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#8C827A] uppercase tracking-wider mb-1">Estimated Delivery</p>
                <p className="text-sm font-semibold text-[#111111]">Future Wig: {FOURTH_ITEM_ETA}</p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-bold text-[#8C827A] uppercase tracking-wider mb-1">Last Update</p>
                <p className="text-sm text-[#4A4A4A]">{TRACKER_STATUS}</p>
                <p className="text-xs text-[#8C827A] mt-0.5">{TRACKER_UPDATED}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#8C827A] uppercase tracking-wider mb-1">Last Location</p>
                <p className="text-sm font-semibold text-[#111111] flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#C9A227]" /> Lagos, Nigeria
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Invoice Breakdown ── */}
        <div className="rounded-2xl border border-[#E5E2DA] bg-white p-5">
          <h2 className="text-sm font-bold text-[#111111] mb-4">Invoice Breakdown</h2>
          <div className="space-y-0">
            {CHINENYE_INVOICE.lines.map((line, i) => {
              const icons: Record<LineType, typeof ShoppingBag> = {
                goods: ShoppingBag,
                freight: Plane,
                customs: Package,
                packing: Package,
                service: CreditCard,
                exchange: CreditCard,
                adjustment: CreditCard,
              };
              const Icon = icons[line.type];
              return (
                <div key={line.id} className={`flex items-start justify-between gap-3 py-3 ${i < CHINENYE_INVOICE.lines.length - 1 ? 'border-b border-[#F0EDE7]' : ''}`}>
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-xl bg-[#FAFAF8] border border-[#E5E2DA] flex items-center justify-center flex-shrink-0">
                      <Icon className={`h-4 w-4 ${i === 0 ? 'text-[#C9A227]' : 'text-[#8C827A]'}`} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#111111]">{line.description}</p>
                      <p className="text-[11px] text-[#8C827A] mt-0.5">
                        {RECEIPT_CATEGORY_BY_LINE_TYPE[line.type]}{line.weight ? ` • ${line.weight} kg` : ''}{line.quantity > 1 ? ` • Qty: ${line.quantity}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-bold text-[#111111]">{ngn(line.amount)}</p>
                    <p className="text-[10px] text-[#8C827A]">{ngn(line.amount)} total</p>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-3 pt-3 border-t border-[#E5E2DA] flex justify-between items-center">
            <p className="text-xs text-[#66615B]">{CHINENYE_INVOICE.lines.length} charges</p>
            <p className="text-sm font-extrabold text-[#111111]">
              Total: <span className="text-[#C9A227]">{ngn(CHINENYE_INVOICE.total)}</span>
            </p>
          </div>
        </div>

        {/* ── Shipping + Payment ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-[#E5E2DA] bg-white p-5">
            <div className="flex items-center gap-2 mb-3">
              <MapPin className="h-4 w-4 text-[#C9A227]" />
              <h2 className="text-xs font-bold text-[#111111] uppercase tracking-wider">Shipping Address</h2>
            </div>
            <p className="text-sm font-semibold text-[#111111]">{CHINENYE_CLIENT.name}</p>
            <p className="text-sm text-[#4A4A4A] mt-0.5">{CHINENYE_CLIENT.address}</p>
            <p className="text-sm text-[#4A4A4A]">{CHINENYE_CLIENT.state}</p>
            <p className="text-sm text-[#4A4A4A]">Nigeria</p>
            <p className="text-sm text-[#4A4A4A] mt-1">{CHINENYE_CLIENT.phone}</p>
          </div>
          <div className="rounded-2xl border border-[#E5E2DA] bg-white p-5">
            <div className="flex items-center gap-2 mb-3">
              <CreditCard className="h-4 w-4 text-[#C9A227]" />
              <h2 className="text-xs font-bold text-[#111111] uppercase tracking-wider">Payment Method</h2>
            </div>
            <p className="text-sm font-semibold text-[#111111]">Bank Transfer</p>
            <p className="text-sm text-[#4A4A4A] mt-0.5">Via OPay Digital Services</p>
            <p className="text-xs text-[#8C827A] mt-1">Ref: {CHINENYE_RECEIPT.referenceNumber}</p>
            <p className="text-sm text-[#4A4A4A]">Amount received: {ngn(CHINENYE_RECEIPT.amountPaid)}</p>
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] px-2.5 py-1 text-xs font-bold">
              <Clock className="h-3 w-3" /> Balance due: {ngn(CHINENYE_RECEIPT.balanceRemaining)}
            </div>
          </div>
        </div>

        {/* ── Need Help ── */}
        <div className="rounded-2xl border border-[#E5E2DA] bg-white p-5 text-center">
          <h2 className="text-sm font-bold text-[#111111] mb-1">Need Help With Your Order?</h2>
          <p className="text-xs text-[#66615B] mb-4">Our support team is here to help you at any questions.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="https://wa.me/2348100130714"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#111111] text-white px-5 py-2.5 text-sm font-semibold hover:bg-[#333] transition"
            >
              <MessageCircle className="h-4 w-4" /> Contact Support
            </a>
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="inline-flex items-center gap-2 rounded-full border border-[#DED9CF] bg-white px-5 py-2.5 text-sm text-[#4A4A4A] hover:bg-[#FAFAF8] transition disabled:opacity-60"
            >
              {downloading
                ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#C9A227] border-t-transparent" />
                : <Download className="h-4 w-4" />}
              {downloading ? 'Generating PDF…' : 'Download Tracking PDF'}
            </button>
          </div>
        </div>

        {/* Copy link row */}
        <div className="flex items-center justify-center gap-2 pb-4">
          <p className="text-xs text-[#8C827A]">Share this tracking link:</p>
          <button
            onClick={copyLink}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DED9CF] bg-white px-3 py-1.5 text-xs text-[#4A4A4A] hover:bg-[#FAFAF8] transition"
          >
            {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied!' : 'Copy link'}
          </button>
        </div>

      </div>
    </div>
  );
}
