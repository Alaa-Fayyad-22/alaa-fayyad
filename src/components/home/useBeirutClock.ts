import { useEffect, useState } from 'react';

const TZ = 'Asia/Beirut';
const TICK_MS = 1_000;

export type BeirutClock = { time: string; date: string };

// Built once: constructing an Intl formatter (what toLocale*String does on
// every call) is far more expensive than formatting with an existing one.
let fmt: { time: Intl.DateTimeFormat; date: Intl.DateTimeFormat } | null = null;
const formatters = () =>
  (fmt ??= {
    time: new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    date: new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric' }),
  });

/**
 * Beirut wall-clock. The server (and the first client render) always report
 * "--:--" and an empty date, then the real values are filled in after mount —
 * formatting with the visitor's own clock during render would mismatch the
 * server HTML and break hydration.
 *
 * Use it through <BeirutClockText/> so only that tiny component re-renders
 * every second, not the header or footer around it.
 */
export function useBeirutClock(): BeirutClock {
  const [clock, setClock] = useState<BeirutClock>({ time: '--:--', date: '' });

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const f = formatters();
      const time = f.time.format(now);
      const date = f.date.format(now);
      // Same strings -> same object -> React skips the render.
      setClock((prev) => (prev.time === time && prev.date === date ? prev : { time, date }));
    };
    tick();
    const id = setInterval(tick, TICK_MS);
    return () => clearInterval(id);
  }, []);

  return clock;
}
