"""Validate the 66-question site bank and write its source audit table."""

from collections import Counter
from pathlib import Path
import re

from pypdf import PdfReader


ROOT = Path(__file__).resolve().parents[1]
PDF = Path.home() / "Desktop" / "ضربة نينجا - دليل اللعبة وبنك الأسئلة.pdf"
source = (ROOT / "question-bank.html").read_text(encoding="utf-8")
block = re.search(r"const raw=`\s*(.*?)\s*`\.trim\(\)\.split", source, re.S)
assert block, "Question bank not found"

questions = []
for line in block.group(1).splitlines():
    parts = line.split("|")
    assert len(parts) == 4, f"Malformed bank row: {line}"
    number, category, prompt, answer = parts
    questions.append((int(number), category, prompt, answer))

assert [q[0] for q in questions] == list(range(1, 67)), "IDs must be 1–66"
assert len({q[2] for q in questions}) == 66, "Duplicate question prompt"
assert all(q[3].strip() for q in questions), "Missing answer guidance"
assert list(Counter(q[1] for q in questions).values()) == [10, 10, 10, 8, 6, 6, 8, 8]
assert len(PdfReader(PDF).pages) == 4, "Unexpected source PDF"
assert re.search(r"reserveIds=new Set\(\[8,18,29,37,48,60\]\)", source)

def page(number):
    return 1 if number <= 10 else 2 if number <= 30 else 3 if number <= 50 else 4


updated = {41: "قائمة الأبطال اكتملت بعد التحقق من FIFA", 50: "أضيف تنبيه خلاف قياس النيل والأمازون", 56: "صُححت هيئة الظهور إلى شيخ"}
open_ids = set(range(1, 11)) | set(range(21, 31)) | set(range(31, 34)) | {39, 40, 41, 43, 44} | set(range(59, 67))

lines = [
    "# تدقيق بنك أسئلة ضربة نينجا — ٦٦ سؤالًا",
    "",
    "المصدر: `ضربة نينجا - دليل اللعبة وبنك الأسئلة.pdf`، الصفحات ١–٤. الصورة الملحقة في المحادثة مستبعدة بطلب المستخدم.",
    "",
    "## النتيجة",
    "",
    "- طُوبقت الأسئلة الـ٦٦ وإرشادات إجاباتها بصريًا مع صفحات الـPDF الأربع. بقيت أرقام الأسئلة وترتيب الأقسام كما في المصدر.",
    "- ٦٣ بندًا مطابقًا لصياغة المصدر أو معناها، و٣ بنود أُضيفت لها تصحيحات أو توضيحات موثقة (٤١، ٥٠، ٥٦).",
    f"- {len(open_ids)} سؤالًا مفتوحًا يقبله المقدّم وفق الشرط، و{66-len(open_ids)} بإجابة محددة أو مرجعية. لا توجد إجابات مفقودة في الموقع.",
    "- أسئلة تحدي الخطف ٥٩–٦٦ تتطلب **إجابتين مختلفتين صحيحتين** خلال ٥ ثوانٍ، كما يذكر المصدر.",
    "- الاحتياطي الثابت: ٨، ١٨، ٢٩، ٣٧، ٤٨، ٦٠؛ بقية الأسئلة موزعة على مباريات البطولة.",
    "",
    "## البنود التي احتاجت حكمًا أو تصحيحًا",
    "",
    "| رقم | القرار | الأساس |",
    "|---:|---|---|",
    "| ٤١ | عُرضت أسماء المنتخبات الفائزة كاملة، بما فيها إسبانيا، بدل «إلخ». | سجل FIFA الرسمي أدناه. |",
    "| ٥٠ | ظلت إجابة الدليل «النيل»، مع قبول «الأمازون» إذا قدّم المتسابق تبريرًا معقولًا لطريقة القياس. | Guinness يصف تحديد الأطول بأنه يعتمد على تعريف المنبع والمصب. |",
    "| ٥٦ | تغيرت عبارة «وهو طفل» إلى «في هيئة شيخ» مع بقاء الإجابة الأنبا بيشوي. | رواية كنسية عن القديس تذكر الشيخ، وتبدو صياغة PDF خلطًا مع رواية أخرى. |",
    "",
    "## سجل جميع البنود",
    "",
    "| # | صفحة PDF | القسم | السؤال في الموقع | الإجابة أو معيار القبول | الحالة |",
    "|---:|---:|---|---|---|---|",
]
for number, category, prompt, answer in questions:
    status = updated.get(number, "مطابق للمصدر")
    if number in open_ids and number not in updated:
        status += " · مفتوح"
    cells = [str(number), str(page(number)), category, prompt, answer, status]
    lines.append("| " + " | ".join(cell.replace("|", "\\|") for cell in cells) + " |")

lines.extend([
    "",
    "## مصادر التحقق الإضافية",
    "",
    "- Guinness World Records — [Longest river](https://www.guinnessworldrecords.com/world-records/longest-river).",
    "- FIFA — [منتخبات فازت بكأس العالم](https://www.fifa.com/pt/tournaments/mens/worldcup/articles/maiores-campeoes-copa-do-mundo).",
    "- الكنيسة القبطية الأرثوذكسية — [تاريخ مار مرقس في مصر](https://copticorthodox.church/en/coptic-church/coptic-history/) و[مدة الصوم الكبير](https://copticorthodox.church/en/2022/11/30/the-wisdom-of-fasting-the-first-episode-of-the-churchs-fasts-series-of-wednesday-meeting-sermons/).",
    "- كنيسة مار جرجس القبطية — [رواية الأنبا بيشوي](https://www.saintgeorgecopticchurch.org/church-icons/st-pishoy).",
    "- الكتاب المقدس — [يونان ١](https://www.bible.com/ar/bible/101/JON.1.KEH) و[يوحنا ٢](https://www.bible.com/ar/bible/101/JHN.2).",
    "- NASA — [المشتري أكبر كواكب المجموعة الشمسية](https://science.nasa.gov/solar-system/planets/planet-sizes-and-locations-in-our-solar-system/).",
    "",
    "**حد التدقيق:** المقارنة تشمل المصدر الأصلي، مع تحقق خارجي للبنود الملتبسة أو المتغيرة. الأسئلة المفتوحة لا تملك قائمة حصرية بكل الإجابات الصحيحة، لذلك يبقى حكم المقدّم شرطًا لقبولها.",
])

output = ROOT / "tasks" / "question-audit.md"
output.write_text("\n".join(lines) + "\n", encoding="utf-8")
print(f"AUDIT OK: {len(questions)} questions, {len(open_ids)} open, {len(updated)} annotated, {output}")
