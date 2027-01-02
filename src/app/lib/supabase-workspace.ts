import {
  type ClientProfile,
  type InvoiceRecord,
  type InvoiceLine,
  type ReceiptRecord,
  type ShipmentItem,
} from './auth';
import { requireSupabase, supabaseConfigured } from './supabase';

type WorkspaceData = {
  clients: ClientProfile[];
  invoices: InvoiceRecord[];
  receipts: ReceiptRecord[];
  shipments: ShipmentItem[];
};

const shipmentStatuses: ShipmentItem['status'][] = [
  'Order approved', 'Sourced in China', 'Arrived at warehouse', 'Cargo flight booked',
  'Customs clearing Lagos', 'Ready for pickup', 'Delivered',
];

function asShipmentStatus(value: string | null | undefined): ShipmentItem['status'] {
  return shipmentStatuses.includes(value as ShipmentItem['status'])
    ? value as ShipmentItem['status']
    : 'Order approved';
}

function mapClient(row: any): ClientProfile {
  return {
    id: row.id,
    name: row.name || '',
    email: row.email || '',
    phone: row.phone || '',
    whatsapp: row.whatsapp || undefined,
    address: row.address || undefined,
    city: row.city || undefined,
    state: row.state || undefined,
    clientCode: row.client_code || '',
    signupMethod: 'email',
    createdAt: row.created_at,
  };
}

function mapInvoice(row: any, items: any[]): InvoiceRecord {
  const lines: InvoiceLine[] = items.map((item) => ({
    id: item.id,
    type: (item.category || 'goods') as InvoiceLine['type'],
    description: item.description || '',
    quantity: Number(item.quantity || 1),
    rate: Number(item.rate || 0),
    amount: Number(item.amount || 0),
  }));
  return {
    id: row.id,
    invoiceNumber: row.invoice_number,
    clientId: row.client_id || '',
    clientName: row.clients?.name || '',
    clientPhone: row.clients?.phone || '',
    clientWhatsApp: row.clients?.whatsapp || '',
    clientEmail: row.clients?.email || '',
    clientAddress: row.clients?.address || '',
    currency: row.currency || 'NGN',
    exchangeRate: 1,
    exchangeRateDate: row.created_at?.slice(0, 10) || '',
    previousBalance: 0,
    discount: Number(row.discount || 0),
    terms: '',
    lines,
    subtotal: Number(row.subtotal || 0),
    total: Number(row.total || 0),
    amountPaid: Number(row.amount_paid || 0),
    status: row.status,
    paymentLink: '',
    createdAt: row.created_at,
    dueDate: row.due_date || '',
    notes: row.notes || '',
  };
}

export async function loadClientWorkspace(authUserId: string): Promise<WorkspaceData | null> {
  if (!supabaseConfigured) return null;
  const client = requireSupabase();
  const { data: clientRow, error: clientError } = await client
    .from('clients').select('*').eq('auth_user_id', authUserId).maybeSingle();
  if (clientError || !clientRow) return null;

  const { data: invoiceRows, error: invoiceError } = await client
    .from('invoices').select('*, clients(name, phone, whatsapp, email, address)')
    .eq('client_id', clientRow.id).order('created_at', { ascending: false });
  if (invoiceError) return null;

  const invoiceIds = (invoiceRows || []).map((row: any) => row.id);
  const { data: itemRows } = invoiceIds.length
    ? await client.from('invoice_items').select('*').in('invoice_id', invoiceIds)
    : { data: [] as any[] };
  const { data: receiptRows } = invoiceIds.length
    ? await client.from('receipts').select('*').in('invoice_id', invoiceIds).order('created_at', { ascending: false })
    : { data: [] as any[] };
  const { data: shipmentRows } = await client
    .from('shipments').select('*, clients(name, phone, email, client_code)')
    .eq('client_id', clientRow.id).order('updated_at', { ascending: false });

  return {
    clients: [mapClient(clientRow)],
    invoices: (invoiceRows || []).map((row: any) => mapInvoice(row, (itemRows || []).filter((item: any) => item.invoice_id === row.id))),
    receipts: (receiptRows || []).map((row: any): ReceiptRecord => ({
      id: row.id,
      receiptNumber: row.receipt_number,
      invoiceNumber: (invoiceRows || []).find((invoice: any) => invoice.id === row.invoice_id)?.invoice_number || '',
      clientName: clientRow.name || '',
      clientPhone: clientRow.phone || '',
      clientEmail: clientRow.email || '',
      paymentMethod: row.payment_method,
      referenceNumber: row.reference_number || '',
      amountPaid: Number(row.amount_paid || 0),
      amountInWords: '',
      balanceRemaining: 0,
      paymentFor: row.payment_for || '',
      paymentDate: row.payment_date,
      receivedBy: 'BuySmart Procurement Limited',
      status: row.status,
      notes: row.notes || '',
      createdAt: row.created_at,
    })),
    shipments: (shipmentRows || []).map((row: any): ShipmentItem => ({
      id: row.id,
      trackingNumber: row.tracking_number,
      clientName: clientRow.name || '',
      clientEmail: clientRow.email || '',
      clientPhone: clientRow.phone || '',
      origin: 'China',
      destination: clientRow.city || clientRow.state || 'Nigeria',
      mode: 'sea',
      status: asShipmentStatus(row.status),
      weight: 0,
      description: '',
      estimatedArrival: row.estimated_arrival || '',
      lastUpdated: row.updated_at,
      staffNotes: row.staff_notes || '',
      progressPercent: Number(row.progress_percent || 0),
      stages: [],
      currentLocation: row.current_location || '',
      assignedClientId: clientRow.id,
      assignedClientCode: clientRow.client_code || '',
    })),
  };
}

