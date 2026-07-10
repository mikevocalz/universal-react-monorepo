'use client';
import { useRouter } from 'expo-router';

/** §4.1: mutations invalidate Query caches AND refresh server-rendered segments. */
export function useServerRefresh() {
  const router = useRouter();
  return () => router.reload();
}
