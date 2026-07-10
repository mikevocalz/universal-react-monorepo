'use client';
import { useMutation } from '@tanstack/react-query';
import { getSupabase } from '../../auth/repository/client';
import { reportEntity } from '../repository/feed.repository';

export function useReport() {
  return useMutation({
    mutationFn: (input: {
      entityType: 'post' | 'comment' | 'media_item' | 'profile';
      entityId: string;
      reason: 'inappropriate' | 'spam' | 'safety' | 'other';
      detail?: string;
    }) => reportEntity(getSupabase(), input.entityType, input.entityId, input.reason, input.detail),
  });
}
