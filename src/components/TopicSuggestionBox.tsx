"use client";

import { useState, type FormEvent } from "react";
import { Lightbulb, Send } from "lucide-react";
import { useUI } from "./ToastProvider";

export function TopicSuggestionBox() {
  const { showToast } = useUI();
  const [topic, setTopic] = useState("");
  const [details, setDetails] = useState("");
  const [suggestedBy, setSuggestedBy] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!topic.trim() || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/topics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: topic.trim(),
          details: details.trim() || null,
          suggestedBy: suggestedBy.trim() || null,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      setTopic("");
      setDetails("");
      setSuggestedBy("");
      showToast("Thanks! Your Bible study topic was sent to the leaders.", "success");
    } catch {
      showToast("Could not submit your topic right now.", "amber");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-2xl border border-amber-500/30 bg-slate-900 p-5 shadow-xl sm:p-6">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/35 bg-amber-500/15 text-amber-400">
          <Lightbulb className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-base font-extrabold text-white">
            Suggest a 2027 Bible Study Topic
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Have a question or real-life topic you want us to unpack together?
            Send it anonymously or with your name.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            maxLength={160}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Topic idea (e.g. Navigating Career Pressure & Faith)"
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
          />
          <input
            type="text"
            maxLength={80}
            value={suggestedBy}
            onChange={(e) => setSuggestedBy(e.target.value)}
            placeholder="Your name (optional — leave blank for anonymous)"
            className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            maxLength={500}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Optional context, scriptures, or questions you'd love covered..."
            className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-black text-slate-950 transition hover:bg-amber-400 disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            <span>{submitting ? "Sending..." : "Suggest Topic"}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
