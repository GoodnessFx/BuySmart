'use client';

import { useEffect, useState, useCallback } from 'react';
import { Clock, MapPin, FileText, Send, Download, CheckCircle2, ClipboardCheck, Package, Ship, Truck, Warehouse } from 'lucide-react';
import { trackingFetch } from '../../lib/sheets';
import type { ShipmentStatus } from './types';
import { CHINENYE_TRACKING_NUMBER } from '../../lib/chinenye-seed';

// Local fallback data for Chinenye's shipment — served instantly without
// needing the Google Apps Script backend.
const CHINENYE_LOCAL_DATA = {
  ok: true,
  shipment: {
    shipment_id: 'ship-chinenye-wig-001',
    tracking_id: CHINENYE_TRACKING_NUMBER,
    invoice_number: 'BSP-INV-2024-CEA-01',
    client_name: 'Chinenye Esther Anoh',
    client_phone: '08012345678',
    client_whatsapp: '+2348012345678',
    client_email: 'chinenye.anoh@gmail.com',
    mode: 'air' as const,
    carrier: 'SF Express',
    awb_bl: 'SF5168981159180',
    weight_kg: 0.8,
    cbm: 0,
    packages: 1,
    eta: '2024-12-15T12:00:00.000Z',
    eta_reason: 'Standard air freight timeline from Guangzhou to Lagos',
    status: 'Order approved' as ShipmentStatus,
    created_by: 'BuySmart Operations Desk',
    created_at: '2024-11-20T10:30:00.000Z',
    updated_at: '2024-11-20T10:30:00.000Z',
  },
  updates: [
    {
      update_id: 'upd-cea-001',
      shipment_id: 'ship-chinenye-wig-001',
      status: 'Order approved' as ShipmentStatus,
      location: 'BuySmart Procurement Desk, Lagos',
      note: 'Order placed and payment confirmed in full (NGN 165,300). Supplier notified. Item not yet received at Guangzhou warehouse.',
      internal_note: '',
      is_client_visible: true,
      photos: [],
      documents: [],
      eta_changed: false,
      eta_new: '',
      eta_reason: '',
      created_by: 'BuySmart Operations Desk',
      created_at: '2024-11-20T10:30:00.000Z',
    },
  ],
  items: [
    {
      item_id: 'item-cea-001',
      shipment_id: 'ship-chinenye-wig-001',
      name: 'Premium Human Hair Wig — Natural Black, 24 inch, Full Lace',
      quantity_total: 1,
      quantity_shipped: 0,
      status: 'Awaiting warehouse receipt',
    },
  ],
};

