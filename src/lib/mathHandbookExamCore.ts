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
    id:"permutations", category:"combinatorics",
    title:{hy:"Տեղափոխություններ",en:"Permutations",ru:"Перестановки"},
    summary:{hy:"n տարբեր տարրերի բոլոր հնարավոր դասավորությունների թիվը n! է, երբ օգտագործվում են բոլոր տարրերը և հերթականությունը կարևոր է։",en:"The number of orderings of all n distinct objects is n!.",ru:"Число упорядочений всех n различных элементов равно n!."},
    formula:"$P_n=n!=1\\cdot2\\cdot\\ldots\\cdot n$",
    problem:{hy:"4 տարբեր գրքերը քանի՞ ձևով կարելի է դասավորել դարակում։",en:"In how many ways can 4 distinct books be arranged on a shelf?",ru:"Сколькими способами можно расставить 4 разные книги на полке?"},
    steps:{hy:["Առաջին տեղում՝ 4 ընտրություն։","Հաջորդ տեղերում՝ 3, 2 և 1 ընտրություն։","$P_4=4\\cdot3\\cdot2\\cdot1=24$։"],en:["There are 4 choices for the first position.","Then 3, 2 and 1 choices remain.","$P_4=4!=24$."],ru:["Для первого места есть 4 варианта.","Затем остаётся 3, 2 и 1 вариант.","$P_4=4!=24$." ]},
    answer:"$24$",
    mistake:{hy:"Տեղափոխության դեպքում օգտագործվում են բոլոր n տարրերը․ եթե ընտրվում է միայն k տարր, կիրառվում է կարգավորության բանաձևը։",en:"A permutation orders all n objects; choosing only k uses arrangements instead.",ru:"Перестановка упорядочивает все n элементов; для выбора k элементов используют размещения."}
  }
];
