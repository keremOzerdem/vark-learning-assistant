import { useState } from 'react';
import { CheckCircle, Circle, Lightbulb } from 'lucide-react';
import type { ActivityData } from '../api';

interface Props {
  activity: ActivityData;
  color: string;
}

const TYPE_LABEL: Record<string, string> = {
  observe: 'Gözlemle',
  write: 'Yaz',
  calculate: 'Hesapla',
  practice: 'Uygula',
  compare: 'Karşılaştır',
};

const TYPE_COLOR: Record<string, string> = {
  observe: '#3b82f6',
  write: '#10b981',
  calculate: '#ef4444',
  practice: '#f59e0b',
  compare: '#7c3aed',
};

export default function ActivityRenderer({ activity, color }: Props) {
  const [completed, setCompleted] = useState<Set<number>>(new Set());
  const [openHints, setOpenHints] = useState<Set<number>>(new Set());

  const steps = activity?.steps || [];

  function toggleDone(id: number) {
    setCompleted((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function toggleHint(id: number) {
    setOpenHints((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  const doneCount = completed.size;
  const progress = steps.length > 0 ? (doneCount / steps.length) * 100 : 0;

  return (
    <div className="flex flex-col gap-3">
      {/* Progress bar */}
      <div className="flex items-center gap-3 mb-1">
        <div className="flex-1 h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
          <div
            className="h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${progress}%`, background: color }}
          />
        </div>
        <span className="text-xs text-slate-400 tabular-nums">{doneCount}/{steps.length}</span>
      </div>

      {steps.map((step) => {
        const done = completed.has(step.id);
        const hintOpen = openHints.has(step.id);
        const tc = TYPE_COLOR[step.type] || color;

        return (
          <div
            key={step.id}
            className="rounded-xl overflow-hidden transition-all"
            style={{
              background: done ? 'rgba(16,185,129,0.07)' : 'rgba(255,255,255,0.04)',
              border: `1px solid ${done ? 'rgba(16,185,129,0.28)' : 'rgba(255,255,255,0.08)'}`,
            }}
          >
            <div className="flex items-start gap-3 p-3">
              <button
                onClick={() => toggleDone(step.id)}
                className="mt-0.5 flex-shrink-0 transition-transform hover:scale-110"
              >
                {done
                  ? <CheckCircle size={18} color="#10b981" />
                  : <Circle size={18} color="rgba(148,163,184,0.45)" />
                }
              </button>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className="text-xs px-2 py-0.5 rounded-full font-medium"
                    style={{ background: tc + '22', color: tc }}
                  >
                    {TYPE_LABEL[step.type] || step.type}
                  </span>
                </div>
                <p
                  className="text-sm leading-relaxed"
                  style={{
                    color: done ? 'rgba(148,163,184,0.6)' : '#e2e8f0',
                    textDecoration: done ? 'line-through' : 'none',
                  }}
                >
                  {step.instruction}
                </p>
              </div>

              {step.hint && (
                <button
                  onClick={() => toggleHint(step.id)}
                  className="flex-shrink-0 p-1 rounded-lg transition-colors hover:bg-yellow-500/10"
                  style={{ color: hintOpen ? '#f59e0b' : 'rgba(148,163,184,0.5)' }}
                  title="İpucu göster"
                >
                  <Lightbulb size={14} />
                </button>
              )}
            </div>

            {step.hint && hintOpen && (
              <div className="px-4 pb-3">
                <div
                  className="text-xs p-2 rounded-lg"
                  style={{
                    background: 'rgba(245,158,11,0.1)',
                    color: '#fcd34d',
                    borderLeft: '2px solid #f59e0b',
                  }}
                >
                  💡 {step.hint}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
