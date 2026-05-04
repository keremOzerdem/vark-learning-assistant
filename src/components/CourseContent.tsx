import { useEffect, useMemo, useState } from 'react';
import { getAdaptiveContent, getCurriculumCourseDetail } from '../api';
import type { DiagramData, ActivityData } from '../api';
import type { Course, UserProfile } from '../types';
import type { CurriculumCourseDetail, Kazanim } from '../types';
import { ArrowLeft, Volume2, Eye, Hand, BookOpen, Sliders } from 'lucide-react';
import DiagramRenderer from './DiagramRenderer';
import ActivityRenderer from './ActivityRenderer';

interface Props {
  course: Course;
  profile: UserProfile;
  onBack: () => void;
}

const styleColors: Record<string, string> = {
  visual: '#7c3aed',
  auditory: '#3b82f6',
  kinesthetic: '#06b6d4',
};

const contentMap: Record<string, Record<string, { title: string; description: string; extra: string }>> = {
  visual: {
    '1': {
      title: 'Manyetizma — Görsel Anlatım',
      description: 'Manyetik alan çizgileri, kuzey-güney kutupları ve elektromanyetik indüksiyon adım adım görsel şemalarla açıklanmaktadır. N kutbundan çıkan alan çizgileri S kutbuna girer ve kapalı bir döngü oluşturur.',
      extra: 'Renk kodlu oklar ve 3D simülasyonla kutup şiddetini görselleştir.',
    },
    default: {
      title: 'Görsel İçerik',
      description: 'Bu konu için renkli şemalar, akış diyagramları ve görsel özetler hazırlandı. Grafikleri incele ve zihin haritası çıkar.',
      extra: 'Önerilen kaynaklar: YouTube animasyonları, renkli ders notları.',
    },
  },
  auditory: {
    '1': {
      title: 'Manyetizma — Sesli Anlatım',
      description: 'AI Voiceover (ElevenLabs API) ile hazırlanmış sesli ders anlatımı. Manyetik kuvvet formülleri ve Fleming\'in sol el kuralı adım adım sesli olarak açıklanmaktadır.',
      extra: 'Konu podcast formatında dinlemeye hazır. Tekrar için konuyu sesli oku.',
    },
    default: {
      title: 'İşitsel İçerik',
      description: 'Bu konu için sesli anlatımlar ve podcast bölümleri hazırlandı. Öğretmen açıklamalarını dinle ve sesli tekrar yap.',
      extra: 'Önerilen: Sesli özetler, ders kayıtları ve tartışma grupları.',
    },
  },
  kinesthetic: {
    '1': {
      title: 'Manyetizma — İnteraktif Simülasyon',
      description: 'Mıknatıs gücü (N/S) ve tel akım şiddetini (A) interaktif kaydırıcılarla değiştir. Gerçek zamanlı değişimleri gözlemleyerek elektromanyetik indüksiyonu keşfet.',
      extra: 'Sorular çöz, deneylerle pratik yap, sonuçları not et.',
    },
    default: {
      title: 'Pratik İçerik',
      description: 'Bu konu için alıştırma soruları, simülasyonlar ve adım adım çözümlü örnekler hazırlandı.',
      extra: 'Önerilen: Soru bankası, çözümlü testler ve lab simülasyonları.',
    },
  },
};

