import { useEffect, useState } from 'react';
import type { LearningStyle, UserProfile, VARKScores } from '../types';
import { varkQuestions, styleLabels } from '../data';

interface Props {
  onComplete: (profile: UserProfile) => void;
  initialName?: string;
}

export default function VARKQuiz({ onComplete, initialName }: Props) {
  const [name, setName] = useState(initialName || '');
  const [nameSubmitted, setNameSubmitted] = useState(Boolean(initialName));
  const [answers, setAnswers] = useState<Record<number, LearningStyle>>({});
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (initialName) {
      setName(initialName);
      setNameSubmitted(true);
    }
  }, [initialName]);

  const handleNameSubmit = () => {
    if (name.trim().length < 2) return;
    setNameSubmitted(true);
  };

  const handleAnswer = (value: LearningStyle) => {
    const updated = { ...answers, [varkQuestions[current].id]: value };
    setAnswers(updated);
    if (current < varkQuestions.length - 1) {
      setCurrent(current + 1);
    } else {
      const scores: VARKScores = { visual: 0, auditory: 0, kinesthetic: 0 };
      Object.values(updated).forEach((v) => { scores[v]++; });
      const total = varkQuestions.length;
      const pct: VARKScores = {
        visual: Math.round((scores.visual / total) * 100),
        auditory: Math.round((scores.auditory / total) * 100),
        kinesthetic: Math.round((scores.kinesthetic / total) * 100),
      };
      const dominant = (Object.keys(scores) as LearningStyle[]).reduce((a, b) =>
        scores[a] >= scores[b] ? a : b
      );
      onComplete({ name: name.trim(), varkScores: pct, dominantStyle: dominant });
    }
  };

  const progress = ((current) / varkQuestions.length) * 100;
  const q = varkQuestions[current];

  if (!nameSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'linear-gradient(135deg, #050d1a 0%, #0a1628 50%, #0d1f3c 100%)' }}>
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <div className="text-6xl mb-4">🎓</div>
            <h1 className="text-4xl font-bold text-white mb-2">Kişiselleştirilmiş</h1>
            <h2 className="text-3xl font-bold mb-3" style={{ color: '#7c3aed' }}>Öğrenme Asistanı</h2>
            <p className="text-slate-400">VARK profil analizi ile sana özel içerik sunuyoruz</p>
          </div>
          <div className="rounded-2xl p-8" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(124,58,237,0.3)' }}>
            <label className="block text-sm font-medium text-slate-300 mb-2">Adın nedir?</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
              placeholder="Adını gir..."
              className="w-full px-4 py-3 rounded-xl text-white placeholder-slate-500 outline-none focus:ring-2 mb-4"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(124,58,237,0.4)' }}
            />
            <button
              onClick={handleNameSubmit}
              disabled={name.trim().length < 2}
              className="w-full py-3 rounded-xl font-semibold text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: name.trim().length >= 2 ? 'linear-gradient(135deg, #7c3aed, #3b82f6)' : '#374151' }}
            >
              VARK Testini Başlat →
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'linear-gradient(135deg, #050d1a 0%, #0a1628 50%, #0d1f3c 100%)' }}>
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <p className="text-slate-400 mb-2">Merhaba {name}! VARK Profilini Belirleyelim</p>
          <div className="flex items-center gap-3">
            <div className="flex-1 h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.1)' }}>
              <div
                className="h-2 rounded-full transition-all duration-500"
                style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #7c3aed, #3b82f6)' }}
              />
            </div>
            <span className="text-slate-400 text-sm whitespace-nowrap">{current + 1} / {varkQuestions.length}</span>
          </div>
        </div>

        {/* Question Card */}
        <div className="rounded-2xl p-8" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(124,58,237,0.3)' }}>
          <h2 className="text-xl font-semibold text-white mb-6">{q.question}</h2>
          <div className="flex flex-col gap-3">
            {q.options.map((opt) => (
              <button
                key={opt.value}
                onClick={() => handleAnswer(opt.value)}
                className="w-full text-left px-6 py-4 rounded-xl text-slate-200 font-medium transition-all hover:scale-[1.01]"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.borderColor = '#7c3aed';
                  (e.currentTarget as HTMLButtonElement).style.background = 'rgba(124,58,237,0.15)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.1)';
                  (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.06)';
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Style Legend */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          {(['visual', 'auditory', 'kinesthetic'] as LearningStyle[]).map((style) => {
            const count = Object.values(answers).filter(v => v === style).length;
            return (
              <div key={style} className="text-center p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div className="text-xs text-slate-400 mb-1">{styleLabels[style]}</div>
                <div className="text-lg font-bold" style={{ color: style === 'visual' ? '#7c3aed' : style === 'auditory' ? '#3b82f6' : '#06b6d4' }}>
                  {count}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
