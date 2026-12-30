import { update } from "@/lib/progress";

/** Real one-time gift for a new account. Stored per user on this device. */
export const WELCOME_OFFER_XP = 100;
const KEY = "shtemarm:welcome-offer:v1";

export type WelcomeOfferState = { claimed: boolean; dismissed: boolean };

export const WELCOME_OFFER_COPY = {
  hy: {
    eyebrow: "Նոր հաշվի նվեր",
    title: "+100 XP և 7-օրյա մեկնարկային պլան",
    body: "Նվերն ակտիվանում է հաշիվը ստեղծելուց և ընտրություններդ պահպանելուց հետո։ XP-ն ավելանում է քո առաջընթացին, իսկ պլանը կառուցվում է քո առարկաներից։",
    signup: "Ստեղծիր հաշիվ և ստացիր նվերը",
    activeTitle: "Նվերը միացված է",
    activeBody: "Քո հաշվին ավելացել է 100 XP։ Բացիր 7-օրյա պլանը և սկսիր այսօրվա առաջին քայլից։",
    cta: "Բացել իմ պլանը",
    dismiss: "Հասկացա",
  },
  en: {
    eyebrow: "New account gift",
    title: "+100 XP and a 7-day starter plan",
    body: "The gift activates after you create an account and save your choices. The XP is added to your progress, and the plan is built from your subjects.",
    signup: "Create an account and get the gift",
    activeTitle: "Your gift is active",
    activeBody: "100 XP were added to your account. Open your 7-day plan and start today's first step.",
    cta: "Open my plan",
    dismiss: "Got it",
  },
  ru: {
    eyebrow: "Подарок новому аккаунту",
    title: "+100 XP и план на 7 дней",
    body: "Подарок активируется после создания аккаунта и сохранения выбора. XP добавляются к прогрессу, а план строится по твоим предметам.",
    signup: "Создать аккаунт и получить подарок",
    activeTitle: "Подарок активирован",
    activeBody: "На аккаунт добавлено 100 XP. Открой план на 7 дней и начни с первого шага сегодня.",
    cta: "Открыть мой план",
    dismiss: "Понятно",
  },
} as const;

function readState(userId: string): WelcomeOfferState {
  if (!userId || typeof window === "undefined") return { claimed: false, dismissed: false };
  try {
    const raw = window.localStorage.getItem(`${KEY}:${userId}`);
    if (!raw) return { claimed: false, dismissed: false };
    const value = JSON.parse(raw) as Partial<WelcomeOfferState>;
    return { claimed: value.claimed === true, dismissed: value.dismissed === true };
  } catch {
    return { claimed: false, dismissed: false };
  }
}

function writeState(userId: string, state: WelcomeOfferState) {
  try {
    window.localStorage.setItem(`${KEY}:${userId}`, JSON.stringify(state));
  } catch {
    /* Private mode: the offer simply will not be remembered on this device. */
  }
}

export function readWelcomeOffer(userId: string): WelcomeOfferState {
  return readState(userId);
}

/** Grants the bonus once per account and returns true only when it was given now. */
export function claimWelcomeOffer(userId: string): boolean {
  if (!userId) return false;
  const state = readState(userId);
  if (state.claimed) return false;
  writeState(userId, { claimed: true, dismissed: false });
  update((progress) => ({ ...progress, xp: progress.xp + WELCOME_OFFER_XP }));
  return true;
}

export function dismissWelcomeOffer(userId: string) {
  if (!userId) return;
  const state = readState(userId);
  if (!state.claimed) return;
  writeState(userId, { claimed: true, dismissed: true });
}
