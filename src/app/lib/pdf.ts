/**
 * BuySmart Official PDF Generator for Invoices and Receipts
 * Includes high-resolution BuySmart Logo, diagonal watermarks, and CAC executive stamp.
 */

import { jsPDF } from 'jspdf';
import {
  type InvoiceRecord,
  type ReceiptRecord,
  type LineType,
} from './auth';
import { COMPANY_BANK_ACCOUNTS, PRIMARY_BANK_ACCOUNT } from './bank';
import { ONLINE_PAYMENTS_UNDER_MAINTENANCE, ONLINE_PAYMENT_MAINTENANCE_MESSAGE } from './paystack';

const LINE_LABELS: Record<LineType, string> = {
  goods: 'Goods Purchase',
  freight: 'Air / Sea Freight',
  customs: 'Customs & Port Terminal Clearing',
  packing: 'Packing & Protective Crating Fee',
  service: 'Procurement & Inspection Agency Fee',
  exchange: 'Exchange Conversion Charges',
  adjustment: 'Supplier Difference Adjustment',
};

/**
 * jsPDF's built-in Helvetica has no Naira glyph (it prints a broken bar), so PDFs
 * always spell the currency as "NGN" followed by a grouped amount.
 */
function pdfMoney(amount: number): string {
  const value = Number.isFinite(amount) ? amount : 0;
  return 'NGN ' + value.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Cache loaded logo to avoid multiple canvas conversions
let cachedLogoBase64: string | null = null;

export async function getBuySmartLogoBase64(): Promise<string> {
  if (cachedLogoBase64) return cachedLogoBase64;

  return new Promise((resolve) => {
    try {
      if (typeof window === 'undefined') {
        resolve('');
        return;
      }
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 240;
          canvas.height = 240;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, 240, 240);
            const dataUrl = canvas.toDataURL('image/png');
            cachedLogoBase64 = dataUrl;
            resolve(dataUrl);
          } else {
            resolve('');
          }
        } catch {
          resolve('');
        }
      };
      img.onerror = () => resolve('');
      img.src = '/brand/logo.png';
    } catch {
      resolve('');
    }
  });
}

export type InvoicePDFOptions = {
  /** Preloaded logo data for non-browser invoice generation. */
  logoData?: string;
};

/**
 * Build the official BuySmart invoice without triggering a browser download.
 * Browser callers and server-side tooling share the same layout.
 */
