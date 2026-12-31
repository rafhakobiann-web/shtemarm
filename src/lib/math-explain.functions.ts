import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { reliableMathFallback } from "./reliableMathFallback";

// Page images are sent as JPEG data URLs by the browser; each is ~50–70 KB on disk.
const PageImage = z.string().regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/).max(400_000);

const Input = z.object({
  item: z.string().regex(/^matem-[12]:\d+:\d+:\d+:\d+$/),
  kind: z.enum(["choice", "tf", "open"]),
  task: z.string().max(200),
  correct: z.string().max(40),
  chosen: z.string().max(40).nullable(),
  pages: z.array(PageImage).max(3),
  question: z.string().max(3500),
  options: z.array(z.string().max(450)).max(6),
  locale: z.enum(["hy","en","ru"]).optional(),
});

type Input = z.infer<typeof Input>;

function sha256Hex(parts: string[]) {
  const bytes = new TextEncoder().encode(JSON.stringify(parts));
  return crypto.subtle.digest("SHA-256", bytes).then((hash) =>
    [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join(""),
  );
}

function valueLabel(kind: Input["kind"], v: string) {
  if (kind === "tf") return v === "T" ? "Ճիշտ է" : "Սխալ է";
  if (kind === "choice") return `${v})-րդ տարբերակը`;
  return `«${v}»`;
}

function buildPrompt(d: Input) {
  const optionNote =
    d.kind === "choice"
      ? "Տարբերակները համարակալված են 1)-ից 4)։ Ճիշտ տարբերակը պետք է հիմնավորվի լուծումից, ոչ թե բանալուց։ Եթե ոչ մի տարբերակ չի համընկնում քո ստուգված պատասխանի հետ կամ պայմանը հակասական է, նշիր այդ մասին ուղղակիորեն։"
      : d.kind === "tf"
        ? "Յուրաքանչյուր ենթահարց գնահատվում է որպես «Ճիշտ է» կամ «Սխալ է»։ Քննարկիր յուրաքանչյուր պնդումն առանձին, բերիր հաշվարկ կամ հակաօրինակ, ապա նշիր քո եզրակացությունը և համեմատիր բանալու հետ։"
        : "Սա բաց պատասխանով հարց է։ Ստացիր վերջնական արժեքը կամ արտահայտությունը քայլ առ քայլ, ապա ստուգիր այն պայմանի մեջ տեղադրելով։ Եթե խնդրում միավորներ կան, պահպանիր դրանք։";

  const languageGuide = d.locale === "en"
    ? "Write the complete explanation in clear English. Keep all step titles in English."
    : d.locale === "ru"
      ? "Пиши объяснение по-русски, включая заголовки шагов."
      : "Գրիր ամբողջ բացատրությունը գրական արևելահայերենով՝ ներառյալ քայլերի վերնագրերը։";
  const stepGuide = d.locale === "en"
    ? "Write exactly five clearly separated numbered paragraphs: 1. Given, 2. Solution, 3. Verification, 4. Common mistake, 5. Remember. Start every step on a new line; explain each transformation."
    : d.locale === "ru"
      ? "Напиши пять отдельных пронумерованных абзацев: 1. Дано, 2. Решение, 3. Проверка, 4. Типичная ошибка, 5. Запомни. Каждый шаг начинай с новой строки."
      : "Բացատրությունը բաժանիր հինգ առանձին համարակալված պարբերությունների՝ 1. Տրված է, 2. Լուծում, 3. Ստուգում, 4. Տարածված սխալ, 5. Հիշիր։ Յուրաքանչյուր քայլը սկսիր նոր տողից։";
  return `Դու մաթեմատիկայի փորձառու ուսուցիչ ես, որը հայ աշակերտներին պատրաստում է միասնական քննությանը։

Խնդիր՝ տալ ճշգրիտ, ստուգելի և ամբողջական լուծում հենց այդ առաջադրանքի համար։

Պայման․ ${d.question || "Պայմանի տեքստը բացակայում է․ օգտագործիր կցված նկարները։"} \nՏարբերակներ․ ${d.options.map((o,i) => (i+1)+") "+o).join("; ")}\n${d.pages.length ? "Բնօրինակ էջերի նկարներն էլ կցված են․ գտիր նշված ենթահարցը։" : "Օգտագործիր տրված պայմանը․ մի հորինիր տվյալներ։"}\nԱռաջադրանք՝ ${d.task}։

Լուծելու կարգը՝
1. Որոշիր հրահանգի գործողությունը (գտնել, հաշվել, ապացուցել, համեմատել, ընտրել և այլն) և կոնկրետ պահանջվող արդյունքը։ Պատասխանիրը պետք է վերաբերի հենց տրված ենթահարցին։
2. Առանձնացրու տրվածները, անհայտը, սահմանափակումները (թույլատրելի արժեքներ, հայտարարների զրոյից տարբերությունը, a≠0 պայմանը և այլն) և բոլոր ենթահարցերը։ Եթե ենթահարցերը մի քանիսն են, պատասխանիր յուրաքանչյուրին առանձին՝ պահպանելով համարակալումը։
3. Եթե տվյալները գրված են նկարում կամ գրքի էջում, կարդացիր դրանք նկարից և նշիր, թե որոնք ես օգտագործում։
4. Ցույց տուր յուրաքանչյուր քայլափոխությունը և բացատրիր, թե ինչ կանոնով կամ բանաձևով է այն կատարվում։ Խուսափիր դատարկ ընդհանուր արտահայտություններից։
5. Ստուգիր արդյունքը՝ տեղադրելով պայմանի մեջ կամ ստուգելով հակադարձ գործողությամբ։

Պատասխանի բանալին ստուգման հղում է, ոչ թե ապացույց։ Ինքդ լուծիր խնդիրը։ Եթե քո ստուգված արդյունքը հակասում է բանալուն, մի փոխիր լուծումը հանուն բանալու․ ուղղակիորեն նշիր հակասությունը և ներկայացրու ստուգված քայլերը։ Եթե հարցը նկարի կամ տվյալների պակասի պատճառով չի լուծվում, գրիր, թե ինչն է պակասում, և մի հորինիր քայլեր։
${optionNote}
${languageGuide} Լուծումը գրիր հասկանալի, ամբողջական և մանրամասն (180–400 բառ)։ Բոլոր մաթեմատիկական արտահայտությունները գրիր LaTeX-ով՝ $...$ կամ $$...$$։ Օգտագործիր \\frac, \\sqrt, \\pi, \\sin, \\cos, \\log, \\lim, \\int և անհրաժեշտության դեպքում \\begin{aligned}։ Գրիր ձևափոխությունները առանձին տողերով ու ճիշտ փակիր Լատեքսի հրամանները։ ASCII գծագիր մի ավելացրու։
${stepGuide}
Յուրաքանչյուր քայլ պետք է պարունակի կոնկրետ հաշվարկ կամ տրամաբանական քայլ։ Վերջին քայլում հստակ գրիր վերջնական պատասխանը։

Եթե լուծումը հիմնավորում է գծագիր, ավարտին ավելացրու մեկ code fence, որի լեզուն diagram է, իսկ ներսում միայն վավեր JSON՝ առանց մեկնաբանությունների։ Օգտագործիր միայն ստորև նշված տեսակները։
2D գծագրեր՝
- Ֆունկցիայի գրաֆիկ՝ {"type":"function","shape":"linear","a":2,"b":1,"c":0,"xmin":-5,"xmax":5,"title":"y=2x+1"}։ shape=linear նշանակում է y=ax+b, quadratic՝ y=ax^2+bx+c, sine՝ y=a*sin(bx)+c։
- Եռանկյուն՝ {"type":"triangle","labels":["A","B","C"],"sides":["c","a","b"],"title":"ABC եռանկյուն"}։
- Շրջանագիծ՝ {"type":"circle","radius":"r","title":"Շրջանագիծ"}։
- Ուղղանկյուն եռանկյուն՝ {"type":"right-triangle","legA":"6","legB":"8","hypotenuse":"10","title":"Ուղղանկյուն եռանկյուն"}։ Օգտագործիր միայն երբ հայտնի է ուղիղ անկյունը։
- Եռանկյան հիմք և բարձրություն՝ {"type":"triangle-height","base":"10","height":"6","title":"Եռանկյան բարձրություն"}։
- Վեկտորներ՝ {"type":"vectors","ax":2,"ay":-1,"bx":3,"by":4,"title":"a+b"}։ Կոորդինատները պետք է բխեն խնդրից։
3D գծագրեր՝
- Գլան՝ {"type":"solid","shape":"cylinder","radius":2,"height":5,"title":"Գլան"}
- Կոն՝ {"type":"solid","shape":"cone","radius":3,"height":4,"title":"Կոն"}
- Գունդ՝ {"type":"solid","shape":"sphere","radius":3,"title":"Գունդ"}
- Խորանարդ՝ {"type":"solid","shape":"cube","edge":4,"title":"Խորանարդ"}
- Ուղղանկյունանիստ պրիզմա՝ {"type":"solid","shape":"prism","width":4,"depth":3,"height":5,"title":"Ուղղանկյունանիստ"}
- Բուրգ՝ {"type":"solid","shape":"pyramid","base":4,"height":6,"title":"Քառակուսի բուրգ"}
3D գծագրերը ցուցադրվում են տարածական տեսքով և կարելի է պտտել։ Օգտագործիր solid միայն երբ խնդրում տրված են չափերը (շառավիղ, բարձրություն, կող կամ հիմքի կողմ) կամ դրանք անմիջապես բխում են լուծումից։ Մի ավելացրու գծագիր, եթե խնդրի տվյալներից այն ճշգրիտ չի բխում։ Այլ ձևաչափերով HTML, SVG կամ կատարվող կոդ մի գրիր։

Ճիշտ պատասխան: ${valueLabel(d.kind, d.correct)}
Այս լուծումը կկարդան նույն առաջադրանքը կատարող տարբեր աշակերտներ։ Բացատրի՛ր ամբողջական լուծումը՝ առանց անհատական ընտրված պատասխանի անդրադառնալու։`;
}

function offlineMathExplanation(data: Input) {
  return {
    text: reliableMathFallback(data,data.locale??"hy"),
    cached:false,error:false,offline:true
  };
}

export const explainMathAnswer = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => Input.parse(d))
  .handler(async ({ data }) => {
    const { getSavedExplanation, saveExplanation } = await import("./explanation-cache.server");
    const { generateExplanation } = await import("./explanation-providers.server");
    if (!data.pages.length && !data.question.trim())
      return { text: "Առաջադրանքի պայմանը բացակայում է․ խնդրում ենք փորձել մեկ այլ հարց։", cached: false, error: true, offline: true };

    const cacheKey = await sha256Hex([
      "math-shared-v7", data.locale??"hy", data.item, data.kind, data.correct,
      data.question, ...data.options, ...data.pages,
    ]);
    const cached = await getSavedExplanation(cacheKey);
    if (cached) return { text: cached, cached: true, error: false, offline: false };

    const geminiKey = process.env["GEMINI_API_KEY"];
    const groqKey = process.env["GROQ_API_KEY"];
    const usingImages = data.pages.length > 0 && !!geminiKey;
    const textAvailable = !!data.question.trim();
    // A text-only Groq model must not be asked to hallucinate from unseen scans.
    const { reserveAiRequest } = await import("./ai-quota.server");
    const canCall = (usingImages || textAvailable) && !!(geminiKey || groqKey);
    const budget = canCall ? await reserveAiRequest() : null;
    if (budget && !budget.allowed) {
      return { ...offlineMathExplanation(data), aiUnavailable: budget.reason };
    }
    const ai = usingImages || textAvailable
      ? await generateExplanation(
        buildPrompt({ ...data, pages: usingImages ? data.pages : [] }),
        { gemini: geminiKey, groq: groqKey },
        usingImages ? data.pages : [],
      )
      : { ok: false as const, reason: "requires_vision" as const };

    if (ai.ok) {
      await saveExplanation(cacheKey, ai.text);
      return { text: ai.text, cached: false, error: false, offline: false };
    }
    const offline = offlineMathExplanation(data);
    return {
      ...offline,
      error: false,
      text: offline.text,
    };
  });
