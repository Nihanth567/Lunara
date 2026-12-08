import { File } from 'expo-file-system';
import { supabase } from '@/lib/supabase';
import { DROP_BUCKET, dropStoragePath, isLocalDrop } from '@/lib/drops';

export async function uploadDropPhoto(input: {
  coupleId: string;
  userId: string;
  dropId: string;
  localUri: string;
}): Promise<string> {
  const path = dropStoragePath(input.coupleId, input.userId, input.dropId);
  const bytes = await new File(input.localUri).arrayBuffer();
  const { error } = await supabase.storage.from(DROP_BUCKET).upload(path, bytes, {
    contentType: 'image/jpeg',
    upsert: true,
  });
  if (error) throw new Error(error.message);
  return path;
}

/** A ritual photo, stored beside the answer. It is not a widget drop. */
export async function uploadAnswerPhoto(input: {
  coupleId: string;
  date: string;
  localUri: string;
}): Promise<string> {
  const path = `answers/${input.coupleId}/${input.date}.jpg`;
  const bytes = await new File(input.localUri).arrayBuffer();
  const { error } = await supabase.storage.from(DROP_BUCKET).upload(path, bytes, {
    contentType: 'image/jpeg',
    upsert: true,
  });
  if (error) throw new Error(error.message);
  return path;
}

export async function removeDropPhoto(path: string): Promise<void> {
  if (isLocalDrop(path)) return;
  const { error } = await supabase.storage.from(DROP_BUCKET).remove([path]);
  if (error) throw new Error(error.message);
}

export async function readDropBytes(path: string): Promise<Uint8Array | null> {
  try {
    if (isLocalDrop(path)) {
      return await new File(path).bytes();
    }
    const { data, error } = await supabase.storage.from(DROP_BUCKET).download(path);
    if (error || !data) return null;
    return new Uint8Array(await data.arrayBuffer());
  } catch {
    return null;
  }
}

const SIGNED_URL_TTL_SECONDS = 60 * 60;

export async function dropImageUrl(path: string): Promise<string | null> {
  if (isLocalDrop(path)) return path;
  const { data, error } = await supabase.storage
    .from(DROP_BUCKET)
    .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}
