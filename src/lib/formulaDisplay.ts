import type { MathLocale } from "@/lib/mathHandbookTypes";

type Phrase = [source: string, hy: string, en: string, ru: string];
const t = (s: string) => `\\text{${s}}`;
const sub = (s: string) => `_{${t(s)}}`;

// Longer phrases come before the shorter ones they contain.
const PHRASES: Phrase[] = [
  ["(angles in radians)", "(անկյունները՝ ռադիաններով)", "(angles in radians)", "(углы в радианах)"],
  ["(equally likely)", "(հավասարահնարավոր ելքեր)", "(equally likely)", "(равновозможные исходы)"],
  ["regular pyramid:", "կանոնավոր բուրգ՝", "regular pyramid:", "правильная пирамида:"],
  ["Prism:", "Պրիզմա՝", "Prism:", "Призма:"],
  ["cone:", "կոն՝", "cone:", "конус:"],
  ["(c՝ ներքնաձիգ)", "(c՝ ներքնաձիգ)", "(c is the hypotenuse)", "(c — гипотенуза)"],
  ["( ) → աստիճան →", "( ) → աստիճան →", "( ) → powers →", "( ) → степени →"],
  [t(" or "), t(" կամ "), t(" or "), t(" или ")],
  [t("ԱԸԲ"), t("ԱԸԲ"), t("GCD"), t("НОД")],
  [t("ԱՓԸԲ"), t("ԱՓԸԲ"), t("LCM"), t("НОК")],
  [t("լուծված նյութ"), t("լուծված նյութ"), t("solute"), t("вещества")],
  [t("խառնուրդ"), t("խառնուրդ"), t("mixture"), t("смеси")],
  [t("գագաթ"), t("գագաթ"), t("vertex"), t("вершины")],
  [t("դիմացի էջ"), t("դիմացի էջ"), t("opposite leg"), t("противолежащий катет")],
  [t("հարակից էջ"), t("հարակից էջ"), t("adjacent leg"), t("прилежащий катет")],
  [t("ներքնաձիգ"), t("ներքնաձիգ"), t("hypotenuse"), t("гипотенуза")],
  [t("Անկյունների գումար"), t("Անկյունների գումար"), t("Angle sum"), t("Сумма углов")],
  [t("հիմք"), t("հիմք"), t("base"), t("осн")],
  [t("գլան"), t("գլան"), t("cyl"), t("цил")],
  [t("աճում է"), t("աճում է"), t("increasing"), t("возрастает")],
  [t("նվազում է"), t("նվազում է"), t("decreasing"), t("убывает")],
  [t("համապատասխան սերունդների թիվ"), t("համապատասխան սերունդների թիվ"), t("matching offspring"), t("число нужных потомков")],
  [t("բոլոր սերունդների թիվ"), t("բոլոր սերունդների թիվ"), t("all offspring"), t("число всех потомков")],
  [sub("solute"), sub("լուծված նյութ"), sub("solute"), sub("вещества")],
  [sub("solution"), sub("լուծույթ"), sub("solution"), sub("раствора")],
  [sub("actual"), sub("գործնական"), sub("actual"), sub("практ")],
  [sub("theoretical"), sub("տեսական"), sub("theoretical"), sub("теор")],
  ["_{image}", sub("պատկեր"), "_{image}", sub("изобр")],
  ["_{object}", sub("առարկա"), "_{object}", sub("предм")],
  ["_{sector}", sub("սեկտոր"), "_{sector}", sub("сект")],
  ["_{new}", sub("նոր"), "_{new}", sub("нов")],
];

function openBrackets(line: string): number {
  const text = line.replace(/\$[^$]*\$/g, "");
  return text.split("(").length - text.split(")").length;
}

/** Localizes the words inside a formula and puts each rule on its own line. */
export function formulaLines(formula: string, lang: MathLocale): string[] {
  const column = { hy: 1, en: 2, ru: 3 }[lang];
  const localized = PHRASES.reduce((text, phrase) => text.split(phrase[0]).join(phrase[column]), formula);
  // Split on $ so separators are handled differently inside and outside math.
  return localized.split("$")
    .map((part, i) => i % 2
      ? part.replace(/(?:;|,)\\q?quad\s*/g, "$\n$")
      : part.replace(/;\s*/g, "\n"))
    .join("$")
    .split("\n")
    .map(line => line.trim())
    .filter(Boolean)
    // A bracketed condition such as ($a\ne0$, $b\ne0$) stays on one line.
    .reduce<string[]>((lines, line) => {
      const last = lines[lines.length - 1];
      if (last !== undefined && openBrackets(last) > 0) lines[lines.length - 1] = `${last}, ${line}`;
      else lines.push(line);
      return lines;
    }, []);
}
