import {
  BookOpen, Calculator, CalendarCheck, ClipboardCheck, FileText,
  FlaskConical, Gamepad2, GraduationCap, Languages, Layers, LibraryBig,
  RotateCcw, Search, Settings, Sparkles, Trophy, Video, Wrench,
} from "@/components/icons";
import type { ComponentType } from "react";

type LucideIcon = ComponentType<{ className?: string }>;

type Lang = "hy" | "en" | "ru";
type LocalizedCopy = Record<Lang, string>;
type StudyToolRoute =
  | "/study-plan" | "/mistakes" | "/flashcards" | "/mini-games" | "/vocabulary"
  | "/achievements" | "/study-preferences" | "/study-library" | "/solutions"
  | "/formulas" | "/math-handbook" | "/math-review"
  | "/english-grammar" | "/english-tests" | "/math-videos"
  | "/assessment-builder" | "/calc" | "/search" | "/learn" | "/math/play";

type StudyToolItem = {
  to: StudyToolRoute;
  title: LocalizedCopy;
  description: LocalizedCopy;
  Icon: LucideIcon;
};

type StudyToolGroup = {
  id: "progress" | "resources" | "utilities";
  title: LocalizedCopy;
  items: readonly StudyToolItem[];
};

const copy = (hy: string, en: string, ru: string): LocalizedCopy => ({ hy, en, ru });

