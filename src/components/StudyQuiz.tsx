"use client";

import { useState } from "react";
import {
  CheckCircle2,
  RotateCcw,
  Share2,
  Sparkles,
  Trophy,
  XCircle,
} from "lucide-react";
import type { StudyQuizQuestion } from "@/data/studyQuizzes";

interface StudyQuizProps {
  studyId: string;
  studyTitle: string;
  questions: StudyQuizQuestion[];
}

export function StudyQuiz({
  studyId,
  studyTitle,
  questions,
}: StudyQuizProps) {
  const [step, setStep] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  if (!questions || questions.length === 0) return null;

  const current = questions[step];
  const answered = selectedIdx !== null;
  const isCorrect = selectedIdx === current.correctIndex;

  function handleChoose(idx: number) {
    if (answered) return;
    setSelectedIdx(idx);
    if (idx === current.correctIndex) {
      setScore((s) => s + 1);
    }
  }

  function handleNext() {
    if (step + 1 < questions.length) {
      setStep((s) => s + 1);
      setSelectedIdx(null);
    } else {
      setFinished(true);
    }
  }

  function handleReset() {
    setStep(0);
    setSelectedIdx(null);
    setScore(0);
    setFinished(false);
  }

  const shareHref = `https://wa.me/?text=${encodeURIComponent(
    `I just scored ${score}/${questions.length} on the "${studyTitle}" Bible Study Quiz at LCC Young Adults! Try beating my score: https://young-adults-six.vercel.app/studies/${studyId}`
  )}`;

  return (
    <section className="w-full bg-[#0E1015] py-14 text-white sm:py-16">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/15 pb-5">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F2A154]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Test Your Memory · 4 Questions</span>
            </p>
            <h2 className="font-display mt-1 text-3xl font-extrabold uppercase italic tracking-[0.02em] text-white sm:text-4xl">
              Quick Study Challenge
            </h2>
          </div>

          {!finished && (
            <span className="text-xs font-bold uppercase tracking-[0.14em] tabular-nums text-white/60">
              Question {step + 1} of {questions.length} · Score {score}
            </span>
          )}
        </div>

        {finished ? (
          <div className="animate-pan-content mx-auto max-w-2xl border border-[#F2A154]/35 bg-[#161922] p-7 text-center sm:p-10">
            <Trophy className="mx-auto h-10 w-10 text-[#F2A154]" />
            <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F2A154]">
              Quiz Complete
            </p>
            <h3 className="font-display mt-1 text-4xl font-extrabold uppercase italic text-white sm:text-5xl">
              You Scored {score} / {questions.length}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-white/70">
              {score === questions.length
                ? "Perfect score! You really locked in the takeaways from this study."
                : score >= Math.ceil(questions.length * 0.7)
                  ? "Solid work! Challenge a friend from your Sabbath circle to beat your score."
                  : "Good run — scroll up through the key points and try again!"}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a
                href={shareHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-wa inline-flex h-11 items-center gap-2 px-5 text-xs font-bold uppercase tracking-[0.1em]"
              >
                <Share2 className="h-4 w-4" />
                <span>Challenge Friends on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-11 items-center gap-2 border border-white/25 bg-white/5 px-5 text-xs font-bold uppercase tracking-[0.1em] text-white transition hover:border-white hover:bg-white hover:text-[#0A0B0E]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Play Again</span>
              </button>
            </div>
          </div>
        ) : (
          <div
            key={step}
            className="animate-pan-content mx-auto max-w-3xl border border-white/15 bg-[#161922] p-6 sm:p-8"
          >
            {/* Progress bar */}
            <div className="mb-6 h-1 w-full overflow-hidden bg-white/10">
              <div
                className="h-full bg-gradient-to-r from-[#B8281E] to-[#F2A154] transition-all duration-300"
                style={{
                  width: `${((step + (answered ? 1 : 0)) / questions.length) * 100}%`,
                }}
              />
            </div>

            <h3 className="font-serif text-xl leading-snug text-white sm:text-2xl">
              {current.question}
            </h3>

            <div className="mt-6 grid grid-cols-1 gap-3">
              {current.options.map((opt, idx) => {
                const isPicked = selectedIdx === idx;
                const isRightOption = idx === current.correctIndex;
                let style =
                  "border-white/15 bg-black/35 text-white/85 hover:border-[#F2A154]/60 hover:bg-white/[0.06]";
                if (answered) {
                  if (isRightOption) {
                    style =
                      "border-emerald-400 bg-emerald-500/15 text-emerald-100";
                  } else if (isPicked) {
                    style = "border-[#B8281E] bg-[#B8281E]/20 text-rose-100";
                  } else {
                    style = "border-white/10 bg-black/20 text-white/40";
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={answered}
                    onClick={() => handleChoose(idx)}
                    className={`flex items-center justify-between gap-3 border px-4 py-3.5 text-left text-sm font-medium transition ${style}`}
                  >
                    <span className="flex items-start gap-3">
                      <span className="mt-0.5 text-xs font-bold uppercase tracking-wider text-[#F2A154]">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span>{opt}</span>
                    </span>
                    {answered && isRightOption && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    )}
                    {answered && isPicked && !isRightOption && (
                      <XCircle className="h-4 w-4 shrink-0 text-[#B8281E]" />
                    )}
                  </button>
                );
              })}
            </div>

            {answered && (
              <div className="animate-pan-content mt-5 flex flex-col justify-between gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
                <p className="text-sm leading-relaxed text-white/80">
                  <span
                    className={`mr-2 font-bold uppercase tracking-[0.08em] ${
                      isCorrect ? "text-emerald-300" : "text-[#F2A154]"
                    }`}
                  >
                    {isCorrect ? "Spot on!" : "Good to know:"}
                  </span>
                  {current.explanation}
                </p>
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-copper inline-flex h-10 shrink-0 items-center justify-center px-5 text-xs font-bold uppercase tracking-[0.12em]"
                >
                  {step + 1 < questions.length
                    ? "Next Question →"
                    : "See Score →"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
