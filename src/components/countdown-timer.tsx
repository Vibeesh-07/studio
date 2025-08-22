'use client';

import { useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CountdownTimerProps {
  endDate: Date;
  className?: string;
}

export function CountdownTimer({ endDate, className }: CountdownTimerProps) {
  const calculateTimeLeft = () => {
    const difference = +new Date(endDate) - +new Date();
    let timeLeft = {};

    if (difference > 0) {
      timeLeft = {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
      };
    }
    return timeLeft;
  };

  const [timeLeft, setTimeLeft] = useState<{ [key: string]: number }>(calculateTimeLeft());

  useEffect(() => {
    const timer = setTimeout(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearTimeout(timer);
  });

  const timerComponents: JSX.Element[] = [];

  Object.entries(timeLeft).forEach(([interval, value]) => {
    if (value > 0) {
      timerComponents.push(
        <span key={interval}>
          {String(value).padStart(2, '0')}{interval.charAt(0)}
        </span>
      );
    }
  });

  const isEndingSoon = timeLeft.days === 0 && timeLeft.hours < 1;

  return (
    <Badge variant={isEndingSoon ? "destructive" : "secondary"} className={cn("flex items-center gap-1.5 font-mono tracking-widest", className)}>
      <Clock className="h-4 w-4" />
      {timerComponents.length ? timerComponents.map((c, i) => <div key={i}>{c}{i < timerComponents.length - 1 ? ':' : ''}</div>) : <span>Auction Ended</span>}
    </Badge>
  );
}
