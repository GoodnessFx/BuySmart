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
const TRACKING_NUMBER = 'BSP-NG-CEA47';
const CARRIER_BARCODE = 'SF5168981159180';

const CLIENT = {
  name:    'Chinenye Esther Anoh',
  email:   'chinenyeanoh@gmail.com',
  phone:   '+2348012345678',
  address: 'Lagos, Nigeria',
  state:   'Lagos State',
};

const LINES = [
  { description: 'Premium Human Hair Wig — Natural Black, 24 inch, Full Lace', category: 'Goods Purchase',           qty: '1 unit', amount: 145000 },
  { description: 'Air Freight — Guangzhou, China to Lagos, Nigeria',            category: 'Air / Sea Freight',        qty: '0.8 kg', amount: 6800   },
  { description: 'Customs Clearance & Port Terminal Charges',                   category: 'Customs & Port Terminal',  qty: '1 unit', amount: 5500   },
  { description: 'Procurement & Inspection Agency Fee',                         category: 'Agency Service Fee',       qty: '1 unit', amount: 8000   },
];
const TOTAL = 165300;

const MILESTONES = [
  { label: 'Ordered',   date: 'Nov 20' },
  { label: 'Confirmed', date: 'Nov 20' },
  { label: 'Shipped',   date: 'Pending' },
  { label: 'Delivered', date: 'Pending' },
];
const ACTIVE_MILESTONE = 1;

