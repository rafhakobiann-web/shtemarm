import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, CheckCircle2, Clock3, Languages, Sparkles, Wrench } from "@/components/icons";
import { useLang } from "@/lib/lang";

export const Route = createFileRoute("/changelog")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { property: "og:title", content: "Shtemarm · Updates" },
      { property: "og:description", content: "Shtemarm updates: new features, fixes, and learning-platform progress." },
      { title: "Shtemarm · Updates" },
      { name: "description", content: "Shtemarm updates: new features, fixes, and learning-platform progress." },
    ],
  }),
  component: ChangelogPage,
});

const updates = [
  {
    date: "December 31, 2026",
    label: "Merge pull request #440 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    title: "Merge pull request #440 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    titleHy: "Merge pull request #440 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    titleRu: "Merge pull request #440 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "✨", en: "Merge pull request #440 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c", hy: "Merge pull request #440 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c", ru: "Merge pull request #440 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c" },
    ],
  },
  {
    date: "December 31, 2026",
    label: "Merge pull request #439 from rafhakobiann-web/feat/settings-search-most-used",
    title: "Merge pull request #439 from rafhakobiann-web/feat/settings-search-most-used",
    titleHy: "Merge pull request #439 from rafhakobiann-web/feat/settings-search-most-used",
    titleRu: "Merge pull request #439 from rafhakobiann-web/feat/settings-search-most-used",
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "✨", en: "Merge pull request #439 from rafhakobiann-web/feat/settings-search-most-used", hy: "Merge pull request #439 from rafhakobiann-web/feat/settings-search-most-used", ru: "Merge pull request #439 from rafhakobiann-web/feat/settings-search-most-used" },
    ],
  },
  {
    date: "December 31, 2026",
    label: "Merge pull request #438 from rafhakobiann-web/fix/math-videos-layout",
    title: "Merge pull request #438 from rafhakobiann-web/fix/math-videos-layout",
    titleHy: "Merge pull request #438 from rafhakobiann-web/fix/math-videos-layout",
    titleRu: "Merge pull request #438 from rafhakobiann-web/fix/math-videos-layout",
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "✨", en: "Merge pull request #438 from rafhakobiann-web/fix/math-videos-layout", hy: "Merge pull request #438 from rafhakobiann-web/fix/math-videos-layout", ru: "Merge pull request #438 from rafhakobiann-web/fix/math-videos-layout" },
    ],
  },
  {
    date: "December 31, 2026",
    label: "Merge pull request #437 from rafhakobiann-web/fix/snow-over-text",
    title: "Merge pull request #437 from rafhakobiann-web/fix/snow-over-text",
    titleHy: "Merge pull request #437 from rafhakobiann-web/fix/snow-over-text",
    titleRu: "Merge pull request #437 from rafhakobiann-web/fix/snow-over-text",
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "✨", en: "Merge pull request #437 from rafhakobiann-web/fix/snow-over-text", hy: "Merge pull request #437 from rafhakobiann-web/fix/snow-over-text", ru: "Merge pull request #437 from rafhakobiann-web/fix/snow-over-text" },
    ],
  },
  {
    date: "December 31, 2026",
    label: "Merge pull request #436 from rafhakobiann-web/fix/math-videos-filter-chips",
    title: "Merge pull request #436 from rafhakobiann-web/fix/math-videos-filter-chips",
    titleHy: "Merge pull request #436 from rafhakobiann-web/fix/math-videos-filter-chips",
    titleRu: "Merge pull request #436 from rafhakobiann-web/fix/math-videos-filter-chips",
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "✨", en: "Merge pull request #436 from rafhakobiann-web/fix/math-videos-filter-chips", hy: "Merge pull request #436 from rafhakobiann-web/fix/math-videos-filter-chips", ru: "Merge pull request #436 from rafhakobiann-web/fix/math-videos-filter-chips" },
    ],
  },
  {
    date: "December 31, 2026",
    label: "Merge pull request #435 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    title: "Merge pull request #435 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    titleHy: "Merge pull request #435 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    titleRu: "Merge pull request #435 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "✨", en: "Merge pull request #435 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c", hy: "Merge pull request #435 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c", ru: "Merge pull request #435 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c" },
    ],
  },
  {
    date: "December 31, 2026",
    label: "Merge pull request #434 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    title: "Merge pull request #434 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    titleHy: "Merge pull request #434 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    titleRu: "Merge pull request #434 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "✨", en: "Merge pull request #434 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c", hy: "Merge pull request #434 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c", ru: "Merge pull request #434 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c" },
    ],
  },
  {
    date: "December 31, 2026",
    label: "Merge pull request #433 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    title: "Merge pull request #433 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    titleHy: "Merge pull request #433 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    titleRu: "Merge pull request #433 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "✨", en: "Merge pull request #433 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c", hy: "Merge pull request #433 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c", ru: "Merge pull request #433 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c" },
    ],
  },
  {
    date: "December 31, 2026",
    label: "Merge pull request #424 from rafhakobiann-web/fix/mobile-nav-pointer-capture",
    title: "Merge pull request #424 from rafhakobiann-web/fix/mobile-nav-pointer-capture",
    titleHy: "Merge pull request #424 from rafhakobiann-web/fix/mobile-nav-pointer-capture",
    titleRu: "Merge pull request #424 from rafhakobiann-web/fix/mobile-nav-pointer-capture",
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "✨", en: "Merge pull request #424 from rafhakobiann-web/fix/mobile-nav-pointer-capture", hy: "Merge pull request #424 from rafhakobiann-web/fix/mobile-nav-pointer-capture", ru: "Merge pull request #424 from rafhakobiann-web/fix/mobile-nav-pointer-capture" },
    ],
  },
  {
    date: "December 31, 2026",
    label: "Merge pull request #432 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    title: "Merge pull request #432 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    titleHy: "Merge pull request #432 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    titleRu: "Merge pull request #432 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "✨", en: "Merge pull request #432 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c", hy: "Merge pull request #432 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c", ru: "Merge pull request #432 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c" },
    ],
  },
  {
    date: "December 31, 2026",
    label: "Merge pull request #431 from rafhakobiann-web/chore/armenian-tutor-language",
    title: "Merge pull request #431 from rafhakobiann-web/chore/armenian-tutor-language",
    titleHy: "Merge pull request #431 from rafhakobiann-web/chore/armenian-tutor-language",
    titleRu: "Merge pull request #431 from rafhakobiann-web/chore/armenian-tutor-language",
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "✨", en: "Merge pull request #431 from rafhakobiann-web/chore/armenian-tutor-language", hy: "Merge pull request #431 from rafhakobiann-web/chore/armenian-tutor-language", ru: "Merge pull request #431 from rafhakobiann-web/chore/armenian-tutor-language" },
    ],
  },
  {
    date: "December 31, 2026",
    label: "Remove duplicate question-bank assets from Android resources",
    title: "Remove duplicate question-bank assets from Android resources",
    titleHy: "Remove duplicate question-bank assets from Android resources",
    titleRu: "Remove duplicate question-bank assets from Android resources",
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "✨", en: "Remove duplicate question-bank assets from Android resources", hy: "Remove duplicate question-bank assets from Android resources", ru: "Remove duplicate question-bank assets from Android resources" },
    ],
  },
  {
    date: "December 31, 2026",
    label: "Merge pull request #429 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    title: "Merge pull request #429 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    titleHy: "Merge pull request #429 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    titleRu: "Merge pull request #429 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "✨", en: "Merge pull request #429 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c", hy: "Merge pull request #429 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c", ru: "Merge pull request #429 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c" },
    ],
  },
  {
    date: "December 31, 2026",
    label: "Merge pull request #428 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    title: "Merge pull request #428 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    titleHy: "Merge pull request #428 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    titleRu: "Merge pull request #428 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "✨", en: "Merge pull request #428 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c", hy: "Merge pull request #428 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c", ru: "Merge pull request #428 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c" },
    ],
  },
  {
    date: "December 31, 2026",
    label: "Merge pull request #427 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    title: "Merge pull request #427 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    titleHy: "Merge pull request #427 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    titleRu: "Merge pull request #427 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "✨", en: "Merge pull request #427 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c", hy: "Merge pull request #427 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c", ru: "Merge pull request #427 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c" },
    ],
  },
  {
    date: "December 31, 2026",
    label: "Merge pull request #426 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    title: "Merge pull request #426 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    titleHy: "Merge pull request #426 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    titleRu: "Merge pull request #426 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "✨", en: "Merge pull request #426 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c", hy: "Merge pull request #426 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c", ru: "Merge pull request #426 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c" },
    ],
  },
  {
    date: "December 31, 2026",
    label: "Merge pull request #425 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    title: "Merge pull request #425 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    titleHy: "Merge pull request #425 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    titleRu: "Merge pull request #425 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c",
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "✨", en: "Merge pull request #425 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c", hy: "Merge pull request #425 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c", ru: "Merge pull request #425 from rafhakobiann-web/freebuff/9497113debe547328d8a0c8c" },
    ],
  },
  {
    date: "December 31, 2026",
    label: "Dark mode",
    title: "Improved dark mode across the whole site",
    titleHy: "Բարելավված մութ ռեժիմ ամբողջ կայքում",
    titleRu: "Улучшен тёмный режим на всём сайте",
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "🌙", en: "Dark mode now looks consistent on every page of the site.", hy: "Մութ ռեժիմն այժմ միատեսակ է երևում կայքի բոլոր էջերում։", ru: "Тёмный режим теперь выглядит одинаково на всех страницах сайта." },
    ],
  },
  {
    date: "December 31, 2026",
    label: "Updates page",
    title: "Updates page refreshes after each major change",
    titleHy: "«Թարմացումներ» էջը թարմանում է յուրաքանչյուր կարևոր փոփոխությունից հետո",
    titleRu: "Страница «Обновления» обновляется после каждого важного изменения",
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "🗞️", en: "The changelog page is now named “Updates” in the menu and on the page.", hy: "Փոփոխությունների էջը հիմա կոչվում է «Թարմացումներ»՝ և՛ մենյուում, և՛ էջում։", ru: "Страница изменений теперь называется «Обновления» и в меню, и на самой странице." },
      { emoji: "⚙️", en: "A GitHub Actions job adds a new entry automatically after each major change is merged.", hy: "GitHub Actions-ի աշխատանքը ինքնաշխատ ավելացնում է նոր գրառում յուրաքանչյուր կարևոր փոփոխության միավորումից հետո։", ru: "Задание GitHub Actions автоматически добавляет новую запись после каждого важного изменения." },
    ],
  },
  {
    date: "December 31, 2026",
    label: "Math video lessons",
    title: "Clearer math video lessons with examples",
    titleHy: "Ավելի հստակ մաթեմատիկայի տեսադասեր՝ օրինակներով",
    titleRu: "Более понятные видеоуроки по математике с примерами",
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "🎬", en: "Every math video lesson now has a worked example step.", hy: "Մաթեմատիկայի յուրաքանչյուր տեսադաս հիմա ունի լուծված օրինակի քայլ։", ru: "В каждом видеоуроке по математике теперь есть шаг с разобранным примером." },
      { emoji: "🗣️", en: "Armenian narration uses its own neural voice, reads math symbols as Armenian words, and speaks slower.", hy: "Հայերեն ձայնը հնչում է իր neural ձայնով, մաթեմատիկական նշանները կարդում է հայերեն բառերով և ավելի դանդաղ։", ru: "Армянская озвучка использует свой нейроголос, читает математические знаки армянскими словами и говорит медленнее." },
      { emoji: "📝", en: "Captions are larger and wrap into lines. Example steps are highlighted.", hy: "Ենթագրերն ավելի խոշոր են և բաժանվում են տողերի։ Օրինակի քայլերն առանձնացված են գույնով։", ru: "Субтитры стали крупнее и разбиваются на строки. Шаги с примерами выделены цветом." },
    ],
  },
  {
    date: "December 31, 2026",
    label: "Math solutions and 3D drawings",
    title: "Better math solutions and 3D drawings",
    titleHy: "Ավելի լավ մաթեմատիկայի լուծումներ և 3D գծագրեր",
    titleRu: "Лучшие решения по математике и 3D-чертежи",
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "🧠", en: "Math explanations now answer the exact question, show each step, and check the result.", hy: "Մաթեմատիկայի բացատրությունները հիմա պատասխանում են հենց տրված հարցին, ցույց են տալիս ամեն քայլը և ստուգում արդյունքը։", ru: "Объяснения по математике теперь отвечают на конкретный вопрос, показывают каждый шаг и проверяют результат." },
      { emoji: "🧊", en: "New 3D drawings: cube, rectangular prism, pyramid and sphere. Drag a cube, prism or pyramid to rotate it.", hy: "Նոր 3D գծագրեր՝ խորանարդ, ուղղանկյունանիստ պրիզմա, բուրգ և գունդ։ Խորանարդը, պրիզման կամ բուրգը կարելի է պտտել քաշելով։", ru: "Новые 3D-чертежи: куб, прямоугольная призма, пирамида и сфера. Куб, призму или пирамиду можно вращать перетаскиванием." },
      { emoji: "✍️", en: "Offline solutions now also solve simple quadratic equations.", hy: "Օֆլայն լուծումները հիմա լուծում են նաև պարզ քառակուսային հավասարումներ։", ru: "Офлайн-решения теперь решают и простые квадратные уравнения." },
    ],
  },
  {
    date: "December 31, 2026",
    label: "Test builder",
    title: "Printable tests for every subject",
    titleHy: "Տպագիր թեստեր բոլոր առարկաների համար",
    titleRu: "Печатные тесты по всем предметам",
    icon: Wrench,
    tone: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
    items: [
      { emoji: "🖨️", en: "The test builder now includes mathematics and all Armenian books.", hy: "Թեստերի կազմիչը հիմա ներառում է մաթեմատիկան և հայոց լեզվի բոլոր գրքերը։", ru: "Конструктор тестов теперь включает математику и все книги по армянскому языку." },
      { emoji: "➗", en: "Math questions print with formulas and a link to solve them online.", hy: "Մաթեմատիկայի հարցերը տպվում են բանաձևերով և առցանց լուծելու հղումով։", ru: "Задания по математике печатаются с формулами и ссылкой на онлайн-решение." },
    ],
  },
  {
    date: "December 30, 2026",
    label: "Simpler menus, search and settings",
    title: "Easier to find what you need",
    titleHy: "Ավելի հեշտ է գտնել այն, ինչ պետք է",
    titleRu: "Проще найти нужное",
    icon: Wrench,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "🧭", en: "The bottom menu now has five clear sections: Home, Subjects, Tests, AI teacher and Tools. Settings are at the top.", hy: "Ներքևի մենյուն հիմա ունի հինգ պարզ բաժին՝ Գլխավոր, Առարկաներ, Թեստեր, AI ուսուցիչ և Գործիքներ։ Կարգավորումները վերևում են։", ru: "Нижнее меню теперь состоит из пяти понятных разделов: Главная, Предметы, Тесты, AI-учитель и Инструменты. Настройки — наверху." },
      { emoji: "🛑", en: "If you leave a test before finishing, we now ask you to confirm first.", hy: "Եթե թեստը չավարտած դուրս ես գալիս, հիմա նախ հարցնում ենք՝ համոզվա՞ծ ես։", ru: "Если вы уходите из теста, не закончив его, мы сначала спросим, уверены ли вы." },
      { emoji: "🎯", en: "The home page now shows 20 small circles that follow your progress.", hy: "Գլխավոր էջում հիմա 20 փոքր շրջան կա, որոնք ցույց են տալիս քո առաջընթացը։", ru: "На главной странице теперь 20 кружков, которые показывают ваш прогресс." },
      { emoji: "🔍", en: "Search opens in its own window. If you spell a word wrong, we suggest the right one. (Coming soon)", hy: "Որոնումը բացվում է առանձին պատուհանում։ Եթե բառը սխալ ես գրել, կառաջարկենք ճիշտը։ (Շուտով)", ru: "Поиск открывается в отдельном окне. Если вы ошиблись в слове, мы предложим правильный вариант. (Скоро)" },
      { emoji: "👤", en: "The My account page now shows your progress, points, days in a row and the achievements you have unlocked. (Coming soon)", hy: "«Իմ հաշիվը» էջում հիմա երևում են քո առաջընթացը, միավորները, անընդմեջ օրերը և բացված նվաճումները։ (Շուտով)", ru: "На странице «Мой аккаунт» теперь видны ваш прогресс, баллы, дни подряд и открытые достижения. (Скоро)" },
      { emoji: "⚙️", en: "Settings are split into clear parts, and the AI teacher settings are easier to read. (Coming soon)", hy: "Կարգավորումները բաժանված են պարզ մասերի, իսկ AI ուսուցչի կարգավորումները ավելի հեշտ են կարդալ։ (Շուտով)", ru: "Настройки разделены на понятные части, а настройки AI-учителя стали проще для чтения. (Скоро)" },
      { emoji: "🤖", en: "The first screen of the AI teacher is simpler. (Coming soon)", hy: "AI ուսուցչի սկզբնական էկրանն ավելի պարզ է դարձել։ (Շուտով)", ru: "Первый экран AI-учителя стал проще. (Скоро)" },
      { emoji: "📱", en: "On phones, the buttons on the Subjects page now line up evenly, and the menu lines are softer. (Coming soon)", hy: "Հեռախոսում «Առարկաներ» էջի կոճակները հիմա հավասար են դասավորված, իսկ մենյուի գծերը՝ ավելի թեթև։ (Շուտով)", ru: "На телефоне кнопки на странице «Предметы» теперь выровнены, а линии меню стали мягче. (Скоро)" },
      { emoji: "🎬", en: "Two new math video lessons are being made: linear equations and the Pythagorean theorem.", hy: "Պատրաստվում են մաթեմատիկայի երկու նոր տեսադաս՝ գծային հավասարումներ և Պյութագորասի թեորեմ։", ru: "Готовятся два новых видеоурока по математике: линейные уравнения и теорема Пифагора." },
    ],
  },
  {
    date: "December 27, 2026",
    label: "Math video lessons",
    title: "Learn math with visual explanations",
    titleHy: "Սովորիր մաթեմատիկան տեսադասերով",
    titleRu: "Изучай математику с помощью видеоуроков",
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "🎬", en: "A dedicated page brings math video lessons together in one place.", hy: "Մաթեմատիկայի տեսադասերն այժմ հավաքված են մեկ առանձին էջում։", ru: "Видеоуроки по математике собраны на отдельной странице." },
      { emoji: "🇦🇲", en: "The first lesson is designed with Armenian explanations and narration.", hy: "Առաջին տեսադասը պատրաստված է հայերեն բացատրություններով և ձայնով։", ru: "Первый урок подготовлен с армянскими объяснениями и озвучкой." },
      { emoji: "📚", en: "More topics can be added to the lesson library over time.", hy: "Ժամանակի ընթացքում տեսադասերի գրադարանում կավելանան նոր թեմաներ։", ru: "Со временем в библиотеке появятся новые темы." },
    ],
  },
  {
    date: "December 14, 2026",
    label: "Easier reading while practising",
    title: "Keep the reading passage close to its questions",
    titleHy: "Ընթերցանության տեքստը՝ հարցերի կողքին",
    titleRu: "Текст для чтения рядом с заданиями",
    icon: BookOpen,
    tone: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    items: [
      { emoji: "📖", en: "Reading passages are easier to keep in view while you work through the questions that belong to them.", hy: "Ընթերցանության տեքստերն ավելի հարմար է պահել տեսադաշտում՝ դրանց համապատասխան հարցերը լուծելիս։", ru: "Текст для чтения удобнее держать перед глазами, пока вы выполняете связанные с ним задания." },
      { emoji: "⌨️", en: "The passage area can be focused and navigated with a keyboard, making it easier to use without a mouse.", hy: "Տեքստի հատվածը հնարավոր է ընտրել և կառավարել ստեղնաշարով՝ առանց մկնիկի օգտագործման։", ru: "Область с текстом можно выделить и прокручивать с клавиатуры, не используя мышь." },
    ],
  },

  {
    date: "December 9, 2026", label: "A clearer, more reliable AI tutor",
    title: "Better answers in three languages", titleHy: "Ավելի լավ պատասխաններ՝ երեք լեզվով", titleRu: "Более понятные ответы на трёх языках",
    icon: Sparkles, tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "🧩", en: "The tutor handles matching exercises more carefully and checks both sides before answering.", hy: "Ուսուցիչն ավելի ուշադիր է լուծում համապատասխանեցման առաջադրանքները և պատասխանից առաջ ստուգում է երկու կողմերն էլ։", ru: "Репетитор внимательнее решает задания на соответствие и проверяет обе части перед ответом." },
      { emoji: "📝", en: "Long explanations are less likely to stop before the solution is complete.", hy: "Երկար բացատրություններն ավելի հազվադեպ են ընդհատվում մինչև լուծման ավարտը։", ru: "Длинные объяснения реже обрываются до завершения решения." },
      { emoji: "🌍", en: "Improved spelling, grammar and natural wording in Armenian, English and Russian.", hy: "Բարելավվել են հայերենի, անգլերենի և ռուսերենի ուղղագրությունը, քերականությունն ու բնական ձևակերպումները։", ru: "Улучшены орфография, грамматика и естественность формулировок на армянском, английском и русском." },
      { emoji: "➗", en: "Math explanations now have clearer formula formatting and step-by-step guidance.", hy: "Մաթեմատիկայի բացատրություններում բարելավվել են բանաձևերի ձևավորումն ու քայլ առ քայլ լուծումները։", ru: "В объяснениях математики улучшено оформление формул и пошаговое решение." },
    ],
  },
  {
    date: "December 5, 2026", label: "A calmer website and behind-the-scenes fixes",
    title: "A simpler welcome to Shtemarm", titleHy: "Ավելի հանգիստ և պարզ Shtemarm", titleRu: "Более спокойная и понятная главная страница",
    icon: Wrench, tone: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
    items: [
      { emoji: "🏠", en: "Replaced the moving maintenance notice with a short introduction to Shtemarm.", hy: "Շարժվող տեխնիկական ծանուցումը փոխարինվել է Shtemarm-ի մասին կարճ ներկայացմամբ։", ru: "Движущееся уведомление о технических работах заменено коротким знакомством с Shtemarm." },
      { emoji: "🛡️", en: "Improved internal security and reliability checks and updated some website components.", hy: "Բարելավվել են անվտանգության և հուսալիության ներքին ստուգումները, թարմացվել են կայքի որոշ բաղադրիչներ։", ru: "Улучшены внутренние проверки безопасности и надёжности, обновлены некоторые компоненты сайта." },
    ],
  },
  {
    date: "November 22, 2026", label: "Website and Android improvements",
    title: "A more comfortable way to study", titleHy: "Սովորելու ավելի հարմար միջավայր", titleRu: "Более удобная среда для учёбы",
    icon: BookOpen, tone: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    items: [
      { emoji: "📱", en: "Simplified the study experience on phones and made navigation more predictable.", hy: "Պարզեցվել է հեռախոսով սովորելու միջավայրը, իսկ նավարկությունը դարձել է ավելի կանխատեսելի։", ru: "Упрощён учебный интерфейс на телефонах, навигация стала понятнее." },
      { emoji: "🧭", en: "Fixed website issues affecting subject pages, progress cards and moving between lessons.", hy: "Շտկվել են առարկաների էջերի, առաջընթացի քարտերի և դասերի միջև անցման մի շարք խնդիրներ։", ru: "Исправлены проблемы со страницами предметов, карточками прогресса и переходами между уроками." },
      { emoji: "📚", en: "Prepared Android 0.4.0 with offline reading for the study materials currently included in the app. Text size can be changed, and text can be searched and selected.", hy: "Պատրաստվել է Android 0.4.0-ը՝ հավելվածում առկա ուսումնական նյութերի անցանց ընթերցմամբ։ Հնարավոր է փոխել տեքստի չափը, որոնել և ընտրել տեքստը։", ru: "Подготовлена Android 0.4.0 с офлайн-чтением учебных материалов, уже включённых в приложение. Можно менять размер текста, искать и выделять текст." },
      { emoji: "⏳", en: "This records a code update; it does not confirm that a new APK has been published.", hy: "Այստեղ նշված է կոդի թարմացումը․ սա չի հաստատում, որ նոր APK-ն արդեն հրապարակվել է։", ru: "Здесь указано обновление кода; это не подтверждает публикацию нового APK." },
    ],
  },
  {
    date: "November 17, 2026", label: "Android update preparation",
    title: "Safer app updates", titleHy: "Հավելվածի ավելի անվտանգ թարմացումներ", titleRu: "Более безопасные обновления приложения",
    icon: CheckCircle2, tone: "bg-teal-500/10 text-teal-700 dark:text-teal-300",
    items: [
      { emoji: "🔐", en: "Added checks for the app's identity, version and digital signature during release preparation.", hy: "Թողարկման նախապատրաստման ընթացքում ավելացվել են հավելվածի նույնականացման, տարբերակի և թվային ստորագրության ստուգումներ։", ru: "При подготовке выпуска добавлены проверки идентификатора приложения, версии и цифровой подписи." },
      { emoji: "🧭", en: "Prepared a review plan that uses existing study results to suggest what to practise next.", hy: "Պատրաստվել է կրկնության պլան, որն օգտագործում է առկա ուսումնական արդյունքները՝ առաջարկելու հաջորդ թեմաները։", ru: "Подготовлен план повторения, который использует результаты занятий, чтобы предложить следующие темы." },
      { emoji: "⏳", en: "This was a release candidate in the code; a published, installable update is not confirmed here.", hy: "Սա կոդում պատրաստված թողարկման թեկնածու էր․ հրապարակված և տեղադրվող թարմացումը հաստատված չէ։", ru: "Это кандидат обновления в коде; публикация готовой к установке версии здесь не подтверждена." },
    ],
  },
  {
    date: "November 16, 2026", label: "More helpful AI tutor",
    title: "The tutor understands your study topic better", titleHy: "Ուսուցիչն ավելի լավ է հասկանում քո թեման", titleRu: "Репетитор лучше понимает тему занятия",
    icon: Sparkles, tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "📘", en: "The tutor can use the subject, book and section you are studying to make its help more relevant.", hy: "Ուսուցիչը կարող է հաշվի առնել առարկան, գիրքն ու բաժինը, որով սովորում ես, որպեսզի ավելի համապատասխան օգնի։", ru: "Репетитор может учитывать предмет, сборник и раздел, который ты изучаешь, чтобы давать более подходящие объяснения." },
      { emoji: "🔒", en: "The full exercise text and your selected answer are shared only when you choose to include them.", hy: "Առաջադրանքի ամբողջ տեքստը և քո ընտրած պատասխանը փոխանցվում են միայն այն դեպքում, երբ ինքդ ընտրում ես դրանք ներառել։", ru: "Полный текст задания и выбранный ответ отправляются только тогда, когда ты сам разрешаешь их добавить." },
    ],
  },
  {
    date: "November 15, 2026", label: "Navigation fixes",
    title: "Fewer problems opening subjects and tests", titleHy: "Առարկաների և թեստերի բացման խնդիրների շտկում", titleRu: "Исправления при открытии предметов и тестов",
    icon: Wrench, tone: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
    items: [
      { emoji: "🧭", en: "Fixed navigation problems that could interrupt opening subject and test pages.", hy: "Շտկվել են նավարկության խնդիրները, որոնք կարող էին խանգարել առարկաների և թեստերի էջերը բացելուն։", ru: "Исправлены ошибки навигации, которые могли мешать открытию страниц предметов и тестов." },
      { emoji: "🛠️", en: "Added a clearer error screen with options to try again or return to the dashboard.", hy: "Ավելացվել է ավելի հասկանալի սխալի էջ՝ կրկին փորձելու կամ վահանակ վերադառնալու հնարավորությամբ։", ru: "Добавлен понятный экран ошибки с возможностью повторить попытку или вернуться на панель." },
    ],
  },
  {
    date: "November 10, 2026", label: "Website design and account protection",
    title: "A more distinctive look and stronger protections", titleHy: "Տարբերվող դիզայն և ավելի ուժեղ պաշտպանություն", titleRu: "Более выразительный дизайн и усиленная защита",
    icon: Wrench, tone: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    items: [
      { emoji: "🎨", en: "Refined the website's visual style to make it clearer and more distinctive.", hy: "Թարմացվել է կայքի տեսքը՝ այն ավելի հստակ և անհատական դարձնելու համար։", ru: "Обновлён внешний вид сайта, чтобы он стал понятнее и приобрёл собственный стиль." },
      { emoji: "🛡️", en: "Strengthened checks that protect accounts and administrator-only areas.", hy: "Ուժեղացվել են հաշիվներն ու միայն ադմինիստրատորին հասանելի բաժինները պաշտպանող ստուգումները։", ru: "Усилены проверки, защищающие аккаунты и разделы, доступные только администратору." },
    ],
  },

  {
    date: "November 6, 2026",
    label: "Navigation, explanations and fixes",
    title: "Easier discovery and step-by-step learning",
    titleHy: "Ավելի պարզ որոնում և քայլային ուսուցում",
    titleRu: "Удобный поиск и пошаговое обучение",
    icon: Sparkles,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "🧭", en: "Simpler Explore navigation and a calmer, focused dashboard.", hy: "Պարզեցվել են «Բացահայտիր» բաժինը, նավարկությունն ու գլխավոր վահանակը։", ru: "Упрощены раздел поиска, навигация и главная панель." },
      { emoji: "🧠", en: "Near-full-screen guided explanations with steps and less empty space.", hy: "Ավելացվել են գրեթե ամբողջ էկրանով քայլային բացատրություններ՝ առանց ավելորդ դատարկ տարածքի։", ru: "Добавлены пошаговые объяснения почти на весь экран, без лишних пустых областей." },
      { emoji: "📱", en: "Fixed blocked answer taps and AI overlays on smaller screens.", hy: "Շտկվել են հեռախոսով պատասխանի ընտրությանը խանգարող տարրերը։", ru: "Исправлены элементы, мешавшие выбору ответов на телефонах." },
      { emoji: "🧮", en: "Improved math formulas and expanded the math handbook to 59 rules.", hy: "Բարելավվել է բանաձևերի ցուցադրումը, մաթեմատիկայի կանոնները դարձել են 59-ը։", ru: "Улучшено отображение формул; справочник математики расширен до 59 правил." },
      { emoji: "🇬🇧", en: "Added an animated English question demo to the landing page.", hy: "Ներկայացման էջում ավելացվել է անգլերենի հարցերի անիմացիոն փորձնական հատված։", ru: "На главную страницу добавлено анимированное демо заданий по английскому." },
      { emoji: "⏳", en: "Draft only: nine Armenian Volume I syntax diagrams are being verified; not yet released.", hy: "Միայն Draft․ Հայոց լեզվի I մասի 9 գծապատկերների ստուգումը շարունակվում է․ դեռ հրապարակված չեն։", ru: "Только Draft: проверяются 9 схем из первого сборника армянского языка; ещё не выпущены." },
    ],
  },
  {
    date: "November 5, 2026",
    label: "Learning hub and Armenian books",
    title: "New ways to study",
    titleHy: "Սովորելու նոր հնարավորություններ",
    titleRu: "Новые возможности для учёбы",
    icon: BookOpen,
    tone: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    items: [
      { emoji: "🎓", en: "Added the Phase 4.2 learning hub and guided study tools.", hy: "Ավելացվել են Phase 4.2 ուսումնական կենտրոնն ու ուղղորդված գործիքները։", ru: "Добавлены учебный центр Phase 4.2 и инструменты пошагового обучения." },
      { emoji: "📘", en: "Imported 1,682 Armenian Volume I tasks; nine diagram questions still needed verification.", hy: "Ներմուծվել է Հայոց լեզվի I մասի 1 682 առաջադրանք․ 9 գծապատկեր դեռ ստուգման կարիք ուներ։", ru: "Импортированы 1682 задания первого сборника армянского языка; 9 схем требовали проверки." },
      { emoji: "🗣️", en: "Improved Armenian-language AI tutor explanations and formula clarity.", hy: "Բարելավվել են AI ուսուցչի հայերեն բացատրություններն ու բանաձևերի ներկայացումը։", ru: "Улучшены объяснения ИИ-репетитора на армянском и отображение формул." },
      { emoji: "✨", en: "Refined the animated landing page and signed-in dashboard.", hy: "Բարելավվել են անիմացիոն ներկայացման էջն ու մուտք գործած օգտատիրոջ վահանակը։", ru: "Улучшены анимированная главная страница и панель пользователя." },
      { emoji: "🛠️", en: "Worked on Lovable build/auth and site-routing issues.", hy: "Աշխատանք է կատարվել Lovable-ի build-ի, մուտքի և երթուղիների խնդիրների վրա։", ru: "Проведена работа над сборкой Lovable, авторизацией и маршрутами сайта." },
    ],
  },
  {
    date: "November 4, 2026",
    label: "AI and security",
    title: "Smarter, safer learning",
    titleHy: "Ավելի խելացի և անվտանգ ուսուցում",
    titleRu: "Умнее и безопаснее",
    icon: Wrench,
    tone: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
    items: [
      { emoji: "🔐", en: "Added sign-in verification for usage-metered AI requests.", hy: "Սահմանափակվող AI հարցումների համար ավելացվել է մուտքի ստուգում։", ru: "Добавлена проверка входа для запросов к ИИ с учётом лимитов." },
      { emoji: "🛡️", en: "Strengthened feedback and AI-chat authorization protections.", hy: "Ուժեղացվել է հետադարձ կապի և AI զրույցների թույլտվությունների ստուգումը։", ru: "Усилены проверки доступа к обратной связи и ИИ-чату." },
      { emoji: "🧠", en: "Expanded learning-focused tutor modes and reusable explanations.", hy: "Ընդլայնվել են AI ուսուցչի ուսումնական ռեժիմներն ու կրկնօգտագործվող բացատրությունները։", ru: "Расширены учебные режимы ИИ-репетитора и повторно используемые объяснения." },
      { emoji: "📊", en: "Introduced a more personal progress dashboard and tutor preferences.", hy: "Ավելացվել են անհատական առաջընթացի վահանակն ու ուսուցչի նախընտրությունները։", ru: "Добавлены персональная панель прогресса и настройки репетитора." },
    ],
  },
  {
    date: "November 3, 2026",
    label: "Flashcards and personalization",
    title: "Practice that adapts to you",
    titleHy: "Քեզ հարմարեցվող վարժանքներ",
    titleRu: "Упражнения под ваши цели",
    icon: Languages,
    tone: "bg-teal-500/10 text-teal-700 dark:text-teal-300",
    items: [
      { emoji: "🃏", en: "Swipe flashcards left for known words or right to review later.", hy: "Քարտերը սահեցրու ձախ՝ գիտեմ, աջ՝ հետո կրկնելու համար։", ru: "Смахивайте карточки влево, если знаете слово, или вправо для повтора." },
      { emoji: "🎮", en: "Added daily quests, achievements and study-goal features.", hy: "Ավելացվել են ամենօրյա առաջադրանքներ, նվաճումներ և ուսման նպատակներ։", ru: "Добавлены ежедневные задания, достижения и учебные цели." },
      { emoji: "📋", en: "Improved mistake review, older saved mistakes and personal study plans.", hy: "Բարելավվել են սխալների կրկնությունը, հին սխալների վերականգնումը և ուսման պլանը։", ru: "Улучшены повтор ошибок, восстановление старых ошибок и учебный план." },
      { emoji: "🛡️", en: "Fixed feedback access and forged AI role issues in code.", hy: "Կոդում շտկվել են հետադարձ կապի հասանելիության և AI դերերի անվտանգության խնդիրները։", ru: "В коде исправлены проблемы доступа к обратной связи и подмены ролей ИИ." },
      { emoji: "📱", en: "Improved responsive motion and added 34 adapted Biology III questions.", hy: "Բարելավվել է շարժական ինտերֆեյսը․ Կենսաբանության III մասում ավելացվել է 34 վերաշարադրված հարց։", ru: "Улучшен мобильный интерфейс; добавлены 34 адаптированных вопроса по биологии III." },
    ],
  },
  {
    date: "November 2, 2026",
    label: "Books and Android",
    title: "More material, better foundations",
    titleHy: "Ավելի շատ նյութեր և կայուն հիմք",
    titleRu: "Больше заданий и улучшенная основа",
    icon: BookOpen,
    tone: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
    items: [
      { emoji: "🧬", en: "Integrated source text for 1,681 Biology III–IV questions; remaining items are tracked separately.", hy: "Ներմուծվել է Կենսաբանության III–IV մասերի 1 681 բնօրինակ հարցերի տեքստ․ մնացածները առանձին հաշվառվում են։", ru: "Импортированы тексты 1681 исходного вопроса биологии III–IV; остальные учитываются отдельно." },
      { emoji: "🗂️", en: "Added biology backlog audits and safer book-route handling.", hy: "Ավելացվել են կենսաբանության բացթողումների ստուգումն ու գրքերի երթուղիների պաշտպանությունը։", ru: "Добавлены проверка незавершённых заданий и защита маршрутов книг." },
      { emoji: "📱", en: "Prepared Android 0.3.2 localization, practice feedback and bookmark changes; APK release not confirmed.", hy: "Պատրաստվել են Android 0.3.2-ի թարգմանության, պատասխանների և էջանիշների փոփոխությունները․ APK-ի թողարկումը հաստատված չէ։", ru: "Подготовлены локализация, обратная связь и закладки Android 0.3.2; выпуск APK не подтверждён." },
      { emoji: "🔎", en: "Improved page titles, search and link-sharing descriptions.", hy: "Բարելավվել են էջերի վերնագրերն ու որոնման և հղումների նկարագրությունները։", ru: "Улучшены заголовки страниц и описания для поиска и ссылок." },
      { emoji: "⏳", en: "Started admin-reviewed stored explanations; student rollout was still pending.", hy: "Սկսվել է ստուգված բացատրությունների պահման համակարգը․ սովորողներին հասանելիությունը դեռ նախատեսվում էր։", ru: "Начата система проверенных объяснений; запуск для учеников ещё ожидался." },
    ],
  },
  {
    date: "November 1, 2026",
    label: "Study and app improvements",
    title: "A better learning experience",
    titleHy: "Ավելի հարմար ուսուցում",
    icon: BookOpen,
    tone: "bg-teal-500/10 text-teal-700 dark:text-teal-300",
    items: [
      { emoji: "📚", en: "Improved how books and practice questions load.", hy: "Բարելավվել է գրքերի և հարցերի բեռնումը։" },
      { emoji: "🎮", en: "Made practice games easier to use.", hy: "Ուսումնական խաղերից օգտվելն ավելի հարմար է դարձել։" },
      { emoji: "📱", en: "An Android test version is available to testers. A regular app update is still being prepared.", hy: "Փորձարկողների համար հասանելի է Android-ի փորձնական տարբերակը։ Սովորական թարմացումը դեռ պատրաստվում է։" },
      { emoji: "⏳", en: "We're still checking questions against the original books.", hy: "Դեռ ստուգում ենք հարցերը բնօրինակ գրքերի հետ։" },
    ],
  },
  {
    date: "October 29, 2026",
    label: "Study guides",
    title: "Clearer explanations",
    titleHy: "Ավելի հասկանալի բացատրություններ",
    icon: Sparkles,
    tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
    items: [
      { emoji: "🇬🇧", en: "Added more English grammar lessons with explanations.", hy: "Ավելացվել են անգլերենի քերականության նոր դասեր՝ բացատրություններով։" },
      { emoji: "🌍", en: "Study guides now include more Armenian, English, and Russian help.", hy: "Ուսումնական ձեռնարկներում ավելացել են հայերեն, անգլերեն և ռուսերեն բացատրությունները։" },
      { emoji: "🧮", en: "Added worked examples for some math topics.", hy: "Մաթեմատիկայի որոշ թեմաների համար ավելացվել են լուծված օրինակներ։" },
      { emoji: "⏳", en: "More question explanations are on the way.", hy: "Այլ հարցերի բացատրությունները դեռ պատրաստվում են։" },
    ],
  },
  {
    date: "October 26, 2026",
    label: "Dictionary and fixes",
    title: "More words to learn",
    titleHy: "Ավելի շատ բառեր սովորելու համար",
    icon: Languages,
    tone: "bg-primary/10 text-primary",
    items: [
      { emoji: "📖", en: "Added over 1,100 English–Armenian dictionary entries.", hy: "Անգլերեն–հայերեն բառարանին ավելացվել է ավելի քան 1100 գրառում։" },
      { emoji: "🛠️", en: "Fixed some issues with practice tests and saving progress.", hy: "Ուղղվել են վարժանքների և առաջընթացի պահպանման որոշ խնդիրներ։" },
    ],
  },
  {
    date: "October 25, 2026",
    label: "Small improvements",
    title: "A smoother experience",
    titleHy: "Ավելի հարմար օգտագործում",
    icon: Wrench,
    tone: "bg-sky-500/10 text-sky-600 dark:text-sky-300",
    items: [
      { emoji: "📱", en: "Improved the layout on smaller screens.", hy: "Բարելավվել է կայքի տեսքը փոքր էկրանների վրա։" },
      { emoji: "⚡", en: "Worked on loading, study history, and games.", hy: "Բարելավվել են բեռնումը, ուսման պատմությունը և խաղերը։" },
      { emoji: "🧮", en: "Fixed a math-book issue. More math questions still need checking.", hy: "Ուղղվել է մաթեմատիկայի գրքի խնդիրներից մեկը։ Մնացած հարցերի ստուգումը շարունակվում է։" },
    ],
  },
  {
    date: "October 23, 2026",
    label: "Math books",
    title: "Improving math exercises",
    titleHy: "Մաթեմատիկայի վարժությունների բարելավում",
    icon: BookOpen,
    tone: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
    items: [
      { emoji: "✍️", en: "Started making math questions easier to read as text.", hy: "Սկսվել է մաթեմատիկայի հարցերը ընթեռնելի տեքստով ներկայացնելու աշխատանքը։" },
      { emoji: "⏳", en: "More exercises and answer checks are still needed.", hy: "Մնացած վարժություններն ու պատասխանները դեռ ստուգման կարիք ունեն։" },
    ],
  },
  {
    date: "October 20, 2026",
    label: "English learning",
    title: "More English practice",
    titleHy: "Անգլերենի ավելի շատ վարժանքներ",
    icon: Sparkles,
    tone: "bg-amber-500/10 text-amber-600 dark:text-amber-300",
    items: [
      { emoji: "🎯", en: "Continued work on English level tests and vocabulary practice.", hy: "Շարունակվել է անգլերենի մակարդակի թեստերի և բառապաշարի վարժանքների աշխատանքը։" },
      { emoji: "⏳", en: "We're still checking the questions and answers.", hy: "Հարցերի և պատասխանների ստուգումը դեռ շարունակվում է։" },
    ],
  },
];