export async function loadStaffWorkspace(): Promise<WorkspaceData | null> {
  if (!supabaseConfigured) return null;
  const client = requireSupabase();
  const { data: sessionData } = await client.auth.getUser();
  if (!sessionData.user) return null;
  const { data: roleRow } = await client.from('user_roles').select('role').eq('user_id', sessionData.user.id).maybeSingle();
  if (!roleRow || !['admin', 'staff'].includes(roleRow.role)) return null;

  const [{ data: clients }, { data: invoiceRows }, { data: receiptRows }, { data: shipmentRows }] = await Promise.all([
    client.from('clients').select('*').order('created_at', { ascending: false }),
    client.from('invoices').select('*, clients(name, phone, whatsapp, email, address)').order('created_at', { ascending: false }),
    client.from('receipts').select('*').order('created_at', { ascending: false }),
    client.from('shipments').select('*, clients(name, phone, email, client_code)').order('updated_at', { ascending: false }),
  ]);
  const invoiceIds = (invoiceRows || []).map((row: any) => row.id);
  const { data: itemRows } = invoiceIds.length
    ? await client.from('invoice_items').select('*').in('invoice_id', invoiceIds)
    : { data: [] as any[] };
  const clientById = new Map((clients || []).map((row: any) => [row.id, row]));
  return {
    clients: (clients || []).map(mapClient),
    invoices: (invoiceRows || []).map((row: any) => mapInvoice(row, (itemRows || []).filter((item: any) => item.invoice_id === row.id))),
    receipts: (receiptRows || []).map((row: any): ReceiptRecord => {
      const owner = clientById.get((invoiceRows || []).find((invoice: any) => invoice.id === row.invoice_id)?.client_id);
      return {
        id: row.id, receiptNumber: row.receipt_number, invoiceNumber: (invoiceRows || []).find((invoice: any) => invoice.id === row.invoice_id)?.invoice_number || '',
        clientName: owner?.name || '', clientPhone: owner?.phone || '', clientEmail: owner?.email || '', paymentMethod: row.payment_method,
        referenceNumber: row.reference_number || '', amountPaid: Number(row.amount_paid || 0), amountInWords: '', balanceRemaining: 0,
        paymentFor: row.payment_for || '', paymentDate: row.payment_date, receivedBy: 'BuySmart Procurement Limited', status: row.status,
        notes: row.notes || '', createdAt: row.created_at,
      };
    }),
    shipments: (shipmentRows || []).map((row: any): ShipmentItem => ({
      id: row.id, trackingNumber: row.tracking_number, clientName: row.clients?.name || '', clientEmail: row.clients?.email || '',
      clientPhone: row.clients?.phone || '', origin: 'China', destination: 'Nigeria', mode: 'sea', status: asShipmentStatus(row.status),
      weight: 0, description: '', estimatedArrival: row.estimated_arrival || '', lastUpdated: row.updated_at, staffNotes: row.staff_notes || '',
      progressPercent: Number(row.progress_percent || 0), stages: [], currentLocation: row.current_location || '', assignedClientId: row.client_id || '',
      assignedClientCode: row.clients?.client_code || '',
    })),
  };
}

