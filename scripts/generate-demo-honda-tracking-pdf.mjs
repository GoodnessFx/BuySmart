import { jsPDF } from 'jspdf';
import { writeFile } from 'node:fs/promises';

const updates = [
  ['10 Dec 2026', 'Order approved', 'BuySmart Procurement Desk, Lagos', 'Honda vehicle sourcing request approved and supplier documentation received.'],
  ['14 Dec 2026', 'Supplier paid', 'Verified Honda supplier, Japan', 'Supplier payment confirmed and vehicle release documents received.'],
  ['15 Dec 2026', 'At China warehouse', 'Export vehicle warehouse', 'Vehicle received at the export warehouse for verification and documentation.'],
  ['16 Dec 2026', 'Inspected', 'Export vehicle warehouse', 'Vehicle identity, condition, documents, and requested checks completed.'],
  ['17 Dec 2026', 'Packed', 'Origin port staging area', 'Vehicle prepared for RoRo export and shipping documents matched to the order.'],
  ['18 Dec 2026', 'Left origin', 'Origin port', 'Vehicle departed the origin port on the scheduled RoRo sailing.'],
  ['18 Dec 2026', 'In transit', 'RoRo vessel en route to Lagos', 'Vehicle departed the origin port and is in transit to Nigeria.'],
  ['23 Dec 2026', 'Arrived in Lagos', 'Lagos vehicle terminal, Nigeria', 'Honda vehicle has arrived in Lagos. Clearing and inspection checks are under way.'],
];

const doc = new jsPDF({ unit: 'mm', format: 'a4' });
const margin = 18;
let y = 22;
doc.setFillColor(201, 162, 39);
doc.rect(0, 0, 210, 6, 'F');
doc.setFont('helvetica', 'bold');
doc.setFontSize(18);
doc.setTextColor(17, 17, 17);
doc.text('BuySmart Procurement Limited', margin, y);
y += 9;
doc.setFontSize(12);
doc.text('DEMO ORDER TRACKING REPORT', margin, y);
y += 12;
doc.setFont('helvetica', 'normal');
doc.setFontSize(10);
doc.text('Tracking number: BSP-DEMO-HONDA-001', margin, y);
y += 6;
doc.text('Order: Honda CR-V 2022 — vehicle sourcing demo', margin, y);
y += 6;
doc.text('Current status: Arrived in Lagos', margin, y);
y += 6;
doc.text('ETA: 18 Jan 2027 | Local demo record only; not a customer payment record.', margin, y);
y += 12;
doc.setFont('helvetica', 'bold');
doc.text('Eight tracking updates', margin, y);
y += 8;

for (const [date, status, location, note] of updates) {
  if (y > 270) { doc.addPage(); y = 22; }
  doc.setFont('helvetica', 'bold');
  doc.text(`${date} | ${location}`, margin, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  const lines = doc.splitTextToSize(`${status} — ${note}`, 170);
  doc.text(lines, margin, y);
  y += lines.length * 5 + 4;
}

doc.setFontSize(8);
doc.setTextColor(110, 100, 90);
doc.text('Generated locally for BuySmart product walkthroughs.', margin, 286);
await writeFile('public/BuySmart-Demo-Honda-Tracking-8-Updates.pdf', Buffer.from(doc.output('arraybuffer')));
