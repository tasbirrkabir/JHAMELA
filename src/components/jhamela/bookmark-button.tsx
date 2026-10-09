"use client";

import * as React from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useSavedItems, type SavedItem } from "@/lib/use-saved-items";
import { toast } from "sonner";

interface BookmarkButtonProps {
  item: Omit<SavedItem, "savedAt">;
  className?: string;
  showText?: boolean;
}

export function BookmarkButton({ item, className = "", showText = false }: BookmarkButtonProps) {
  const { isSaved, toggleSave, isLoaded } = useSavedItems();
  const saved = isLoaded && isSaved(item.type, item.id);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const nowSaved = toggleSave(item);
    if (nowSaved) {
      toast.success(item.type === "report" ? "রিপোর্টটি পরবর্তীতে পড়ার জন্য সংরক্ষিত হয়েছে" : "গাইডটি সংরক্ষিত হয়েছে");
    } else {
      toast.info("সংরক্ষিত তালিকা থেকে সরানো হয়েছে");
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={saved ? "সংরক্ষণ বাতিল করুন" : "পরবর্তীতে পড়ার জন্য সংরক্ষণ করুন"}
      title={saved ? "সংরক্ষিত আছে" : "সংরক্ষণ করুন"}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border transition-colors text-xs font-bold font-body-bn ${
        saved
          ? "bg-[var(--brand-accent)] text-white border-[var(--brand-accent)] shadow-hard-sm"
          : "bg-[var(--bg-canvas)] text-[var(--fg-primary)] border-[var(--border-strong)] hover:bg-[var(--bg-muted-surface)]"
      } ${className}`}
    >
      {saved ? (
        <BookmarkCheck className="h-3.5 w-3.5 fill-current shrink-0" />
      ) : (
        <Bookmark className="h-3.5 w-3.5 shrink-0" />
      )}
      {showText && <span>{saved ? "সংরক্ষিত" : "সেভ করুন"}</span>}
    </button>
  );
}
