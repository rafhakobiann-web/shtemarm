import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Clapperboard, Sparkles } from "@/components/icons";
import { useLang } from "@/lib/lang";
import { dismissFeatureAnnouncement, isAnnouncementDismissed, markFeatureSeen } from "@/lib/feature-discovery";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

const COPY = {
  hy: {
    eyebrow: "Նոր հնարավորություն", title: "Մաթեմատիկայի տեսադասեր",
    description: "Shtemarm-ում արդեն կա մաթեմատիկայի տեսադասերի բաժին։ Դիտիր թեմաների բացատրությունները՝ տեսանյութով և հայերեն ձայնով։",
    action: "Դիտել տեսադասերը", later: "Հետո",
  },
  en: {
    eyebrow: "New feature", title: "Math video lessons",
    description: "Shtemarm now has a math video lessons section. Watch topic explanations with video and Armenian narration.",
    action: "Explore video lessons", later: "Maybe later",
  },
  ru: {
    eyebrow: "Новая возможность", title: "Видеоуроки по математике",
    description: "В Shtemarm появился раздел с видеоуроками по математике. Смотри объяснения тем с видео и армянской озвучкой.",
    action: "Смотреть видеоуроки", later: "Позже",
  },
} as const;

export function FeatureAnnouncement() {
  const lang = useLang();
  const t = COPY[lang];
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!isAnnouncementDismissed()) setOpen(true);
  }, []);

  const dismiss = () => {
    dismissFeatureAnnouncement();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) dismiss(); }}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl">
        <DialogHeader className="text-left">
          <div className="mb-2 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Clapperboard className="size-5" aria-hidden="true" />
          </div>
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-primary">
            <Sparkles className="size-3.5" aria-hidden="true" />{t.eyebrow}
          </p>
          <DialogTitle className="text-xl font-black">{t.title}</DialogTitle>
          <DialogDescription className="text-sm leading-relaxed">{t.description}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-col-reverse gap-2 sm:flex-row">
          <button type="button" onClick={dismiss} className="min-h-11 rounded-xl px-4 text-sm font-semibold text-muted-foreground hover:bg-muted">
            {t.later}
          </button>
          <Link to="/math-videos" onClick={() => { markFeatureSeen(); dismiss(); }}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary/90">
            {t.action}<ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