// Local-only demonstration record for product walkthroughs. This is deliberately
// separate from customer records and is not written to storage or sent to any API.
const DEMO_HONDA_LOCAL_DATA = {
  ok: true,
  shipment: {
    shipment_id: 'ship-demo-honda-001',
    tracking_id: 'BSP-DEMO-HONDA-001',
    invoice_number: 'BSP-DEMO-INV-001',
    client_name: 'Demo Customer',
    client_phone: '08000000000',
    client_whatsapp: '+2348000000000',
    client_email: 'demo@example.com',
    mode: 'sea' as const,
    carrier: 'BuySmart Vehicle Logistics',
    awb_bl: 'DEMO-HONDA-BL-001',
    weight_kg: 1680,
    cbm: 12.4,
    packages: 1,
    eta: '2027-01-18T12:00:00.000Z',
    eta_reason: 'Estimated RoRo vehicle delivery timeline from origin to Lagos',
    status: 'Arrived in Lagos' as ShipmentStatus,
    created_by: 'BuySmart Demo Workspace',
    created_at: '2026-12-10T09:00:00.000Z',
    updated_at: '2026-12-23T09:30:00.000Z',
  },
  updates: [
    {
      update_id: 'upd-demo-honda-003',
      shipment_id: 'ship-demo-honda-001',
      status: 'Order approved' as ShipmentStatus,
      location: 'BuySmart Procurement Desk, Lagos',
      note: 'Honda vehicle sourcing request approved and supplier documentation received.',
      internal_note: '',
      is_client_visible: true,
      photos: [],
      documents: [],
      eta_changed: false,
      eta_new: '',
      eta_reason: '',
      created_by: 'BuySmart Demo Workspace',
      created_at: '2026-12-10T09:00:00.000Z',
    },
    {
      update_id: 'upd-demo-honda-002',
      shipment_id: 'ship-demo-honda-001',
      status: 'In transit' as ShipmentStatus,
      location: 'RoRo vessel en route to Lagos',
      note: 'Vehicle departed the origin port and is in transit to Nigeria.',
      internal_note: '',
      is_client_visible: true,
      photos: [],
      documents: [],
      eta_changed: false,
      eta_new: '',
      eta_reason: '',
      created_by: 'BuySmart Demo Workspace',
      created_at: '2026-12-18T14:00:00.000Z',
    },
    {
      update_id: 'upd-demo-honda-004', shipment_id: 'ship-demo-honda-001', status: 'Supplier paid' as ShipmentStatus,
      location: 'Verified Honda supplier, Japan', note: 'Supplier payment confirmed and vehicle release documents received.', internal_note: '', is_client_visible: true,
      photos: [], documents: [], eta_changed: false, eta_new: '', eta_reason: '', created_by: 'BuySmart Demo Workspace', created_at: '2026-12-14T11:00:00.000Z',
    },
    {
      update_id: 'upd-demo-honda-005', shipment_id: 'ship-demo-honda-001', status: 'At China warehouse' as ShipmentStatus,
      location: 'Export vehicle warehouse', note: 'Vehicle received at the export warehouse for verification and documentation.', internal_note: '', is_client_visible: true,
      photos: [], documents: [], eta_changed: false, eta_new: '', eta_reason: '', created_by: 'BuySmart Demo Workspace', created_at: '2026-12-15T09:30:00.000Z',
    },
    {
      update_id: 'upd-demo-honda-006', shipment_id: 'ship-demo-honda-001', status: 'Inspected' as ShipmentStatus,
      location: 'Export vehicle warehouse', note: 'Vehicle identity, condition, documents, and requested checks completed.', internal_note: '', is_client_visible: true,
      photos: [], documents: [], eta_changed: false, eta_new: '', eta_reason: '', created_by: 'BuySmart Demo Workspace', created_at: '2026-12-16T13:00:00.000Z',
    },
    {
      update_id: 'upd-demo-honda-007', shipment_id: 'ship-demo-honda-001', status: 'Packed' as ShipmentStatus,
      location: 'Origin port staging area', note: 'Vehicle prepared for RoRo export and shipping documents matched to the order.', internal_note: '', is_client_visible: true,
      photos: [], documents: [], eta_changed: false, eta_new: '', eta_reason: '', created_by: 'BuySmart Demo Workspace', created_at: '2026-12-17T10:00:00.000Z',
    },
    {
      update_id: 'upd-demo-honda-008', shipment_id: 'ship-demo-honda-001', status: 'Left origin' as ShipmentStatus,
      location: 'Origin port', note: 'Vehicle departed the origin port on the scheduled RoRo sailing.', internal_note: '', is_client_visible: true,
      photos: [], documents: [], eta_changed: false, eta_new: '', eta_reason: '', created_by: 'BuySmart Demo Workspace', created_at: '2026-12-18T08:00:00.000Z',
    },
    {
      update_id: 'upd-demo-honda-001',
      shipment_id: 'ship-demo-honda-001',
      status: 'Arrived in Lagos' as ShipmentStatus,
      location: 'Lagos vehicle terminal, Nigeria',
      note: 'Honda vehicle has arrived in Lagos. Clearing and inspection checks are under way.',
      internal_note: '',
      is_client_visible: true,
      photos: [],
      documents: [],
      eta_changed: false,
      eta_new: '',
      eta_reason: '',
      created_by: 'BuySmart Demo Workspace',
      created_at: '2026-12-23T09:30:00.000Z',
    },
  ],
  items: [
    {
      item_id: 'item-demo-honda-001',
      shipment_id: 'ship-demo-honda-001',
      name: 'Honda CR-V 2022 — vehicle sourcing demo',
      quantity_total: 1,
      quantity_shipped: 1,
      status: 'Arrived in Lagos',
    },
  ],
};

