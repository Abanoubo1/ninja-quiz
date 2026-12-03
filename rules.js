const rules = [
  {
    icon: '👥',
    title: 'استعد في صف فريقك',
    body: 'كل فريق يقف في صف. أول لاعب من كل صف يدخل المواجهة، وباقي اللاعبين ينتظرون دورهم. راقب اسمك وترتيبك على الشاشة.',
    example: 'المواجهة تبدأ بين أول لاعب من الفريقين.'
  },
  {
    icon: '⏱',
    title: 'اسمع السؤال وجاوب بسرعة',
    body: 'لديك ٥ ثوانٍ للإجابة. أول لاعب يقول إجابة صحيحة يكسب نقطة لفريقه. راقب مؤقت السؤال ووقت المباراة الظاهرين على الشاشة.',
    example: 'إجابة صحيحة في الوقت = +١ نقطة للفريق.'
  },
  {
    icon: '✓',
    title: 'اللي يجاوب صح يكمّل',
    body: 'اللاعب الذي أجاب صح يظل في المقدمة للسؤال التالي. لاعب الفريق الآخر يرجع إلى آخر صفه، ويدخل زميله الذي يليه. سلسلة اللاعب الذي رجع تبدأ من صفر.',
    example: 'اللاعب الفائز يقدر يكوّن سلسلة إجابات متتالية.'
  },
  {
    icon: '↺',
    title: 'لو لم يجب أحد',
    body: 'إذا لم يجب أيٌّ من اللاعبين خلال الوقت، يرجع الاثنان إلى آخر صفَّيهما، ويدخل اللاعبان التاليان. لا يحصل أي فريق على نقطة لهذا السؤال.',
    example: 'إذا كانت عندك سلسلة إجابات، ترجع ٠/٥؛ لكن نقاط فريقك السابقة تظل محفوظة.'
  },
  {
    icon: '🏅',
    title: 'النقاط بتتحسب إزاي؟',
    body: 'كل إجابة صحيحة تساوي نقطة واحدة للفريق. السؤال الذي لم يجب عنه أحد يساوي صفر. النقاط التي كسبها الفريق لا تُخصم عندما يرجع لاعب إلى آخر الصف.',
    example: '٣ إجابات صحيحة = ٣ نقاط للفريق، حتى لو تغيّر اللاعب الموجود في المقدمة.'
  },
  {
    icon: '★',
    title: 'بونص خمس إجابات',
    body: 'لو اللاعب نفسه جاوب صح ٥ أسئلة متتالية، فريقه يأخذ نقطة إضافية فوق نقاط الأسئلة. بعدها يرجع اللاعب إلى آخر الصف. ولو انقطعت سلسلته قبل الخمسة تبدأ من الصفر.',
    example: '٥ إجابات صحيحة = ٥ نقاط، ومع البونص يصبح المجموع ٦ نقاط.'
  },
  {
    icon: '⚡',
    title: 'تحدي الخطف: هات ٢ بسرعة',
    body: 'في هذا النوع من الأسئلة، لا تكفي إجابة واحدة. اذكر عنصرين صحيحين ومختلفين خلال أقل من ٥ ثوانٍ حتى تُحسب الإجابة.',
    example: 'لو السؤال «اذكر إنجيلين» يمكنك أن تقول: متى ومرقس.'
  },
  {
    icon: '🏆',
    title: 'مين يكسب المباراة؟',
    body: 'عند انتهاء وقت المباراة أو أسئلتها، الفريق صاحب النقاط الأعلى هو الفائز ويتأهل. لو النتيجة متعادلة، يلعب الفريقان سؤالًا فاصلًا لتحديد المتأهل.',
    example: 'الفائز بالنهائي هو بطل «ضربة نينجا».'
  }
];

const card = document.querySelector('#rule-card');
const count = document.querySelector('#slide-count');
const icon = document.querySelector('#rule-icon');
const kicker = document.querySelector('#rule-kicker');
const title = document.querySelector('#rule-title');
const body = document.querySelector('#rule-body');
const example = document.querySelector('#rule-example');
const progress = document.querySelector('#progress-fill');
const status = document.querySelector('#play-status');
const dots = document.querySelector('#rule-dots');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const toggle = document.querySelector('#toggle-play');
const intervalMs = 8000;
let index = 0;
let playing = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let timer = null;

const arabicNumber = value => String(value).replace(/\d/g, digit => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);

function schedule() {
  clearTimeout(timer);
  if (!playing || index === rules.length - 1) return;
  timer = setTimeout(() => show(index + 1), intervalMs);
}

function show(nextIndex) {
  index = Math.max(0, Math.min(nextIndex, rules.length - 1));
  if (index === rules.length - 1) playing = false;
  const rule = rules[index];
  card.classList.remove('entering');
  void card.offsetWidth;
  card.classList.add('entering');
  icon.textContent = rule.icon;
  kicker.textContent = `القاعدة ${arabicNumber(index + 1)}`;
  title.textContent = rule.title;
  body.textContent = rule.body;
  example.textContent = rule.example;
  count.textContent = `${arabicNumber(index + 1)} / ${arabicNumber(rules.length)}`;
  progress.style.width = `${((index + 1) / rules.length) * 100}%`;
  previous.disabled = index === 0;
  next.textContent = index === rules.length - 1 ? 'من البداية ↺' : 'التالية ←';
  status.textContent = playing && index < rules.length - 1 ? 'العرض التلقائي يعمل' : 'العرض متوقف';
  toggle.textContent = playing ? '⏸ إيقاف العرض' : '▶ تشغيل العرض';
  toggle.setAttribute('aria-pressed', String(playing));
  [...dots.children].forEach((dot, dotIndex) => {
    dot.setAttribute('aria-current', String(dotIndex === index));
  });
  schedule();
}

for (let dotIndex = 0; dotIndex < rules.length; dotIndex++) {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.className = 'rule-dot';
  dot.setAttribute('aria-label', `القاعدة ${arabicNumber(dotIndex + 1)}: ${rules[dotIndex].title}`);
  dot.onclick = () => show(dotIndex);
  dots.append(dot);
}

previous.onclick = () => show(index - 1);
next.onclick = () => {
  if (index === rules.length - 1) playing = true;
  show(index === rules.length - 1 ? 0 : index + 1);
};
toggle.onclick = () => {
  if (index === rules.length - 1 && !playing) {
    playing = true;
    show(0);
    return;
  }
  playing = !playing;
  show(index);
};
document.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') show(index - 1);
  if (event.key === 'ArrowLeft') show(index === rules.length - 1 ? 0 : index + 1);
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearTimeout(timer);
  else schedule();
});
show(0);
