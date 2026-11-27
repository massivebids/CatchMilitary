import { useEffect, useState } from 'react';

function formatUtcTime(date: Date): string {
  const hrs = String(date.getUTCHours()).padStart(2, '0');
  const mins = String(date.getUTCMinutes()).padStart(2, '0');
  const secs = String(date.getUTCSeconds()).padStart(2, '0');
  return `${hrs}:${mins}:${secs} UTC`;
}

export function useUtcClock(): string {
  const [timeUtc, setTimeUtc] = useState<string>(() => formatUtcTime(new Date()));

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setTimeUtc(formatUtcTime(new Date()));
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, []);

  return timeUtc;
}