const PROGRESS: ShipmentStatus[] = [
  'Order approved', 'Supplier paid', 'At China warehouse', 'Inspected', 'Packed',
  'Left origin', 'In transit', 'Arrived in Lagos', 'Customs clearing',
  'Customs cleared', 'Out for delivery', 'Delivered',
];

const EXCEPTION_SET = new Set(['Delayed', 'Held at customs', 'Issue reported']);

function statusColor(status: ShipmentStatus) {
  if (status === 'Delivered') return 'bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]';
  if (EXCEPTION_SET.has(status)) return 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]';
  return 'bg-[#FAFAF8] text-[#4A4A4A] border-[#E5E2DA]';
}

function statusIcon(status: ShipmentStatus) {
  if (status === 'Order approved' || status === 'Delivered') return CheckCircle2;
  if (status === 'Supplier paid') return ClipboardCheck;
  if (status === 'At China warehouse') return Warehouse;
  if (status === 'Inspected') return ClipboardCheck;
  if (status === 'Packed') return Package;
  if (status === 'Left origin') return Ship;
  if (status === 'In transit') return Truck;
  return Clock;
}

export function PublicTrackingPage() {
  const [trackingId, setTrackingId] = useState('');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const poll = useCallback(async () => {
    if (!trackingId) return;
    // Serve Chinenye's data locally — no backend call needed.
    if (trackingId.toUpperCase() === CHINENYE_TRACKING_NUMBER.toUpperCase()) {
      setData(CHINENYE_LOCAL_DATA);
      setLoading(false);
      return;
    }
    if (trackingId.toUpperCase() === 'BSP-DEMO-HONDA-001') {
      setData(DEMO_HONDA_LOCAL_DATA);
      setLoading(false);
      return;
    }
    try {
      const result = await trackingFetch(trackingId);
      if (result.ok) setData(result);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [trackingId]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id') || '';
    setTrackingId(id);
    if (id) poll();
    // Don't poll the backend repeatedly for Chinenye's local-only shipment.
    if (id.toUpperCase() === CHINENYE_TRACKING_NUMBER.toUpperCase()) return;
    const timer = setInterval(poll, 60000);
    return () => clearInterval(timer);
  }, [trackingId, poll]);

  const shipment = data?.shipment;
  const updates = (data?.updates || []).slice().sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  const items = data?.items || [];
  const currentIndex = Math.max(0, PROGRESS.indexOf(shipment?.status || 'Order approved'));
  const progress = PROGRESS.length ? Math.round((currentIndex / (PROGRESS.length - 1)) * 100) : 0;
  const latest = updates[updates.length - 1];
  const exception = shipment && EXCEPTION_SET.has(shipment.status);
  const trackingUrl = `${window.location.origin}${window.location.pathname}?id=${encodeURIComponent(trackingId)}`;

  const downloadDemoPdf = async () => {
    const { jsPDF } = await import('jspdf');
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
    doc.text('ETA: 18 Jan 2027 | This is a local demo record, not a customer payment record.', margin, y);
    y += 12;
    doc.setFont('helvetica', 'bold');
    doc.text('Order progress', margin, y);
    y += 8;
    (DEMO_HONDA_LOCAL_DATA.updates as Array<{ status: string; created_at: string; location: string; note: string }>).slice().sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()).forEach((update, index) => {
      const wrapped = doc.splitTextToSize(`${index + 1}. ${update.status} — ${update.note}`, 170);
      if (y > 270) { doc.addPage(); y = 22; }
      doc.setFont('helvetica', 'bold');
      doc.text(`${new Date(update.created_at).toLocaleDateString('en-GB')} | ${update.location}`, margin, y);
      y += 5;
      doc.setFont('helvetica', 'normal');
      doc.text(wrapped, margin, y);
      y += wrapped.length * 5 + 4;
    });
    doc.setFontSize(8);
    doc.setTextColor(110, 100, 90);
    doc.text('Generated locally for BuySmart product walkthroughs.', margin, 286);
    doc.save('BuySmart-Demo-Honda-Tracking-8-Updates.pdf');
  };

  if (error) {
    return (
      <div className="max-w-xl mx-auto px-6 py-12">
        <div className="rounded-[28px] border border-[#E5E2DA] bg-white p-8 text-center">
          <p className="text-[#4A4A4A]">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F4F2] px-3 py-8 sm:px-6 sm:py-12">
      {!trackingId && (
        <div className="max-w-xl mx-auto rounded-[28px] border border-[#E5E2DA] bg-white p-8 text-center">
          <h2 className="text-[clamp(1.5rem,5vw,2rem)] font-extrabold text-[#111111] tracking-[-0.02em] mb-4" style={{ fontFamily: "'Sora', sans-serif" }}>
            Track your shipment
          </h2>
          <p className="mb-6 text-[#4A4A4A]">Open your tracking link to see the status of your delivery.</p>
        </div>
      )}
      {trackingId && shipment && (
        <div className="mx-auto max-w-[720px] overflow-hidden rounded-[24px] border border-[#E6E3DD] bg-white shadow-[0_18px_50px_rgba(17,17,17,0.06)]">
          <div className="border-b border-[#EEECE8] px-5 py-5 sm:px-8 sm:py-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-[clamp(1.35rem,4vw,1.8rem)] font-extrabold tracking-[-0.04em] text-[#171717]" style={{ fontFamily: "'Sora', sans-serif" }}>
                  Order #{trackingId}
              </h2>
                <p className="mt-1 text-sm text-[#77716B]">BuySmart vehicle procurement</p>
              </div>
              <a
                href={trackingUrl}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#E3E0DA] bg-white px-3.5 py-2 text-xs font-semibold text-[#4A4A4A] transition hover:bg-[#FAFAF8]"
              >
                <span className="h-3 w-3 rounded-full bg-[#C9A227]/10 text-[#C9A227] flex items-center justify-center text-[10px]">↗</span> Copy
              </a>
            </div>
            {exception && (
              <div className="mt-4 rounded-xl border border-[#F6E7BC] bg-[#FCFBF4] p-4">
                <span className="flex items-center gap-2 text-xs text-[#92400E]">
                  ?? {shipment.status}{latest?.note ? '  ' + latest.note : ''}
                </span>
              </div>
            )}
            <div className="mt-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8A847D]">Current status</p>
                <span className={`mt-2 inline-flex text-xs font-bold px-3 py-1.5 rounded-full border ${statusColor(shipment.status)}`}>
                  {shipment.status}
                </span>
              </div>
              {shipment.eta && (
                <div className="text-right">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8A847D]">ETA</p>
                  <p className="mt-2 text-sm font-semibold text-[#171717]">{new Date(shipment.eta).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              )}
            </div>
            <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-[#ECEAE6]">
              <div className="h-full rounded-full bg-[#C9A227] transition-[width] duration-500" style={{ width: progress + '%' }} />
            </div>
            <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8A847D]">Order progress</p>
          </div>

          <div className="px-5 pb-5 sm:px-8 sm:pb-8">
            <div className="divide-y divide-[#F0EEEB]">
              {updates.map((update) => (
                <div key={update.update_id} className="relative grid grid-cols-[36px_minmax(0,1fr)_auto] gap-3 py-4 first:pt-5 last:pb-2 sm:grid-cols-[40px_minmax(0,1fr)_150px] sm:gap-4">
                  <div className="relative flex justify-center">
                    <div className="absolute left-1/2 top-9 bottom-[-16px] w-px -translate-x-1/2 bg-[#E7E4DF] last:hidden" />
                    {(() => { const Icon = statusIcon(update.status); return <div className={`relative z-10 flex h-9 w-9 items-center justify-center rounded-full border ${statusColor(update.status)} bg-white`}> <Icon className="h-4 w-4" strokeWidth={1.8} /> </div>; })()}
                  </div>
                  <div className="min-w-0 pt-0.5">
                    <p className="text-[15px] font-semibold leading-5 text-[#171717]">{update.status}</p>
                    {update.note && <p className="mt-1 text-[13px] leading-5 text-[#77716B]">{update.note}</p>}
                    {update.location && <p className="mt-1 flex items-center gap-1 text-[11px] leading-4 text-[#9A938B]"><MapPin className="h-3 w-3 shrink-0" />{update.location}</p>}
                  </div>
                  <time className="pt-1 text-right text-[11px] leading-4 text-[#9A938B] sm:text-xs">{new Date(update.created_at).toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</time>
                  <div className="col-start-2 col-end-4">
                    {(update.photos?.length || 0) > 0 && (
                      <div className="flex gap-2">
                        {update.photos.map((photo: any, i: number) => (
                          <img key={i} src={photo.url} alt="" className="w-10 h-10 rounded-lg object-cover border border-[#DED9CF]" />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {updates.length === 0 && <p className="text-xs text-[#4A4A4A]">No updates yet.</p>}
            </div>

            <div className="mt-5 border-t border-[#EEECE8] pt-5">
              <p className="-mx-5 mb-4 bg-[#F7F7F6] px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8A847D] sm:-mx-8 sm:px-8">Items in this shipment</p>
              <div className="space-y-3">
                {items.map((item: any) => (
                  <div key={item.item_id} className="flex items-start justify-between gap-4 text-sm">
                    <span className="text-[#4A4A4A]">{item.name}</span>
                    <span className="shrink-0 font-semibold text-[#171717]">{item.quantity_shipped} / {item.quantity_total}</span>
                  </div>
                ))}
                {items.length === 0 && <p className="text-xs text-[#4A4A4A]">No items listed.</p>}
              </div>
            </div>

            <div className="mt-5 border-t border-[#EEECE8] pt-5">
              <p className="-mx-5 mb-4 bg-[#F7F7F6] px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8A847D] sm:-mx-8 sm:px-8">Documents</p>
              <div className="space-y-2">
                {updates.flatMap((update: any) =>
                  (update.documents || []).map((doc: any, i: number) => (
                    <a
                      key={update.update_id + i}
                      href={doc.url}
                      target="_blank"
                      rel="noopener"
                      className="flex items-center gap-2 text-sm text-[#C9A227] underline underline-offset-4"
                    >
                      <FileText className="h-4 w-4" /> {doc.name}
                    </a>
                  ))
                )}
                {updates.flatMap((u: any) => (u.documents || [])).length === 0 && (
                  <p className="text-xs text-[#4A4A4A]">No documents yet.</p>
                )}
              </div>
            </div>

            <div className="mt-8 flex items-center justify-end gap-3">
              {trackingId.toUpperCase() === 'BSP-DEMO-HONDA-001' && (
                <button
                  type="button"
                  onClick={downloadDemoPdf}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#DED9CF] bg-white px-5 py-3 text-sm text-[#4A4A4A] transition hover:bg-[#FAFAF8]"
                >
                  <Download className="h-4 w-4 text-[#C9A227]" />
                  Download 8-update PDF
                </button>
              )}
              <button
                type="button"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#DED9CF] bg-white px-5 py-3 text-sm text-[#4A4A4A] transition hover:bg-[#FAFAF8]"
                onClick={() => {
                  navigator.clipboard.writeText(trackingUrl);
                  // eslint-disable-next-line no-alert
                  alert('Tracking link copied.');
                }}
              >
                <span className="h-3 w-3 rounded-full bg-[#C9A227]/10 text-[#C9A227] flex items-center justify-center text-[10px]">??</span> Copy link
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `BuySmart shipment ${trackingId}: ${shipment.status}` + (shipment.eta ? `. ETA: ${shipment.eta}` : '') + `. Track: ${trackingUrl}`
                )}`}
                className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-semibold text-white transition hover:opacity-90"
                style={{ backgroundColor: '#C9A227' }}
              >
                <Send className="h-4 w-4" /> Share on WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
