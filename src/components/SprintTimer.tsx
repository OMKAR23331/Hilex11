import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';

interface SprintTimerProps {
  defaultMinutes?: number;
}

export function SprintTimer({ defaultMinutes = 15 }: SprintTimerProps) {
  const [secondsLeft, setSecondsLeft] = useState(defaultMinutes * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setSecondsLeft(defaultMinutes * 60);
    setRunning(false);
  }, [defaultMinutes]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div className="inline-flex items-center gap-2 rounded-lg border border-line bg-card px-3 py-1.5 text-xs">
      <span className="font-mono font-semibold text-ink tabular-nums">
        {secondsLeft === 0 ? 'Done' : formatted}
      </span>
      <button
        type="button"
        aria-label={running ? 'Pause sprint timer' : 'Start sprint timer'}
        onClick={() => {
          if (secondsLeft === 0) setSecondsLeft(defaultMinutes * 60);
          setRunning((r) => !r);
        }}
        className="text-ink-muted hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
      >
        {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
      </button>
      <button
        type="button"
        aria-label="Reset sprint timer"
        onClick={() => {
          setRunning(false);
          setSecondsLeft(defaultMinutes * 60);
        }}
        className="text-ink-muted hover:text-ink cursor-pointer"
      >
        <RotateCcw className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
