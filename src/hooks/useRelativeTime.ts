import { useEffect, useState } from 'react';
import { formatRelativeAge } from '../utils/formatters';

export function useRelativeTime(lastSyncAtMs: number | null): string {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  return formatRelativeAge(lastSyncAtMs, nowMs);
}
