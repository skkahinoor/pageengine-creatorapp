// Things every niche needs: plan and billing, image upload and page handles
import { File } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

import { api } from './api';

const MAX_BYTES = 2 * 1024 * 1024;

export type Billing = {
  subscription: {
    plan: string;
    plan_name: string;
    is_pro: boolean;
    auto_renew: boolean;
    expires_at_formatted: string | null;
    days_remaining: number | null;
  };
  packages: { id: number; slug: string; name: string; description?: string; price_monthly: number; features?: string[]; bullet_points?: string[] }[];
  transactions: { id: number; amount: number | string; currency?: string; status?: string; created_at: string; plan_name?: string }[];
};

export const billingApi = () => api<Billing>('/billing');

export const toHandle = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);

/** A file part the app's fetch can send, with the name and type the server checks. */
export function filePart(uri: string, name: string, type: string) {
  const file = new File(uri);
  return { name, type, bytes: () => file.bytes() } as unknown as Blob;
}

/** Returns the uploaded image's address, or null when the user cancels. */
export async function pickAndUpload(): Promise<string | null> {
  const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7, allowsEditing: true });
  if (picked.canceled) return null;
  const image = picked.assets[0];
  if (new File(image.uri).size > MAX_BYTES) throw new Error('Choose an image under 2 MB.');

  const type = image.mimeType ?? 'image/jpeg';
  const form = new FormData();
  form.append('image', filePart(image.uri, `photo.${type.split('/')[1].replace('jpeg', 'jpg')}`, type));
  return (await api<{ url: string }>('/pages/upload-image', { form })).url;
}