export async function updateRemoteClient(clientId: string, profile: Partial<ClientProfile>) {
  if (!supabaseConfigured) return;
  const client = requireSupabase();
  let targetId = clientId;
  const { data: existing } = await client.from('clients').select('id').eq('id', clientId).maybeSingle();
  if (!existing) {
    const { data: byEmail } = profile.email
      ? await client.from('clients').select('id').eq('email', profile.email.trim().toLowerCase()).maybeSingle()
      : { data: null };
    const { data: byCode } = !byEmail && profile.clientCode
      ? await client.from('clients').select('id').eq('client_code', profile.clientCode).maybeSingle()
      : { data: null };
    targetId = byEmail?.id || byCode?.id || '';
  }
  if (!targetId) return;
  await client.from('clients').update({
    name: profile.name,
    phone: profile.phone,
    whatsapp: profile.whatsapp,
    address: profile.address,
    city: profile.city,
    state: profile.state,
    updated_at: new Date().toISOString(),
  }).eq('id', targetId);
}

export async function createRemoteClient(profile: ClientProfile): Promise<ClientProfile | null> {
  if (!supabaseConfigured) return null;
  const client = requireSupabase();
  const { data, error } = await client.from('clients').insert({
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
    whatsapp: profile.whatsapp,
    address: profile.address,
    city: profile.city,
    state: profile.state,
    client_code: profile.clientCode,
  }).select('*').single();
  if (error) throw error;
  return data ? mapClient(data) : null;
}

async function resolveRemoteClientId(
  client: ReturnType<typeof requireSupabase>,
  lookup: { id?: string; code?: string; email?: string },
): Promise<string | null> {
  if (lookup.id) {
    const { data } = await client.from('clients').select('id').eq('id', lookup.id).maybeSingle();
    if (data?.id) return data.id;
  }
  if (lookup.code) {
    const { data } = await client.from('clients').select('id').eq('client_code', lookup.code).maybeSingle();
    if (data?.id) return data.id;
  }
  if (lookup.email) {
    const { data } = await client.from('clients').select('id').eq('email', lookup.email.trim().toLowerCase()).maybeSingle();
    if (data?.id) return data.id;
  }
  return null;
}

export async function upsertRemoteInvoice(record: InvoiceRecord) {
  if (!supabaseConfigured) return;
  const client = requireSupabase();
  const clientId = await resolveRemoteClientId(client, {
    id: record.clientId,
    code: (record as any).clientCode,
    email: record.clientEmail,
  });
  const { data: invoice, error } = await client.from('invoices').upsert({
    invoice_number: record.invoiceNumber,
    client_id: clientId,
    status: record.status,
    currency: record.currency || 'NGN',
    subtotal: record.subtotal,
    discount: record.discount,
    total: record.total,
    amount_paid: record.amountPaid,
    due_date: record.dueDate || null,
    notes: record.notes || null,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'invoice_number' }).select('id').single();
  if (error || !invoice) throw error || new Error('Supabase did not save the invoice.');
  await client.from('invoice_items').delete().eq('invoice_id', invoice.id);
  if (record.lines.length) {
    const { error: itemError } = await client.from('invoice_items').insert(record.lines.map((line) => ({
      invoice_id: invoice.id,
      category: line.type,
      description: line.description,
      quantity: line.quantity,
      rate: line.rate || line.amount,
      amount: line.amount,
    })));
    if (itemError) throw itemError;
  }
}

export async function deleteRemoteInvoice(invoiceNumber: string) {
  if (!supabaseConfigured) return;
  const { error } = await requireSupabase().from('invoices').delete().eq('invoice_number', invoiceNumber);
  if (error) throw error;
}

export async function upsertRemoteReceipt(record: ReceiptRecord) {
  if (!supabaseConfigured) return;
  const client = requireSupabase();
  const { data: invoice } = await client.from('invoices').select('id').eq('invoice_number', record.invoiceNumber).maybeSingle();
  const { error } = await client.from('receipts').upsert({
    invoice_id: invoice?.id || null,
    receipt_number: record.receiptNumber,
    amount_paid: record.amountPaid,
    payment_method: record.paymentMethod,
    reference_number: record.referenceNumber || null,
    payment_for: record.paymentFor || null,
    payment_date: record.paymentDate,
    status: record.status,
    notes: record.notes || null,
  }, { onConflict: 'receipt_number' });
  if (error) throw error;
}

export async function upsertRemoteShipment(record: ShipmentItem) {
  if (!supabaseConfigured) return;
  const client = requireSupabase();
  const owner = await resolveRemoteClientId(client, {
    id: record.assignedClientId,
    code: record.assignedClientCode,
    email: record.clientEmail,
  });
  const { error } = await client.from('shipments').upsert({
    client_id: owner?.id || null,
    tracking_number: record.trackingNumber,
    status: record.status,
    current_location: record.currentLocation || null,
    progress_percent: record.progressPercent,
    estimated_arrival: record.estimatedArrival || null,
    staff_notes: record.staffNotes || null,
    updated_at: new Date().toISOString(),
  }, { onConflict: 'tracking_number' });
  if (error) throw error;
}
