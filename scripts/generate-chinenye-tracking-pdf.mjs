/**
 * BuySmart — Generate Chinenye Esther Anoh Tracking PDF
 *
 * Run from project root:
 *   node scripts/generate-chinenye-tracking-pdf.mjs
 *
 * Output: Chinenye-Esther-Anoh-Tracking-BSP-NG-CEA47.pdf  (project root)
 */

import { jsPDF } from 'jspdf';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

// ─── Order data ───────────────────────────────────────────────────────────────
const TRACKING_NUMBER  = 'BSP-NG-CEA47';
const CARRIER_BARCODE  = 'SF5168981159180';
const INVOICE_NUMBER   = 'BSP-INV-2024-CEA-01';
const RECEIPT_NUMBER   = 'BSP-REC-2024-CEA-01';
const CLIENT_CODE      = 'BSP-CL-2847';

const CLIENT = {
  name:    'Chinenye Esther Anoh',
  email:   'chinenyeanoh@gmail.com',
  phone:   '08012345678',
  address: 'Lagos, Nigeria',
  state:   'Lagos State',
};

const LINES = [
  { description: 'Premium Human Hair Wig — Natural Black, 24 inch, Full Lace', category: 'Goods Purchase',              qty: '1 unit',  amount: 145000 },
  { description: 'Air Freight — Guangzhou, China to Lagos, Nigeria',            category: 'Air / Sea Freight',           qty: '0.8 kg',  amount: 6800   },
  { description: 'Customs Clearance & Port Terminal Charges',                   category: 'Customs & Port Terminal',     qty: '1 unit',  amount: 5500   },
  { description: 'Procurement & Inspection Agency Fee',                          category: 'Agency Service Fee',          qty: '1 unit',  amount: 8000   },
];
const TOTAL = 165300;

const MILESTONES = ['Ordered', 'Confirmed', 'Shipped', 'Delivered'];
const ACTIVE_MILESTONE = 1; // 0-indexed

