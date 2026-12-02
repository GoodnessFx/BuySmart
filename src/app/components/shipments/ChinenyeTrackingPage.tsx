/**
 * BuySmart — Chinenye Esther Anoh Order Tracking Page
 *
 * Public, shareable page at /track/chinenye-esther-anoh
 * Shows full order status, shipment timeline, items ordered,
 * payment summary, and a "Download Tracking Summary PDF" button.
 */

import { useState, useCallback } from 'react';
import {
  Package,
  Plane,
  MapPin,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Copy,
  FileText,
  Phone,
  MessageCircle,
  ShoppingBag,
  CreditCard,
  AlertCircle,
  Printer,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { getBuySmartLogoBase64 } from '../../lib/pdf';
import {
  CHINENYE_SHIPMENT,
  CHINENYE_INVOICE,
  CHINENYE_RECEIPT,
  CHINENYE_CLIENT,
  CHINENYE_CARRIER_BARCODE,
  CHINENYE_TRACKING_NUMBER,
} from '../../lib/chinenye-seed';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatNGN(amount: number): string {
  return 'NGN ' + amount.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const STAGES = [
  { label: 'Order Placed',         sub: 'Payment received & confirmed',       date: 'Nov 20, 2024' },
  { label: 'Order Confirmed',      sub: 'Supplier notified & order processed', date: 'Nov 20, 2024' },
  { label: 'Awaiting Warehouse',   sub: 'Item not yet received at warehouse',  date: 'Pending' },
  { label: 'In Transit',           sub: 'Cargo flight to Lagos',               date: 'Pending' },
  { label: 'Arrived in Lagos',     sub: 'Customs clearance',                   date: 'Pending' },
  { label: 'Out for Delivery',     sub: 'On its way to you',                   date: 'Pending' },
  { label: 'Delivered',            sub: 'Package received',                    date: 'Pending' },
];

// Current active stage index — 2 means item approved & paid but not yet at warehouse
const ACTIVE_STAGE = 2;

// ─── PDF Generator ───────────────────────────────────────────────────────────

async function downloadTrackingPDF(): Promise<void> {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pw = doc.internal.pageSize.getWidth();
  const ph = doc.internal.pageSize.getHeight();

  // Gold top bar
  doc.setFillColor(201, 162, 39);
  doc.rect(0, 0, pw, 5, 'F');

  // Diagonal watermark
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.setTextColor(244, 241, 234);
  doc.text('BUYSMART PROCUREMENT LIMITED', pw / 2, 140, { align: 'center', angle: 32 });
  doc.setFontSize(18);
  doc.setTextColor(240, 237, 230);
  doc.text('OFFICIAL ORDER TRACKING DOCUMENT', pw / 2, 154, { align: 'center', angle: 32 });

  // Logo + header
  const logo = await getBuySmartLogoBase64();
  let tx = 20;
  if (logo) {
    try { doc.addImage(logo, 'PNG', 20, 11, 22, 22); tx = 46; } catch {}
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(17, 17, 17);
  doc.text('BUYSMART', tx, 17);

  doc.setFontSize(8.5);
  doc.setTextColor(201, 162, 39);
  doc.text('PROCUREMENT LIMITED', tx, 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(80, 80, 80);
  doc.text('RC Registered • Corporate Affairs Commission Nigeria', tx, 26.5);
  doc.text('6 Bassey Street, Egbeda, Lagos 100276, Nigeria', tx, 30.5);
  doc.text('Phone: 0810 013 0714 | Email: buysmartprocurementlimited@gmail.com', tx, 34.5);

  // Title block (right side)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(17, 17, 17);
  doc.text('ORDER TRACKING', pw - 20, 20, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 100, 100);
  doc.text(`Order Ref: ${CHINENYE_TRACKING_NUMBER}`, pw - 20, 27, { align: 'right' });
  doc.text(`Invoice:   ${CHINENYE_INVOICE.invoiceNumber}`, pw - 20, 32, { align: 'right' });
  doc.text(`Receipt:   ${CHINENYE_RECEIPT.receiptNumber}`, pw - 20, 37, { align: 'right' });
  doc.text(`Generated: ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`, pw - 20, 42, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 100, 100);
  doc.text(`buysmart.ng/#/track?id=${CHINENYE_TRACKING_NUMBER}`, pw - 20, 47, { align: 'right' });

  // Status badge
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(180, 120, 20);
  doc.text('Status: ORDER APPROVED — AWAITING WAREHOUSE RECEIPT', pw - 20, 48, { align: 'right' });

  // Divider
  doc.setDrawColor(220, 220, 220);
  doc.line(20, 53, pw - 20, 53);

  let y = 61;

  // ── Customer section ──────────────────────────────────────────────────────
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(201, 162, 39);
  doc.text('CUSTOMER DETAILS', 20, y);
  y += 6;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(17, 17, 17);
  doc.text(CHINENYE_CLIENT.name, 20, y);
  y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(80, 80, 80);
  doc.text(`Phone: ${CHINENYE_CLIENT.phone}`, 20, y); y += 4.5;
  doc.text(`Email: ${CHINENYE_CLIENT.email}`, 20, y); y += 4.5;
  doc.text(`Address: ${CHINENYE_CLIENT.address}`, 20, y); y += 4.5;
  doc.text(`Client Code: ${CHINENYE_CLIENT.clientCode}`, 20, y); y += 10;

  // ── Delivery progress bar ────────────────────────────────────────────────
  doc.setFillColor(245, 244, 240);
  doc.roundedRect(20, y - 4, pw - 40, 32, 2.5, 2.5, 'F');
  doc.setDrawColor(220, 215, 200);
  doc.roundedRect(20, y - 4, pw - 40, 32, 2.5, 2.5, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text('DELIVERY PROGRESS', 26, y + 1);

  // Progress track
  const trackY = y + 12;
  const trackX1 = 26;
  const trackX2 = pw - 26;
  const trackW = trackX2 - trackX1;
  const stageCount = STAGES.length;
  const stageGap = trackW / (stageCount - 1);

  // Grey full line
  doc.setDrawColor(220, 215, 200);
  doc.setLineWidth(2);
  doc.line(trackX1, trackY, trackX2, trackY);

  // Gold progress line (up to active stage)
  const progressX = trackX1 + stageGap * ACTIVE_STAGE;
  doc.setDrawColor(201, 162, 39);
  doc.line(trackX1, trackY, progressX, trackY);
  doc.setLineWidth(0.2);

  // Stage dots
  STAGES.forEach((stage, i) => {
    const cx = trackX1 + stageGap * i;
    const done = i < ACTIVE_STAGE;
    const active = i === ACTIVE_STAGE;

    if (done) {
      doc.setFillColor(201, 162, 39);
      doc.circle(cx, trackY, 2.5, 'F');
    } else if (active) {
      doc.setFillColor(255, 255, 255);
      doc.circle(cx, trackY, 3, 'F');
      doc.setDrawColor(201, 162, 39);
      doc.setLineWidth(1);
      doc.circle(cx, trackY, 3, 'S');
      doc.setLineWidth(0.2);
    } else {
      doc.setFillColor(220, 215, 200);
      doc.circle(cx, trackY, 2, 'F');
    }

    // Label (only show first, active, and last to avoid crowding)
    if (i === 0 || i === ACTIVE_STAGE || i === stageCount - 1) {
      doc.setFont('helvetica', done || active ? 'bold' : 'normal');
      doc.setFontSize(6);
      doc.setTextColor(active ? 17 : done ? 100 : 150, active ? 17 : 100, active ? 17 : 100);
      const shortLabel = stage.label.split(' ').slice(0, 2).join('\n');
      const lines = shortLabel.split('\n');
      lines.forEach((l, li) => doc.text(l, cx, trackY + 6 + li * 3.5, { align: 'center' }));
    }
  });

  y += 36;

  // ── Timeline ──────────────────────────────────────────────────────────────
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(201, 162, 39);
  doc.text('ORDER TIMELINE', 20, y);
  y += 7;

  STAGES.forEach((stage, i) => {
    const done = i < ACTIVE_STAGE;
    const active = i === ACTIVE_STAGE;
    const pending = i > ACTIVE_STAGE;

    // Circle indicator
    const circleX = 24;
    if (done) {
      doc.setFillColor(201, 162, 39);
      doc.circle(circleX, y - 1, 2.5, 'F');
    } else if (active) {
      doc.setFillColor(255, 255, 255);
      doc.circle(circleX, y - 1, 2.5, 'F');
      doc.setDrawColor(201, 162, 39);
      doc.setLineWidth(0.8);
      doc.circle(circleX, y - 1, 2.5, 'S');
      doc.setLineWidth(0.2);
    } else {
      doc.setFillColor(220, 215, 200);
      doc.circle(circleX, y - 1, 2, 'F');
    }

    // Connector line to next
    if (i < STAGES.length - 1) {
      doc.setDrawColor(220, 215, 200);
      doc.line(circleX, y + 1.5, circleX, y + 7.5);
    }

    // Text
    doc.setFont('helvetica', pending ? 'normal' : 'bold');
    doc.setFontSize(9);
    doc.setTextColor(pending ? 160 : 17, pending ? 160 : 17, pending ? 160 : 17);
    doc.text(stage.label, 30, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(pending ? 180 : 100, pending ? 180 : 100, pending ? 180 : 100);
    doc.text(stage.sub, 30, y + 4);

    doc.setFont('helvetica', done || active ? 'bold' : 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(pending ? 180 : done ? 100 : 180, pending ? 180 : done ? 100 : 100, pending ? 180 : done ? 100 : 20);
    doc.text(stage.date, pw - 20, y, { align: 'right' });

    y += 11;
  });

  y += 4;

  // ── Tracking information ──────────────────────────────────────────────────
  doc.setFillColor(250, 249, 246);
  doc.roundedRect(20, y - 4, pw - 40, 42, 2.5, 2.5, 'F');
  doc.setDrawColor(220, 215, 200);
  doc.roundedRect(20, y - 4, pw - 40, 42, 2.5, 2.5, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(201, 162, 39);
  doc.text('TRACKING INFORMATION', 26, y + 2);

  y += 10;
  const col2X = pw / 2;

  // Left column
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 100, 100);
  doc.text('Carrier', 26, y);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(17, 17, 17);
  doc.text('SF Express Air Freight', 26, y + 5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 100, 100);
  doc.text('Carrier Barcode', 26, y + 12);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(17, 17, 17);
  doc.text(CHINENYE_CARRIER_BARCODE, 26, y + 17);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 100, 100);
  doc.text('Status', 26, y + 24);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(180, 120, 20);
  doc.text('Awaiting Warehouse Receipt', 26, y + 29);

  // Right column
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 100, 100);
  doc.text('Last Update', col2X, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(17, 17, 17);
  doc.text('Nov 20, 2024 — Order placed with supplier', col2X, y + 5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 100, 100);
  doc.text('Estimated Delivery', col2X, y + 12);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(17, 17, 17);
  doc.text('Dec 10 – 15, 2024', col2X, y + 17);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 100, 100);
  doc.text('Last Location', col2X, y + 24);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(17, 17, 17);
  doc.text('Supplier facility — Guangzhou, China', col2X, y + 29);

  y += 46;

  // ── Order items ───────────────────────────────────────────────────────────
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(201, 162, 39);
  doc.text('ORDER ITEMS', 20, y);
  y += 7;

  // Table header
  doc.setFillColor(245, 244, 240);
  doc.rect(20, y - 3, pw - 40, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(17, 17, 17);
  doc.text('Item', 25, y + 2);
  doc.text('Amount', pw - 25, y + 2, { align: 'right' });
  y += 9;

  CHINENYE_INVOICE.lines.forEach((line, i) => {
    const isEven = i % 2 === 1;
    if (isEven) {
      doc.setFillColor(252, 251, 248);
      doc.rect(20, y - 3, pw - 40, 8, 'F');
    }
    doc.setFont('helvetica', i === 0 ? 'bold' : 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(17, 17, 17);
    const descLines = doc.splitTextToSize(line.description, pw - 80) as string[];
    doc.text(descLines[0], 25, y + 1.5);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(formatNGN(line.amount), pw - 25, y + 1.5, { align: 'right' });
    y += 8;
  });

  // Divider + total
  doc.setDrawColor(220, 215, 200);
  doc.line(20, y, pw - 20, y);
  y += 6;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(70, 70, 70);
  doc.text('Total Paid:', pw - 80, y);
  doc.setFontSize(13);
  doc.setTextColor(176, 126, 16);
  doc.text(formatNGN(CHINENYE_INVOICE.total), pw - 20, y, { align: 'right' });
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 100, 100);
  doc.text('Payment confirmed in full — No further payment required.', pw - 20, y, { align: 'right' });
  y += 10;

  // ── Shipping & payment details ────────────────────────────────────────────
  if (y + 40 > ph - 30) { doc.addPage(); y = 30; }

  const halfW = (pw - 48) / 2;

  // Shipping box
  doc.setFillColor(250, 249, 246);
  doc.roundedRect(20, y - 4, halfW, 32, 2.5, 2.5, 'F');
  doc.setDrawColor(220, 215, 200);
  doc.roundedRect(20, y - 4, halfW, 32, 2.5, 2.5, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(201, 162, 39);
  doc.text('DELIVERY ADDRESS', 26, y + 1);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(17, 17, 17);
  doc.text(CHINENYE_CLIENT.name, 26, y + 7);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(80, 80, 80);
  doc.text(CHINENYE_CLIENT.address || 'Lagos, Nigeria', 26, y + 12);
  doc.text(`Phone: ${CHINENYE_CLIENT.phone}`, 26, y + 17);

  // Payment box
  const payX = 20 + halfW + 8;
  doc.setFillColor(250, 249, 246);
  doc.roundedRect(payX, y - 4, halfW, 32, 2.5, 2.5, 'F');
  doc.setDrawColor(220, 215, 200);
  doc.roundedRect(payX, y - 4, halfW, 32, 2.5, 2.5, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(201, 162, 39);
  doc.text('PAYMENT METHOD', payX + 6, y + 1);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(17, 17, 17);
  doc.text('Bank Transfer', payX + 6, y + 7);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(80, 80, 80);
  doc.text(`Via: ${CHINENYE_RECEIPT.bankName || 'OPay'}`, payX + 6, y + 12);
  doc.text(`Ref: ${CHINENYE_RECEIPT.referenceNumber}`, payX + 6, y + 17);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(16, 120, 50);
  doc.text('FULLY PAID', payX + 6, y + 23);

  y += 42;

  // ── Support footer ────────────────────────────────────────────────────────
  doc.setFillColor(17, 17, 17);
  doc.roundedRect(20, y, pw - 40, 16, 2.5, 2.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(201, 162, 39);
  doc.text('Need help with your order?', 26, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(200, 200, 200);
  doc.text('Contact BuySmart Support: 0810 013 0714 | buysmartprocurementlimited@gmail.com', 26, y + 11);

  y += 24;

  // ── Page footer seal ──────────────────────────────────────────────────────
  const footerCenter = pw / 2;
  const sealY = ph - 15;

  if (logo) {
    try { doc.addImage(logo, 'PNG', footerCenter - 6, sealY - 22, 12, 12); } catch {}
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(201, 162, 39);
  doc.text('BUYSMART PROCUREMENT LIMITED', footerCenter, sealY - 3, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(120, 120, 120);
  doc.text('OFFICIAL MANAGEMENT SEAL • RC REGISTERED • LAGOS, NIGERIA', footerCenter, sealY + 1.5, { align: 'center' });

  doc.save(`BuySmart-Tracking-${CHINENYE_TRACKING_NUMBER}.pdf`);
}

// ─── Component ────────────────────────────────────────────────────────────────

export function ChinenyeTrackingPage() {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  // Use the standard ?id= tracking URL — same format as all other shipments.
  // The hash (#/) prefix ensures the backend server never intercepts the path.
  const trackingUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/#/track?id=${CHINENYE_TRACKING_NUMBER}`
    : `https://buysmart.ng/#/track?id=${CHINENYE_TRACKING_NUMBER}`;

  const copyLink = useCallback(() => {
    navigator.clipboard.writeText(trackingUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  }, [trackingUrl]);

  const handleDownload = useCallback(async () => {
    setDownloading(true);
    try {
      await downloadTrackingPDF();
    } finally {
      setDownloading(false);
    }
  }, []);

  const progressPct = Math.round((ACTIVE_STAGE / (STAGES.length - 1)) * 100);

  return (
    <div className="min-h-screen bg-[#FAFAF8]" style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* ── Header bar ── */}
      <div className="sticky top-0 z-30 bg-white border-b border-[#E5E2DA] shadow-sm">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src="/brand/logo.png" alt="BuySmart" className="h-8 w-8 object-contain" />
            <div>
              <p className="text-xs font-bold text-[#C9A227] uppercase tracking-wider leading-none">BuySmart</p>
              <p className="text-[11px] text-[#66615B]">Order Tracking</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={copyLink}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DED9CF] bg-white px-3 py-1.5 text-xs text-[#4A4A4A] hover:bg-[#FAFAF8] transition"
            >
              {copied ? <CheckCircle2 className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied!' : 'Copy link'}
            </button>
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#C9A227] text-white px-3 py-1.5 text-xs font-semibold hover:bg-[#b8921f] transition disabled:opacity-60"
            >
              {downloading
                ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                : <Download className="h-3.5 w-3.5" />}
              {downloading ? 'Generating…' : 'Download PDF'}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">

        {/* ── Order header card ── */}
        <div className="rounded-[24px] border border-[#E5E2DA] bg-white p-5 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-5">
            <div>
              <p className="text-xs font-bold text-[#8C827A] uppercase tracking-wider mb-1">Order Reference</p>
              <h1 className="text-2xl font-extrabold text-[#111111] tracking-[-0.02em]" style={{ fontFamily: "'Sora', sans-serif" }}>
                {CHINENYE_TRACKING_NUMBER}
              </h1>
              <p className="text-sm text-[#66615B] mt-0.5">Placed on November 20, 2024</p>
            </div>
            <div className="flex gap-2">
              <a
                href="#items"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DED9CF] bg-white px-3.5 py-2 text-xs text-[#4A4A4A] hover:bg-[#FAFAF8] transition"
              >
                <FileText className="h-3.5 w-3.5" /> Invoice
              </a>
              <button
                onClick={handleDownload}
                disabled={downloading}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DED9CF] bg-white px-3.5 py-2 text-xs text-[#4A4A4A] hover:bg-[#FAFAF8] transition disabled:opacity-60"
              >
                <Printer className="h-3.5 w-3.5" /> Print
              </button>
            </div>
          </div>

          {/* Status badge */}
          <div className="mb-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] px-3 py-1.5 text-xs font-bold">
              <span className="h-2 w-2 rounded-full bg-[#F59E0B] animate-pulse" />
              Awaiting Warehouse Receipt
            </span>
          </div>

          {/* Delivery progress */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <p className="text-xs font-bold text-[#8C827A] uppercase tracking-wider">Delivery Progress</p>
              <p className="text-xs text-[#66615B]">Estimated: Dec 10 – 15, 2024</p>
            </div>
            <div className="w-full bg-[#E5E2DA] rounded-full h-2.5 mb-5 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#C9A227] to-[#D4AF37] transition-all duration-700"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {/* Stage nodes */}
            <div className="grid grid-cols-4 gap-1 text-center">
              {['Ordered', 'Confirmed', 'At Warehouse', 'Delivered'].map((label, i) => {
                const stageMap = [0, 1, 2, 6];
                const done = ACTIVE_STAGE > stageMap[i];
                const active = ACTIVE_STAGE === stageMap[i];
                return (
                  <div key={label} className="flex flex-col items-center gap-1.5">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition ${
                      done
                        ? 'bg-[#C9A227] border-[#C9A227] text-white'
                        : active
                        ? 'bg-white border-[#C9A227] text-[#C9A227]'
                        : 'bg-[#F5F3EE] border-[#DED9CF] text-[#9C9690]'
                    }`}>
                      {done ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
                    </div>
                    <p className={`text-[10px] font-semibold ${done || active ? 'text-[#111111]' : 'text-[#9C9690]'}`}>
                      {label}
                    </p>
                    <p className="text-[9px] text-[#9C9690]">
                      {i === 0 ? 'Nov 20' : i === 1 ? 'Nov 20' : i === 2 ? 'Pending' : 'Pending'}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Full timeline ── */}
        <div className="rounded-[24px] border border-[#E5E2DA] bg-white p-5 sm:p-7">
          <h2 className="text-sm font-bold text-[#111111] uppercase tracking-wider mb-5">Order Timeline</h2>
          <div className="space-y-0">
            {STAGES.map((stage, i) => {
              const done = i < ACTIVE_STAGE;
              const active = i === ACTIVE_STAGE;
              const pending = i > ACTIVE_STAGE;
              return (
                <div key={stage.label} className="relative flex gap-4">
                  {/* Connector line */}
                  {i < STAGES.length - 1 && (
                    <div className={`absolute left-[11px] top-6 w-0.5 h-full -translate-x-1/2 ${done ? 'bg-[#C9A227]' : 'bg-[#E5E2DA]'}`} />
                  )}
                  {/* Dot */}
                  <div className="relative z-10 flex-shrink-0 mt-0.5">
                    {done ? (
                      <div className="h-6 w-6 rounded-full bg-[#C9A227] flex items-center justify-center">
                        <CheckCircle2 className="h-4 w-4 text-white" />
                      </div>
                    ) : active ? (
                      <div className="h-6 w-6 rounded-full border-2 border-[#C9A227] bg-white flex items-center justify-center">
                        <span className="h-2 w-2 rounded-full bg-[#C9A227] animate-pulse" />
                      </div>
                    ) : (
                      <div className="h-6 w-6 rounded-full border-2 border-[#E5E2DA] bg-[#FAFAF8]" />
                    )}
                  </div>
                  {/* Content */}
                  <div className={`pb-6 flex-1 flex justify-between items-start gap-4 ${pending ? 'opacity-45' : ''}`}>
                    <div>
                      <p className={`text-sm font-semibold ${active ? 'text-[#C9A227]' : 'text-[#111111]'}`}>{stage.label}</p>
                      <p className="text-xs text-[#66615B] mt-0.5">{stage.sub}</p>
                      {active && (
                        <p className="text-[11px] text-[#92400E] font-semibold mt-1 bg-[#FEF3C7] rounded-full px-2 py-0.5 inline-block">
                          Current status
                        </p>
                      )}
                    </div>
                    <p className={`text-xs font-semibold flex-shrink-0 mt-0.5 ${done ? 'text-[#4A4A4A]' : active ? 'text-[#92400E]' : 'text-[#9C9690]'}`}>
                      {stage.date}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Tracking info ── */}
        <div className="rounded-[24px] border border-[#E5E2DA] bg-white p-5 sm:p-7">
          <h2 className="text-sm font-bold text-[#111111] uppercase tracking-wider mb-4">Tracking Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-bold text-[#8C827A] uppercase tracking-wider">Carrier</p>
                <p className="text-sm font-semibold text-[#111111]">SF Express Air Freight</p>
                <p className="text-xs font-mono text-[#C9A227] mt-0.5">{CHINENYE_CARRIER_BARCODE}</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#8C827A] uppercase tracking-wider">Status</p>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#92400E] bg-[#FEF3C7] border border-[#FDE68A] rounded-full px-2.5 py-1">
                  <AlertCircle className="h-3 w-3" /> Awaiting Warehouse Receipt
                </span>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#8C827A] uppercase tracking-wider">Estimated Delivery</p>
                <p className="text-sm font-semibold text-[#111111]">Dec 10 – 15, 2024</p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-[10px] font-bold text-[#8C827A] uppercase tracking-wider">Last Update</p>
                <p className="text-sm text-[#4A4A4A]">Order placed with supplier</p>
                <p className="text-xs text-[#8C827A]">Nov 20, 2024</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#8C827A] uppercase tracking-wider">Last Location</p>
                <p className="text-sm font-semibold text-[#111111] flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#C9A227]" />
                  Guangzhou, China
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#8C827A] uppercase tracking-wider">Shipping Mode</p>
                <p className="text-sm font-semibold text-[#111111] flex items-center gap-1">
                  <Plane className="h-3.5 w-3.5 text-[#C9A227]" /> Air Freight Priority
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Order items ── */}
        <div id="items" className="rounded-[24px] border border-[#E5E2DA] bg-white p-5 sm:p-7">
          <h2 className="text-sm font-bold text-[#111111] uppercase tracking-wider mb-4">Order Items</h2>
          <div className="space-y-3">
            {CHINENYE_INVOICE.lines.map((line) => (
              <div key={line.id} className="flex items-start justify-between gap-3 py-3 border-b border-[#F0EDE7] last:border-0">
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-xl bg-[#FAFAF8] border border-[#E5E2DA] flex items-center justify-center flex-shrink-0">
                    {line.type === 'goods'
                      ? <ShoppingBag className="h-4 w-4 text-[#C9A227]" />
                      : line.type === 'freight'
                      ? <Plane className="h-4 w-4 text-[#8C827A]" />
                      : line.type === 'customs'
                      ? <Package className="h-4 w-4 text-[#8C827A]" />
                      : <CreditCard className="h-4 w-4 text-[#8C827A]" />
                    }
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#111111]">{line.description}</p>
                    <p className="text-[11px] text-[#8C827A] mt-0.5">
                      {line.type === 'goods' ? 'Goods Purchase' : line.type === 'freight' ? 'Air / Sea Freight' : line.type === 'customs' ? 'Customs & Clearing' : 'Agency Service Fee'}
                      {line.weight ? ` • ${line.weight} kg` : line.quantity > 1 ? ` • Qty: ${line.quantity}` : ''}
                    </p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-[#111111]">{formatNGN(line.amount)}</p>
                  <p className="text-[10px] text-[#8C827A]">{formatNGN(line.amount)} total</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-[#E5E2DA] flex justify-between items-center">
            <p className="text-sm text-[#66615B]">{CHINENYE_INVOICE.lines.length} items</p>
            <p className="text-base font-extrabold text-[#111111]">
              Total: <span className="text-[#C9A227]">{formatNGN(CHINENYE_INVOICE.total)}</span>
            </p>
          </div>
        </div>

        {/* ── Shipping address + Payment method ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="rounded-[24px] border border-[#E5E2DA] bg-white p-5">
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
          <div className="rounded-[24px] border border-[#E5E2DA] bg-white p-5">
            <div className="flex items-center gap-2 mb-3">
              <CreditCard className="h-4 w-4 text-[#C9A227]" />
              <h2 className="text-xs font-bold text-[#111111] uppercase tracking-wider">Payment Method</h2>
            </div>
            <p className="text-sm font-semibold text-[#111111]">Bank Transfer</p>
            <p className="text-sm text-[#4A4A4A] mt-0.5">Via OPay Digital Services</p>
            <p className="text-xs text-[#8C827A] mt-1">Ref: {CHINENYE_RECEIPT.referenceNumber}</p>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#F0FDF4] border border-[#BBF7D0] text-[#166534] px-2.5 py-1 text-xs font-bold">
              <CheckCircle2 className="h-3 w-3" />
              Fully Paid — {formatNGN(CHINENYE_RECEIPT.amountPaid)}
            </div>
          </div>
        </div>

        {/* ── Need help ── */}
        <div className="rounded-[24px] border border-[#E5E2DA] bg-white p-5 text-center">
          <h2 className="text-sm font-bold text-[#111111] mb-1">Need Help With Your Order?</h2>
          <p className="text-xs text-[#66615B] mb-4">Our support team is here to help you at any time.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="https://wa.me/2348100130714"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#111111] text-white px-5 py-2.5 text-sm font-semibold hover:bg-[#333] transition"
            >
              <MessageCircle className="h-4 w-4" /> Contact Support
            </a>
            <a
              href="tel:08100130714"
              className="inline-flex items-center gap-2 rounded-full border border-[#DED9CF] bg-white px-5 py-2.5 text-sm text-[#4A4A4A] hover:bg-[#FAFAF8] transition"
            >
              <Phone className="h-4 w-4" /> 0810 013 0714
            </a>
          </div>
        </div>

        {/* Bottom padding */}
        <div className="h-6" />
      </div>
    </div>
  );
}
