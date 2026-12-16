"use client";

import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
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
      showToast(
        "Thanks! Your Bible study topic was sent to the leaders.",
        "success"
      );
    } catch {
      showToast("Could not submit your topic right now.", "amber");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="editorial-card p-6 sm:p-8">
      <div className="border-b border-hairline pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
          Community Input
        </p>
        <h2 className="mt-1 text-xl font-bold tracking-[-0.025em] text-ink">
          Suggest a 2027 Bible Study Topic
        </h2>
        <p className="mt-1 text-xs text-[#5A5D66] sm:text-sm">
          Have a question or real-life topic you want us to unpack together?
          Send it anonymously or with your name.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            maxLength={160}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Topic idea (e.g. Navigating Career Pressure & Faith)"
            className="w-full rounded-xl border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-[#8A8E96] focus:border-ink focus:bg-white focus:outline-none"
          />
          <input
            type="text"
            maxLength={80}
            value={suggestedBy}
            onChange={(e) => setSuggestedBy(e.target.value)}
            placeholder="Your name (optional — leave blank for anonymous)"
            className="w-full rounded-xl border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-[#8A8E96] focus:border-ink focus:bg-white focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            maxLength={500}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Optional context, scriptures, or questions you'd love covered..."
            className="flex-1 rounded-xl border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-[#8A8E96] focus:border-ink focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={submitting}
            className="btn-ink inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{submitting ? "Sending..." : "Suggest Topic"}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
