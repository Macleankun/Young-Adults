"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Download, Share2, Sparkles, X } from "lucide-react";
import { useUI } from "./ToastProvider";

export interface StoryCardPayload {
  eyebrow: string;
  quote: string;
  attribution: string;
}

interface StoryCardModalProps {
  payload: StoryCardPayload | null;
  onClose: () => void;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.replace(/\s+/g, " ").trim().split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines) {
    const consumed = lines.join(" ").split(" ").length;
    if (consumed < words.length) {
      lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[.,;:!?-]*$/, "")}...`;
    }
  }
  return lines;
}

function renderStoryCardDataUrl(payload: StoryCardPayload): string {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  // 1. Deep Obsidian Base
  ctx.fillStyle = "#0A0B0E";
  ctx.fillRect(0, 0, W, H);

  // 2. Warm Sunset Amber & Cross Crimson Ambient Blooms
  const topGlow = ctx.createRadialGradient(W * 0.82, H * 0.14, 20, W * 0.82, H * 0.14, 620);
  topGlow.addColorStop(0, "rgba(184, 40, 30, 0.28)");
  topGlow.addColorStop(1, "rgba(10, 11, 14, 0)");
  ctx.fillStyle = topGlow;
  ctx.fillRect(0, 0, W, H);

  const horizonGlow = ctx.createRadialGradient(W * 0.5, H * 0.88, 30, W * 0.5, H * 0.88, 760);
  horizonGlow.addColorStop(0, "rgba(242, 161, 84, 0.34)");
  horizonGlow.addColorStop(0.48, "rgba(184, 40, 30, 0.14)");
  horizonGlow.addColorStop(1, "rgba(10, 11, 14, 0)");
  ctx.fillStyle = horizonGlow;
  ctx.fillRect(0, 0, W, H);

  // 3. Subtle Editorial Frame Hairline
  ctx.strokeStyle = "rgba(242, 161, 84, 0.22)";
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, W - 112, H - 112);

  // 4. Top Brand Masthead
  ctx.textAlign = "center";
  ctx.fillStyle = "#F2A154";
  ctx.font = '700 26px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText("LILONGWE CENTRAL SDA · YOUNG ADULTS", W / 2, 172);

  // Crimson accent rule
  ctx.fillStyle = "#B8281E";
  ctx.fillRect(W / 2 - 58, 202, 116, 5);

  // 5. Eyebrow Category Label
  ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
  ctx.font = '700 24px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText(payload.eyebrow.toUpperCase(), W / 2, 370);

  // Decorative Oversized Opening Quote Mark
  ctx.fillStyle = "rgba(242, 161, 84, 0.28)";
  ctx.font = 'italic 700 180px Georgia, "Times New Roman", serif';
  ctx.fillText("“", W / 2, 520);

  // 6. Clean Auto-Sized Serif Quote Body
  const cleanQuote = payload.quote
    .replace(/^[“"]+|[”"]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();

  const fontSize =
    cleanQuote.length > 210 ? 48 : cleanQuote.length > 125 ? 56 : 64;
  const lineHeight = Math.round(fontSize * 1.42);
  ctx.font = `400 ${fontSize}px Georgia, "Times New Roman", serif`;
  ctx.fillStyle = "#F6F2EB";

  const lines = wrapTextLines(ctx, cleanQuote, W - 210, 11);
  const blockHeight = lines.length * lineHeight;
  let startY = Math.max(570, Math.round(H * 0.49 - blockHeight / 2));

  for (const line of lines) {
    ctx.fillText(line, W / 2, startY);
    startY += lineHeight;
  }

  // 7. Attribution in Sunset Amber
  const attrY = Math.min(H - 340, startY + 70);
  ctx.fillStyle = "#F2A154";
  ctx.fillRect(W / 2 - 36, attrY - 46, 72, 3);
  ctx.font = '700 30px "Plus Jakarta Sans", -apple-system, sans-serif';
  const attrLines = wrapTextLines(ctx, payload.attribution.toUpperCase(), W - 200, 2);
  attrLines.forEach((aLine, idx) => {
    ctx.fillText(aLine, W / 2, attrY + idx * 42);
  });

  // 8. Subtle Lilongwe Hills Silhouette along Bottom
  ctx.beginPath();
  ctx.moveTo(56, H - 150);
  ctx.quadraticCurveTo(W * 0.28, H - 220, W * 0.54, H - 165);
  ctx.quadraticCurveTo(W * 0.78, H - 120, W - 56, H - 175);
  ctx.lineTo(W - 56, H - 56);
  ctx.lineTo(56, H - 56);
  ctx.closePath();
  ctx.fillStyle = "rgba(6, 7, 10, 0.72)";
  ctx.fill();

  // 9. Bottom URL Footer
  ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
  ctx.font = '600 24px "Plus Jakarta Sans", -apple-system, sans-serif';
  ctx.fillText("young-adults-six.vercel.app", W / 2, H - 104);

  return canvas.toDataURL("image/png");
}

export function StoryCardModal({ payload, onClose }: StoryCardModalProps) {
  const { showToast } = useUI();
  const [mounted, setMounted] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>("");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!payload) {
      setPreviewUrl("");
      return;
    }
    const url = renderStoryCardDataUrl(payload);
    setPreviewUrl(url);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [payload, onClose]);

  if (!mounted || !payload) return null;

  const handleDownload = () => {
    if (!previewUrl) return;
    const a = document.createElement("a");
    a.href = previewUrl;
    a.download = "lcc-young-adults-story.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast("Saved 9:16 Story Card PNG! Ready for WhatsApp Status or IG.", "success");
  };

  const handleNativeShare = async () => {
    if (!previewUrl) return;
    try {
      const res = await fetch(previewUrl);
      const blob = await res.blob();
      const file = new File([blob], "lcc-young-adults-story.png", {
        type: "image/png",
      });

      if (
        typeof navigator !== "undefined" &&
        navigator.share &&
        navigator.canShare?.({ files: [file] })
      ) {
        await navigator.share({
          files: [file],
          title: payload.attribution,
          text: `"${payload.quote}" — ${payload.attribution}`,
        });
        return;
      }
    } catch {
      // Fall back to direct PNG download
    }
    handleDownload();
  };

  return createPortal(
    <div
      className="animate-backdrop-fade fixed inset-0 z-[150] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Shareable WhatsApp Status & Story Card Generator"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-pop flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden border border-white/15 bg-[#0A0B0E] text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F2A154]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>9:16 Story Card Ready</span>
            </p>
            <h2 className="font-display text-xl font-extrabold uppercase italic text-white">
              WhatsApp Status &amp; Story
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Story Card preview"
            className="inline-flex h-8 w-8 items-center justify-center border border-white/15 bg-white/5 text-white transition hover:bg-[#B8281E]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-1 items-center justify-center overflow-y-auto bg-[#050608] p-4">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt={`Shareable story card: ${payload.attribution}`}
              className="max-h-[58vh] w-auto border border-white/10 shadow-2xl"
            />
          ) : (
            <p className="py-16 text-xs text-white/50">Generating card...</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 border-t border-white/10 bg-[#111319] p-4">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex h-10 items-center justify-center gap-1.5 border border-white/25 bg-white/5 text-xs font-bold uppercase tracking-[0.1em] text-white transition hover:border-white hover:bg-white hover:text-[#0A0B0E]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download PNG</span>
          </button>
          <button
            type="button"
            onClick={() => void handleNativeShare()}
            className="btn-copper inline-flex h-10 items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-[0.1em]"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Share Card</span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
