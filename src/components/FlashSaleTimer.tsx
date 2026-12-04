'use client';

import { useEffect, useState } from 'react';

function Pad({ n }: { n: number }) {
  return (
    <span className="min-w-[2.2rem] rounded-lg bg-slate-900 px-2 py-1 text-center text-xl font-extrabold tabular-nums text-white">
      {String(n).padStart(2, '0')}
    </span>
  );
}

export default function FlashSaleTimer({ targetDate }: { targetDate: string | null }) {
  const [timeLeft, setTimeLeft] = useState({ h: 0, m: 0, s: 0 });
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    // If no targetDate, count to end of current week (Sunday 23:59:59)
    const getEnd = () => {
      if (targetDate) return new Date(targetDate).getTime();
      const now = new Date();
      const msToSunday = (7 - now.getDay()) * 86400000;
      const sunday = new Date(now);
      sunday.setDate(now.getDate() + (7 - now.getDay()));
      sunday.setHours(23, 59, 59, 0);
      return sunday.getTime();
    };

    const end = getEnd();

    const tick = () => {
      const diff = Math.max(0, end - Date.now());
      if (diff === 0) { setExpired(true); return; }
      setTimeLeft({
        h: Math.floor(diff / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  if (expired) return <span className="text-sm text-gray-400">Sale ended</span>;

  return (
    <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
      <span>Ends in</span>
      <div className="flex items-center gap-1">
        <Pad n={timeLeft.h} />
        <span className="font-bold text-slate-500">:</span>
        <Pad n={timeLeft.m} />
        <span className="font-bold text-slate-500">:</span>
        <Pad n={timeLeft.s} />
      </div>
    </div>
  );
}