const TIMELINE = [
  { label: 'Order Placed',    sub: 'Your order has been received',               date: 'Nov 20, 2024  10:30 AM', done: true,  active: false, badge: false },
  { label: 'Order Confirmed', sub: "We've confirmed your order and payment",     date: 'Nov 20, 2024  11:45 AM', done: true,  active: false, badge: false },
  { label: 'Order Processed', sub: 'Your items are being prepared for shipment', date: 'Nov 20, 2024  12:15 PM', done: true,  active: false, badge: false },
  { label: 'Shipped',         sub: 'Item not yet received at warehouse',         date: 'Pending',                done: false, active: true,  badge: true  },
  { label: 'Delivered',       sub: 'Expected delivery: Dec 10 - 15, 2024',      date: 'Dec 10 - 15, 2024',      done: false, active: false, badge: false },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function ngn(n) {
  return 'NGN ' + n.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function loadLogo() {
  const candidates = [
    join(ROOT, 'public', 'brand', 'logo.png'),
    join(ROOT, 'public', 'brand', 'favicon.png'),
    join(ROOT, 'Buysmart logo.png'),
  ];
  for (const p of candidates) {
    if (existsSync(p)) {
      return 'data:image/png;base64,' + readFileSync(p).toString('base64');
    }
  }
  return null;
}

// Draw a filled checkmark circle (gold)
function drawDoneCircle(doc, cx, cy) {
  doc.setFillColor(201, 162, 39);
  doc.circle(cx, cy, 2.8, 'F');
  // White tick
  doc.setDrawColor(255, 255, 255);
  doc.setLineWidth(0.7);
  doc.line(cx - 1.3, cy + 0.1, cx - 0.2, cy + 1.3);
  doc.line(cx - 0.2, cy + 1.3, cx + 1.5, cy - 1.1);
  doc.setLineWidth(0.3);
}

// Draw an open circle (active — white fill, gold border)
function drawActiveCircle(doc, cx, cy) {
  doc.setFillColor(255, 255, 255);
  doc.circle(cx, cy, 2.8, 'F');
  doc.setDrawColor(201, 162, 39);
  doc.setLineWidth(0.9);
  doc.circle(cx, cy, 2.8, 'S');
  doc.setLineWidth(0.3);
}

// Draw a grey pending circle
function drawPendingCircle(doc, cx, cy) {
  doc.setFillColor(220, 215, 205);
  doc.circle(cx, cy, 2.2, 'F');
}

// ─── Build PDF ────────────────────────────────────────────────────────────────
const doc      = new jsPDF('p', 'mm', 'a4');
const pw       = doc.internal.pageSize.getWidth();   // 210
const ph       = doc.internal.pageSize.getHeight();  // 297
const logoData = loadLogo();

// Margin / layout constants
const ML = 20;   // margin left
const MR = 20;   // margin right
const CW = pw - ML - MR;   // content width  (170)

// ── Subtle diagonal watermark (very light so it doesn't bleed into content) ─
doc.setFont('helvetica', 'bold');
doc.setFontSize(24);
doc.setTextColor(236, 233, 226);
doc.text('BUYSMART PROCUREMENT LIMITED', pw / 2, 148, { align: 'center', angle: 30 });
doc.setFontSize(15);
doc.setTextColor(238, 235, 228);
doc.text('OFFICIAL ORDER TRACKING DOCUMENT', pw / 2, 161, { align: 'center', angle: 30 });

// ── Gold top bar ──────────────────────────────────────────────────────────────
doc.setFillColor(201, 162, 39);
doc.rect(0, 0, pw, 5, 'F');

// ── Logo + company header ─────────────────────────────────────────────────────
let headerTextX = ML;
if (logoData) {
  try {
    doc.addImage(logoData, 'PNG', ML, 10, 20, 20);
    headerTextX = ML + 24;
  } catch (_) {}
}

doc.setFont('helvetica', 'bold');
doc.setFontSize(14);
doc.setTextColor(17, 17, 17);
doc.text('BUYSMART', headerTextX, 16);

doc.setFontSize(7.5);
doc.setTextColor(201, 162, 39);
doc.text('PROCUREMENT LIMITED', headerTextX, 21);

doc.setFont('helvetica', 'normal');
doc.setFontSize(7);
doc.setTextColor(100, 100, 100);
doc.text('RC Registered  |  6 Bassey Street, Egbeda, Lagos 100276, Nigeria', headerTextX, 25.5);
doc.text('Tel: 0810 013 0714  |  buysmartprocurementlimited@gmail.com', headerTextX, 29.5);

// Page title — right side
doc.setFont('helvetica', 'bold');
doc.setFontSize(17);
doc.setTextColor(17, 17, 17);
doc.text('Track Your Order', pw - MR, 17, { align: 'right' });

doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
doc.setTextColor(110, 110, 110);
doc.text('Enter your order details to check the current status', pw - MR, 22.5, { align: 'right' });

// Divider
doc.setDrawColor(220, 218, 212);
doc.setLineWidth(0.3);
doc.line(ML, 35, pw - MR, 35);

let y = 43;

// ════════════════════════════════════════════════════════════════════════════
// FIND YOUR ORDER card
// ════════════════════════════════════════════════════════════════════════════
const cardBg  = [252, 251, 248];
const cardBdr = [220, 215, 200];

doc.setFillColor(...cardBg);
doc.roundedRect(ML, y - 3, CW, 24, 2, 2, 'F');
doc.setDrawColor(...cardBdr);
doc.setLineWidth(0.3);
doc.roundedRect(ML, y - 3, CW, 24, 2, 2, 'S');

doc.setFont('helvetica', 'bold');
doc.setFontSize(8.5);
doc.setTextColor(17, 17, 17);
doc.text('Find Your Order', ML + 6, y + 2);

doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
doc.setTextColor(110, 110, 110);
doc.text('Enter your order ID and email address to track your order', ML + 6, y + 7);

// Order ID input box
const boxY = y + 10;
doc.setFillColor(255, 255, 255);
doc.roundedRect(ML + 6, boxY, 72, 7.5, 1.5, 1.5, 'F');
doc.setDrawColor(200, 196, 188);
doc.roundedRect(ML + 6, boxY, 72, 7.5, 1.5, 1.5, 'S');
doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
doc.setTextColor(100, 100, 100);
doc.text('Order ID', ML + 9, boxY + 3.5);
doc.setFont('helvetica', 'bold');
doc.setFontSize(8);
doc.setTextColor(17, 17, 17);
doc.text(TRACKING_NUMBER, ML + 9, boxY + 7);

// Email input box
const emailBoxX = ML + 6 + 72 + 6;
const emailBoxW = CW - 12 - 72 - 6;
doc.setFillColor(255, 255, 255);
doc.roundedRect(emailBoxX, boxY, emailBoxW, 7.5, 1.5, 1.5, 'F');
doc.setDrawColor(200, 196, 188);
doc.roundedRect(emailBoxX, boxY, emailBoxW, 7.5, 1.5, 1.5, 'S');
doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
doc.setTextColor(100, 100, 100);
doc.text('Email Address', emailBoxX + 3, boxY + 3.5);
doc.setFont('helvetica', 'bold');
doc.setFontSize(8);
doc.setTextColor(17, 17, 17);
doc.text(CLIENT.email, emailBoxX + 3, boxY + 7);

y += 30;

// ════════════════════════════════════════════════════════════════════════════
// ORDER HEADER card
// ════════════════════════════════════════════════════════════════════════════
doc.setFillColor(...cardBg);
doc.roundedRect(ML, y - 3, CW, 24, 2, 2, 'F');
doc.setDrawColor(...cardBdr);
doc.roundedRect(ML, y - 3, CW, 24, 2, 2, 'S');

// Order reference
doc.setFont('helvetica', 'bold');
doc.setFontSize(13);
doc.setTextColor(17, 17, 17);
doc.text('Order ' + TRACKING_NUMBER, ML + 6, y + 4);

// Status badge
doc.setFillColor(254, 243, 199);
doc.roundedRect(ML + 6, y + 7, 46, 6, 1.5, 1.5, 'F');
doc.setFont('helvetica', 'bold');
doc.setFontSize(7);
doc.setTextColor(146, 64, 14);
doc.text('Awaiting Warehouse', ML + 29, y + 11, { align: 'center' });

// Date
doc.setFont('helvetica', 'normal');
doc.setFontSize(8);
doc.setTextColor(110, 110, 110);
doc.text('Placed on November 20, 2024', ML + 6, y + 18.5);

// Invoice + Print — right side, using plain ASCII
doc.setFont('helvetica', 'bold');
doc.setFontSize(8);
doc.setTextColor(17, 17, 17);
doc.text('[Invoice]', pw - MR - 42, y + 5);
doc.text('[Print]',   pw - MR - 15, y + 5);

y += 32;

// ════════════════════════════════════════════════════════════════════════════
// DELIVERY PROGRESS
// ════════════════════════════════════════════════════════════════════════════
doc.setFont('helvetica', 'bold');
doc.setFontSize(9.5);
doc.setTextColor(17, 17, 17);
doc.text('Delivery Progress', ML, y);

doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
doc.setTextColor(110, 110, 110);
doc.text('Estimated delivery: Dec 10 - 15, 2024', ML, y + 5);

y += 12;

// Track line
const trackY  = y + 5;
const trackX1 = ML + 10;
const trackX2 = pw - MR - 10;
const nodeGap = (trackX2 - trackX1) / (MILESTONES.length - 1);

// Full grey track
doc.setDrawColor(220, 215, 205);
doc.setLineWidth(2.2);
doc.line(trackX1, trackY, trackX2, trackY);

// Gold progress (up to half-way between node 1 and node 2)
const progressX = trackX1 + nodeGap * (ACTIVE_MILESTONE + 0.12);
doc.setDrawColor(201, 162, 39);
doc.line(trackX1, trackY, progressX, trackY);
doc.setLineWidth(0.3);

// Nodes + labels
MILESTONES.forEach((m, i) => {
  const cx   = trackX1 + nodeGap * i;
  const done = i <= ACTIVE_MILESTONE;

  if (done) {
    drawDoneCircle(doc, cx, trackY);
  } else {
    drawPendingCircle(doc, cx, trackY);
  }

  doc.setFont('helvetica', done ? 'bold' : 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(done ? 17 : 150, done ? 17 : 150, done ? 17 : 150);
  doc.text(m.label, cx, trackY + 7, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(110, 110, 110);
  doc.text(m.date, cx, trackY + 11, { align: 'center' });
});

y += 24;

// ════════════════════════════════════════════════════════════════════════════
// ORDER TIMELINE
// ════════════════════════════════════════════════════════════════════════════
doc.setFont('helvetica', 'bold');
doc.setFontSize(9.5);
doc.setTextColor(17, 17, 17);
doc.text('Order Timeline', ML, y);
y += 8;

const circleX = ML + 5;

TIMELINE.forEach((step, i) => {
  const isLast = i === TIMELINE.length - 1;
  const faded  = !step.done && !step.active;
  const rowH   = 12;

  // Connector line to next step
  if (!isLast) {
    doc.setDrawColor(220, 215, 205);
    doc.setLineWidth(0.5);
    doc.line(circleX, y + 3, circleX, y + rowH + 1);
    doc.setLineWidth(0.3);
  }

  // Circle
  if (step.done) {
    drawDoneCircle(doc, circleX, y + 0.5);
  } else if (step.active) {
    drawActiveCircle(doc, circleX, y + 0.5);
  } else {
    drawPendingCircle(doc, circleX, y + 0.5);
  }

  // Label
  const labelX = ML + 13;
  doc.setFont('helvetica', step.done || step.active ? 'bold' : 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(faded ? 160 : 17, faded ? 160 : 17, faded ? 160 : 17);
  doc.text(step.label, labelX, y + 1);

  // "Pending" badge next to "Shipped"
  if (step.badge) {
    const lw = doc.getTextWidth(step.label);
    doc.setFillColor(254, 243, 199);
    doc.roundedRect(labelX + lw + 2, y - 2.5, 15, 5, 1, 1, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(146, 64, 14);
    doc.text('Pending', labelX + lw + 9.5, y + 0.8, { align: 'center' });
  }

  // Sub-text
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(faded ? 165 : 100, faded ? 165 : 100, faded ? 165 : 100);
  doc.text(step.sub, labelX, y + 5.5);

  // Date — right aligned, clean
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(faded ? 170 : 110, faded ? 170 : 110, faded ? 170 : 110);
  doc.text(step.date, pw - MR, y + 1, { align: 'right' });

  y += rowH;
});

y += 4;

// ════════════════════════════════════════════════════════════════════════════
// TRACKING INFORMATION
// ════════════════════════════════════════════════════════════════════════════
doc.setFont('helvetica', 'bold');
doc.setFontSize(9.5);
doc.setTextColor(17, 17, 17);
doc.text('Tracking Information', ML, y);
y += 7;

const trackBoxH = 48;
doc.setFillColor(...cardBg);
doc.roundedRect(ML, y - 3, CW, trackBoxH, 2, 2, 'F');
doc.setDrawColor(...cardBdr);
doc.roundedRect(ML, y - 3, CW, trackBoxH, 2, 2, 'S');

const col1X = ML + 6;
const col2X = ML + CW / 2 + 4;

// Left col
doc.setFont('helvetica', 'bold');
doc.setFontSize(8.5);
doc.setTextColor(17, 17, 17);
doc.text('SF Express', col1X, y + 5);

doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
doc.setTextColor(110, 110, 110);
doc.text('Tracking #', col1X, y + 11);

doc.setFont('helvetica', 'bold');
doc.setFontSize(8.5);
doc.setTextColor(201, 162, 39);
doc.text(CARRIER_BARCODE, col1X, y + 16);

doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
doc.setTextColor(110, 110, 110);
doc.text('Status', col1X, y + 23);

doc.setFillColor(254, 243, 199);
doc.roundedRect(col1X, y + 24.5, 48, 6, 1.5, 1.5, 'F');
doc.setFont('helvetica', 'bold');
doc.setFontSize(7);
doc.setTextColor(146, 64, 14);
doc.text('Awaiting Warehouse Receipt', col1X + 24, y + 28.5, { align: 'center' });

doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
doc.setTextColor(110, 110, 110);
doc.text('Estimated Delivery', col1X, y + 37);
doc.setFont('helvetica', 'bold');
doc.setFontSize(8.5);
doc.setTextColor(17, 17, 17);
doc.text('Dec 10 - 15, 2024', col1X, y + 43);

// Right col
const rcW = CW / 2 - 10;

doc.setFont('helvetica', 'bold');
doc.setFontSize(7.5);
doc.setTextColor(110, 110, 110);
doc.text('Last Update', col2X, y + 5);

doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
doc.setTextColor(17, 17, 17);
const luText  = 'Order placed with supplier. Item not yet received at Guangzhou warehouse.';
const luLines = doc.splitTextToSize(luText, rcW);
luLines.forEach((l, li) => doc.text(l, col2X, y + 10 + li * 4.5));

doc.setFont('helvetica', 'bold');
doc.setFontSize(7.5);
doc.setTextColor(110, 110, 110);
doc.text('Last Location', col2X, y + 29);

doc.setFont('helvetica', 'bold');
doc.setFontSize(8.5);
doc.setTextColor(17, 17, 17);
doc.text('Guangzhou, China', col2X, y + 35);

y += trackBoxH + 7;

// ════════════════════════════════════════════════════════════════════════════
// ORDER ITEMS
// ════════════════════════════════════════════════════════════════════════════

// Calculate total height needed: heading(7) + header row(9) + 4 rows(13 each) + total row(14) + gap(8) = 90mm
const itemsSectionH = 7 + 9 + (LINES.length * 13) + 14 + 8;
if (y + itemsSectionH > ph - 30) {
  doc.addPage();
  y = 24;
  // Repeat watermark on page 2
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(24);
  doc.setTextColor(236, 233, 226);
  doc.text('BUYSMART PROCUREMENT LIMITED', pw / 2, 148, { align: 'center', angle: 30 });
  doc.setFontSize(15);
  doc.setTextColor(238, 235, 228);
  doc.text('OFFICIAL ORDER TRACKING DOCUMENT', pw / 2, 161, { align: 'center', angle: 30 });
  // Gold bar on new page
  doc.setFillColor(201, 162, 39);
  doc.rect(0, 0, pw, 3, 'F');
}

doc.setFont('helvetica', 'bold');
doc.setFontSize(9.5);
doc.setTextColor(17, 17, 17);
doc.text('Order Items', ML, y);
y += 7;

// Table header
doc.setFillColor(245, 244, 240);
doc.rect(ML, y - 2.5, CW, 8, 'F');
doc.setFont('helvetica', 'bold');
doc.setFontSize(7.5);
doc.setTextColor(17, 17, 17);
doc.text('Item Description', ML + 5, y + 2.5);
doc.text('Amount (NGN)', pw - MR - 5, y + 2.5, { align: 'right' });
y += 9;

LINES.forEach((line, i) => {
  // Safety: if this row would overflow, start a new page
  if (y + 13 > ph - 30) {
    doc.addPage();
    y = 24;
    doc.setFillColor(201, 162, 39);
    doc.rect(0, 0, pw, 3, 'F');
    // Repeat table header
    doc.setFillColor(245, 244, 240);
    doc.rect(ML, y - 2.5, CW, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(17, 17, 17);
    doc.text('Item Description (continued)', ML + 5, y + 2.5);
    doc.text('Amount (NGN)', pw - MR - 5, y + 2.5, { align: 'right' });
    y += 9;
  }

  // Alternate row bg
  if (i % 2 === 1) {
    doc.setFillColor(252, 251, 248);
    doc.rect(ML, y - 2.5, CW, 12, 'F');
  }

  // Item name
  doc.setFont('helvetica', i === 0 ? 'bold' : 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(17, 17, 17);
  const descW  = CW * 0.6;
  const dLines = doc.splitTextToSize(line.description, descW);
  doc.text(dLines[0], ML + 5, y + 2);

  // Category + qty
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(110, 110, 110);
  doc.text(line.category + '  |  ' + line.qty, ML + 5, y + 6.5);

  // Amount
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(17, 17, 17);
  doc.text(ngn(line.amount), pw - MR - 5, y + 2, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(110, 110, 110);
  doc.text(ngn(line.amount) + ' total', pw - MR - 5, y + 6.5, { align: 'right' });

  y += 13;

  // Row divider
  doc.setDrawColor(238, 235, 230);
  doc.setLineWidth(0.3);
  doc.line(ML, y - 2, pw - MR, y - 2);
});

// Total row — ensure it fits
if (y + 14 > ph - 30) { doc.addPage(); y = 24; }
y += 2;
doc.setFont('helvetica', 'normal');
doc.setFontSize(8);
doc.setTextColor(110, 110, 110);
doc.text(LINES.length + ' items', ML + 5, y);

doc.setFont('helvetica', 'bold');
doc.setFontSize(10);
doc.setTextColor(17, 17, 17);
doc.text('Total:', pw - MR - 60, y);

doc.setFontSize(13);
doc.setTextColor(176, 126, 16);
doc.text(ngn(TOTAL), pw - MR - 5, y, { align: 'right' });

y += 14;

// ════════════════════════════════════════════════════════════════════════════
// SHIPPING ADDRESS + PAYMENT METHOD  (side by side)
// ════════════════════════════════════════════════════════════════════════════
if (y + 42 > ph - 32) { doc.addPage(); y = 24; }

const halfCW  = (CW - 8) / 2;
const boxH    = 42;

// — Shipping Address —
doc.setFillColor(...cardBg);
doc.roundedRect(ML, y, halfCW, boxH, 2, 2, 'F');
doc.setDrawColor(...cardBdr);
doc.roundedRect(ML, y, halfCW, boxH, 2, 2, 'S');

doc.setFont('helvetica', 'bold');
doc.setFontSize(7.5);
doc.setTextColor(110, 110, 110);
doc.text('Shipping Address', ML + 6, y + 7);

doc.setFont('helvetica', 'bold');
doc.setFontSize(9);
doc.setTextColor(17, 17, 17);
doc.text(CLIENT.name, ML + 6, y + 14);

doc.setFont('helvetica', 'normal');
doc.setFontSize(8);
doc.setTextColor(80, 80, 80);     // explicitly set dark grey — not gold
doc.text(CLIENT.address, ML + 6, y + 20);
doc.text(CLIENT.state, ML + 6, y + 25);
doc.text('Nigeria', ML + 6, y + 30);
doc.text(CLIENT.phone, ML + 6, y + 35);

// — Payment Method —
const payX = ML + halfCW + 8;

doc.setFillColor(...cardBg);
doc.roundedRect(payX, y, halfCW, boxH, 2, 2, 'F');
doc.setDrawColor(...cardBdr);
doc.roundedRect(payX, y, halfCW, boxH, 2, 2, 'S');

doc.setFont('helvetica', 'bold');
doc.setFontSize(7.5);
doc.setTextColor(110, 110, 110);
doc.text('Payment Method', payX + 6, y + 7);

doc.setFont('helvetica', 'bold');
doc.setFontSize(9);
doc.setTextColor(17, 17, 17);
doc.text('Bank Transfer', payX + 6, y + 14);

doc.setFont('helvetica', 'normal');
doc.setFontSize(8);
doc.setTextColor(80, 80, 80);
doc.text('Via OPay Digital Services', payX + 6, y + 20);
doc.text('Ref: OPY20241120CEANOH', payX + 6, y + 25);
doc.text('Total: ' + ngn(TOTAL), payX + 6, y + 30);

doc.setFont('helvetica', 'bold');
doc.setFontSize(8.5);
doc.setTextColor(16, 120, 50);    // green
doc.text('FULLY PAID', payX + 6, y + 37);

y += boxH + 10;

// ════════════════════════════════════════════════════════════════════════════
// NEED HELP footer
// ════════════════════════════════════════════════════════════════════════════
if (y + 26 > ph - 22) { doc.addPage(); y = 24; }

doc.setFillColor(...cardBg);
doc.roundedRect(ML, y, CW, 22, 2, 2, 'F');
doc.setDrawColor(...cardBdr);
doc.roundedRect(ML, y, CW, 22, 2, 2, 'S');

doc.setFont('helvetica', 'bold');
doc.setFontSize(9);
doc.setTextColor(17, 17, 17);
doc.text('Need Help With Your Order?', pw / 2, y + 8, { align: 'center' });

doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
doc.setTextColor(100, 100, 100);
doc.text('Our support team is here to help you with any questions.', pw / 2, y + 13, { align: 'center' });

doc.setFont('helvetica', 'bold');
doc.setFontSize(7.5);
doc.setTextColor(201, 162, 39);
doc.text('Contact Support: 0810 013 0714  |  WhatsApp: wa.me/2348100130714', pw / 2, y + 18.5, { align: 'center' });

y += 30;

// ════════════════════════════════════════════════════════════════════════════
// PAGE FOOTER SEAL
// ════════════════════════════════════════════════════════════════════════════
const sealY = ph - 13;

if (logoData) {
  try { doc.addImage(logoData, 'PNG', pw / 2 - 5, sealY - 20, 10, 10); } catch (_) {}
}

doc.setFont('helvetica', 'bold');
doc.setFontSize(7);
doc.setTextColor(201, 162, 39);
doc.text('BUYSMART PROCUREMENT LIMITED', pw / 2, sealY - 2.5, { align: 'center' });

doc.setFont('helvetica', 'normal');
doc.setFontSize(6.5);
doc.setTextColor(140, 140, 140);
doc.text('OFFICIAL MANAGEMENT SEAL  |  RC REGISTERED  |  LAGOS, NIGERIA', pw / 2, sealY + 1.5, { align: 'center' });

// ─── Save ─────────────────────────────────────────────────────────────────────
const filename = 'Chinenye-Esther-Anoh-Tracking-BSP-NG-CEA47-v4.pdf';
const outPath  = join(ROOT, filename);
writeFileSync(outPath, Buffer.from(doc.output('arraybuffer')));
console.log('\n  PDF saved to:\n   ' + outPath + '\n');
