import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Brain, CheckCircle2, Clock, Gamepad2, Layers3, Play, RotateCcw, Sparkles, Trophy, Users } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { useTx } from "@/lib/lang";
import { SUBJECTS, makeRound, resultPercent,
  type GameSubjectId, type QuizItem } from "@/lib/mini-game-data";
import { TrueFalseGame, MatchingGame, FlashcardsGame } from "@/components/AdditionalMiniGames";
import { CooperativeQuiz } from "@/components/CooperativeQuiz";
import { useMiniGameQuestionBank } from "@/lib/mini-game-book-bank";
import { bestResult, recordResult, type MiniGameMode, type MiniGameResult } from "@/lib/mini-game-progress";
import { QuestionAiTutorAction } from "@/components/QuestionAiTutorAction";

export const Route = createFileRoute("/mini-games")({
  staticData: { sitemap: true },
  head:()=>({meta:[
      { property: "og:title", content: "Մինի խաղեր · Shtemarm" },
      { property: "og:description", content: "Արագ վիկտորինա, ճիշտ կամ սխալ, համապատասխանեցում և հիշողության քարտեր՝ ութ ուսումնական առարկաներով։" },{title:"Մինի խաղեր · Shtemarm"},
    {name:"description",content:"Արագ վիկտորինա, ճիշտ կամ սխալ, համապատասխանեցում և հիշողության քարտեր՝ ութ ուսումնական առարկաներով։"}]}),
  component:MiniGamesPage,
});
type Response={item:QuizItem;chosen:string;correct:boolean};
const MODES=[
  {id:"quiz",label:"Արագ վիկտորինա",icon:Gamepad2},
  {id:"truefalse",label:"Ճիշտ թե սխալ",icon:CheckCircle2},
  {id:"matching",label:"Համապատասխանեցում",icon:Layers3},
  {id:"flashcards",label:"Հիշողության քարտեր",icon:Brain},
  {id:"coop",label:"Թիմային խաղ",icon:Users},
] as const satisfies readonly {id:MiniGameMode | "coop";label:string;icon:typeof Brain}[];

