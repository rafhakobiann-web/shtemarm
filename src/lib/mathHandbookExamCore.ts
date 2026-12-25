import type { MathTopic } from "./mathHandbookTypes";

/** Additional high-frequency entrance-exam identities, with domain notes and checked examples. */
export const MATH_HANDBOOK_EXAM_CORE: MathTopic[] = [
  {
    id:"cube-identities", category:"expressions",
    title:{hy:"Գումարի և տարբերության խորանարդներ",en:"Cubes of a sum and difference",ru:"Куб суммы и разности"},
    summary:{hy:"Գումարի կամ տարբերության խորանարդը բացելիս միջին անդամների գործակիցները 3 են։",en:"Expand a sum or difference cubed using the cubic identities.",ru:"Куб суммы или разности раскрывается по формулам с коэффициентами 3."},
    formula:"$(a+b)^3=a^3+3a^2b+3ab^2+b^3$; $(a-b)^3=a^3-3a^2b+3ab^2-b^3$",
    problem:{hy:"Բացել $(x+2)^3$։",en:"Expand $(x+2)^3$.",ru:"Раскройте $(x+2)^3$."},
    steps:{hy:["Կիրառիր $(a+b)^3$՝ $a=x$, $b=2$։","Ստացիր $x^3+3x^2\\cdot2+3x\\cdot4+8$։","Պարզեցրու՝ $x^3+6x^2+12x+8$։"],en:["Use the identity with $a=x$, $b=2$.","Substitute: $x^3+3x^2(2)+3x(4)+8$.","Simplify to $x^3+6x^2+12x+8$."],ru:["Примените формулу при $a=x$, $b=2$.","Подставьте: $x^3+3x^2(2)+3x(4)+8$.","Получаем $x^3+6x^2+12x+8$." ]},
    answer:"$x^3+6x^2+12x+8$",
    mistake:{hy:"Մի՛ մոռացիր երկու միջին անդամները՝ $3a^2b$ և $3ab^2$։",en:"Do not omit either middle term: $3a^2b$ and $3ab^2$.",ru:"Не пропускайте оба средних члена: $3a^2b$ и $3ab^2$."}
  },
  {
    id:"trig-addition", category:"functions",
    title:{hy:"Սինուսի և կոսինուսի գումարի բանաձևեր",en:"Sine and cosine addition formulas",ru:"Формулы синуса и косинуса суммы"},
    summary:{hy:"Գումարի և տարբերության անկյունների եռանկյունաչափական արժեքները ներկայացվում են առանձին անկյունների սինուսներով ու կոսինուսներով։",en:"Express trigonometric functions of a sum or difference through the individual angles.",ru:"Значения тригонометрических функций суммы или разности выражаются через функции отдельных углов."},
    formula:"$\\sin(\\alpha\\pm\\beta)=\\sin\\alpha\\cos\\beta\\pm\\cos\\alpha\\sin\\beta$; $\\cos(\\alpha\\pm\\beta)=\\cos\\alpha\\cos\\beta\\mp\\sin\\alpha\\sin\\beta$",
    problem:{hy:"Հաշվել $\\sin(45^\\circ+30^\\circ)$ բանաձևով։",en:"Evaluate $\\sin(45^\\circ+30^\\circ)$ using the identity.",ru:"Вычислите $\\sin(45^\\circ+30^\\circ)$ по формуле."},
    steps:{hy:["Գրիր $\\sin45^\\circ\\cos30^\\circ+\\cos45^\\circ\\sin30^\\circ$։","Տեղադրիր արժեքները՝ $\\frac{\\sqrt2}{2}\\frac{\\sqrt3}{2}+\\frac{\\sqrt2}{2}\\frac12$։","Ստացիր $\\frac{\\sqrt6+\\sqrt2}{4}$։"],en:["Write $\\sin45^\\circ\\cos30^\\circ+\\cos45^\\circ\\sin30^\\circ$.","Substitute the special-angle values.","The result is $(\\sqrt6+\\sqrt2)/4$."],ru:["Запишите $\\sin45^\\circ\\cos30^\\circ+\\cos45^\\circ\\sin30^\\circ$.","Подставьте значения специальных углов.","Получаем $(\\sqrt6+\\sqrt2)/4$." ]},
    answer:"$\\frac{\\sqrt6+\\sqrt2}{4}$",
    mistake:{hy:"Կոսինուսի գումարի բանաձևում միջին անդամը հանվում է, իսկ սինուսի դեպքում նշանը պահպանվում է։",en:"For cosine, the middle sign is reversed; for sine, it is preserved.",ru:"В формуле косинуса знак среднего члена меняется, в формуле синуса сохраняется."}
  },
  {
    id:"trig-double-angle", category:"functions",
    title:{hy:"Կրկնակի անկյան բանաձևեր",en:"Double-angle identities",ru:"Формулы двойного угла"},
    summary:{hy:"Կրկնակի անկյան սինուսը և կոսինուսը արտահայտվում են մեկ անկյան եռանկյունաչափական ֆունկցիաներով։",en:"Write trigonometric functions of twice an angle in terms of the original angle.",ru:"Функции двойного угла выражаются через функции исходного угла."},
    formula:"$\\sin2\\alpha=2\\sin\\alpha\\cos\\alpha$; $\\cos2\\alpha=\\cos^2\\alpha-\\sin^2\\alpha=1-2\\sin^2\\alpha=2\\cos^2\\alpha-1$",
    problem:{hy:"Եթե $\\sin\\alpha=3/5$, $\\cos\\alpha=4/5$, գտնել $\\sin2\\alpha$։",en:"Given $\\sin\\alpha=3/5$ and $\\cos\\alpha=4/5$, find $\\sin2\\alpha$.",ru:"Если $\\sin\\alpha=3/5$, $\\cos\\alpha=4/5$, найдите $\\sin2\\alpha$."},
    steps:{hy:["Օգտագործիր $\\sin2\\alpha=2\\sin\\alpha\\cos\\alpha$։","Տեղադրիր՝ $2\\cdot\\frac35\\cdot\\frac45$։","Արդյունքը՝ $\\frac{24}{25}$։"],en:["Use $\\sin2\\alpha=2\\sin\\alpha\\cos\\alpha$.","Substitute $2(3/5)(4/5)$.","The result is $24/25$."],ru:["Используйте $\\sin2\\alpha=2\\sin\\alpha\\cos\\alpha$.","Подставьте $2(3/5)(4/5)$.","Получаем $24/25$." ]},
    answer:"$\\frac{24}{25}$",
    mistake:{hy:"Մի՛ շփոթիր $\\sin2\\alpha$-ը $2\\sin\\alpha$-ի հետ․ պետք է բազմապատկել նաև $\\cos\\alpha$-ով։",en:"Do not replace it with $2\\sin\\alpha$; the cosine factor is required.",ru:"Не заменяйте формулу на $2\\sin\\alpha$: необходим множитель $\\cos\\alpha$."}
  },
  {
    id:"triangle-area-sine", category:"plane-geometry",
    title:{hy:"Եռանկյան մակերեսը երկու կողմով և նրանց կազմած անկյունով",en:"Triangle area using two sides and the included angle",ru:"Площадь треугольника по двум сторонам и углу между ними"},
    summary:{hy:"Երկու կողմերի և նրանց կազմած անկյան միջոցով կարելի է հաշվել եռանկյան մակերեսը։",en:"Find a triangle's area from two sides and their included angle.",ru:"Площадь треугольника можно найти по двум сторонам и углу между ними."},
    formula:"$S=\\frac12 ab\\sin C$",
    problem:{hy:"Երկու կողմերը 6 և 8 են, նրանց կազմած անկյունը՝ $30^\\circ$։",en:"Two sides are 6 and 8, with included angle $30^\\circ$.",ru:"Две стороны равны 6 и 8, угол между ними — $30^\\circ$."},
    steps:{hy:["Գրիր $S=\\frac12 ab\\sin C$։","Տեղադրիր $S=\\frac12\\cdot6\\cdot8\\cdot\\frac12$։","Ստացիր $S=12$։"],en:["Use $S=\\frac12 ab\\sin C$.","Substitute $S=\\frac12(6)(8)(1/2)$.","Thus $S=12$."],ru:["Используйте $S=\\frac12 ab\\sin C$.","Подставьте $S=\\frac12\\cdot6\\cdot8\\cdot\\frac12$.","Получаем $S=12$." ]},
    answer:"$12$",
    mistake:{hy:"Պետք է վերցնել հենց երկու կողմերի կազմած անկյան սինուսը։",en:"Use the sine of the angle included between the two given sides.",ru:"Используйте синус именно угла между данными сторонами."}
  },
  {
    id:"trapezoid-area", category:"plane-geometry",
    title:{hy:"Սեղանի մակերես",en:"Trapezoid area",ru:"Площадь трапеции"},
    summary:{hy:"Սեղանի մակերեսը հավասար է հիմքերի կիսագումարի և բարձրության արտադրյալին։",en:"A trapezoid's area is the average of its parallel bases multiplied by its height.",ru:"Площадь трапеции равна полусумме оснований, умноженной на высоту."},
    formula:"$S=\\frac{a+b}{2}h$",
    problem:{hy:"Հիմքերը 7 և 11 են, բարձրությունը՝ 4։",en:"The parallel bases are 7 and 11, and the height is 4.",ru:"Основания равны 7 и 11, высота — 4."},
    steps:{hy:["Գումարիր հիմքերը՝ $7+11=18$։","Կիսագումարը $9$ է։","$S=9\\cdot4=36$։"],en:["Add the bases: $7+11=18$.","Their half-sum is 9.","Area: $9\\cdot4=36$."],ru:["Сложите основания: $7+11=18$.","Полусумма равна 9.","Площадь: $9\\cdot4=36$." ]},
    answer:"$36$",
    mistake:{hy:"Բարձրությունը հիմքերին ուղղահայաց հեռավորությունն է, ոչ թե կողային սրունքը։",en:"Use the perpendicular height, not a sloping leg.",ru:"Используйте перпендикулярную высоту, а не боковую наклонную сторону."}
  },
  {
    id:"parallelogram-area", category:"plane-geometry",
    title:{hy:"Զուգահեռագծի մակերես",en:"Parallelogram area",ru:"Площадь параллелограмма"},
    summary:{hy:"Մակերեսը հիմքի և համապատասխան բարձրության արտադրյալն է, կամ երկու կողմերի և նրանց կազմած անկյան սինուսի արտադրյալի կեսը։",en:"Area is base times corresponding height, or the product of two sides and the sine of their included angle.",ru:"Площадь равна произведению основания на высоту или половине произведения двух сторон на синус угла между ними."},
    formula:"$S=ah=ab\\sin\\alpha$",
    problem:{hy:"Կողմերը 5 և 8 են, նրանց կազմած անկյունը՝ $30^\\circ$։",en:"The sides are 5 and 8, with included angle $30^\\circ$.",ru:"Стороны равны 5 и 8, угол между ними — $30^\\circ$."},
    steps:{hy:["Ընտրիր $S=ab\\sin\\alpha$։","$S=5\\cdot8\\cdot\\frac12$։","$S=20$։"],en:["Use $S=ab\\sin\\alpha$.","Compute $5\\cdot8\\cdot1/2$.","The area is 20."],ru:["Используйте $S=ab\\sin\\alpha$.","Вычислите $5\\cdot8\\cdot1/2$.","Площадь равна 20." ]},
    answer:"$20$",
    mistake:{hy:"$ah$ բանաձևում $h$-ը պետք է համապատասխանի ընտրված հիմքին։",en:"In $ah$, the height must correspond to the chosen base.",ru:"В формуле $ah$ высота должна соответствовать выбранному основанию."}
  },
  {
    id:"cylinder-surface", category:"solid-geometry",
    title:{hy:"Գլանի կողմնային և լրիվ մակերես",en:"Cylinder lateral and total surface area",ru:"Боковая и полная поверхность цилиндра"},
    summary:{hy:"Գլանի կողմնային մակերեսը հիմքի շրջանագծի երկարության և բարձրության արտադրյալն է։ Լրիվ մակերեսին ավելացվում են երկու հիմքերը։",en:"The lateral area is circumference times height; total area adds the two circular bases.",ru:"Боковая площадь равна длине окружности основания на высоту; полная площадь включает два основания."},
    formula:"$S_{lat}=2\\pi rh$; $S_{tot}=2\\pi rh+2\\pi r^2=2\\pi r(h+r)$",
    problem:{hy:"Գտնել $r=2$, $h=5$ գլանի կողմնային և լրիվ մակերեսները։",en:"Find lateral and total areas for a cylinder with $r=2$, $h=5$.",ru:"Найдите боковую и полную площади цилиндра при $r=2$, $h=5$."},
    steps:{hy:["$S_{lat}=2\\pi\\cdot2\\cdot5=20\\pi$։","Երկու հիմքերը միասին՝ $2\\pi\\cdot2^2=8\\pi$։","$S_{tot}=20\\pi+8\\pi=28\\pi$։"],en:["Lateral area: $2\\pi(2)(5)=20\\pi$.","Two bases: $2\\pi(2^2)=8\\pi$.","Total area: $28\\pi$."],ru:["Боковая площадь: $2\\pi(2)(5)=20\\pi$.","Два основания: $2\\pi(2^2)=8\\pi$.","Полная площадь: $28\\pi$." ]},
    answer:"$S_{lat}=20\\pi$, $S_{tot}=28\\pi$",
    mistake:{hy:"Մի՛ շփոթիր կողմնային մակերեսը լրիվ մակերեսի հետ․ վերջինս ներառում է երկու հիմքերը։",en:"Total area includes both circular bases; lateral area does not.",ru:"Полная площадь включает оба основания, боковая — нет."}
  },
  {
    id:"solid-surface-areas", category:"solid-geometry",
    title:{hy:"Պրիզմայի, բուրգի և կոնի մակերեսներ",en:"Surface areas of prisms, pyramids and cones",ru:"Площади поверхностей призм, пирамид и конусов"},
    summary:{hy:"Ուղիղ պրիզմայի կողմնային մակերեսը հիմքի պարագծի և բարձրության արտադրյալն է։ Կանոնավոր բուրգի համար կիրառվում է ապոֆեմը, իսկ կոնի համար՝ ծնորդը։",en:"A right prism uses base perimeter times height. A regular pyramid uses its apothem; a cone uses its slant height.",ru:"Для прямой призмы боковая площадь равна периметру основания на высоту. Для правильной пирамиды используют апофему, для конуса — образующую."},
    formula:"Prism: $S_{lat}=P_bh$, $S_{tot}=S_{lat}+2S_b$; regular pyramid: $S_{lat}=\\frac12P_bl$, $S_{tot}=S_{lat}+S_b$; cone: $l=\\sqrt{r^2+h^2}$, $S_{lat}=\\pi rl$, $S_{tot}=\\pi r(l+r)$",
    problem:{hy:"Կոնի շառավիղը 3 է, բարձրությունը՝ 4։ Գտնել ծնորդը, կողմնային և լրիվ մակերեսները։",en:"A cone has radius 3 and height 4. Find its slant height and lateral and total surface areas.",ru:"Радиус конуса равен 3, высота — 4. Найдите образующую, боковую и полную площади."},
    steps:{hy:["Ծնորդը՝ $l=\\sqrt{3^2+4^2}=5$։","Կողմնային մակերեսը՝ $S_{lat}=\\pi\\cdot3\\cdot5=15\\pi$։","Լրիվ մակերեսը՝ $S_{tot}=15\\pi+9\\pi=24\\pi$։"],en:["Slant height: $l=\\sqrt{3^2+4^2}=5$.","Lateral area: $S_{lat}=\\pi(3)(5)=15\\pi$.","Total area: $S_{tot}=15\\pi+9\\pi=24\\pi$."],ru:["Образующая: $l=\\sqrt{3^2+4^2}=5$.","Боковая площадь: $S_{lat}=\\pi(3)(5)=15\\pi$.","Полная площадь: $S_{tot}=15\\pi+9\\pi=24\\pi$." ]},
    answer:"$l=5$, $S_{lat}=15\\pi$, $S_{tot}=24\\pi$",
    mistake:{hy:"Բուրգի $\\frac12P_bl$ բանաձևը կիրառիր միայն կանոնավոր բուրգի համար։ Պրիզմայի և կոնի բարձրությունն ու ծնորդը մի՛ շփոթիր։",en:"The pyramid formula $\\frac12P_bl$ applies to a regular pyramid. Do not confuse a cone's height with its slant height.",ru:"Формула пирамиды $\\frac12P_bl$ применима к правильной пирамиде. Не путайте высоту конуса с образующей."}
  },
  {
    id:"permutations", category:"combinatorics",
    title:{hy:"Տեղափոխություններ",en:"Permutations",ru:"Перестановки"},
    summary:{hy:"n տարբեր տարրերի բոլոր հնարավոր դասավորությունների թիվը n! է, երբ օգտագործվում են բոլոր տարրերը և հերթականությունը կարևոր է։",en:"The number of orderings of all n distinct objects is n!.",ru:"Число упорядочений всех n различных элементов равно n!."},
    formula:"$P_n=n!=1\\cdot2\\cdot\\ldots\\cdot n,\\quad n\\in\\mathbb Z_{\\ge0}$",
    problem:{hy:"4 տարբեր գրքերը քանի՞ ձևով կարելի է դասավորել դարակում։",en:"In how many ways can 4 distinct books be arranged on a shelf?",ru:"Сколькими способами можно расставить 4 разные книги на полке?"},
    steps:{hy:["Առաջին տեղում՝ 4 ընտրություն։","Հաջորդ տեղերում՝ 3, 2 և 1 ընտրություն։","$P_4=4\\cdot3\\cdot2\\cdot1=24$։"],en:["There are 4 choices for the first position.","Then 3, 2 and 1 choices remain.","$P_4=4!=24$."],ru:["Для первого места есть 4 варианта.","Затем остаётся 3, 2 и 1 вариант.","$P_4=4!=24$." ]},
    answer:"$24$",
    mistake:{hy:"Տեղափոխության դեպքում օգտագործվում են բոլոր n տարրերը․ եթե ընտրվում է միայն k տարր, կիրառվում է կարգավորության բանաձևը։",en:"A permutation orders all n objects; choosing only k uses arrangements instead.",ru:"Перестановка упорядочивает все n элементов; для выбора k элементов используют размещения."}
  },
  {
    id:"trig-tan-cot", category:"functions",
    title:{hy:"Տանգենսի և կոտանգենսի բանաձևեր",en:"Tangent and cotangent identities",ru:"Формулы тангенса и котангенса"},
    summary:{hy:"Տանգենսը սինուսի և կոսինուսի հարաբերությունն է, իսկ կոտանգենսը՝ հակառակը։ Դրանց քառակուսիների համար գործում են հիմնական նույնությունները։",en:"Tangent is sine divided by cosine; cotangent is cosine divided by sine. Their squares satisfy the standard Pythagorean identities.",ru:"Тангенс равен отношению синуса к косинусу, а котангенс — обратному отношению. Для их квадратов действуют основные тождества."},
    formula:"$\\operatorname{tg}\\alpha=\\frac{\\sin\\alpha}{\\cos\\alpha},\\quad \\operatorname{ctg}\\alpha=\\frac{\\cos\\alpha}{\\sin\\alpha}$; $1+\\operatorname{tg}^2\\alpha=\\frac1{\\cos^2\\alpha},\\quad 1+\\operatorname{ctg}^2\\alpha=\\frac1{\\sin^2\\alpha}$ ($\\cos\\alpha\\ne0,\\quad \\sin\\alpha\\ne0$)",
    problem:{hy:"Եթե $\\sin\\alpha=\\frac35$, $\\cos\\alpha=\\frac45$, գտնել $\\operatorname{tg}\\alpha$ և $\\operatorname{ctg}\\alpha$։",en:"Given $\\sin\\alpha=3/5$ and $\\cos\\alpha=4/5$, find tangent and cotangent.",ru:"Если $\\sin\\alpha=3/5$ и $\\cos\\alpha=4/5$, найдите тангенс и котангенс."},
    steps:{hy:["Օգտագործիր $\\operatorname{tg}\\alpha=\\sin\\alpha/\\cos\\alpha$։","Ստացիր $\\operatorname{tg}\\alpha=(3/5)/(4/5)=3/4$։","Կոտանգենսը հակադարձ հարաբերությունն է՝ $\\operatorname{ctg}\\alpha=4/3$։"],en:["Use $\\operatorname{tg}\\alpha=\\sin\\alpha/\\cos\\alpha$.","Then $\\operatorname{tg}\\alpha=(3/5)/(4/5)=3/4$.","Cotangent is the reciprocal ratio: $\\operatorname{ctg}\\alpha=4/3$."],ru:["Используйте $\\operatorname{tg}\\alpha=\\sin\\alpha/\\cos\\alpha$.","Получаем $\\operatorname{tg}\\alpha=(3/5)/(4/5)=3/4$.","Котангенс равен обратному отношению: $\\operatorname{ctg}\\alpha=4/3$." ]},
    answer:"$\\operatorname{tg}\\alpha=\\frac34,\\quad\\operatorname{ctg}\\alpha=\\frac43$",
    mistake:{hy:"Տանգենսը սահմանված չէ, երբ $\\cos\\alpha=0$, իսկ կոտանգենսը՝ երբ $\\sin\\alpha=0$։",en:"Tangent is undefined when cosine is zero; cotangent is undefined when sine is zero.",ru:"Тангенс не определён при нулевом косинусе, а котангенс — при нулевом синусе."}
  },
  {
    id:"trig-periodic-equations", category:"equations",
    title:{hy:"Եռանկյունաչափական հավասարումների ընդհանուր լուծումներ",en:"General solutions of trigonometric equations",ru:"Общие решения тригонометрических уравнений"},
    summary:{hy:"Սինուսի, կոսինուսի և տանգենսի հավասարումների լուծումները պարբերաբար կրկնվում են։ Ստորև բերված են ռադիաններով ընդհանուր լուծումները։",en:"Solutions of sine, cosine and tangent equations repeat periodically. These general-solution formulas use radians.",ru:"Решения уравнений с синусом, косинусом и тангенсом периодически повторяются. Формулы записаны в радианах."},
    formula:"$\\sin x=\\sin\\alpha\\Rightarrow x=(-1)^k\\alpha+\\pi k$; $\\cos x=\\cos\\alpha\\Rightarrow x=2\\pi k\\pm\\alpha$; $\\operatorname{tg}x=\\operatorname{tg}\\alpha\\Rightarrow x=\\alpha+\\pi k,\\quad k\\in\\mathbb Z$ (angles in radians)",
    problem:{hy:"Լուծել $\\sin x=\\frac12$ հավասարումը։",en:"Solve $\\sin x=1/2$.",ru:"Решите уравнение $\\sin x=1/2$."},
    steps:{hy:["Գտիր հիմնական անկյունը՝ $\\alpha=\\pi/6$։","Կիրառիր $x=(-1)^k\\alpha+\\pi k$ ընդհանուր լուծումը։","Ստացիր $x=\\pi/6+2\\pi n$ կամ $x=5\\pi/6+2\\pi n$, որտեղ $n\\in\\mathbb Z$։"],en:["The principal angle is $\\alpha=\\pi/6$.","Apply the general solution $x=(-1)^k\\alpha+\\pi k$.","Thus $x=\\pi/6+2\\pi n$ or $x=5\\pi/6+2\\pi n$, where $n\\in\\mathbb Z$."],ru:["Основной угол: $\\alpha=\\pi/6$.","Примените общее решение $x=(-1)^k\\alpha+\\pi k$.","Получаем $x=\\pi/6+2\\pi n$ или $x=5\\pi/6+2\\pi n$, где $n\\in\\mathbb Z$." ]},
    answer:"$x=\\frac\\pi6+2\\pi n\\quad\\text{или}\\quad x=\\frac{5\\pi}6+2\\pi n,\\ n\\in\\mathbb Z$",
    mistake:{hy:"Մի՛ գրիր միայն հիմնական անկյունը․ ընդհանուր լուծման մեջ պարտադիր ներառիր բոլոր ամբողջ $n$ արժեքները։",en:"Do not give only the principal angle; include every integer value of n in the general solution.",ru:"Не указывайте только основной угол: включите все целые значения n в общее решение."}
  },
  {
    id:"trig-reduction", category:"functions",
    title:{hy:"Եռանկյունաչափական բերվածության բանաձևեր",en:"Trigonometric reduction formulas",ru:"Формулы приведения"},
    summary:{hy:"Կիսաշրջանի և քառորդ շրջանի հետ կապված անկյունները կարելի է փոխարինել համարժեք սինուսներով ու կոսինուսներով՝ ճիշտ նշանը պահպանելով։",en:"Angles related by quarter-turns and half-turns can be rewritten using equivalent sine and cosine values with the correct sign.",ru:"Углы, связанные четвертью или половиной оборота, можно заменить эквивалентными значениями синуса и косинуса с правильным знаком."},
    formula:"$\\sin\\left(\\frac\\pi2-\\alpha\\right)=\\cos\\alpha,\\quad \\cos\\left(\\frac\\pi2-\\alpha\\right)=\\sin\\alpha$; $\\sin(\\pi-\\alpha)=\\sin\\alpha,\\quad \\cos(\\pi-\\alpha)=-\\cos\\alpha$; $\\sin(\\pi+\\alpha)=-\\sin\\alpha,\\quad \\cos(\\pi+\\alpha)=-\\cos\\alpha$ (angles in radians)",
    problem:{hy:"Հաշվել $\\sin150^\\circ$-ը՝ բերվածության բանաձևով։",en:"Evaluate $\\sin150^\\circ$ using a reduction formula.",ru:"Вычислите $\\sin150^\\circ$ с помощью формулы приведения."},
    steps:{hy:["Ներկայացրու $150^\\circ=180^\\circ-30^\\circ$։","Օգտագործիր $\\sin(180^\\circ-\\alpha)=\\sin\\alpha$։","Ստացիր $\\sin150^\\circ=\\sin30^\\circ=1/2$։"],en:["Write $150^\\circ=180^\\circ-30^\\circ$.","Use $\\sin(180^\\circ-\\alpha)=\\sin\\alpha$.","Therefore $\\sin150^\\circ=\\sin30^\\circ=1/2$."],ru:["Представьте $150^\\circ=180^\\circ-30^\\circ$.","Используйте $\\sin(180^\\circ-\\alpha)=\\sin\\alpha$.","Получаем $\\sin150^\\circ=\\sin30^\\circ=1/2$." ]},
    answer:"$\\frac12$",
    mistake:{hy:"Բերվածության բանաձևում անկյան քառորդը որոշում է նշանը․ կոսինուսի նշանը փոխվում է $180^\\circ-\\alpha$ դեպքում։",en:"The quadrant determines the sign; cosine is negative for $180^\\circ-\\alpha$ when α is acute.",ru:"Знак зависит от четверти; для косинуса угла $180^\\circ-\\alpha$ при остром α знак отрицательный."}
  },
  {
    id:"trig-product-sum", category:"functions",
    title:{hy:"Սինուսի և կոսինուսի արտադրյալների ձևափոխում",en:"Converting products of sine and cosine",ru:"Преобразование произведений синуса и косинуса"},
    summary:{hy:"Սինուսի և կոսինուսի արտադրյալները կարելի է վերածել գումարների կամ տարբերությունների՝ անկյունների գումարի և տարբերության բանաձևերով։",en:"Products of sine and cosine can be converted into sums or differences using angle-sum identities.",ru:"Произведения синуса и косинуса можно преобразовать в суммы или разности с помощью формул суммы углов."},
    formula:"$2\\sin\\alpha\\cos\\beta=\\sin(\\alpha+\\beta)+\\sin(\\alpha-\\beta)$; $2\\cos\\alpha\\sin\\beta=\\sin(\\alpha+\\beta)-\\sin(\\alpha-\\beta)$; $2\\cos\\alpha\\cos\\beta=\\cos(\\alpha+\\beta)+\\cos(\\alpha-\\beta)$; $2\\sin\\alpha\\sin\\beta=\\cos(\\alpha-\\beta)-\\cos(\\alpha+\\beta)$",
    problem:{hy:"Պարզեցնել $2\\sin75^\\circ\\cos15^\\circ$ արտահայտությունը։",en:"Simplify $2\\sin75^\\circ\\cos15^\\circ$.",ru:"Упростите выражение $2\\sin75^\\circ\\cos15^\\circ$."},
    steps:{hy:["Կիրառիր $2\\sin\\alpha\\cos\\beta=\\sin(\\alpha+\\beta)+\\sin(\\alpha-\\beta)$։","Ստացիր $\\sin90^\\circ+\\sin60^\\circ$։","Արդյունքը՝ $1+\\frac{\\sqrt3}{2}$։"],en:["Use $2\\sin\\alpha\\cos\\beta=\\sin(\\alpha+\\beta)+\\sin(\\alpha-\\beta)$.","This gives $\\sin90^\\circ+\\sin60^\\circ$.","The result is $1+\\sqrt3/2$."],ru:["Используйте $2\\sin\\alpha\\cos\\beta=\\sin(\\alpha+\\beta)+\\sin(\\alpha-\\beta)$.","Получаем $\\sin90^\\circ+\\sin60^\\circ$.","Результат: $1+\\sqrt3/2$." ]},
    answer:"$1+\\frac{\\sqrt3}{2}$",
    mistake:{hy:"Ուշադիր պահիր անկյունների գումարի և տարբերության նշանները․ դրանք տարբեր արտադրյալների դեպքում տարբեր են։",en:"Keep the plus and minus signs in the angle arguments in the correct order.",ru:"Следите за знаками суммы и разности углов: для разных произведений они различаются."}
  },
];
