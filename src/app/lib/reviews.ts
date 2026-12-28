import { sheetsRequest, webAppUrl } from './sheets';

export type WebsiteReview = {
  review_id: string;
  name: string;
  rating: number;
  review: string;
  created_at: string;
  status?: 'pending' | 'approved' | 'rejected';
};

export async function loadWebsiteReviews(): Promise<{ reviews: WebsiteReview[]; average: number; count: number }> {
  const url = webAppUrl();
  if (!url) return { reviews: [], average: 0, count: 0 };
  const response = await fetch(`${url}?action=reviews`);
  if (!response.ok) throw new Error('Unable to load reviews.');
  return response.json();
}

export async function submitWebsiteReview(payload: { name: string; rating: number; review: string; consent: boolean; client_key: string }) {
  const url = webAppUrl();
  if (!url) throw new Error('Reviews are not connected yet. Please try again later.');
  const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'submitReview', ...payload }) });
  const data = await response.json();
  if (!response.ok || data.ok === false) throw new Error(data.error || 'Unable to save your review.');
  return data;
}

export async function loadAdminReviews(passphrase: string, actor: string) {
  return sheetsRequest<{ reviews: WebsiteReview[] }>('listReviews', {}, { passphrase, actor });
}

export async function moderateWebsiteReview(review_id: string, status: 'approved' | 'rejected', passphrase: string, actor: string) {
  return sheetsRequest('moderateReview', { review_id, status }, { passphrase, actor });
}
