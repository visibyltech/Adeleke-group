import { auth } from './firebase';
import { CurrencyCode, OrgId } from '../types/domain';

async function getAuthHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) return {};
  const token = await user.getIdToken();
  return { Authorization: `Bearer ${token}` };
}

export async function uploadClientDocumentFile(
  file: File,
  orgId: OrgId
): Promise<{
  storageFileId: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
}> {
  const headers = await getAuthHeaders();
  const formData = new FormData();
  formData.append('file', file);
  formData.append('orgId', orgId);

  const response = await fetch('/api/files/upload', {
    method: 'POST',
    headers,
    body: formData,
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || 'Document upload failed.');
  }
  return payload;
}

export async function downloadClientDocumentFile(storageFileId: string, fileName: string) {
  const headers = await getAuthHeaders();
  const response = await fetch(`/api/files/${encodeURIComponent(storageFileId)}`, {
    headers,
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Download denied or file missing.' }));
    throw new Error(err.error || 'Download failed.');
  }
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
}

export async function syncStaffAccessOnServer(staffEmails: string[]): Promise<void> {
  const headers = await getAuthHeaders();
  if (!headers.Authorization) return;
  await fetch('/api/admin/staff-access', {
    method: 'POST',
    headers: {
      ...headers,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ staffEmails }),
  });
}

export async function fetchPaystackStatus(): Promise<{ configured: boolean; publicKey: string }> {
  const res = await fetch('/api/paystack/status');
  if (!res.ok) return { configured: false, publicKey: '' };
  return res.json();
}

export async function initializePaystackTransaction(params: {
  email: string;
  amount: number;
  currency: CurrencyCode;
  purpose: 'commercial_invoice' | 'foundation_donation';
  orgId: OrgId;
  metadata?: Record<string, unknown>;
}): Promise<{
  mode: 'live' | 'sandbox_preview';
  reference: string;
  authorization_url: string | null;
  message?: string;
}> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/paystack/initialize', {
    method: 'POST',
    headers: {
      ...headers,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      ...params,
      callbackUrl: window.location.href,
    }),
  });
  const payload = await res.json();
  if (!res.ok) {
    throw new Error(payload.error || 'Failed to initialize payment.');
  }
  return payload;
}

export async function verifyPaystackTransaction(params: {
  reference: string;
  mode: 'live' | 'sandbox_preview';
}): Promise<{
  verified: boolean;
  mode: string;
  reference: string;
  channel: string;
  paidAt: string;
}> {
  const res = await fetch('/api/paystack/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const payload = await res.json();
  if (!res.ok || !payload.verified) {
    throw new Error(payload.error || 'Payment verification failed.');
  }
  return payload;
}

export async function dispatchEmailNotification(params: {
  recipientEmail: string;
  subject: string;
  message: string;
  orgName: string;
}): Promise<{ deliveryStatus: 'sent' | 'queued_in_app' | 'failed'; message?: string }> {
  try {
    const res = await fetch('/api/notifications/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) return { deliveryStatus: 'queued_in_app' };
    return res.json();
  } catch {
    return { deliveryStatus: 'queued_in_app' };
  }
}