const TIMELINE = [
  { label: 'Order Placed',     sub: 'Your order has been received',              date: '2024-11-20  10:30 AM', done: true,  active: false, badge: null },
  { label: 'Order Confirmed',  sub: "We've confirmed your order and payment",    date: '2024-11-20  11:45 AM', done: true,  active: false, badge: null },
  { label: 'Order Processed',  sub: 'Your items are being prepared for shipment', date: '2024-11-20  12:15 PM', done: true,  active: false, badge: null },
  { label: 'Shipped',          sub: 'Item not yet received at warehouse',         date: 'Pending',              done: false, active: true,  badge: 'Pending' },
  { label: 'Delivered',        sub: 'Expected delivery: Dec 10 – 15, 2024',      date: 'Dec 10 – 15, 2024',    done: false, active: false, badge: null },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function ngn(n) {
  return 'NGN ' + n.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Try to load the BuySmart logo from public/brand/logo.png
function loadLogo() {
  const candidates = [
    join(ROOT, 'public', 'brand', 'logo.png'),
    join(ROOT, 'public', 'brand', 'favicon.png'),
    join(ROOT, 'Buysmart logo.png'),
  ];
  for (const p of candidates) {
    if (existsSync(p)) {
      const buf = readFileSync(p);
      return 'data:image/png;base64,' + buf.toString('base64');
    }
  }
  return null;
}

// ─── PDF ──────────────────────────────────────────────────────────────────────
const doc  = new jsPDF('p', 'mm', 'a4');
const pw   = doc.internal.pageSize.getWidth();   // 210
const ph   = doc.internal.pageSize.getHeight();  // 297
const logoData = loadLogo();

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
let tx = 20;
if (logoData) {
  try { doc.addImage(logoData, 'PNG', 20, 10, 20, 20); tx = 44; } catch(e) {}
}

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
doc.text('RC Registered  •  6 Bassey Street, Egbeda, Lagos', tx, 25.5);
doc.text('Tel: 0810 013 0714  |  buysmartprocurementlimited@gmail.com', tx, 29.5);

// ── Page title right ───────────────────────────────────────────────────────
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

// ══ FIND YOUR ORDER card ═══════════════════════════════════════════════════
doc.setFillColor(252, 251, 248);
doc.roundedRect(20, y - 4, pw - 40, 22, 2, 2, 'F');
doc.setDrawColor(220, 215, 200);
doc.roundedRect(20, y - 4, pw - 40, 22, 2, 2, 'S');

doc.setFont('helvetica', 'bold');
doc.setFontSize(8.5);
doc.setTextColor(17, 17, 17);
doc.text('Find Your Order', 26, y + 1);
doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
doc.setTextColor(100, 100, 100);
doc.text('Enter your order ID and email address to track your order', 26, y + 5.5);

// Order ID box
doc.setFillColor(255, 255, 255);
doc.roundedRect(26, y + 8, 70, 7, 1, 1, 'F');
doc.setDrawColor(200, 195, 185);
doc.roundedRect(26, y + 8, 70, 7, 1, 1, 'S');
doc.setFont('helvetica', 'bold');
doc.setFontSize(8);
doc.setTextColor(17, 17, 17);
doc.text(TRACKING_NUMBER, 30, y + 13);

// Email box
doc.setFillColor(255, 255, 255);
doc.roundedRect(102, y + 8, 82, 7, 1, 1, 'F');
doc.setDrawColor(200, 195, 185);
doc.roundedRect(102, y + 8, 82, 7, 1, 1, 'S');
doc.setFont('helvetica', 'normal');
doc.setFontSize(8);
doc.setTextColor(100, 100, 100);
doc.text(CLIENT.email, 106, y + 13);

y += 28;

// ══ ORDER HEADER ═══════════════════════════════════════════════════════════
doc.setFillColor(252, 251, 248);
doc.roundedRect(20, y - 4, pw - 40, 24, 2, 2, 'F');
doc.setDrawColor(220, 215, 200);
doc.roundedRect(20, y - 4, pw - 40, 24, 2, 2, 'S');

doc.setFont('helvetica', 'bold');
doc.setFontSize(13);
doc.setTextColor(17, 17, 17);
doc.text(`Order ${TRACKING_NUMBER}`, 26, y + 3.5);

// Status badge
doc.setFillColor(254, 243, 199);
doc.roundedRect(26, y + 7, 46, 6, 1.5, 1.5, 'F');
doc.setFont('helvetica', 'bold');
doc.setFontSize(7);
doc.setTextColor(146, 64, 14);
doc.text('Awaiting Warehouse', 49, y + 11, { align: 'center' });

doc.setFont('helvetica', 'normal');
doc.setFontSize(8);
doc.setTextColor(100, 100, 100);
doc.text('Placed on November 20, 2024', 26, y + 17);

// Invoice + Print labels
doc.setFont('helvetica', 'bold');
doc.setFontSize(8);
doc.setTextColor(17, 17, 17);
doc.text('↓ Invoice', pw - 60, y + 5);
doc.text('⎙ Print', pw - 32, y + 5);

y += 30;

// ══ DELIVERY PROGRESS ══════════════════════════════════════════════════════
doc.setFont('helvetica', 'bold');
doc.setFontSize(9);
doc.setTextColor(17, 17, 17);
doc.text('Delivery Progress', 20, y);
doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
doc.setTextColor(100, 100, 100);
doc.text('Estimated delivery: Dec 10 – 15, 2024', 20, y + 4.5);
y += 10;

// Grey track
const trackY  = y + 6;
const trackX1 = 28;
const trackX2 = pw - 28;
const gap     = (trackX2 - trackX1) / (MILESTONES.length - 1);

doc.setDrawColor(220, 215, 200);
doc.setLineWidth(2.5);
doc.line(trackX1, trackY, trackX2, trackY);

// Gold progress
const progressX = trackX1 + gap * (ACTIVE_MILESTONE + 0.15);
doc.setDrawColor(201, 162, 39);
doc.line(trackX1, trackY, progressX, trackY);
doc.setLineWidth(0.3);

// Nodes
MILESTONES.forEach((label, i) => {
  const cx   = trackX1 + gap * i;
  const done = i <= ACTIVE_MILESTONE;

  if (done) {
    doc.setFillColor(201, 162, 39);
    doc.circle(cx, trackY, 3, 'F');
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(0.7);
    doc.line(cx - 1.3, trackY, cx - 0.3, trackY + 1.3);
    doc.line(cx - 0.3, trackY + 1.3, cx + 1.5, trackY - 1);
    doc.setLineWidth(0.3);
  } else {
    doc.setFillColor(240, 237, 232);
    doc.circle(cx, trackY, 2.5, 'F');
  }

  const dates = ['Nov 20', 'Nov 20', 'Pending', 'Pending'];
  doc.setFont('helvetica', done ? 'bold' : 'normal');
  doc.setFontSize(7);
  doc.setTextColor(done ? 17 : 150, done ? 17 : 150, done ? 17 : 150);
  doc.text(label, cx, trackY + 7, { align: 'center' });
  doc.setFontSize(6.5);
  doc.setTextColor(100, 100, 100);
  doc.text(dates[i], cx, trackY + 10.5, { align: 'center' });
});

y += 24;

// ══ ORDER TIMELINE ═════════════════════════════════════════════════════════
doc.setFont('helvetica', 'bold');
doc.setFontSize(9);
doc.setTextColor(17, 17, 17);
doc.text('Order Timeline', 20, y);
y += 7;

TIMELINE.forEach((step, i) => {
  const cx     = 24.5;
  const isLast = i === TIMELINE.length - 1;

  if (step.done) {
    doc.setFillColor(201, 162, 39);
    doc.circle(cx, y - 0.5, 2.5, 'F');
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(0.6);
    doc.line(cx - 1.2, y - 0.5, cx - 0.2, y + 0.8);
    doc.line(cx - 0.2, y + 0.8, cx + 1.4, y - 1.5);
    doc.setLineWidth(0.3);
  } else if (step.active) {
    doc.setFillColor(255, 255, 255);
    doc.circle(cx, y - 0.5, 2.5, 'F');
    doc.setDrawColor(201, 162, 39);
    doc.setLineWidth(0.8);
    doc.circle(cx, y - 0.5, 2.5, 'S');
    doc.setLineWidth(0.3);
  } else {
    doc.setFillColor(220, 215, 200);
    doc.circle(cx, y - 0.5, 2, 'F');
  }

  if (!isLast) {
    doc.setDrawColor(220, 215, 200);
    doc.setLineWidth(0.5);
    doc.line(cx, y + 2.5, cx, y + 9);
    doc.setLineWidth(0.3);
  }

  const faded = !step.done && !step.active;
  doc.setFont('helvetica', step.active ? 'bold' : 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(faded ? 160 : 17, faded ? 160 : 17, faded ? 160 : 17);
  doc.text(step.label, 30, y);

  if (step.badge) {
    doc.setFillColor(254, 243, 199);
    const lw = doc.getTextWidth(step.label);
    doc.roundedRect(30 + lw + 2, y - 3.5, 14, 5, 1, 1, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(146, 64, 14);
    doc.text(step.badge, 30 + lw + 9, y - 0.5, { align: 'center' });
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 100, 100);
  doc.text(step.sub, 30, y + 4);

  doc.setTextColor(faded ? 170 : 100);
  doc.text(step.date, pw - 20, y, { align: 'right' });

  y += 12;
});

y += 2;

// ══ TRACKING INFORMATION ═══════════════════════════════════════════════════
doc.setFont('helvetica', 'bold');
doc.setFontSize(9);
doc.setTextColor(17, 17, 17);
doc.text('Tracking Information', 20, y);
y += 6;

doc.setFillColor(252, 251, 248);
doc.roundedRect(20, y - 3, pw - 40, 34, 2, 2, 'F');
doc.setDrawColor(220, 215, 200);
doc.roundedRect(20, y - 3, pw - 40, 34, 2, 2, 'S');

const col2 = pw / 2 + 4;

// Left column
doc.setFont('helvetica', 'bold');
doc.setFontSize(8);
doc.setTextColor(17, 17, 17);
doc.text('SF Express', 26, y + 4);

doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
doc.setTextColor(100, 100, 100);
doc.text('Tracking #', 26, y + 10);
doc.setFont('helvetica', 'bold');
doc.setFontSize(8.5);
doc.setTextColor(201, 162, 39);
doc.text(CARRIER_BARCODE, 26, y + 15);

doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
doc.setTextColor(100, 100, 100);
doc.text('Status', 26, y + 21);
doc.setFillColor(254, 243, 199);
doc.roundedRect(26, y + 22.5, 42, 6, 1.5, 1.5, 'F');
doc.setFont('helvetica', 'bold');
doc.setFontSize(7);
doc.setTextColor(146, 64, 14);
doc.text('Awaiting Warehouse Receipt', 47, y + 26.5, { align: 'center' });

// Right column
doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
doc.setTextColor(100, 100, 100);
doc.text('Last Update', col2, y + 4);
doc.setFont('helvetica', 'normal');
doc.setFontSize(8);
doc.setTextColor(17, 17, 17);
const luLines = doc.splitTextToSize('Order placed with supplier. Item not yet received at Guangzhou warehouse.', (pw / 2) - 14);
luLines.forEach((l, li) => doc.text(l, col2, y + 9 + li * 4));

doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
doc.setTextColor(100, 100, 100);
doc.text('Estimated Delivery', col2, y + 20);
doc.setFont('helvetica', 'bold');
doc.setFontSize(9);
doc.setTextColor(17, 17, 17);
doc.text('Dec 10 – 15, 2024', col2, y + 25);

doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
doc.setTextColor(100, 100, 100);
doc.text('Last Location', col2, y + 30);
doc.setFont('helvetica', 'bold');
doc.setFontSize(8);
doc.setTextColor(17, 17, 17);
doc.text('Guangzhou, China', col2, y + 30 + 4);

y += 40;

// ══ ORDER ITEMS ════════════════════════════════════════════════════════════
doc.setFont('helvetica', 'bold');
doc.setFontSize(9);
doc.setTextColor(17, 17, 17);
doc.text('Order Items', 20, y);
y += 6;

// Header row
doc.setFillColor(245, 244, 240);
doc.rect(20, y - 2, pw - 40, 7, 'F');
doc.setFont('helvetica', 'bold');
doc.setFontSize(7.5);
doc.setTextColor(17, 17, 17);
doc.text('Item Description', 25, y + 2.5);
doc.text('Amount (NGN)', pw - 25, y + 2.5, { align: 'right' });
y += 9;

LINES.forEach((line, i) => {
  if (i % 2 === 1) {
    doc.setFillColor(252, 251, 248);
    doc.rect(20, y - 2.5, pw - 40, 11, 'F');
  }
  doc.setFont('helvetica', i === 0 ? 'bold' : 'normal');
  doc.setFontSize(8);
  doc.setTextColor(17, 17, 17);
  const desc = doc.splitTextToSize(line.description, pw - 80);
  doc.text(desc[0], 25, y + 1.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(100, 100, 100);
  doc.text(`${line.category}  •  ${line.qty}`, 25, y + 6);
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

// Total
y += 3;
doc.setFont('helvetica', 'normal');
doc.setFontSize(8);
doc.setTextColor(100, 100, 100);
doc.text(`${LINES.length} items`, 25, y);
doc.setFont('helvetica', 'bold');
doc.setFontSize(10);
doc.setTextColor(17, 17, 17);
doc.text('Total:', pw - 65, y);
doc.setFontSize(13);
doc.setTextColor(176, 126, 16);
doc.text(ngn(TOTAL), pw - 20, y, { align: 'right' });

y += 10;

// ══ SHIPPING ADDRESS + PAYMENT METHOD ══════════════════════════════════════
if (y + 38 > ph - 30) { doc.addPage(); y = 20; }

const halfW = (pw - 48) / 2;

// Shipping box
doc.setFillColor(252, 251, 248);
doc.roundedRect(20, y, halfW, 36, 2, 2, 'F');
doc.setDrawColor(220, 215, 200);
doc.roundedRect(20, y, halfW, 36, 2, 2, 'S');

doc.setFont('helvetica', 'bold');
doc.setFontSize(7.5);
doc.setTextColor(100, 100, 100);
doc.text('Shipping Address', 26, y + 6);
doc.setFont('helvetica', 'bold');
doc.setFontSize(9);
doc.setTextColor(17, 17, 17);
doc.text(CLIENT.name, 26, y + 12);
doc.setFont('helvetica', 'normal');
doc.setFontSize(8);
doc.setTextColor(80, 80, 80);
doc.text(CLIENT.address, 26, y + 17);
doc.text(CLIENT.state, 26, y + 21.5);
doc.text('Nigeria', 26, y + 26);
doc.text('+' + CLIENT.phone, 26, y + 30.5);

// Payment box
const payX = 20 + halfW + 8;
doc.setFillColor(252, 251, 248);
doc.roundedRect(payX, y, halfW, 36, 2, 2, 'F');
doc.setDrawColor(220, 215, 200);
doc.roundedRect(payX, y, halfW, 36, 2, 2, 'S');

doc.setFont('helvetica', 'bold');
doc.setFontSize(7.5);
doc.setTextColor(100, 100, 100);
doc.text('Payment Method', payX + 6, y + 6);
doc.setFont('helvetica', 'bold');
doc.setFontSize(9);
doc.setTextColor(17, 17, 17);
doc.text('Bank Transfer', payX + 6, y + 12);
doc.setFont('helvetica', 'normal');
doc.setFontSize(8);
doc.setTextColor(80, 80, 80);
doc.text('Via OPay Digital Services', payX + 6, y + 17);
doc.text('Ref: OPY20241120CEANOH', payX + 6, y + 21.5);
doc.text(`Total: ${ngn(TOTAL)}`, payX + 6, y + 26);
doc.setFont('helvetica', 'bold');
doc.setFontSize(8);
doc.setTextColor(16, 120, 50);
doc.text('FULLY PAID  ✓', payX + 6, y + 31);

y += 44;

// ══ NEED HELP footer ═══════════════════════════════════════════════════════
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
doc.text('Contact Support: 0810 013 0714  |  wa.me/2348100130714', pw / 2, y + 17, { align: 'center' });

// ══ Page footer seal ═══════════════════════════════════════════════════════
const sealY = ph - 14;
if (logoData) {
  try { doc.addImage(logoData, 'PNG', pw / 2 - 5, sealY - 20, 10, 10); } catch(e) {}
}
doc.setFont('helvetica', 'bold');
doc.setFontSize(7);
doc.setTextColor(201, 162, 39);
doc.text('BUYSMART PROCUREMENT LIMITED', pw / 2, sealY - 2, { align: 'center' });
doc.setFont('helvetica', 'normal');
doc.setFontSize(6.5);
doc.setTextColor(140, 140, 140);
doc.text('OFFICIAL MANAGEMENT SEAL  •  RC REGISTERED  •  LAGOS, NIGERIA', pw / 2, sealY + 1.5, { align: 'center' });

// ── Save file ──────────────────────────────────────────────────────────────
const filename = `Chinenye-Esther-Anoh-Tracking-${TRACKING_NUMBER}.pdf`;
const outPath  = join(ROOT, filename);

// jsPDF in Node returns a Buffer via output('arraybuffer')
const arrayBuffer = doc.output('arraybuffer');
writeFileSync(outPath, Buffer.from(arrayBuffer));

console.log(`\n✅  PDF saved to:\n   ${outPath}\n`);
