import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function CountdownTimer({ className = '' }) {
  // Set a daily recurring deal end time (midnight of current day)
  const calculateTimeLeft = () => {
    const now = new Date();
    const midnight = new Date();
    midnight.setHours(23, 59, 59, 999);

    const diff = midnight.getTime() - now.getTime();
    if (diff <= 0) {
      return { hours: '00', minutes: '00', seconds: '00' };
    }

    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / 1000 / 60) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    return {
      hours: String(hours).padStart(2, '0'),
      minutes: String(minutes).padStart(2, '0'),
      seconds: String(seconds).padStart(2, '0'),
    };
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-xs px-2.5 py-1 rounded-xl border border-white/10 select-none',
        className
      )}
    >
      <Clock size={13} className="text-lime shrink-0 animate-pulse" />
      <span className="text-[11px] font-heading font-bold text-white/80">
        Ends in:
      </span>
      <div className="flex items-center gap-1 font-heading font-black text-xs text-lime tabular-nums">
        <span className="bg-ink px-1.5 py-0.5 rounded-md border border-lime/30 text-lime">
          {timeLeft.hours}h
        </span>
        <span className="text-white/60">:</span>
        <span className="bg-ink px-1.5 py-0.5 rounded-md border border-lime/30 text-lime">
          {timeLeft.minutes}m
        </span>
        <span className="text-white/60">:</span>
        <span className="bg-ink px-1.5 py-0.5 rounded-md border border-lime/30 text-lime">
          {timeLeft.seconds}s
        </span>
      </div>
    </div>
  );
}