export async function createInvoicePDF(
  inv: InvoiceRecord,
  options: InvoicePDFOptions = {}
): Promise<jsPDF> {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // 1. Top Gold Brand Accent Bar
  doc.setFillColor(201, 162, 39);
  doc.rect(0, 0, pageWidth, 5, 'F');

  // 2. Large Balanced Diagonal Watermark
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(32);
  doc.setTextColor(244, 241, 234);
  doc.text('BUYSMART PROCUREMENT LIMITED', pageWidth / 2, 142, {
    align: 'center',
    angle: 32,
  });
  doc.setFontSize(22);
  doc.setTextColor(240, 237, 230);
  doc.text(
    inv.status === 'Paid' ? 'PAID & CONFIRMED • OFFICIAL SETTLEMENT' : 'AUTHENTIC COMMERCIAL INVOICE',
    pageWidth / 2,
    156,
    { align: 'center', angle: 32 }
  );

  // 3. Load & Render BuySmart Logo in Header with Balanced Proportions
  const logoData = options.logoData ?? (await getBuySmartLogoBase64());
  let textStartX = 20;

  if (logoData) {
    try {
      // Embed official BuySmart Logo (22mm x 22mm)
      doc.addImage(logoData, 'PNG', 20, 11, 22, 22);
      textStartX = 46;
    } catch {}
  }

  // Company Corporate Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(17, 17, 17);
  doc.text('BUYSMART', textStartX, 17);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(201, 162, 39);
  doc.text('PROCUREMENT LIMITED', textStartX, 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(80, 80, 80);
  doc.text('RC Registered • Corporate Affairs Commission Nigeria', textStartX, 26.5);
  doc.text('6 Bassey Street, Egbeda, Lagos 100276, Nigeria', textStartX, 30.5);
  doc.text('Phone: 0810 013 0714 | Email: buysmartprocurementlimited@gmail.com', textStartX, 34.5);

  // Invoice Big Heading & Meta
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(17, 17, 17);
  doc.text('INVOICE', pageWidth - 20, 22, { align: 'right' });

  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text(`Invoice No: ${inv.invoiceNumber}`, pageWidth - 20, 28, { align: 'right' });
  doc.text(`Date: ${inv.createdAt}`, pageWidth - 20, 33, { align: 'right' });
  doc.text(`Due Date: ${inv.dueDate}`, pageWidth - 20, 38, { align: 'right' });

  // Status Badge in PDF
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  if (inv.status === 'Paid') {
    doc.setTextColor(16, 120, 50);
  } else if (inv.status === 'Unpaid') {
    doc.setTextColor(220, 100, 30);
  } else {
    doc.setTextColor(30, 100, 200);
  }
  doc.text(`Status: ${inv.status.toUpperCase()}`, pageWidth - 20, 44, { align: 'right' });

  // Horizontal Separator Line
  doc.setDrawColor(220, 220, 220);
  doc.line(20, 48, pageWidth - 20, 48);

  // Client Details Box (Bill To)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(201, 162, 39);
  doc.text('INVOICE TO (CLIENT):', 20, 56);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(17, 17, 17);
  doc.text(inv.clientName, 20, 62);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(80, 80, 80);
  doc.text(`Phone: ${inv.clientPhone} ${inv.clientWhatsApp ? ' | WhatsApp: ' + inv.clientWhatsApp : ''}`, 20, 67);
  if (inv.clientEmail) doc.text(`Email: ${inv.clientEmail}`, 20, 71);
  if (inv.clientAddress) doc.text(`Address: ${inv.clientAddress}`, 20, 75);

  // Itemized Lines Table Header
  let y = 82;
  doc.setFillColor(245, 244, 240);
  doc.rect(20, y, pageWidth - 40, 8, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(17, 17, 17);
  doc.text('Item Description', 25, y + 5.5);
  doc.text('Category', 108, y + 5.5);
  doc.text('Qty/Wt', 156, y + 5.5, { align: 'right' });
  doc.text('Amount (NGN)', pageWidth - 25, y + 5.5, { align: 'right' });

  y += 12;
  doc.setFont('helvetica', 'normal');

  inv.lines.forEach((line) => {
    const descriptionLines = doc.splitTextToSize(line.description || 'Service Line', 76) as string[];
    const categoryLines = doc.splitTextToSize(LINE_LABELS[line.type] || line.type, 34) as string[];
    const rowHeight = Math.max(9, Math.max(descriptionLines.length, categoryLines.length) * 4 + 4);

    if (y + rowHeight > pageHeight - 105) {
      doc.addPage();
      y = 30;
      doc.setFillColor(245, 244, 240);
      doc.rect(20, y, pageWidth - 40, 8, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(17, 17, 17);
      doc.text('Item Description', 25, y + 5.5);
      doc.text('Category', 108, y + 5.5);
      doc.text('Qty/Wt', 156, y + 5.5, { align: 'right' });
      doc.text('Amount (NGN)', pageWidth - 25, y + 5.5, { align: 'right' });
      y += 12;
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(17, 17, 17);
    descriptionLines.forEach((text, index) => doc.text(text, 25, y + index * 4));

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 100, 100);
    categoryLines.forEach((text, index) => doc.text(text, 108, y + index * 4));

    const qtyText = line.weight ? `${line.weight} kg` : `${line.quantity || 1} unit`;
    doc.text(qtyText, 156, y, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(17, 17, 17);
    doc.text(pdfMoney(line.amount), pageWidth - 25, y, { align: 'right' });

    y += rowHeight;
    doc.setDrawColor(240, 240, 240);
    doc.line(20, y - 2, pageWidth - 20, y - 2);
  });

  // Totals Block — every row is bold and readable
  y += 6;
  const totalsLabelX = pageWidth - 100;
  const totalsValueX = pageWidth - 24;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(70, 70, 70);
  doc.text('Subtotal:', totalsLabelX, y);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(17, 17, 17);
  doc.text(pdfMoney(inv.subtotal), totalsValueX, y, { align: 'right' });

  if (inv.previousBalance > 0) {
    y += 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(70, 70, 70);
    doc.text('Previous Balance:', totalsLabelX, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(17, 17, 17);
    doc.text(pdfMoney(inv.previousBalance), totalsValueX, y, { align: 'right' });
  }

  if (inv.discount > 0) {
    y += 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(70, 70, 70);
    doc.text('Discount Applied:', totalsLabelX, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(17, 17, 17);
    doc.text('- ' + pdfMoney(inv.discount), totalsValueX, y, { align: 'right' });
  }

  const amountPaid = Number(inv.amountPaid) || 0;
  const outstandingBalance = Math.max(0, inv.total - amountPaid);

  if (amountPaid > 0 && outstandingBalance > 0) {
    y += 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(70, 70, 70);
    doc.text('Amount Paid:', totalsLabelX, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(17, 17, 17);
    doc.text(pdfMoney(amountPaid), totalsValueX, y, { align: 'right' });
  }

  // Total container is measured from the real text width so the amount can never
  // spill outside its border, whatever the figure is.
  y += 9;
  const totalLabel =
    outstandingBalance <= 0
      ? 'TOTAL SETTLED:'
      : amountPaid > 0
        ? 'BALANCE DUE:'
        : 'TOTAL DUE:';
  const totalAmount = pdfMoney(outstandingBalance > 0 ? outstandingBalance : inv.total);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  const labelWidth = doc.getTextWidth(totalLabel);
  doc.setFontSize(15);
  const amountWidth = doc.getTextWidth(totalAmount);

  const totalPadding = 7;
  const totalGap = 10;
  const totalBoxHeight = 17;
  const totalBoxWidth = Math.min(
    pageWidth - 40,
    labelWidth + totalGap + amountWidth + totalPadding * 2
  );
  const totalBoxX = pageWidth - 20 - totalBoxWidth;
  const totalBoxY = y - 5;

  doc.setFillColor(252, 250, 245);
  doc.roundedRect(totalBoxX, totalBoxY, totalBoxWidth, totalBoxHeight, 2.5, 2.5, 'F');
  doc.setDrawColor(201, 162, 39);
  doc.setLineWidth(0.7);
  doc.roundedRect(totalBoxX, totalBoxY, totalBoxWidth, totalBoxHeight, 2.5, 2.5, 'S');
  doc.setLineWidth(0.2);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(17, 17, 17);
  doc.text(totalLabel, totalBoxX + totalPadding, totalBoxY + totalBoxHeight / 2 + 2);

  doc.setFontSize(15);
  doc.setTextColor(176, 126, 16);
  doc.text(totalAmount, totalBoxX + totalBoxWidth - totalPadding, totalBoxY + totalBoxHeight / 2 + 2.4, {
    align: 'right',
  });

  // Official settlement account (large, bold, high contrast)
  const paymentStatusText =
    outstandingBalance > 0
      ? ONLINE_PAYMENTS_UNDER_MAINTENANCE
        ? ONLINE_PAYMENT_MAINTENANCE_MESSAGE
        : 'Pay the balance using the official OPay transfer account above.'
      : 'Payment confirmed in full. No further transfer is required.';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  const paymentStatusLines = doc.splitTextToSize(paymentStatusText, pageWidth - 52) as string[];
  const accountSummary = COMPANY_BANK_ACCOUNTS.map(
    (account) => `${account.shortName} • Acct: ${account.accountNumber} • ${account.accountName}`
  ).join(' | ');
  const accountLines = doc.splitTextToSize(accountSummary, pageWidth - 52) as string[];
  const accountTextOffset = 10;
  const paymentLabelOffset = accountTextOffset + accountLines.length * 4 + 3;
  const paymentTextOffset = paymentLabelOffset + 5;
  const bankBoxHeight = paymentTextOffset + (paymentStatusLines.length - 1) * 4.5 + 7;

  y = totalBoxY + totalBoxHeight + 11;
  if (y + bankBoxHeight + 24 > pageHeight - 28) {
    doc.addPage();
    y = 30;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(17, 17, 17);
    doc.text(`Invoice ${inv.invoiceNumber} — official settlement details`, 20, 18);
  }

  doc.setFillColor(250, 249, 246);
  doc.roundedRect(20, y - 6, pageWidth - 40, bankBoxHeight, 2.5, 2.5, 'F');
  doc.setDrawColor(220, 215, 200);
  doc.roundedRect(20, y - 6, pageWidth - 40, bankBoxHeight, 2.5, 2.5, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(17, 17, 17);
  doc.text('OFFICIAL OPay SETTLEMENT ACCOUNT:', 26, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(60, 60, 60);
  accountLines.forEach((line, index) => {
    doc.text(line, 26, y + accountTextOffset + index * 4);
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(17, 17, 17);
  doc.text('Payment status:', 26, y + paymentLabelOffset);
  doc.setTextColor(176, 126, 16);
  paymentStatusLines.forEach((line, index) => {
    doc.text(line, 26, y + paymentTextOffset + index * 4.5);
  });

  // Footer seal — logo centred above its caption, never overlapping the text
  const footerCenter = pageWidth / 2;
  const sealLineY = pageHeight - 15;

  if (logoData) {
    try {
      doc.addImage(logoData, 'PNG', footerCenter - 6, sealLineY - 22, 12, 12);
    } catch {}
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(201, 162, 39);
  doc.text('BUYSMART PROCUREMENT LIMITED', footerCenter, sealLineY - 3, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(120, 120, 120);
  doc.text('OFFICIAL MANAGEMENT SEAL • RC REGISTERED • LAGOS, NIGERIA', footerCenter, sealLineY + 1.5, {
    align: 'center',
  });

  return doc;
}

/** Download the official BuySmart invoice with its existing filename format. */
export async function downloadInvoicePDF(inv: InvoiceRecord): Promise<void> {
  const doc = await createInvoicePDF(inv);
  doc.save(`BuySmart-Invoice-${inv.invoiceNumber}.pdf`);
}

export type ReceiptPDFItem = {
  description: string;
  details?: string[];
  amount: number;
  quantity?: string;
  category?: string;
};

export type ReceiptPDFOptions = {
  /** Preloaded logo data for non-browser receipt generation. */
  logoData?: string;
  clientAddress?: string;
  dueDate?: string;
  status?: string;
  items?: ReceiptPDFItem[];
  subtotal?: number;
  total?: number;
  procurementFee?: number;
  previousPaymentCredit?: number;
  balanceBreakdown?: Array<{ label: string; amount: number }>;
  showSettlementAccount?: boolean;
  bankName?: string;
  accountNumber?: string;
  accountName?: string;
  accountNameAdditional?: string;
};

/** Build an official receipt without triggering a browser download. */
export async function createReceiptPDF(
  rec: ReceiptRecord,
  options: ReceiptPDFOptions = {}
): Promise<jsPDF> {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const requestedStatus = (options.status || rec.status || 'Confirmed').toUpperCase();
  const isConfirmed = requestedStatus === 'PAID' || requestedStatus.includes('CONFIRMED');
  const hasBalance = rec.balanceRemaining > 0;
  const status = isConfirmed && hasBalance ? 'PARTIAL • CONFIRMED' : requestedStatus;
  const items = (options.items || []).filter((item) => item.description.trim());
  const procurementFee = Number(options.procurementFee) || 0;
  const subtotal =
    options.subtotal ?? items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const total = options.total ?? subtotal + procurementFee;

  // Top gold brand accent and invoice-style watermark.
  doc.setFillColor(201, 162, 39);
  doc.rect(0, 0, pageWidth, 5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(32);
  doc.setTextColor(244, 241, 234);
  doc.text('BUYSMART PROCUREMENT LIMITED', pageWidth / 2, 142, {
    align: 'center',
    angle: 32,
  });
  doc.setFontSize(22);
  doc.setTextColor(240, 237, 230);
  doc.text(
    isConfirmed
      ? hasBalance
        ? 'PARTIAL PAYMENT • CONFIRMED RECEIPT'
        : 'PAID & CONFIRMED • OFFICIAL RECEIPT'
      : 'PAYMENT PENDING • OFFICIAL RECEIPT',
    pageWidth / 2,
    156,
    { align: 'center', angle: 32 }
  );

  const logoData = options.logoData ?? (await getBuySmartLogoBase64());
  let textStartX = 20;
  if (logoData) {
    try {
      doc.addImage(logoData, 'PNG', 20, 11, 22, 22);
      textStartX = 46;
    } catch {}
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(17, 17, 17);
  doc.text('BUYSMART', textStartX, 17);
  doc.setFontSize(8.5);
  doc.setTextColor(201, 162, 39);
  doc.text('PROCUREMENT LIMITED', textStartX, 22);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(80, 80, 80);
  doc.text('RC Registered • Corporate Affairs Commission Nigeria', textStartX, 26.5);
  doc.text('6 Bassey Street, Egbeda, Lagos 100276, Nigeria', textStartX, 30.5);
  doc.text('Phone: 0810 013 0714 | Email: buysmartprocurementlimited@gmail.com', textStartX, 34.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(17, 17, 17);
  doc.text('RECEIPT', pageWidth - 20, 22, { align: 'right' });

  let metaY = 28;
  const drawMeta = (text: string): void => {
    doc.text(text, pageWidth - 20, metaY, { align: 'right' });
    metaY += 5;
  };
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 100, 100);
  drawMeta(`Receipt No: ${rec.receiptNumber}`);
  drawMeta(`Date: ${rec.paymentDate}`);
  if (rec.invoiceNumber) drawMeta(`Invoice: ${rec.invoiceNumber}`);
  if (rec.referenceNumber) drawMeta(`Ref: ${rec.referenceNumber}`);
  if (options.dueDate) drawMeta(`Due date: ${options.dueDate}`);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(isConfirmed ? 16 : 190, isConfirmed ? 120 : 100, isConfirmed ? 50 : 30);
  drawMeta(`Status: ${status}`);

  doc.setDrawColor(220, 220, 220);
  doc.line(20, metaY + 1, pageWidth - 20, metaY + 1);
  let y = metaY + 9;

  const drawWrapped = (
    text: string,
    x: number,
    startY: number,
    maxWidth: number,
    lineHeight = 4.2
  ): number => {
    const lines = doc.splitTextToSize(text, maxWidth) as string[];
    lines.forEach((line, index) => doc.text(line, x, startY + index * lineHeight));
    return lines.length * lineHeight;
  };

  const addContinuationPage = (label: string): void => {
    doc.addPage();
    y = 30;
    doc.setFillColor(201, 162, 39);
    doc.rect(0, 0, pageWidth, 5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(17, 17, 17);
    doc.text(label, 20, 18);
  };

  // Client details use the same clean hierarchy as the invoice.
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(201, 162, 39);
  doc.text('RECEIVED FROM (CLIENT):', 20, y);
  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(17, 17, 17);
  const clientLines = doc.splitTextToSize(rec.clientName, pageWidth - 40) as string[];
  clientLines.forEach((line, index) => doc.text(line, 20, y + index * 4.5));
  y += Math.max(5, clientLines.length * 4.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(80, 80, 80);
  if (rec.clientPhone) {
    doc.text(`Phone: ${rec.clientPhone}`, 20, y);
    y += 5;
  }
  const clientAddress = options.clientAddress?.trim();
  if (clientAddress) {
    doc.text(`Address: ${clientAddress}`, 20, y);
    y += 5;
  }
  y += 6;

  const drawTableHeader = (): void => {
    doc.setFillColor(245, 244, 240);
    doc.rect(20, y, pageWidth - 40, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(17, 17, 17);
    doc.text('Item Description', 25, y + 5.5);
    doc.text('Category', 108, y + 5.5);
    doc.text('Qty', 156, y + 5.5, { align: 'right' });
    doc.text('Amount (NGN)', pageWidth - 25, y + 5.5, { align: 'right' });
    y += 12;
  };

  if (items.length > 0) {
    drawTableHeader();
    items.forEach((item) => {
      const rawDescription = [item.description, ...(item.details || [])];
      const descriptionRows: Array<{ text: string; title: boolean }> = [];
      rawDescription.forEach((text, index) => {
        const wrapped = doc.splitTextToSize(text, 76) as string[];
        wrapped.forEach((line) => descriptionRows.push({ text: line, title: index === 0 }));
      });
      const categoryLines = doc.splitTextToSize(item.category || 'Goods Purchase', 34) as string[];
      const rowHeight = Math.max(9, Math.max(descriptionRows.length, categoryLines.length) * 4 + 4);

      if (y + rowHeight > pageHeight - 105) {
        addContinuationPage(`Receipt ${rec.receiptNumber} — itemized payment details continued`);
        drawTableHeader();
      }

      descriptionRows.forEach((row, index) => {
        doc.setFont('helvetica', row.title ? 'bold' : 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(17, 17, 17);
        doc.text(row.text, 25, y + index * 4);
      });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 100, 100);
      categoryLines.forEach((line, index) => doc.text(line, 108, y + index * 4));
      doc.setFontSize(8.5);
      doc.setTextColor(17, 17, 17);
      doc.text(item.quantity || '', 156, y, { align: 'right' });
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.text(pdfMoney(item.amount), pageWidth - 25, y, { align: 'right' });

      y += rowHeight;
      doc.setDrawColor(240, 240, 240);
      doc.line(20, y - 2, pageWidth - 20, y - 2);
    });
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(201, 162, 39);
    doc.text('PAYMENT FOR:', 20, y);
    y += 6;
    rec.paymentFor.split(/\r?\n/).forEach((rawLine) => {
      const trimmed = rawLine.trim();
      if (!trimmed) {
        y += 1.5;
        return;
      }
      const isTitle = trimmed.startsWith('*') && trimmed.endsWith('*');
      const text = isTitle ? trimmed.slice(1, -1).trim() : trimmed;
      doc.setFont('helvetica', isTitle ? 'bold' : 'normal');
      doc.setFontSize(9);
      doc.setTextColor(17, 17, 17);
      y += drawWrapped(text, 20, y, pageWidth - 40);
    });
  }

  y += 6;
  let summaryTop = y;
  if (summaryTop + 82 > pageHeight - 34) {
    addContinuationPage(`Receipt ${rec.receiptNumber} — payment summary continued`);
    summaryTop = y;
  }

  const totalsLabelX = pageWidth - 100;
  const totalsValueX = pageWidth - 24;
  let rightY = summaryTop;
  const drawTotalRow = (
    label: string,
    value: number,
    color: [number, number, number] = [70, 70, 70],
    size = 10.5,
    rowHeight = 6
  ): void => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(size);
    doc.setTextColor(...color);
    doc.text(label, totalsLabelX, rightY);
    doc.setTextColor(17, 17, 17);
    doc.text(pdfMoney(value), totalsValueX, rightY, { align: 'right' });
    rightY += rowHeight;
  };

  const drawHighlightRow = (
    label: string,
    value: number,
    color: [number, number, number],
    height = 13
  ): void => {
    rightY += 3;
    const boxY = rightY - 5;
    const boxWidth = 104;
    const boxX = pageWidth - 20 - boxWidth;
    doc.setFillColor(252, 250, 245);
    doc.setDrawColor(201, 162, 39);
    doc.setLineWidth(0.7);
    doc.roundedRect(boxX, boxY, boxWidth, height, 2.5, 2.5, 'FD');
    doc.setLineWidth(0.2);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(70, 70, 70);
    doc.text(label, boxX + 6, boxY + height / 2 + 2);
    doc.setFontSize(14);
    doc.setTextColor(...color);
    doc.text(pdfMoney(value), boxX + boxWidth - 6, boxY + height / 2 + 2.2, { align: 'right' });
    rightY = boxY + height + 5;
  };

  if (items.length > 0 || options.subtotal !== undefined) {
    drawTotalRow('Subtotal:', subtotal, [70, 70, 70], 9, 5);
  }
  if (options.procurementFee !== undefined) {
    drawTotalRow('Procurement Fee:', procurementFee, [70, 70, 70], 9, 5);
  }
  if (items.length > 0 || options.total !== undefined) {
    drawHighlightRow('TOTAL:', total, [176, 126, 16], 11);
  }
  drawTotalRow(
    'Total received/credited:',
    rec.amountPaid + (options.previousPaymentCredit || 0),
    [16, 120, 50],
    8.5,
    4.5
  );
  options.balanceBreakdown?.forEach((entry) => {
    drawTotalRow(entry.label, entry.amount, [70, 70, 70], 8.5, 4.5);
  });
  drawHighlightRow(
    options.balanceBreakdown?.length ? 'TOTAL BALANCE REMAINING:' : 'BALANCE REMAINING:',
    rec.balanceRemaining,
    [176, 126, 16],
    11
  );

  let leftY = summaryTop;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(201, 162, 39);
  doc.text('AMOUNT IN WORDS:', 20, leftY);
  leftY += 5;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(40, 40, 40);
  leftY += drawWrapped(rec.amountInWords, 20, leftY, 78) + 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(17, 17, 17);
  doc.text(`Amount received: ${pdfMoney(rec.amountPaid)}`, 20, leftY);
  leftY += 4.5;
  if (options.previousPaymentCredit) {
    doc.text(`Previous payment/credit: ${pdfMoney(options.previousPaymentCredit)}`, 20, leftY);
    leftY += 4.5;
  }
  leftY += 2;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(201, 162, 39);
  doc.text('PAYMENT CHANNEL:', 20, leftY);
  leftY += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(17, 17, 17);
  leftY += drawWrapped(
    `${rec.paymentMethod}${rec.bankName ? ' (' + rec.bankName + ')' : ''}`,
    20,
    leftY,
    78
  ) + 7;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(201, 162, 39);
  doc.text('PAYMENT STATUS:', 20, leftY);
  leftY += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(16, 120, 50);
  leftY += drawWrapped(
    isConfirmed ? 'Payment received and confirmed.' : 'Payment pending confirmation.',
    20,
    leftY,
    78
  );

  if (options.showSettlementAccount) {
    const additionalAccountName = options.accountNameAdditional?.trim();
    const accountBlockHeight = 47;
    const accountX = 20;
    const accountY = leftY + 6;
    const balanceBoxX = pageWidth - 20 - 104;
    const accountWidth = Math.min(pageWidth / 2 - 21, balanceBoxX - accountX - 6);
    const bankName = options.bankName || PRIMARY_BANK_ACCOUNT.bankName;
    const accountNumber = options.accountNumber || PRIMARY_BANK_ACCOUNT.accountNumber;
    const accountName = options.accountName || PRIMARY_BANK_ACCOUNT.accountName;

    doc.setFillColor(250, 249, 246);
    doc.setDrawColor(220, 215, 200);
    doc.roundedRect(accountX, accountY - 5, accountWidth, accountBlockHeight, 2.5, 2.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(17, 17, 17);
    doc.text('OFFICIAL OPay SETTLEMENT ACCOUNT:', accountX + 5, accountY);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(80, 80, 80);
    doc.text(bankName, accountX + 5, accountY + 6);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(176, 126, 16);
    doc.text(accountNumber, accountX + 5, accountY + 15);
    doc.setFontSize(6.5);
    doc.setTextColor(60, 60, 60);
    doc.text(`Account name: ${accountName}`, accountX + 5, accountY + 21);
    if (additionalAccountName) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.5);
      doc.text(`Business name: ${additionalAccountName}`, accountX + 5, accountY + 26);
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(17, 17, 17);
    doc.text('Payment status:', accountX + 5, accountY + 32);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(16, 120, 50);
    const paymentStatusLines = doc.splitTextToSize(
      'Payment received and confirmed for the amount shown above.',
      accountWidth - 10
    ) as string[];
    paymentStatusLines.forEach((line, index) => {
      doc.text(line, accountX + 5, accountY + 36 + index * 3.2);
    });
    leftY = accountY + accountBlockHeight;
  }

  y = Math.max(rightY, leftY) + 6;

  // Invoice-style footer, intentionally without a management-seal line.
  const footerCenter = pageWidth / 2;
  const footerLineY = pageHeight - 15;
  if (logoData) {
    try {
      doc.addImage(logoData, 'PNG', footerCenter - 5, footerLineY - 20, 10, 10);
    } catch {}
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(201, 162, 39);
  doc.text('BUYSMART PROCUREMENT LIMITED', footerCenter, footerLineY - 3, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(120, 120, 120);
  doc.text('OFFICIAL DIGITAL RECEIPT • RC REGISTERED • LAGOS, NIGERIA', footerCenter, footerLineY + 2, {
    align: 'center',
  });

  return doc;
}

/**
 * Download Official BuySmart Receipt with Logo, Watermark & Official Stamp
 */
export async function downloadReceiptPDF(
  rec: ReceiptRecord,
  options: ReceiptPDFOptions = {}
): Promise<void> {
  const doc = await createReceiptPDF(rec, options);
  doc.save(`BuySmart-Receipt-${rec.receiptNumber}.pdf`);
}
