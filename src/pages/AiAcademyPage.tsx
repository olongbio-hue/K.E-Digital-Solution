import React, { useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, FileText } from 'lucide-react';
import { useHub } from '../context/HubContext.tsx';

export const AiAcademyPage: React.FC = () => {
  const { courses, selectedCourseId, setSelectedCourseId, showToast } = useHub();
  const [selectedTrack, setSelectedTrack] = useState<string>('Semua');

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [regResult, setRegResult] = useState<string | null>(null);

  const tracks = ['Semua', 'Bengkel Vibe Coding', 'AI untuk Pendidik', 'Automasi Perniagaan AI', 'Kursus AI Dalam Talian'];

  const filteredCourses = useMemo(() => {
    if (selectedTrack === 'Semua') return courses;
    return courses.filter((c) => c.track === selectedTrack);
  }, [courses, selectedTrack]);

  const activeCourse = courses.find((c) => c.id === selectedCourseId) || filteredCourses[0] || courses[0];

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setRegResult(null);
    try {
      const res = await fetch('/api/enrollments/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId: activeCourse.id,
          fullName,
          email,
          phone,
          organization,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Ralat pendaftaran.');
      } else {
        setRegResult(data.message);
        setFullName('');
        setEmail('');
        setPhone('');
        setOrganization('');
        showToast('Draf pendaftaran kursus disimpan dan dimaklumkan ke Telegram.');
      }
    } catch {
      showToast('Tidak dapat menghantar pendaftaran buat masa ini.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="space-y-3 border-b border-hairline pb-8">
        <p className="text-xs font-semibold text-brand-accent">Akademi AI · Latihan Cikgu Fed</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-brand-deep headline-balance">
          Kursus AI Dalam Talian, Bengkel Vibe Coding &amp; Laluan Pendidik
        </h1>
        <p className="text-sm sm:text-base text-ink-secondary max-w-2xl">
          Laluan pembelajaran berstruktur yang disediakan untuk penjejakan pendaftaran pelajar
          Supabase, modul pelajaran video masa hadapan, dan sijil tamat kohort.
        </p>
      </div>

      {/* Penapis Laluan */}
      <div className="flex flex-wrap gap-2">
        {tracks.map((track) => (
          <button
            key={track}
            type="button"
            onClick={() => setSelectedTrack(track)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
              selectedTrack === track
                ? 'bg-brand text-on-brand'
                : 'bg-card border border-hairline text-ink-secondary hover:text-brand-deep'
            }`}
          >
            {track}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Senarai Kursus */}
        <div className="lg:col-span-5 space-y-4">
          {filteredCourses.map((course) => (
            <button
              key={course.id}
              type="button"
              onClick={() => {
                setSelectedCourseId(course.id);
                setRegResult(null);
              }}
              className={`w-full text-left rounded-2xl border p-5 transition-all space-y-2 ${
                activeCourse.id === course.id
                  ? 'border-brand-accent bg-brand-soft/80 shadow-sm'
                  : 'border-hairline bg-card hover:border-brand-accent/50'
              }`}
            >
              <p className="text-xs font-medium text-ink-muted">
                {course.track} ·{' '}
                {course.level === 'Beginner'
                  ? 'Asas'
                  : course.level === 'Intermediate'
                    ? 'Pertengahan'
                    : 'Eksekutif'}{' '}
                · {course.durationLabel}
              </p>
              <h2 className="font-display text-lg font-bold text-brand-deep">{course.title}</h2>
              <p className="text-sm text-ink-secondary line-clamp-2">{course.shortDescription}</p>
              <p className="font-mono-num text-sm font-bold text-brand-accent pt-1">
                RM {course.priceMyr.toFixed(2)}
              </p>
            </button>
          ))}
        </div>

        {/* Butiran Kursus & Pendaftaran */}
        <div className="lg:col-span-7 card-elevated rounded-2xl p-7 sm:p-8 space-y-7">
          <div className="space-y-2 border-b border-hairline pb-6">
            <p className="text-xs font-semibold text-brand-accent">
              {activeCourse.track} · {activeCourse.formatLabel}
            </p>
            <h2 className="font-display text-2xl font-bold text-brand-deep">{activeCourse.title}</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">{activeCourse.description}</p>
            <p className="font-mono-num text-xl font-bold text-brand-deep pt-2">
              RM {activeCourse.priceMyr.toFixed(2)}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-brand-deep">
                <BookOpen className="w-4 h-4 text-brand-accent" />
                <h3>Modul Kurikulum</h3>
              </div>
              <ul className="space-y-2 text-sm text-ink-secondary">
                {activeCourse.syllabus.map((mod) => (
                  <li key={mod} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-brand-accent shrink-0 mt-0.5" />
                    <span>{mod}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-brand-deep">
                <FileText className="w-4 h-4 text-brand-accent" />
                <h3>Bahan Pembelajaran</h3>
              </div>
              <ul className="space-y-2 text-sm text-ink-secondary">
                {activeCourse.learningMaterials.map((mat) => (
                  <li key={mat} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-brand-accent shrink-0 mt-0.5" />
                    <span>{mat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Borang Pendaftaran */}
          <form onSubmit={handleRegister} className="pt-6 border-t border-hairline space-y-4">
            <h3 className="font-display text-lg font-bold text-brand-deep">
              Pendaftaran Kursus (Mod Pratonton)
            </h3>
            {regResult && (
              <div className="rounded-xl border border-brand-accent/30 bg-brand-soft p-4 text-xs text-brand-deep">
                {regResult}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1">Nama Penuh</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Nama penuh anda"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-brand-accent focus:bg-card"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1">Alamat E-mel</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="anda@contoh.my"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-brand-accent focus:bg-card"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1">Nombor WhatsApp / Telegram</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+6012-3456789"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-brand-accent focus:bg-card"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-ink-secondary mb-1">Sekolah / Syarikat</label>
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="Nama organisasi (pilihan)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-canvas border border-hairline text-sm text-ink placeholder-ink-muted focus:outline-none focus:border-brand-accent focus:bg-card"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-60 text-on-brand text-sm font-semibold transition-colors"
            >
              {submitting ? 'Menghantar Pendaftaran...' : 'Daftar Tempat (Mod Pratonton)'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
