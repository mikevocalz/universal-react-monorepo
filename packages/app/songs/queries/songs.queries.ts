'use client';
import { useQuery } from '@tanstack/react-query';
import { getSupabase } from '../../auth/repository/client';
import { listSongs, getSongDetail } from '../repository/songs.repository';
import { songsKeys } from './songs.keys';

export function useSongs() {
  return useQuery({ queryKey: songsKeys.list(), queryFn: () => listSongs(getSupabase()) });
}

export function useSongDetail(songId: string) {
  return useQuery({
    queryKey: songsKeys.detail(songId),
    queryFn: () => getSongDetail(getSupabase(), songId),
    enabled: !!songId,
    // §6: signed URLs are short-lived — refetch keeps them fresh + re-validates access
    staleTime: 10 * 60_000,
  });
}