function ChangelogPage() {
  const lang = useLang();
  const en = lang === "en";
  const ru = lang === "ru";
  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-6 sm:px-6 sm:py-10">
      <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground">
        <ArrowLeft className="size-4" />{en ? "Back to home" : ru ? "На главную" : "Վերադառնալ գլխավոր էջ"}
      </Link>

      <section className="relative overflow-hidden rounded-[2rem] border bg-gradient-to-br from-primary/10 via-card to-primary/10 p-6 sm:p-10">
        <div className="pointer-events-none absolute -right-8 -top-12 size-48 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1.5 text-xs font-black uppercase tracking-[0.16em] text-primary">
            <Clock3 className="size-3.5" />{en ? "Project updates" : ru ? "Обновления проекта" : "Նախագծի թարմացումներ"}
          </span>
          <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">{en ? "Updates" : ru ? "Обновления" : "Թարմացումներ"}</h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {en ? "A simple record of new features, fixes and work still underway. Each update explains what changed and how it helps students." : ru ? "Простая история новых возможностей, исправлений и незавершённой работы. В каждом обновлении объясняется, что изменилось и чем это полезно ученикам." : "Նոր հնարավորությունների, շտկումների և դեռ շարունակվող աշխատանքների պարզ պատմություն։ Յուրաքանչյուր թարմացում բացատրում է՝ ինչ է փոխվել և ինչ օգուտ ունի սովորողի համար։"}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <span className="rounded-xl border bg-background/75 px-3 py-2 text-sm font-bold">{en ? "Feature updates" : ru ? "Новые возможности" : "Նոր հնարավորություններ"}</span>
            <span className="rounded-xl border bg-background/75 px-3 py-2 text-sm font-bold">🛠️ {en ? "Fixes" : ru ? "Исправления" : "Շտկումներ"}</span>
            <span className="rounded-xl border bg-background/75 px-3 py-2 text-sm font-bold">📈 {en ? "Progress tracking" : ru ? "Отслеживание прогресса" : "Առաջընթացի հետևում"}</span>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border bg-card p-4 sm:p-5">
        <h2 className="text-sm font-black">{en ? "How to read this page" : ru ? "Как читать эту страницу" : "Ինչպես կարդալ այս էջը"}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {en ? "“Added” means a change is in the project. It does not always mean it is already available on the live website or in a downloadable Android app. Work that is still being checked or prepared is labelled clearly." : ru ? "«Добавлено» означает, что изменение внесено в проект. Это не всегда означает, что оно уже доступно на сайте или в Android-приложении. Работа, которая ещё проверяется или готовится, отмечена отдельно." : "«Ավելացվել է» նշանակում է, որ փոփոխությունը ներառվել է նախագծում։ Դա միշտ չէ, որ նշանակում է՝ այն արդեն հասանելի է գործող կայքում կամ ներբեռնվող Android հավելվածում։ Դեռ ստուգվող կամ պատրաստվող աշխատանքները նշված են առանձին."}
        </p>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <article className="rounded-2xl border bg-card p-4">
          <p className="text-sm font-semibold text-muted-foreground">{en ? "New dictionary entries" : ru ? "Новые слова в словаре" : "Բառարանի նոր գրառումներ"}</p>
          <p className="mt-1 text-3xl font-black tabular-nums">+1,104</p>
          <p className="mt-1 text-xs text-muted-foreground">{en ? "Committed on Oct 26" : ru ? "Коммит от 26 октября" : "Commit՝ հոկտեմբերի 26-ին"}</p>
        </article>
        <article className="rounded-2xl border bg-card p-4">
          <p className="text-sm font-semibold text-muted-foreground">{en ? "English books" : ru ? "Учебники английского" : "Անգլերենի գրքեր"}</p>
          <p className="mt-1 text-3xl font-black">3</p>
          <p className="mt-1 text-xs text-muted-foreground">{en ? "Coverage audit still needed" : ru ? "Проверка полноты ещё необходима" : "Ծածկույթի ստուգումը դեռ պետք է"}</p>
        </article>
        <article className="rounded-2xl border bg-card p-4">
          <p className="text-sm font-semibold text-muted-foreground">{en ? "Status" : ru ? "Статус" : "Կարգավիճակ"}</p>
          <p className="mt-1 text-xl font-black">{en ? "In progress" : ru ? "В работе" : "Ընթացքի մեջ"}</p>
          <p className="mt-1 text-xs text-muted-foreground">{en ? "More words are being checked" : ru ? "Проверка слов продолжается" : "Բառերի ստուգումը շարունակվում է"}</p>
        </article>
      </section>

      <section className="space-y-5">
        {updates.map((update, index) => {
          const Icon = update.icon;
          return (
            <article key={update.date + "-" + index} className="relative grid gap-4 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-6">
              <div className="pt-2 sm:text-right">
                <p className="text-sm font-black">{update.date}</p>
                <p className="mt-1 text-xs font-semibold text-muted-foreground">{en ? update.label : ru ? ("titleRu" in update ? update.titleRu : update.title) : index === 0 ? "Վերջին թարմացում" : update.titleHy}</p>
              </div>
              <div className="rounded-3xl border bg-card p-5 shadow-sm sm:p-6">
                <div className="flex items-start gap-3">
                  <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${update.tone}`}><Icon className="size-5" /></span>
                  <div className="min-w-0">
                    <h2 className="text-lg font-black sm:text-xl">{en ? update.title : ru ? ("titleRu" in update ? update.titleRu : update.title) : update.titleHy}</h2>
                    <p className="mt-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">{en ? "Project updates" : ru ? "Обновления проекта" : "Նախագծի թարմացումներ"}</p>
                  </div>
                </div>
                <ul className="mt-5 space-y-3">
                  {update.items.map((item) => (
                    <li key={item.en} className="flex gap-3 text-sm leading-relaxed sm:text-[15px]">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary/60" aria-hidden="true" />
                      <span>{en ? item.en : ru ? ("ru" in item ? item.ru : item.en) : (item.hy || item.en)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </section>

      <section className="rounded-2xl border border-dashed p-5 text-sm leading-relaxed text-muted-foreground">
        <div className="flex gap-3">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" />
          <p>{en ? "These are GitHub development updates, not a guarantee of a live website or APK release. Changes still in Draft are explicitly marked." : ru ? "Это обновления разработки на GitHub, а не подтверждение выпуска сайта или APK. Изменения в Draft отмечены отдельно." : "Սրանք GitHub-ի զարգացման թարմացումներն են, ոչ թե կայքի կամ APK-ի հրապարակման հաստատում։ Draft փոփոխությունները նշված են առանձին։"}</p>
        </div>
      </section>
    </main>
  );
}
