import type { UserProfile, Course } from '../types';
import { styleLabels, styleDescriptions } from '../data';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, Tooltip } from 'recharts';
import { Bell, Search, BookOpen, Target, TrendingUp, ChevronRight } from 'lucide-react';

interface Props {
  profile: UserProfile;
  courses: Course[];
  onSelectCourse: (course: Course) => void;
  onResetProfile: () => void;
  onLogout: () => void;
}

const styleColors: Record<string, string> = {
  visual: '#7c3aed',
  auditory: '#3b82f6',
  kinesthetic: '#06b6d4',
};

const styleEmojis: Record<string, string> = {
  visual: '👁️',
  auditory: '👂',
  kinesthetic: '✋',
};

export default function Dashboard({ profile, courses, onSelectCourse, onResetProfile, onLogout }: Props) {
  const radarData = [
    { subject: 'Görsel', value: profile.varkScores.visual, fullMark: 100 },
    { subject: 'İşitsel', value: profile.varkScores.auditory, fullMark: 100 },
    { subject: 'Dokunsal', value: profile.varkScores.kinesthetic, fullMark: 100 },
  ];

  const dominantColor = styleColors[profile.dominantStyle];
  const yksProgress = courses.length
    ? Math.round(courses.reduce((acc, c) => acc + c.progress, 0) / courses.length)
    : 0;

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #050d1a 0%, #0a1628 100%)' }}>
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-4 sticky top-0 z-10" style={{ background: 'rgba(5,13,26,0.8)', backdropFilter: 'blur(12px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm" style={{ background: 'linear-gradient(135deg, #7c3aed, #3b82f6)' }}>🎓</div>
          <span className="font-semibold text-white">ÖğrenAsistan</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-slate-400 text-sm" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <Search size={14} />
            <span>Ders veya konu ara...</span>
          </div>
          <button className="p-2 rounded-lg text-slate-400" style={{ background: 'rgba(255,255,255,0.05)' }}>
            <Bell size={16} />
          </button>
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(124,58,237,0.4)' }}>
            <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white" style={{ background: dominantColor }}>
              {profile.name.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm text-white font-medium">{profile.name}</span>
          </div>
          <button
            onClick={onLogout}
            className="px-3 py-2 rounded-lg text-xs text-slate-300 hover:text-white"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
          >
            Çıkış
          </button>
        </div>
      </nav>

      <div className="p-6 max-w-7xl mx-auto">
        {/* Welcome */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">Merhaba {profile.name}! 👋</h1>
          <p className="text-slate-400 mt-1">{styleDescriptions[profile.dominantStyle]}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            {/* VARK Profile Card */}
            <div className="rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                <TrendingUp size={16} style={{ color: dominantColor }} />
                VARK Profilim
              </h2>
              <div className="flex items-center gap-6">
                <div style={{ width: 180, height: 160 }}>
                  <RadarChart width={180} height={160} data={radarData}>
                    <PolarGrid stroke="rgba(255,255,255,0.1)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{ background: '#0f1e35', border: '1px solid rgba(124,58,237,0.4)', borderRadius: 8, color: '#e2e8f0' }}
                      formatter={(v) => [`%${v}`, '']}
                    />
                    <Radar dataKey="value" stroke={dominantColor} fill={dominantColor} fillOpacity={0.25} />
                  </RadarChart>
                </div>
                <div className="flex flex-col gap-3 flex-1">
                  {(['visual', 'auditory', 'kinesthetic'] as const).map((style) => (
                    <div key={style}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-300">{styleEmojis[style]} {styleLabels[style]}</span>
                        <span className="font-semibold" style={{ color: styleColors[style] }}>%{profile.varkScores[style]}</span>
                      </div>
                      <div className="h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
                        <div
                          className="h-2 rounded-full transition-all"
                          style={{ width: `${profile.varkScores[style]}%`, background: styleColors[style] }}
                        />
                      </div>
                    </div>
                  ))}
                  <div className="mt-2 px-3 py-2 rounded-lg text-sm text-center font-medium" style={{ background: `${dominantColor}22`, color: dominantColor, border: `1px solid ${dominantColor}44` }}>
                    Baskın stil: {styleEmojis[profile.dominantStyle]} {styleLabels[profile.dominantStyle]}
                  </div>
                </div>
              </div>
            </div>

            {/* Courses */}
            <div className="rounded-2xl p-6" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                <BookOpen size={16} style={{ color: '#3b82f6' }} />
                Derslerim
              </h2>
              <div className="flex flex-col gap-3">
                {courses.map((course) => (
                  <button
                    key={course.id}
                    onClick={() => onSelectCourse(course)}
                    className="w-full flex items-center gap-4 p-4 rounded-xl text-left transition-all group"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(124,58,237,0.4)';
                      (e.currentTarget as HTMLButtonElement).style.background = 'rgba(124,58,237,0.08)';
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.06)';
                      (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.03)';
                    }}
                  >
                    <div className="text-2xl w-10 h-10 flex items-center justify-center rounded-lg" style={{ background: 'rgba(255,255,255,0.06)' }}>
                      {course.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-white font-medium">{course.name}</span>
                        <span className="text-sm font-semibold" style={{ color: course.progress > 60 ? '#10b981' : '#f59e0b' }}>%{course.progress}</span>
                      </div>
                      <div className="text-xs text-slate-400 mb-2">{course.subject}</div>
                      <div className="h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
                        <div
                          className="h-1.5 rounded-full"
                          style={{ width: `${course.progress}%`, background: 'linear-gradient(90deg, #7c3aed, #3b82f6)' }}
                        />
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-slate-500 group-hover:text-slate-300 transition-colors" />
                  </button>
                ))}
                {courses.length === 0 && (
                  <div
                    className="p-4 rounded-xl text-sm text-slate-400"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
                  >
                    Bu sınıf için ders bulunamadı.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="flex flex-col gap-6">
            {/* YKS Roadmap */}
            <div className="rounded-2xl p-6 text-center" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <Target size={20} className="mx-auto mb-2 text-purple-400" />
              <h2 className="text-base font-semibold text-white mb-4">YKS Yol Haritası</h2>
              <div className="relative w-32 h-32 mx-auto mb-4">
                <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
                  <circle
                    cx="60" cy="60" r="50" fill="none"
                    stroke="url(#grad)"
                    strokeWidth="10"
                    strokeDasharray={`${2 * Math.PI * 50}`}
                    strokeDashoffset={`${2 * Math.PI * 50 * (1 - yksProgress / 100)}`}
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#7c3aed" />
                      <stop offset="100%" stopColor="#3b82f6" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-white">%{yksProgress}</span>
                  <span className="text-xs text-slate-400">tamamlandı</span>
                </div>
              </div>
              <p className="text-sm text-slate-400">Hedefe <span className="text-white font-semibold">%{100 - yksProgress}</span> kaldı</p>
            </div>

            {/* Learning Style Tips */}
            <div className="rounded-2xl p-6" style={{ background: `${dominantColor}11`, border: `1px solid ${dominantColor}33` }}>
              <h2 className="text-base font-semibold text-white mb-3">💡 Öğrenme İpuçları</h2>
              <ul className="text-sm text-slate-300 flex flex-col gap-2">
                {profile.dominantStyle === 'visual' && <>
                  <li>✅ Renkli notlar ve zihin haritaları kullan</li>
                  <li>✅ Grafik ve şemalarla çalış</li>
                  <li>✅ 3D simülasyonları tercih et</li>
                </>}
                {profile.dominantStyle === 'auditory' && <>
                  <li>✅ Konuları sesli tekrar et</li>
                  <li>✅ Podcast ve sesli anlatımları dinle</li>
                  <li>✅ Grup tartışmalarına katıl</li>
                </>}
                {profile.dominantStyle === 'kinesthetic' && <>
                  <li>✅ Bol soru çöz, pratik yap</li>
                  <li>✅ Simülasyon ve deneyleri dene</li>
                  <li>✅ Adım adım alıştırma yap</li>
                </>}
              </ul>
            </div>

            {/* Reset */}
            <button
              onClick={onResetProfile}
              className="w-full py-3 rounded-xl text-sm text-slate-400 transition-all hover:text-white"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              🔄 Testi Yeniden Yap
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
