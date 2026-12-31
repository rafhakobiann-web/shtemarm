type Locale="hy"|"en"|"ru";
export type OfflineMathInput={kind:"choice"|"tf"|"open";question:string;correct:string;chosen:string|null;options:string[]};
const UI={
hy:{given:"Տրված է",step:"Լուծում",check:"Ստուգում",answer:"Պատասխան",key:"Պատասխանների բանալու համաձայն",missing:"Այս հարցի համար դեռ չկա ստուգված անհատական լուծում։ Առանց բավարար պայմանների ճիշտ չէ հորինել միջանկյալ քայլեր։ Օգտվիր նույն բաժնի բանաձևերի ձեռնարկից։",choice:"Ընտրված տարբերակը",reason:"Տարբերակների ճշգրտությունը պետք է ստուգել հենց խնդրի պայմանով։"},
en:{given:"Given",step:"Solution",check:"Check",answer:"Answer",key:"According to the answer key",missing:"A verified step-by-step solution is not available for this exact question. It would be misleading to invent steps without sufficient source information. Review the linked section handbook.",choice:"Selected option",reason:"Verify the options against the actual question."},
ru:{given:"Дано",step:"Решение",check:"Проверка",answer:"Ответ",key:"Согласно ключу ответов",missing:"Для этого задания пока нет проверенного пошагового решения. Без достаточного условия нельзя придумывать шаги. Изучите справочник раздела.",choice:"Выбранный вариант",reason:"Проверяйте варианты по условию задания."}
};
function format(n:number){return Number.isInteger(n)?String(n):String(Number(n.toFixed(8)))}
function normalize(question:string){
  return question.trim().replace(/\s+/g,"").replace(/−/g,"-").replace(/×/g,"*").replace(/\*/g,"").replace(/,/g,".").replace(/²/g,"^2");
}
const clean=(raw:string|undefined)=>{
  if(raw===undefined)return undefined;
  if(raw==="")return 1;
  if(raw==="+")return 1;
  if(raw==="-")return -1;
  const n=Number(raw);
  return Number.isFinite(n)?n:null;
};
function parseLinear(question:string){
 // Accept only a complete, standalone single-variable equation with numeric coefficients.
 // Avoid interpreting multi-equation, geometry, inequality, or prose problems as simple equations.
 const raw=normalize(question);
 const m=/^(?<a>[+-]?(?:\d+(?:\.\d+)?)?)x(?<sign>[+-])(?<b>\d+(?:\.\d+)?)=(?<c>[+-]?\d+(?:\.\d+)?)\.?$/.exec(raw);
 if(!m?.groups)return null;
 const aRaw=m.groups.a;
 const a=aRaw===""||aRaw==="+"?1:aRaw==="-"?-1:Number(aRaw);
 const b=Number(m.groups.b)*(m.groups.sign==="-" ? -1 : 1);
 const c=Number(m.groups.c);
 if(![a,b,c].every(Number.isFinite)||a===0)return null;
 const x=(c-b)/a;
 if(!Number.isFinite(x)||Math.abs(x)>1e9)return null;
 return {a,b,c,x};
}
function parseQuadratic(question:string){
 // Accept only a complete, standalone equation ax^2+bx+c=0 with numeric coefficients.
 // Prose, inequalities and equations with an extra term stay unsupported.
 const raw=normalize(question);
 if(!raw.endsWith("=0"))return null;
 const body=raw.slice(0,-2);
 const m=/^(?<a>[+-]?(?:\d+(?:\.\d+)?)?)x\^2(?:(?<b>[+-]?(?:\d+(?:\.\d+)?)?)x)?(?<c>[+-]?\d+(?:\.\d+)?)?$/.exec(body);
 if(!m?.groups)return null;
 const a=clean(m.groups.a);
 const b=m.groups.b===undefined?0:clean(m.groups.b);
 const c=m.groups.c===undefined?0:clean(m.groups.c);
 if(a===null||a===undefined||b===null||b===undefined||c===null||c===undefined)return null;
 if(![a,b,c].every(Number.isFinite)||a===0)return null;
 if(Math.abs(a)>1e6||Math.abs(b)>1e6||Math.abs(c)>1e6)return null;
 const d=b*b-4*a*c;
 if(!Number.isFinite(d)||d<0)return null;
 const root=Math.sqrt(d);
 const r1=(-b+root)/(2*a), r2=(-b-root)/(2*a);
 if(!Number.isFinite(r1)||!Number.isFinite(r2))return null;
 return {a,b,c,d,r1,r2};
}
function keyNumbers(correct:string){
 const parts=correct.trim().split(";").map(part=>Number(part.trim().replace(",",".")));
 if(parts.length<1||parts.length>2)return null;
 if(!parts.every(Number.isFinite))return null;
 return parts;
}
const same=(a:number,b:number)=>Math.abs(a-b)<1e-7;
function quadraticPlain(a:number,b:number,c:number){
 const first=(a===1?"":a===-1?"-":format(a))+"x^2";
 const second=b===0?"":(b>0?"+":"-")+((Math.abs(b)===1?"":format(Math.abs(b)))+"x");
 const third=c===0?"":(c>0?"+":"-")+format(Math.abs(c));
 return first+second+third;
}
export function reliableMathFallback(data:OfflineMathInput,locale:Locale="hy"){
 const t=UI[locale];
 if(data.kind==="open"){
   const quadratic=parseQuadratic(data.question);
   if(quadratic){
     const {a,b,c,d,r1,r2}=quadratic;
     const keys=keyNumbers(data.correct);
     const doubleRoot=same(r1,r2);
     const matches=!!keys&&(doubleRoot
       ? (keys.length===1||keys.length===2)&&keys.every(value=>same(value,r1))
       : keys.length===2&&(same(keys[0]!,r1)&&same(keys[1]!,r2)||same(keys[0]!,r2)&&same(keys[1]!,r1)));
     if(matches){
       const equation=`${quadraticPlain(a,b,c)}=0`;
       const discriminant=`$D=b^2-4ac=(${format(b)})^2-4\\cdot(${format(a)})\\cdot(${format(c)})=${format(d)}$`;
       const roots=doubleRoot
         ? `$x_{1}=x_{2}=\\frac{-b}{2a}=\\frac{${format(-b)}}{${format(2*a)}}=${format(r1)}$`
         : `$x_{1,2}=\\frac{-b\\pm\\sqrt{D}}{2a}=\\frac{${format(-b)}\\pm\\sqrt{${format(d)}}}{${format(2*a)}}$, $x_1=${format(r1)}$, $x_2=${format(r2)}$`;
       const check=doubleRoot
         ? `$x_1+x_2=${format(r1+r2)}=\\frac{-b}{a}=\\frac{${format(-b)}}{${format(a)}}$`
         : `$x_1+x_2=${format(r1+r2)}=\\frac{-b}{a}=\\frac{${format(-b)}}{${format(a)}}$, $x_1\\cdot x_2=${format(r1*r2)}=\\frac{c}{a}=\\frac{${format(c)}}{${format(a)}}$`;
       const answer=doubleRoot
         ? `$${equation}$ հավասարման միակ արմատը $x=${format(r1)}$ է։`
         : `$x_1=${format(r1)}$, $x_2=${format(r2)}$։`;
       return `1. **${t.given}:** $${equation}$\n\n2. **${t.step}:** ${discriminant}; ${roots}\n\n3. **${t.check}:** ${check}\n\n4. **${t.answer}:** ${answer}`;
     }
   }
   const parsed=parseLinear(data.question);
   if(parsed){
     const {a,b,c,x}=parsed;
     // Do not present a conflicting result as correct when answer key differs.
     const normalized=Number(data.correct.trim().replace(",","."));
     if(data.correct.trim() && Number.isFinite(normalized) && same(normalized,x)){
       return `1. **${t.given}:** $${format(a)}x ${b<0?"-":"+"} ${format(Math.abs(b))} = ${format(c)}$\n\n2. **${t.step}:** $${format(a)}x = ${format(c)} - (${format(b)}) = ${format(c-b)}$; $x = \\frac{${format(c-b)}}{${format(a)}} = ${format(x)}$\n\n3. **${t.check}:** $${format(a)}\\cdot(${format(x)}) + (${format(b)}) = ${format(c)}$\n\n4. **${t.answer}:** $x=${format(x)}$.`;
     }
   }
 }
 const lines=[`${t.key}: **${data.correct}**.`];
 if(data.chosen!==null)lines.push(`${t.choice}: **${data.chosen}**.`);
 lines.push(t.missing);
 if(data.kind==="choice")lines.push(t.reason);
 return lines.join("\n\n");
}
