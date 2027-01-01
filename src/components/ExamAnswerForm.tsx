import { useState, type CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { questionAnswerKey, type Unit } from "@/lib/books";
import type { UnitAnswer } from "@/components/UnitCard";

export type FormChoiceOption = { value: string; label: string };

export type FormChoiceQuestion = {
  id: string;
  number: string;
  selected: string;
  options: FormChoiceOption[];
  onSelect: (value: string) => void;
};

export type FormChoiceGroup = {
  id: string;
  title: string;
  questions: FormChoiceQuestion[];
};

export type FormTextQuestion = {
  id: string;
  number: string;
  value: string;
  inputMode?: "text" | "decimal";
  onChange: (value: string) => void;
};

export type FormNumberItem = {
  id: string;
  label: string;
  max: number;
  selected: number[];
  allowNone?: boolean;
  noneSelected?: boolean;
  onToggle: (n: number) => void;
  onNone?: () => void;
};

export type FormNumberGroup = {
  id: string;
  number?: string;
  title: string;
  items: FormNumberItem[];
};

function chunk<T>(items: readonly T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < items.length; i += size) result.push(items.slice(i, i + size));
  return result;
}

/** Official-style answer sheet paper. It is used only in strict no-help exams. */
export function AnswerFormPaper({
  subject,
  testNumber = 1,
  choiceGroups = [],
  texts = [],
  numberGroups = [],
  disabled = false,
  footerNote,
}: {
  subject: string;
  testNumber?: number;
  choiceGroups?: FormChoiceGroup[];
  texts?: FormTextQuestion[];
  numberGroups?: FormNumberGroup[];
  disabled?: boolean;
  footerNote?: string;
}) {
  const [name, setName] = useState("");
  const answeredChoice = choiceGroups.reduce(
    (sum, group) => sum + group.questions.filter((question) => question.selected).length,
    0,
  );
  const answeredText = texts.filter((question) => question.value.trim()).length;
  const answeredNumbers = numberGroups.reduce(
    (sum, group) => sum + group.items.filter((item) => item.selected.length > 0 || item.noneSelected).length,
    0,
  );
  const answered = answeredChoice + answeredText + answeredNumbers;
  const total =
    choiceGroups.reduce((sum, group) => sum + group.questions.length, 0) + texts.length + numberGroups.reduce((sum, group) => sum + group.items.length, 0);

  return (
    <section className="sht-form-paper" aria-label="Պատասխանների ձևաթուղթ">
      <header className="sht-form-head">
        <div>
          <p className="sht-form-kicker">Հայաստանի Հանրապետություն · Միասնական քննություն 2026</p>
          <h2>Պատասխանների ձևաթուղթ</h2>
          <p className="sht-form-subject">{subject}</p>
        </div>
        <div className="sht-form-head-right">
          <div className="sht-form-test-row">
            <span>Թեստ №</span>
            <span className="sht-form-box">{testNumber}</span>
          </div>
          <div className="sht-form-variant" aria-label="Տարբերակ">
            <span className="sht-form-box is-active">1</span>
            <span className="sht-form-box">2</span>
          </div>
        </div>
      </header>

      <div className="sht-form-personal">
        <label className="sht-form-name-field">
          <span>Անուն, ազգանուն, հայրանուն</span>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-label="Անուն, ազգանուն, հայրանուն"
            autoComplete="off"
          />
        </label>
        <div>
          <p className="sht-form-id-label">Դիմորդի անձնական համարի 7 նիշ</p>
          <div className="sht-form-id-boxes" aria-hidden="true">
            {Array.from({ length: 7 }, (_, index) => <span key={index} />)}
          </div>
        </div>
      </div>

      <div className="sht-form-rule">
        <strong className="sht-form-rule-title">Ելե՛ք ուղղիչ</strong>
        <ul>
          <li>Լրացրեք միայն սև կամ մուգ կապույտ գրիչով։</li>
          <li>Յուրաքանչյուր հարցի համար նշեք մեկ պատասխան։</li>
          <li>Սխալ նշած պատասխանը ուղղեք՝ նշելով X փոփոխությունը։</li>
        </ul>
        <span className="sht-form-sample" aria-hidden="true">01 23456789</span>
      </div>

      {choiceGroups.map((group) => {
        const blocks = chunk(group.questions, 19);
        const maxOptions = Math.max(0, ...group.questions.map((question) => question.options.length));
        return (
          <section key={group.id} className="sht-form-section">
            <h3>{group.title}</h3>
            {blocks.map((block, blockIndex) => {
              const rowLabels = Array.from({ length: maxOptions }, (_, rowIndex) => {
                const option = block.find((question) => question.options[rowIndex])?.options[rowIndex];
                return option?.label ?? String(rowIndex + 1);
              });
              return (
                <div key={`${group.id}-${blockIndex}`} className="sht-form-mc-block">
                  <div className="sht-form-scroll">
                    <div
                      className="sht-form-mc"
                      style={{ "--form-cols": block.length } as CSSProperties}
                    >
                      <div className="sht-form-mc-head" aria-hidden="true">
                        <span />
                        {block.map((question) => <span key={question.id}>{question.number}</span>)}
                      </div>
                      {rowLabels.map((label, rowIndex) => (
                        <div key={rowIndex} className="sht-form-mc-row">
                          <span className="sht-form-mc-label" aria-hidden="true">{label}</span>
                          {block.map((question) => {
                            const option = question.options[rowIndex];
                            if (!option) {
                              return <span key={question.id} className="sht-form-bubble is-empty" aria-hidden="true" />;
                            }
                            const selected = question.selected === option.value;
                            return (
                              <button
                                key={question.id}
                                type="button"
                                disabled={disabled}
                                aria-label={`Հարց ${question.number}, տարբերակ ${option.label}`}
                                aria-pressed={selected}
                                onClick={() => question.onSelect(option.value)}
                                className={cn("sht-form-bubble", selected && "is-selected")}
                              >
                                <span aria-hidden="true">{selected ? "✕" : ""}</span>
                              </button>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </section>
        );
      })}

      {texts.length > 0 && (
        <section className="sht-form-section">
          <h3>Կարճ պատասխանով առաջադրանքներ</h3>
          <div className="sht-form-short-grid">
            {texts.map((question) => (
              <label key={question.id} className="sht-form-short">
                <span className="sht-form-short-n">{question.number}</span>
                <input
                  type="text"
                  className="sht-form-short-input"
                  value={question.value}
                  onChange={(event) => question.onChange(event.target.value)}
                  disabled={disabled}
                  inputMode={question.inputMode ?? "text"}
                  aria-label={`Պատասխան ${question.number}`}
                  autoComplete="off"
                />
              </label>
            ))}
          </div>
        </section>
      )}

      {numberGroups.map((group) => (
        <section key={group.id} className="sht-form-section">
          <h3 className="sht-form-group-title">
            {group.number && <span className="sht-form-group-n">{group.number}</span>}
            {group.title}
          </h3>
          <div className="sht-form-number-list">
            {group.items.map((item) => (
              <div key={item.id} className="sht-form-number-row">
                <span className="sht-form-number-label">{item.label}</span>
                <div className="sht-form-number-bubbles">
                  {Array.from({ length: item.max }, (_, index) => index + 1).map((number) => {
                    const selected = item.selected.includes(number);
                    return (
                      <button
                        key={number}
                        type="button"
                        disabled={disabled}
                        aria-label={`${item.label} · ${number}`}
                        aria-pressed={selected}
                        onClick={() => item.onToggle(number)}
                        className={cn("sht-form-bubble", selected && "is-selected")}
                      >
                        <span aria-hidden="true">{selected ? "✕" : ""}</span>
                      </button>
                    );
                  })}
                  {item.allowNone && item.onNone && (
                    <button
                      type="button"
                      disabled={disabled}
                      aria-pressed={item.noneSelected === true}
                      onClick={item.onNone}
                      className={cn("sht-form-none", item.noneSelected && "is-selected")}
                    >
                      Ոչ մեկը
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}

      <footer className="sht-form-foot">
        <span>{footerNote ?? "Պատասխանները նշե՛ք այս ձևաթղթում։"}</span>
        <span>Նշված՝ {answered} / {total}</span>
      </footer>
    </section>
  );
}

/**
 * Interactive official-style answer form for the strict no-help exam.
 * Bubbles and short-answer fields write to the same answers as the question cards.
 */
export function ExamAnswerForm({
  subject,
  units,
  answers,
  onChange,
  disabled = false,
}: {
  subject: string;
  units: readonly Unit[];
  answers: Readonly<Record<string, UnitAnswer>>;
  onChange: (unitId: string, value: UnitAnswer) => void;
  disabled?: boolean;
}) {
  const choiceQuestions: FormChoiceQuestion[] = [];
  const texts: FormTextQuestion[] = [];
  const numberGroups: FormNumberGroup[] = [];
  let number = 0;

  for (const unit of units) {
    const unitAnswer = answers[unit.id];
    if (unit.kind === "mc") {
      unit.questions.forEach((question, index) => {
        number += 1;
        const key = questionAnswerKey(unit, index);
        const optionKeys = Object.keys(question.options).length ? Object.keys(question.options) : ["a", "b", "c", "d"];
        choiceQuestions.push({
          id: `${unit.id}:${key}`,
          number: String(number),
          selected: unitAnswer?.mc?.[key] ?? "",
          options: optionKeys.map((value) => ({ value, label: value })),
          onSelect: (value) => {
            onChange(unit.id, { ...unitAnswer, mc: { ...unitAnswer?.mc, [key]: value } });
          },
        });
      });
    } else if (unit.kind === "num") {
      unit.questions.forEach((question, index) => {
        number += 1;
        const key = questionAnswerKey(unit, index);
        texts.push({
          id: `${unit.id}:${key}`,
          number: String(number),
          value: unitAnswer?.mc?.[key] ?? "",
          onChange: (value) => {
            onChange(unit.id, { ...unitAnswer, mc: { ...unitAnswer?.mc, [key]: value } });
          },
        });
      });
    } else if (unit.kind === "match") {
      number += 1;
      const max = unit.count ?? Math.max(
        5,
        ...Object.values(unit.answer),
        /1\.|1\)/.test(unit.passage) && /6[.)]/.test(unit.passage) ? 6 : 5,
      );
      numberGroups.push({
        id: unit.id,
        number: String(number),
        title: "Համապատասխանեցնել",
        items: Object.keys(unit.answer).map((left) => {
          const chosen = unitAnswer?.match?.[left];
          return {
            id: `${unit.id}:${left}`,
            label: left,
            max,
            selected: chosen != null ? [chosen] : [],
            onToggle: (nextNumber) => {
              const next = { ...unitAnswer?.match };
              if (next[left] === nextNumber) delete next[left];
              else next[left] = nextNumber;
              onChange(unit.id, { ...unitAnswer, match: next });
            },
          };
        }),
      });
    } else if (unit.kind === "set") {
      number += 1;
      const chosen = (unitAnswer?.nums ?? []).filter((value): value is number => value != null);
      numberGroups.push({
        id: unit.id,
        number: String(number),
        title: "Ընտրեք ճիշտ համարները",
        items: [{
          id: `${unit.id}:set`,
          label: "Համարներ",
          max: unit.count ?? 5,
          selected: chosen,
          allowNone: true,
          noneSelected: unitAnswer?.none === true,
          onToggle: (nextNumber) => {
            const next = chosen.includes(nextNumber)
              ? chosen.filter((value) => value !== nextNumber)
              : [...chosen, nextNumber].sort((a, b) => a - b);
            onChange(unit.id, { ...unitAnswer, nums: next, none: false });
          },
          onNone: () => onChange(unit.id, { ...unitAnswer, nums: [], none: true }),
        }],
      });
    } else if (unit.kind === "seq") {
      number += 1;
      const max = Math.max(/(^|\s)8\s?[.)]/.test(unit.passage) ? 8 : 7, ...unit.answer);
      numberGroups.push({
        id: unit.id,
        number: String(number),
        title: "Բացթողումներ",
        items: unit.answer.map((_, gapIndex) => {
          const chosen = unitAnswer?.nums?.[gapIndex];
          return {
            id: `${unit.id}:${gapIndex}`,
            label: `Բաց ${gapIndex + 1}`,
            max,
            selected: chosen != null ? [chosen] : [],
            onToggle: (nextNumber) => {
              const values = [...(unitAnswer?.nums ?? Array(unit.answer.length).fill(null))];
              values[gapIndex] = values[gapIndex] === nextNumber ? null : nextNumber;
              onChange(unit.id, { ...unitAnswer, nums: values });
            },
          };
        }),
      });
    }
  }

  const choiceGroups: FormChoiceGroup[] = chunk(choiceQuestions, 19).map((questions, index) => ({
    id: `history-choice-${index}`,
    title: "Ընտրովի պատասխանով առաջադրանքներ",
    questions,
  }));

  return (
    <AnswerFormPaper
      subject={subject}
      choiceGroups={choiceGroups}
      texts={texts}
      numberGroups={numberGroups}
      disabled={disabled}
      footerNote="Պատասխանները նշե՛ք այս ձևաթղթում։ Թեստ-գրքույկը չի ստուգվում։"
    />
  );
}