function MiniGamesPage(){
  const tx=useTx();
  const [game,setGame]=useState<MiniGameMode | "coop">("quiz");
  const [subject,setSubject]=useState<GameSubjectId>("mixed");
  const [attempt,setAttempt]=useState(0);
  const [started,setStarted]=useState(false);
  const [elapsed,setElapsed]=useState(0);
  const { questions: bank, loading: loadingBooks, count: bankCount } = useMiniGameQuestionBank(subject);
  const questions=useMemo(()=>makeRound(bank,subject,Math.min(50,bank.length)),
    [subject,attempt,bank]);
  const [index,setIndex]=useState(0);
  const [picked,setPicked]=useState<string|null>(null);
  const [score,setScore]=useState(0);
  const [finished,setFinished]=useState(false);
  const [answers,setAnswers]=useState<Response[]>([]);
  const [best,setBest]=useState<MiniGameResult|null>(null);
  useEffect(()=>{setBest(game==="coop"?null:bestResult(game,subject));},[game,subject]);
  const current=questions[index];
  useEffect(()=>{
    if(!started||finished)return;
    const timer=window.setInterval(()=>setElapsed(seconds=>seconds+1),1000);
    return ()=>window.clearInterval(timer);
  },[started,finished]);
  const formatTime=(seconds:number)=>String(Math.floor(seconds/60)).padStart(2,"0")+":"+String(seconds%60).padStart(2,"0");
  const reset=()=>{
    setAttempt(n=>n+1);setIndex(0);setPicked(null);setScore(0);
    setFinished(false);setAnswers([]);setElapsed(0);setStarted(true);
  };
  const switchSubject=(id:GameSubjectId)=>{
    if(id===subject)return;
    setSubject(id);setIndex(0);setPicked(null);setScore(0);setFinished(false);setAnswers([]);setElapsed(0);setStarted(false);
  };
  const switchGame=(id:MiniGameMode | "coop")=>{
    if(id===game)return;
    setGame(id);setIndex(0);setPicked(null);setScore(0);setFinished(false);setAnswers([]);setElapsed(0);setStarted(false);
  };
  const complete=(mode:MiniGameMode,correct:number,total:number)=>{
    setBest(recordResult(mode,subject,correct,total));
  };
  const choose=(choice:string)=>{
    if(picked!==null||!current)return;
    const correct=choice===current.answer;
    setPicked(choice);
    if(correct)setScore(n=>n+1);
    setAnswers(prev=>[...prev,{item:current,chosen:choice,correct}]);
  };
  const next=()=>{
    if(picked===null)return;
    if(index===questions.length-1){
      setFinished(true);complete("quiz",score,questions.length);
    }else {setIndex(i=>i+1);setPicked(null);}
  };
  const incorrect=answers.filter(a=>!a.correct);
  const done=finished||!current;
  return <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:space-y-8 sm:px-6 sm:py-9">
    <Link to="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
      <ArrowLeft className="size-4"/>{tx("Գլխավոր էջ")}
    </Link>
    <section className="border-b pb-6 sm:pb-8">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center border border-border text-primary">
          <Gamepad2 className="size-6"/>
        </span>
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary sm:text-sm">{tx("Սովորիր խաղալով")}</p>
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{tx("Մինի խաղեր")}</h1>
        </div>
      </div>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        {tx("Ընտրիր խաղը և առարկան։ Հարցերը չեն կրկնվում նույն փուլում, իսկ լավագույն արդյունքը պահպանվում է սարքում։")}
      </p>
      <div className="mt-4 inline-flex items-center gap-2 border-l-2 border-primary pl-3 py-1 text-xs font-semibold text-muted-foreground">
        <Sparkles className="size-4 text-primary"/>
        {tx("Անվճար · Աշխատում է առանց ԱԲ հարցումների")}
      </div>
    </section>
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2"><h2 className="text-lg font-semibold">{tx("Խաղի ընտրություն")}</h2><span className="text-xs text-muted-foreground">{MODES.length} {tx("խաղային ռեժիմ")}</span></div>
      <div role="group" aria-label={tx("Խաղի ընտրություն")} className="grid grid-cols-1 gap-0 border-y sm:grid-cols-2 lg:grid-cols-5">
        {MODES.map(({id,label,icon:Icon})=><button type="button" key={id}
          aria-pressed={game===id} onClick={()=>switchGame(id)}
          className={"flex min-h-14 min-w-0 items-center justify-start gap-3 border-b px-3 py-3 text-left text-sm font-semibold transition-colors last:border-b-0 sm:min-h-16 sm:border-b-0 sm:border-r sm:last:border-r-0 "+
          (game===id?"border-l-2 border-l-primary bg-muted/60 text-foreground sm:border-l-0 sm:border-t-2 sm:border-t-primary":
            "bg-background text-muted-foreground hover:bg-muted/40 hover:text-foreground")}>
          <Icon className="size-5 shrink-0"/><span className="min-w-0 flex-1">{tx(label)}</span>{game===id&&<CheckCircle2 className="size-4 shrink-0 text-primary"/>}
        </button>)}
      </div>
      <h2 className="pt-2 text-base font-semibold">{tx("Առարկայի ընտրություն")}</h2>
      <div role="group" aria-label={tx("Առարկայի ընտրություն")}
        className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:thin]">
        {SUBJECTS.map(({id,label})=><button type="button" key={id}
          aria-pressed={subject===id} onClick={()=>switchSubject(id)}
          className={"min-h-11 shrink-0 whitespace-nowrap border px-4 py-2 text-sm font-semibold transition-colors "+
            (subject===id?"border-primary bg-muted text-foreground":"border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground")}>
          {tx(label)}
        </button>)}
      </div>
    </section>
    {!started ? <section className="mx-auto max-w-3xl space-y-5 border-y py-6 sm:py-8">
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">{tx("Պատրաստվիր խաղին")}</p>
        <h2 className="text-2xl font-semibold">{tx(MODES.find(mode=>mode.id===game)?.label ?? "Մինի խաղեր")}</h2>
        <p className="text-sm text-muted-foreground">{tx("Ընտրիր խաղի ռեժիմն ու առարկան, ապա սեղմիր «Սկսել խաղը»։ Ժամանակաչափը կմեկնարկի խաղի հետ միասին։")}</p>
      </div>
      <div className="grid gap-3 border-y py-4 sm:grid-cols-3">
        <div><p className="text-xs text-muted-foreground">{tx("Առարկա")}</p><p className="mt-1 font-semibold">{tx(SUBJECTS.find(item=>item.id===subject)?.label ?? subject)}</p></div>
        <div><p className="text-xs text-muted-foreground">{tx("Հարցերի քանակ")}</p><p className="mt-1 font-semibold">{game==="quiz"?questions.length:bankCount}</p></div>
        <div><p className="text-xs text-muted-foreground">{tx("Ժամանակ")}</p><p className="mt-1 font-semibold">{tx("Ժամանակաչափը կսկսվի խաղի հետ")}</p></div>
      </div>
      <p className="text-sm text-muted-foreground" role="status">{loadingBooks ? tx("Շտեմարանների հարցերը բեռնվում են…") : tx("Հասանելի հարցեր") + "՝ " + bankCount}</p>
      <Button type="button" size="lg" className="min-h-12 w-full sm:w-auto" disabled={loadingBooks||bankCount===0} onClick={()=>{setElapsed(0);setStarted(true);}}>
        <Play className="mr-2 size-4"/>{tx("Սկսել խաղը")}
      </Button>
    </section> : <>
    <div className="flex flex-wrap items-center justify-between gap-3 border-y py-3">
      <div className="flex items-center gap-2 text-sm font-semibold"><Clock className="size-4 text-primary"/>{tx("Անցած ժամանակ")} <span className="font-mono tabular-nums">{formatTime(elapsed)}</span></div>
      <Button type="button" variant="outline" size="sm" onClick={()=>{setStarted(false);setElapsed(0);setIndex(0);setPicked(null);setScore(0);setFinished(false);setAnswers([]);}}>
        <RotateCcw className="mr-2 size-4"/>{tx("Դադարեցնել և վերադառնալ")}
      </Button>
    </div>
    {best && <div className="flex items-center gap-2 border-y py-3 text-sm"
      role="status">
      <Trophy className="size-4 text-primary"/><span className="font-bold">{tx("Լավագույն արդյունք")}</span>
      <strong className="ml-auto tabular-nums">{best.correct}/{best.total} · {resultPercent(best.correct,best.total)}%</strong>
    </div>}
    <p className="text-sm text-muted-foreground" role="status">{loadingBooks ? tx("Շտեմարանների հարցերը բեռնվում են…") : tx("Հասանելի հարցեր") + "՝ " + bankCount}</p>
    {game==="coop" ? <CooperativeQuiz key={"coop-"+subject} subject={subject} bank={bank}/> :
      game==="truefalse" ? <TrueFalseGame key={"tf-"+subject} subject={subject}
      onComplete={(c,t)=>complete("truefalse",c,t)}/> :
      game==="matching" ? <MatchingGame key={"pairs-"+subject} subject={subject}
        onComplete={(c,t)=>complete("matching",c,t)}/> :
      game==="flashcards" ? <FlashcardsGame key={"cards-"+subject} subject={subject}
        onComplete={(c,t)=>complete("flashcards",c,t)}/> :
      <section aria-label={tx("Արագ վիկտորինա")}
        className="mx-auto max-w-3xl space-y-5 border-y bg-card p-4 sm:p-8">
        {done ? <div className="space-y-5 text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-3xl bg-primary/10 text-primary">
            <CheckCircle2 className="size-9"/>
          </span>
          <h2 className="text-2xl font-black">{tx("Խաղն ավարտվեց")}</h2>
          <p className="text-4xl font-black tabular-nums">{score} / {questions.length}</p>
          <p className="text-sm text-muted-foreground">{resultPercent(score,questions.length)}% · {tx("Ճիշտ պատասխաններ")}</p>
          {incorrect.length>0 && <div className="rounded-2xl border bg-muted/30 p-4 text-left">
            <h3 className="mb-3 font-black">{tx("Վերանայել սխալ պատասխանները")} ({incorrect.length})</h3>
            <div className="space-y-4">
              {incorrect.map(({item,chosen})=><article className="space-y-1 border-b pb-3 last:border-none last:pb-0" key={item.id}>
                <p className="text-sm font-bold">{item.prompt}</p>
                <p className="text-xs text-destructive">{tx("Քո պատասխանը")}՝ {chosen}</p>
                <p className="text-xs font-semibold">{tx("Ճիշտ պատասխան")}՝ {item.answer}</p>
                <p className="text-xs leading-relaxed text-muted-foreground">{item.explanation || tx("Բացատրությունն այս հարցի համար դեռ հասանելի չէ։")}</p>
                <QuestionAiTutorAction context={{subject:item.subject,book:"Արագ վիկտորինա · սխալների վերանայում",unitId:item.id,question:item.prompt,options:item.choices.map((choice,index)=>`${String.fromCharCode(65+index)}) ${choice}`)}} />
              </article>)}
            </div>
          </div>}
          <Button type="button" size="lg" onClick={reset} className="min-h-12">
            <RotateCcw className="mr-2 size-4"/>{tx("Կրկին խաղալ")}
          </Button>
        </div> :current?<>
          <div className="flex items-center justify-between gap-3 text-sm font-semibold">
            <span className="rounded-full bg-muted px-3 py-1 text-xs">{tx(SUBJECTS.find(x=>x.id===current.subject)?.label??current.subject)}</span>
            <span className="tabular-nums text-muted-foreground">{index+1} / {questions.length}</span>
          </div>
          <div role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={index}
            aria-label={tx("Խաղի առաջընթաց")} className="h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary transition-[width] duration-200 motion-reduce:transition-none"
              style={{width:(index/questions.length*100)+"%"}}/>
          </div>
          <h2 className="text-lg font-black leading-relaxed sm:text-2xl">{current.prompt}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {current.choices.map((choice,i)=>{
              const correct=picked!==null&&choice===current.answer;
              const wrong=picked===choice&&choice!==current.answer;
              return <button type="button" key={i} disabled={picked!==null}
                aria-pressed={picked===choice} onClick={()=>choose(choice)}
                className={"flex min-h-16 items-center gap-3 rounded-2xl border-2 p-3 text-left text-sm font-semibold outline-offset-2 transition-colors disabled:cursor-default sm:p-4 "+
                  (correct?"border-emerald-500 bg-emerald-500/10":
                   wrong?"border-destructive bg-destructive/10":
                   "border-border bg-background hover:border-primary")}>
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted/70 text-xs font-black">
                  {String.fromCharCode(65+i)}
                </span>
                <span className="min-w-0 break-words">{choice}</span>
              </button>;
            })}
          </div>
          <QuestionAiTutorAction context={{subject:current.subject,book:"Արագ վիկտորինա",questionNumber:String(index+1),unitId:current.id,question:current.prompt,options:current.choices.map((choice,index)=>`${String.fromCharCode(65+index)}) ${choice}`)}} />
          {picked!==null && <div role="status" aria-live="polite"
            className={"space-y-3 rounded-2xl border p-4 "+
              (picked===current.answer?"border-emerald-500/30 bg-emerald-500/10":
              "border-amber-500/30 bg-amber-500/10")}>
            <p className="font-black">{tx(picked===current.answer?"Ճիշտ պատասխան":"Սխալ պատասխան")}</p>
            {picked!==current.answer&&<p className="text-sm font-bold">
              {tx("Ճիշտ պատասխան")}՝ {current.answer}
            </p>}
            <p className="text-sm leading-relaxed">{current.explanation || tx("Բացատրությունն այս հարցի համար դեռ հասանելի չէ։")}</p>
            <Button type="button" className="min-h-11 w-full" onClick={next}>
              {tx(index===questions.length-1?"Տեսնել արդյունքը":"Հաջորդ հարցը")}
            </Button>
          </div>}
        </>:<p className="text-sm text-muted-foreground">{tx("Այս առարկայի համար առայժմ համապատասխան հարցեր չկան։")}</p>}
      </section>}
    </>}
    <p className="text-center text-xs leading-relaxed text-muted-foreground">
      {tx("Խաղերի հարցերը հեղինակային ուսումնական վարժություններ են և չեն փոխարինում պաշտոնական քննությանը։")}
    </p>
  </div>;
}