export default function CourseContent({ course, profile, onBack }: Props) {
  const style = profile.dominantStyle;
  const color = styleColors[style];
  const [detail, setDetail] = useState<CurriculumCourseDetail | null>(null);
  const [selectedKazanim, setSelectedKazanim] = useState<Kazanim | null>(null);
  const [adaptiveContent, setAdaptiveContent] = useState<{
    title: string;
    description: string;
    extra: string;
  } | null>(null);
  const [contentSource, setContentSource] = useState<'ai-generated' | 'fallback-template'>('fallback-template');
  const [diagram, setDiagram] = useState<DiagramData | null>(null);
  const [activity, setActivity] = useState<ActivityData | null>(null);
  const [contentLoading, setContentLoading] = useState(false);

  const fallbackContent = contentMap[style][course.id] || contentMap[style].default;

  useEffect(() => {
    async function loadDetail() {
      if (!course.urlKod) return;
      try {
        const courseDetail = await getCurriculumCourseDetail(course.urlKod, course.sinifId || 7);
        setDetail(courseDetail);

        const firstKazanim = courseDetail.uniteler[0]?.kazanimlar[0] || null;
        setSelectedKazanim(firstKazanim);
      } catch {
        setDetail(null);
      }
    }
    void loadDetail();
  }, [course.urlKod, course.sinifId]);

  useEffect(() => {
    // Immediately clear stale content so old kazanım data never bleeds through
    setAdaptiveContent(null);
    setDiagram(null);
    setActivity(null);

    if (!selectedKazanim) {
      setContentLoading(false);
      setContentSource('fallback-template');
      return;
    }

    let cancelled = false;
    setContentLoading(true);

    getAdaptiveContent(selectedKazanim.id, style)
      .then((response) => {
        if (cancelled) return;
        setAdaptiveContent(response.content);
        setContentSource(response.source);
        setDiagram(response.diagram || null);
        setActivity(response.activity || null);
      })
      .catch(() => {
        if (cancelled) return;
        setContentSource('fallback-template');
      })
      .finally(() => {
        if (!cancelled) setContentLoading(false);
      });

    return () => { cancelled = true; };
  }, [selectedKazanim, style]);

  const flattenedKazanimlar = useMemo(() => {
    if (!detail) return [];
    return detail.uniteler.flatMap((unite) =>
      unite.kazanimlar.map((k) => ({ ...k, uniteBaslik: unite.baslik }))
    );
  }, [detail]);

  const content = adaptiveContent ?? fallbackContent;

  const styleIcons = { visual: Eye, auditory: Volume2, kinesthetic: Hand };
  const StyleIcon = styleIcons[style];
  const styleNames = { visual: 'Görsel Mod', auditory: 'İşitsel Mod', kinesthetic: 'Dokunsal Mod' };

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #050d1a 0%, #0a1628 100%)' }}>
      {/* Navbar */}
      <nav className="flex items-center gap-4 px-6 py-4 sticky top-0 z-10" style={{ background: 'rgba(5,13,26,0.8)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={16} />
          <span className="text-sm">Dashboard</span>
        </button>
        <div className="h-4 w-px bg-slate-700" />
        <span className="text-slate-300 text-sm">{course.icon} {course.name}</span>
        <span className="text-slate-600 text-sm">/</span>
        <span className="text-slate-400 text-sm">{course.subject}</span>
      </nav>

      <div className="p-6 max-w-5xl mx-auto">
        {/* Mode Badge */}
        <div className="flex items-center gap-2 mb-6">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium" style={{ background: `${color}22`, color, border: `1px solid ${color}44` }}>
            <StyleIcon size={14} />
            {styleNames[style]} Aktif
          </div>
          <span className="text-xs text-slate-500 px-3 py-1 rounded-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
            {profile.name} için kişiselleştirildi
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            {/* Content Card */}
            <div className="rounded-2xl overflow-hidden" style={{ border: `1px solid ${color}33` }}>
              {/* Visual/Simulation Placeholder */}
              <div className="h-64 flex items-center justify-center relative" style={{ background: `linear-gradient(135deg, ${color}22, rgba(255,255,255,0.02))` }}>
                {style === 'visual' && (
                  contentLoading ? (
                    <div className="w-full h-full p-6 flex flex-col gap-3 justify-center animate-pulse">
                      <div className="flex items-center justify-around w-full">
                        <div className="w-20 h-8 rounded-lg" style={{ background: 'rgba(255,255,255,0.08)' }} />
                        <div className="flex gap-1">{Array.from({length:4}).map((_,i)=><div key={i} className="w-8 h-1 rounded" style={{background:'rgba(255,255,255,0.06)'}} />)}</div>
                        <div className="w-20 h-8 rounded-lg" style={{ background: 'rgba(255,255,255,0.08)' }} />
                      </div>
                      <div className="flex items-center justify-around w-full mt-4">
                        <div className="w-16 h-8 rounded-lg" style={{ background: 'rgba(255,255,255,0.06)' }} />
                        <div className="flex gap-1">{Array.from({length:4}).map((_,i)=><div key={i} className="w-8 h-1 rounded" style={{background:'rgba(255,255,255,0.04)'}} />)}</div>
                        <div className="w-16 h-8 rounded-lg" style={{ background: 'rgba(255,255,255,0.06)' }} />
                      </div>
                    </div>
                  ) : diagram ? (
                    <div className="w-full h-full p-3 flex items-center justify-center">
                      <DiagramRenderer diagram={diagram} />
                    </div>
                  ) : (
                  <div className="text-center">
                    <div className="text-6xl mb-3">🧲</div>
                    <div className="flex items-center gap-8 text-sm text-slate-300">
                      <div className="text-center">
                        <div className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold mb-2 mx-auto" style={{ background: '#e74c3c' }}>N</div>
                        <span>Kuzey Kutup</span>
                      </div>
                      <div className="flex gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <div key={i} className="text-lg" style={{ opacity: 0.3 + i * 0.15 }}>→</div>
                        ))}
                      </div>
                      <div className="text-center">
                        <div className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold mb-2 mx-auto" style={{ background: '#3498db' }}>S</div>
                        <span>Güney Kutup</span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 mt-3">3D Manyetik Alan Çizgileri Simülasyonu</p>
                  </div>
                  )
                )}
                {style === 'auditory' && (
                  <div className="text-center">
                    <div className="text-6xl mb-3">🎧</div>
                    <button className="flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-white transition-all hover:scale-105" style={{ background: `linear-gradient(135deg, ${color}, #7c3aed)` }}>
                      <Volume2 size={16} />
                      Anlatımı Dinle (AI Voiceover)
                    </button>
                    <p className="text-xs text-slate-500 mt-3">ElevenLabs API • Türkçe Sesli Anlatım</p>
                  </div>
                )}
                {style === 'kinesthetic' && (
                  <div className="text-center w-full px-8">
                    <div className="text-4xl mb-4">⚙️ İnteraktif Simülasyon</div>
                    <div className="flex flex-col gap-3 max-w-sm mx-auto">
                      <div>
                        <div className="flex justify-between text-sm text-slate-300 mb-1">
                          <span>Mıknatıs Gücü (N/S)</span>
                          <span style={{ color }}>5.2 T</span>
                        </div>
                        <input type="range" min={0} max={10} defaultValue={52} className="w-full" />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm text-slate-300 mb-1">
                          <span>Tel Akım Şiddeti (A)</span>
                          <span style={{ color }}>3 A</span>
                        </div>
                        <input type="range" min={0} max={10} defaultValue={30} className="w-full" />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Text Content */}
              <div className="p-6" style={{ background: 'rgba(255,255,255,0.03)' }}>
                {contentLoading ? (
                  <div className="flex flex-col gap-3 animate-pulse">
                    <div className="h-5 rounded-lg w-2/3" style={{ background: 'rgba(255,255,255,0.08)' }} />
                    <div className="h-3 rounded w-full" style={{ background: 'rgba(255,255,255,0.05)' }} />
                    <div className="h-3 rounded w-5/6" style={{ background: 'rgba(255,255,255,0.05)' }} />
                    <div className="h-3 rounded w-4/6" style={{ background: 'rgba(255,255,255,0.05)' }} />
                    <div className="h-10 rounded-lg mt-2" style={{ background: `${color}11`, border: `1px solid ${color}22` }} />
                  </div>
                ) : (
                  <>
                    <h1 className="text-xl font-bold text-white mb-3">{content.title}</h1>
                    <p className="text-slate-300 leading-relaxed mb-4">{content.description}</p>
                    {selectedKazanim && (
                      <div className="text-xs text-slate-400 mb-4 p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.04)' }}>
                        Seçili kazanım: {selectedKazanim.metin}
                      </div>
                    )}
                    <div className="p-3 rounded-lg text-sm text-slate-400" style={{ background: `${color}11`, borderLeft: `3px solid ${color}` }}>
                      💡 {content.extra}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* LLM Summary Box */}
            <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="flex items-center gap-2 mb-3">
                <BookOpen size={14} className="text-purple-400" />
                <span className="text-sm font-medium text-white">Teorik Açıklama</span>
                <span className="text-xs px-2 py-0.5 rounded-full text-purple-300" style={{ background: 'rgba(124,58,237,0.2)' }}>GPT-4 / Claude</span>
                <span
                  className="text-xs px-2 py-0.5 rounded-full"
                  style={{
                    background: contentSource === 'ai-generated' ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)',
                    color: contentSource === 'ai-generated' ? '#6ee7b7' : '#fcd34d',
                  }}
                >
                  {contentSource === 'ai-generated' ? 'AI Generated' : 'Template Fallback'}
                </span>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                {course.name === 'Fizik'
                  ? 'Manyetizma, elektrik yüklü parçacıkların hareketiyle oluşan kuvvetleri inceler. Faraday\'ın indüksiyon yasasına göre değişen manyetik akı, bir iletken devrede EMK (elektro-motor kuvveti) oluşturur. Bu ilke, jeneratörlerden MRI cihazlarına kadar geniş bir yelpazede kullanılır.'
                  : `${course.name} — ${course.subject} konusu için ${styleNames[style].toLowerCase()} destekli özet içerik. LLM destekli kişiselleştirilmiş açıklama burada görüntülenir.`
                }
              </p>
            </div>

            {/* Kinesthetic Activity Steps */}
            {style === 'kinesthetic' && (contentLoading || activity) && (
              <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: `1px solid ${color}33` }}>
                <div className="flex items-center gap-2 mb-4">
                  <Hand size={14} style={{ color }} />
                  <span className="text-sm font-medium text-white">Etkinlik Adımları</span>
                </div>
                {contentLoading ? (
                  <div className="flex flex-col gap-3 animate-pulse">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="h-14 rounded-xl" style={{ background: 'rgba(255,255,255,0.05)' }} />
                    ))}
                  </div>
                ) : activity ? (
                  <ActivityRenderer activity={activity} color={color} />
                ) : null}
              </div>
            )}
          </div>

          {/* Right: Progress & Info */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <h3 className="text-sm font-semibold text-white mb-4">Konu İlerlemesi</h3>
              <div className="relative w-24 h-24 mx-auto mb-4">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
                  <circle
                    cx="50" cy="50" r="40" fill="none"
                    stroke={color}
                    strokeWidth="8"
                    strokeDasharray={`${2 * Math.PI * 40}`}
                    strokeDashoffset={`${2 * Math.PI * 40 * (1 - course.progress / 100)}`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-bold text-white">%{course.progress}</span>
                </div>
              </div>
              <p className="text-center text-xs text-slate-400">{course.name} — {course.subject}</p>
            </div>

            <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <h3 className="text-sm font-semibold text-white mb-3">Kazanım Listesi</h3>
              <div className="max-h-60 overflow-auto flex flex-col gap-2 pr-1">
                {flattenedKazanimlar.slice(0, 20).map((k) => {
                  const active = selectedKazanim?.id === k.id;
                  return (
                    <button
                      key={k.id}
                      onClick={() => setSelectedKazanim({ id: k.id, metin: k.metin })}
                      className="text-left text-xs p-2 rounded-lg"
                      style={{
                        background: active ? `${color}22` : 'rgba(255,255,255,0.03)',
                        border: `1px solid ${active ? color + '55' : 'rgba(255,255,255,0.06)'}`,
                        color: active ? '#fff' : '#94a3b8',
                      }}
                    >
                      {k.metin}
                    </button>
                  );
                })}
                {flattenedKazanimlar.length === 0 && (
                  <div className="text-xs text-slate-500">Bu ders için kazanım verisi yüklenemedi.</div>
                )}
              </div>
            </div>

            <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                <Sliders size={14} style={{ color }} />
                İçerik Modları
              </h3>
              <div className="flex flex-col gap-2">
                {(['visual', 'auditory', 'kinesthetic'] as const).map((s) => {
                  const icons = { visual: Eye, auditory: Volume2, kinesthetic: Hand };
                  const Icon = icons[s];
                  const names = { visual: 'Görsel', auditory: 'İşitsel', kinesthetic: 'Dokunsal' };
                  const isActive = s === style;
                  return (
                    <div key={s} className="flex items-center gap-3 p-2 rounded-lg" style={{ background: isActive ? `${styleColors[s]}22` : 'rgba(255,255,255,0.03)', border: `1px solid ${isActive ? styleColors[s] + '44' : 'rgba(255,255,255,0.06)'}` }}>
                      <Icon size={14} style={{ color: styleColors[s] }} />
                      <span className="text-sm" style={{ color: isActive ? '#fff' : '#94a3b8' }}>{names[s]}</span>
                      {isActive && <span className="ml-auto text-xs px-2 py-0.5 rounded-full" style={{ background: `${styleColors[s]}33`, color: styleColors[s] }}>Aktif</span>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