/** One source of truth for every destination shown in the study-tools directory and Explore. */
export const STUDY_TOOL_GROUPS: readonly StudyToolGroup[] = [
  {
    id: "utilities",
    title: copy("Ամենակարևոր գործիքները", "Most important tools", "Самое важное"),
    items: [
      { to: "/mistakes", title: copy("Իմ սխալները", "Review mistakes", "Мои ошибки"), description: copy("Գտիր սխալ պատասխանները և կրկնիր դրանք", "Find and revisit incorrect answers", "Находи и повторяй ошибки"), Icon: RotateCcw },
      { to: "/formulas", title: copy("Բանաձևեր", "Formula library", "Справочник формул"), description: copy("Գտիր բանաձևերը՝ ըստ առարկայի և թեմայի", "Find formulas by subject and topic", "Находи формулы по предмету и теме"), Icon: Calculator },
      { to: "/math-handbook", title: copy("Մաթեմատիկայի ձեռնարկ", "Math handbook", "Справочник по математике"), description: copy("Կարդա կանոններն ու բանաձևերը՝ ըստ թեմայի", "Read rules and formulas by topic", "Читай правила и формулы по темам"), Icon: BookOpen },
      { to: "/assessment-builder", title: copy("Թեստերի կազմիչ", "Test builder", "Конструктор тестов"), description: copy("Կազմիր անհատական փորձնական թեստ", "Build a practice test", "Составляй пробный тест"), Icon: ClipboardCheck },
      { to: "/flashcards", title: copy("Հիշողության քարտեր", "Flashcards", "Карточки"), description: copy("Կրկնիր կարևոր տերմիններն ու թեմաները", "Review key terms and topics", "Повторяй важные термины и темы"), Icon: Layers },
      { to: "/vocabulary", title: copy("Իմ բառապաշարը", "My vocabulary", "Мой словарь"), description: copy("Սովորիր և կրկնիր բառերը", "Learn and revisit words", "Учи и повторяй слова"), Icon: Languages },
      { to: "/solutions", title: copy("Կանոններ և լուծումներ", "Rules and solutions", "Правила и решения"), description: copy("Սովորիր կանոնները և դիտիր լուծված օրինակները", "Study rules and worked examples", "Изучай правила и разобранные примеры"), Icon: BookOpen },
      { to: "/calc", title: copy("Հաշվիչ", "Calculator", "Калькулятор"), description: copy("Հաշվարկներ կատարիր ուսման ընթացքում", "Make calculations while studying", "Выполняй вычисления во время учёбы"), Icon: Calculator },
    ],
  },
  {
    id: "resources",
    title: copy("Դասեր և նյութեր", "Lessons and resources", "Уроки и материалы"),
    items: [
      { to: "/english-grammar", title: copy("Անգլերենի քերականություն", "English grammar", "Грамматика английского"), description: copy("Կանոններ և քերականական վարժություններ", "Grammar rules and exercises", "Правила и грамматические упражнения"), Icon: Languages },
      { to: "/english-tests", title: copy("Անգլերենի թեստեր", "English tests", "Тесты по английскому"), description: copy("Մակարդակային և թեմատիկ թեստեր", "Level-based and topic tests", "Тесты по уровням и темам"), Icon: FileText },
      { to: "/math-videos", title: copy("Մաթեմատիկայի տեսադասեր", "Math video lessons", "Видеоуроки по математике"), description: copy("Դիտիր թեմատիկ բացատրություններ", "Watch topic-based explanations", "Смотри тематические объяснения"), Icon: Video },
      { to: "/math-review", title: copy("Մաթեմատիկայի կրկնություն", "Math revision", "Повторение математики"), description: copy("Կրկնիր հիմնական թեմաները", "Review core mathematics topics", "Повторяй основные темы математики"), Icon: ClipboardCheck },
      { to: "/math/play", title: copy("Մաթեմատիկական վարժանք", "Math practice", "Практика по математике"), description: copy("Վարժվիր մաթեմատիկական առաջադրանքներով", "Practise with mathematics questions", "Решай математические задания"), Icon: Wrench },
      { to: "/learn", title: copy("Սովորել", "Learn", "Обучение"), description: copy("Շարունակիր ուսումնական նյութերի ուսումնասիրությունը", "Continue exploring learning material", "Продолжай изучать учебные материалы"), Icon: BookOpen },
      { to: "/study-library", title: copy("Ուսումնական գրադարան", "Study library", "Учебная библиотека"), description: copy("Բացիր պահպանված ուսումնական նյութերը", "Open saved learning resources", "Открывай сохранённые учебные материалы"), Icon: LibraryBig },
    ],
  },
  {
    id: "progress",
    title: copy("Առաջընթաց և այլ գործիքներ", "Progress and more", "Прогресс и другое"),
    items: [
      { to: "/study-plan", title: copy("Ուսումնական պլան", "Study plan", "План занятий"), description: copy("Կազմակերպիր առաջադրանքներն ու կրկնությունը", "Organise tasks and revision", "Планируй задания и повторение"), Icon: CalendarCheck },
      { to: "/mini-games", title: copy("Ուսումնական խաղեր", "Learning games", "Учебные игры"), description: copy("Կարճ վարժանքներ և համապատասխանեցումներ", "Short quizzes and matching activities", "Короткие тесты и задания на соответствие"), Icon: Gamepad2 },
      { to: "/achievements", title: copy("Նվաճումներ", "Achievements", "Достижения"), description: copy("Դիտիր նպատակներն ու ուսումնական արդյունքները", "View goals and learning milestones", "Смотри цели и учебные достижения"), Icon: Trophy },
      { to: "/search", title: copy("Որոնում", "Search", "Поиск"), description: copy("Գտիր անհրաժեշտ էջերն ու նյութերը", "Find pages and learning resources", "Находи страницы и материалы"), Icon: Search },
      { to: "/study-preferences", title: copy("Ուսման կարգավորումներ", "Study preferences", "Настройки обучения"), description: copy("Կարգավորիր ուսումնական փորձը", "Adjust your study experience", "Настраивай учебный процесс"), Icon: Settings },
    ],
  },
];

export const STUDY_TOOL_LINKS: StudyToolItem[] = STUDY_TOOL_GROUPS.flatMap(group => [...group.items]);

/** Keep the Explore landing page focused; the full directory remains one tap away. */
export const EXPLORE_PRIMARY_TOOL_PATHS = [
  "/study-plan",
  "/vocabulary",
  "/flashcards",
  "/mistakes",
  "/solutions",
  "/formulas",
] as const satisfies readonly StudyToolRoute[];
