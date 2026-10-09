"use client";

import * as React from "react";
import { Share2, Copy, Check, X, MessageCircle, Send } from "lucide-react";
import { toast } from "sonner";

interface ShareModalProps {
  title: string;
  text?: string;
  url: string;
  isOpen: boolean;
  onClose: () => void;
}

export function ShareModal({ title, text, url, isOpen, onClose }: ShareModalProps) {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen) return null;

  const fullUrl = typeof window !== "undefined" && url.startsWith("/") ? `${window.location.origin}${url}` : url;
  const shareText = text ? `${title}\n\n${text}\n\n` : `${title}\n\n`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      toast.success("লিংক কপি করা হয়েছে!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("কপি করতে সমস্যা হয়েছে");
    }
  };

  const shareWhatsapp = () => {
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + fullUrl)}`, "_blank");
  };

  const shareTelegram = () => {
    window.open(`https://t.me/share/url?url=${encodeURIComponent(fullUrl)}&text=${encodeURIComponent(title)}`, "_blank");
  };

  const shareFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(fullUrl)}`, "_blank");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="brutal-card w-full max-w-md bg-[var(--bg-surface)] border-brutal shadow-hard-lg p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--border-strong)]/20 pb-3">
          <div className="flex items-center gap-2">
            <Share2 className="h-4 w-4 text-[var(--brand-accent)]" />
            <h3 className="font-display-bn text-lg font-bold text-[var(--fg-primary)]">
              অভিজ্ঞতাটি শেয়ার করুন
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 hover:bg-[var(--bg-muted-surface)] rounded text-[var(--fg-muted)] hover:text-[var(--fg-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="font-body-bn text-xs text-[var(--fg-muted)]">
          বাস্তব চিত্র ছড়িয়ে দিলে অন্যরাও ভোগান্তি ও অতিরিক্ত খরচ এড়াতে সতর্ক হতে পারবে।
        </p>

        {/* Quick Social Buttons */}
        <div className="grid grid-cols-3 gap-2 font-body-bn text-xs font-bold">
          <button
            type="button"
            onClick={shareWhatsapp}
            className="brutal-btn p-2.5 bg-[#25D366] text-white flex flex-col items-center justify-center gap-1 shadow-hard-sm hover:opacity-95"
          >
            <MessageCircle className="h-4 w-4" />
            <span>WhatsApp</span>
          </button>
          <button
            type="button"
            onClick={shareTelegram}
            className="brutal-btn p-2.5 bg-[#229ED9] text-white flex flex-col items-center justify-center gap-1 shadow-hard-sm hover:opacity-95"
          >
            <Send className="h-4 w-4" />
            <span>Telegram</span>
          </button>
          <button
            type="button"
            onClick={shareFacebook}
            className="brutal-btn p-2.5 bg-[#1877F2] text-white flex flex-col items-center justify-center gap-1 shadow-hard-sm hover:opacity-95"
          >
            <span className="font-black text-sm">f</span>
            <span>Facebook</span>
          </button>
        </div>

        {/* Copy Link Input */}
        <div className="space-y-1 pt-2">
          <label className="font-body-bn text-xs font-bold text-[var(--fg-primary)]">
            সরাসরি লিংক
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={fullUrl}
              className="flex-1 p-2 text-xs font-latin bg-[var(--bg-canvas)] border-2 border-[var(--border-strong)] rounded truncate"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="brutal-btn px-4 py-2 text-xs font-bold font-body-bn bg-[var(--brand-accent)] text-white shrink-0 flex items-center gap-1"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? "কপি হয়েছে" : "কপি"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ShareButton({
  title,
  text,
  url,
  className = "",
  variant = "default",
}: {
  title: string;
  text?: string;
  url: string;
  className?: string;
  variant?: "default" | "pill" | "icon";
}) {
  const [modalOpen, setModalOpen] = React.useState(false);

  const handleShare = async () => {
    const fullUrl = typeof window !== "undefined" && url.startsWith("/") ? `${window.location.origin}${url}` : url;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title,
          text: text ? `${title}\n\n${text}` : title,
          url: fullUrl,
        });
        return;
      } catch (err: any) {
        if (err.name === "AbortError") return;
      }
    }
    setModalOpen(true);
  };

  return (
    <>
      {variant === "icon" ? (
        <button
          type="button"
          onClick={handleShare}
          className={`p-1.5 rounded border border-[var(--border-strong)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-muted-surface)] text-[var(--fg-primary)] transition-colors ${className}`}
          title="শেয়ার করুন"
        >
          <Share2 className="h-3.5 w-3.5" />
        </button>
      ) : variant === "pill" ? (
        <button
          type="button"
          onClick={handleShare}
          className={`brutal-pill border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--fg-primary)] font-body-bn text-xs font-bold hover:bg-[var(--bg-muted-surface)] inline-flex items-center gap-1.5 ${className}`}
        >
          <Share2 className="h-3 w-3 text-[var(--brand-accent)]" />
          <span>শেয়ার করুন</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleShare}
          className={`brutal-btn px-3 py-1.5 text-xs font-bold font-body-bn bg-[var(--bg-canvas)] text-[var(--fg-primary)] inline-flex items-center gap-1.5 ${className}`}
        >
          <Share2 className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
          <span>শেয়ার</span>
        </button>
      )}

      <ShareModal
        title={title}
        text={text}
        url={url}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}
