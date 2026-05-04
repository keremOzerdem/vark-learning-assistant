import type { QuizQuestion, Course } from './types';

export const varkQuestions: QuizQuestion[] = [
  {
    id: 1,
    question: 'Yeni bir konuyu öğrenirken ne yaparsın?',
    options: [
      { label: 'Şemalar, grafikler ve görsel materyaller kullanırım', value: 'visual' },
      { label: 'Sesli açıklamalar dinler veya okurum', value: 'auditory' },
      { label: 'Alıştırma yaparak ve deneyimleyerek öğrenirim', value: 'kinesthetic' },
    ],
  },
  {
    id: 2,
    question: 'Bir şeyi hatırlamaya çalışırken ne yaparsın?',
    options: [
      { label: 'Zihnimde görsel bir resim canlandırırım', value: 'visual' },
      { label: 'Sesini veya söyleniş şeklini hatırlarım', value: 'auditory' },
      { label: 'O şeyle ilgili yaptıklarımı hatırlarım', value: 'kinesthetic' },
    ],
  },
  {
    id: 3,
    question: 'Sınav için en iyi nasıl çalışırsın?',
    options: [
      { label: 'Renkli notlar ve zihin haritaları yaparak', value: 'visual' },
      { label: 'Konuyu yüksek sesle tekrar ederek', value: 'auditory' },
      { label: 'Sorular çözerek ve pratik yaparak', value: 'kinesthetic' },
    ],
  },
  {
    id: 4,
    question: 'Boş vakitlerinde ne tür aktiviteleri tercih edersin?',
    options: [
      { label: 'Film izleme, fotoğrafçılık, resim yapma', value: 'visual' },
      { label: 'Müzik dinleme, podcast, sohbet etme', value: 'auditory' },
      { label: 'Spor, dans, el işi, laboratuvar deneyleri', value: 'kinesthetic' },
    ],
  },
  {
    id: 5,
    question: 'Yeni bir teknolojik ürün aldığında ne yaparsın?',
    options: [
      { label: 'Önce kullanım kılavuzunu veya videoyu izlerim', value: 'visual' },
      { label: 'Birine sormayı veya bir açıklama dinlemeyi tercih ederim', value: 'auditory' },
      { label: 'Doğrudan denemeye başlarım, hissederek öğrenirim', value: 'kinesthetic' },
    ],
  },
  {
    id: 6,
    question: 'Bir matematik konusunu öğrenirken ne tercih edersin?',
    options: [
      { label: 'Adım adım görsel çizimler ve tablolar', value: 'visual' },
      { label: 'Öğretmenin sesli açıklaması veya podcast', value: 'auditory' },
      { label: 'Çok sayıda soru çözerek', value: 'kinesthetic' },
    ],
  },
  {
    id: 7,
    question: 'Bir yeri bulmana yardım edildiğinde hangisini tercih edersin?',
    options: [
      { label: 'Harita veya şema çizilmesini', value: 'visual' },
      { label: 'Sözel yol tarifi verilmesini', value: 'auditory' },
      { label: 'Birinin seninle birlikte götürmesini', value: 'kinesthetic' },
    ],
  },
  {
    id: 8,
    question: 'Bir konuyu başkasına anlatırken nasıl yaparsın?',
    options: [
      { label: 'Çizimler, şemalar ve tahta kullanarak', value: 'visual' },
      { label: 'Konuşarak ve açıklayarak', value: 'auditory' },
      { label: 'Örnekler ve demonstrasyon yaparak', value: 'kinesthetic' },
    ],
  },
];

export const sampleCourses: Course[] = [
  { id: '1', name: 'Fizik', subject: 'Manyetizma', progress: 80, icon: '⚡' },
  { id: '2', name: 'Biyoloji', subject: 'Hücre Bölünmesi', progress: 40, icon: '🧬' },
  { id: '3', name: 'Matematik', subject: 'Trigonometri', progress: 65, icon: '📐' },
  { id: '4', name: 'Kimya', subject: 'Organik Kimya', progress: 30, icon: '🧪' },
  { id: '5', name: 'Tarih', subject: 'Osmanlı Tarihi', progress: 55, icon: '📜' },
];

export const styleLabels: Record<string, string> = {
  visual: 'Görsel',
  auditory: 'İşitsel',
  kinesthetic: 'Dokunsal',
};

export const styleDescriptions: Record<string, string> = {
  visual: 'Görsel öğrenen olarak şemalar, grafikler ve animasyonlarla en iyi öğrenirsin.',
  auditory: 'İşitsel öğrenen olarak sesli anlatımlar ve podcastlerle en iyi öğrenirsin.',
  kinesthetic: 'Dokunsal öğrenen olarak pratik çalışmalar ve simülasyonlarla en iyi öğrenirsin.',
};
