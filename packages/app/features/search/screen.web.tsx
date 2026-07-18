'use client';
import { useRouter } from 'solito/navigation';
import { SearchScreen as Shared } from './screen.shared';

export function SearchScreen() {
  const router = useRouter();
  return (
    <Shared
      onOpen={(path) => {
        const memberPath = path
          .replace(/^\/events\//, '/member/events/')
          .replace(/^\/media\//, '/member/media/');
        router.push(memberPath);
      }}
    />
  );
}
