import React, { useMemo, useState } from 'react';
import { Award, BookCheck, CheckCircle2, GraduationCap } from 'lucide-react';
import { useUmmah } from '../context/UmmahContext';
import { KNOWLEDGE_TOPICS, type LearningLevel } from '../data/islamicKnowledge';

export function LearnSection() {
  const { progress, updateProgress } = useUmmah();
  const [levelFilter, setLevelFilter] = useState<'All' | LearningLevel>('All');
  const [selectedTopicId, setSelectedTopicId] = useState<string>(KNOWLEDGE_TOPICS[0].id);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const visibleTopics = useMemo(() => {
    if (levelFilter === 'All') return KNOWLEDGE_TOPICS;
    return KNOWLEDGE_TOPICS.filter((t) => t.level === levelFilter);
  }, [levelFilter]);

  const activeTopic =
    KNOWLEDGE_TOPICS.find((t) => t.id === selectedTopicId) || visibleTopics[0] || KNOWLEDGE_TOPICS[0];

  const toggleLessonComplete = (lessonId: string) => {
    const exists = progress.completedLessons.includes(lessonId);
    const next = exists
      ? progress.completedLessons.filter((id) => id !== lessonId)
      : [...progress.completedLessons, lessonId];
    updateProgress({ completedLessons: next });
  };

  const submitQuiz = () => {
    let score = 0;
    activeTopic.quiz.forEach((q) => {
      if (answers[q.id] === q.correctIndex) score += 1;
    });
    const pct = Math.round((score / activeTopic.quiz.length) * 100);
    updateProgress({
      quizScores: {
        ...progress.quizScores,
        [activeTopic.id]: pct,
      },
    });
  };

  const totalLessonsCount = KNOWLEDGE_TOPICS.reduce((sum, t) => sum + t.lessons.length, 0);
  const completedCount = progress.completedLessons.length;

  return (
    <div className="space-y-6">
      <header className="rounded-3xl bg-[#022C22] text-[#F8F5EC] p-6 sm:p-8 border border-[#C6A45C]/25 islamic-geometric-bg flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs text-[#C6A45C]">Structured Islamic Education</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
            Islamic Knowledge Centre
          </h1>
          <p className="text-sm text-[#D8E2DD] mt-2 max-w-2xl">
            Explore 12 foundational disciplines across Beginner, Intermediate, and Advanced paths with lessons, verified sources, and interactive quizzes.
          </p>
        </div>

        <div className="px-5 py-3.5 rounded-2xl bg-[#064E3B] border border-[#C6A45C]/25 text-right">
          <p className="text-xs text-[#C6A45C]">Learning Progress</p>
          <p className="font-mono-tabular text-2xl font-semibold">
            {completedCount} / {totalLessonsCount} Lessons
          </p>
        </div>
      </header>

      {/* Level Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
          <button
            key={lvl}
            onClick={() => setLevelFilter(lvl)}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              levelFilter === lvl
                ? 'bg-[#064E3B] text-[#FFFFFF]'
                : 'bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/20'
            }`}
          >
            {lvl} Path
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* 12 Discipline Selector */}
        <aside className="lg:col-span-4 space-y-2">
          {visibleTopics.map((topic) => {
            const active = topic.id === activeTopic.id;
            const quizPct = progress.quizScores[topic.id];
            return (
              <button
                key={topic.id}
                onClick={() => setSelectedTopicId(topic.id)}
                className={`w-full text-left p-4 rounded-2xl border transition-colors ${
                  active
                    ? 'bg-[#064E3B] text-[#FFFFFF] border-[#064E3B]'
                    : 'bg-[#FFFFFF] dark:bg-[#022C22] border-[#064E3B]/12 dark:border-[#C6A45C]/18 hover:border-[#C6A45C]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm">{topic.title}</span>
                  <span className="font-arabic text-base text-[#C6A45C]">{topic.arabicTerm}</span>
                </div>
                <p className={`text-xs mt-1 ${active ? 'text-[#D8E2DD]' : 'text-[#2D473F] dark:text-[#C5D1CC]'}`}>
                  {topic.level} · {topic.lessons.length} lessons
                  {quizPct !== undefined ? ` · Quiz ${quizPct}%` : ''}
                </p>
              </button>
            );
          })}
        </aside>

        {/* Lessons & Interactive Quiz */}
        <div className="lg:col-span-8 space-y-6">
          <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs text-[#C6A45C]">{activeTopic.level} Path</p>
                <h2 className="font-display text-3xl font-semibold">{activeTopic.title}</h2>
              </div>
              <span className="font-arabic text-2xl text-[#064E3B] dark:text-[#C6A45C]">
                {activeTopic.arabicTerm}
              </span>
            </div>
            <p className="text-sm text-[#2D473F] dark:text-[#D8E2DD] leading-relaxed">
              {activeTopic.overview}
            </p>
          </div>

          {/* Lessons */}
          <div className="space-y-4">
            {activeTopic.lessons.map((lesson) => {
              const done = progress.completedLessons.includes(lesson.id);
              return (
                <article
                  key={lesson.id}
                  className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-base flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-[#C6A45C]" />
                        <span>{lesson.title}</span>
                      </h3>
                      <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC] mt-1">{lesson.reference}</p>
                    </div>
                    <button
                      onClick={() => toggleLessonComplete(lesson.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold ${
                        done
                          ? 'bg-[#064E3B] text-[#FFFFFF]'
                          : 'bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/15 dark:border-[#C6A45C]/20'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#C6A45C]" />
                      <span>{done ? 'Completed' : 'Mark Complete'}</span>
                    </button>
                  </div>

                  <p className="text-sm leading-relaxed">{lesson.summary}</p>

                  <ul className="space-y-1.5 text-sm text-[#2D473F] dark:text-[#D8E2DD] list-disc pl-5">
                    {lesson.keyPoints.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>

          {/* Quiz */}
          <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-semibold flex items-center gap-2">
                <BookCheck className="w-5 h-5 text-[#C6A45C]" />
                <span>Knowledge Check</span>
              </h3>
              {progress.quizScores[activeTopic.id] !== undefined && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#064E3B] dark:text-[#C6A45C]">
                  <Award className="w-4 h-4" />
                  <span>Saved Score: {progress.quizScores[activeTopic.id]}%</span>
                </span>
              )}
            </div>

            {activeTopic.quiz.map((q, qIdx) => {
              const picked = answers[q.id];
              return (
                <div key={q.id} className="space-y-2.5">
                  <p className="text-sm font-semibold">
                    {qIdx + 1}. {q.question}
                  </p>
                  <div className="space-y-2">
                    {q.options.map((opt, optIdx) => {
                      const selected = picked === optIdx;
                      return (
                        <button
                          key={optIdx}
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                          className={`w-full text-left px-4 py-2.5 rounded-xl text-xs sm:text-sm border transition-colors ${
                            selected
                              ? 'bg-[#064E3B] text-[#FFFFFF] border-[#064E3B]'
                              : 'bg-[#F8F5EC] dark:bg-[#011F1A] border-[#064E3B]/10 dark:border-[#C6A45C]/15'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {picked !== undefined && (
                    <p
                      className={`text-xs leading-relaxed ${
                        picked === q.correctIndex
                          ? 'text-[#064E3B] dark:text-[#C6A45C]'
                          : 'text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {picked === q.correctIndex ? 'Correct: ' : 'Review: '}
                      {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}

            <button
              onClick={submitQuiz}
              className="px-5 py-2.5 rounded-xl bg-[#064E3B] text-[#FFFFFF] text-xs font-semibold hover:bg-[#022C22]"
            >
              Save Quiz Score
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
