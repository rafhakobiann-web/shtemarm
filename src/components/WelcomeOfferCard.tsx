import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Gift, X } from "@/components/icons";
import { supabase, hasSupabaseConfig } from "@/integrations/supabase/client";
import { useLang } from "@/lib/lang";
import { WELCOME_OFFER_COPY, dismissWelcomeOffer, readWelcomeOffer } from "@/lib/welcome-offer";

/** Shows the one-time starter gift on the dashboard until the student dismisses it. */
export function WelcomeOfferCard() {
  const lang = useLang();
  const t = WELCOME_OFFER_COPY[lang];
  const [userId, setUserId] = useState("");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!hasSupabaseConfig()) return;
    let active = true;
    void supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!active) return;
        const id = data.user?.id ?? "";
        setUserId(id);
        const state = readWelcomeOffer(id);
        setVisible(Boolean(id) && state.claimed && !state.dismissed);
      })
      .catch(() => {
        /* The card is optional; keep the dashboard working without a session lookup. */
      });
    return () => {
      active = false;
    };
  }, []);

  if (!visible) return null;

  const close = () => {
    dismissWelcomeOffer(userId);
    setVisible(false);
  };

  return (
    <section className="welcome-offer" aria-labelledby="welcome-offer-title">
      <span className="welcome-offer-icon" aria-hidden="true">
        <Gift className="size-5" />
      </span>
      <div className="welcome-offer-copy">
        <p className="welcome-offer-eyebrow">{t.eyebrow}</p>
        <h2 id="welcome-offer-title">{t.activeTitle}</h2>
        <p>{t.activeBody}</p>
      </div>
      <div className="welcome-offer-actions">
        <Link to="/study-plan" className="welcome-offer-cta">
          {t.cta}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <button type="button" onClick={close} className="welcome-offer-dismiss">
          {t.dismiss}
        </button>
      </div>
      <button type="button" onClick={close} aria-label={t.dismiss} className="welcome-offer-close">
        <X className="size-4" aria-hidden="true" />
      </button>
    </section>
  );
}
