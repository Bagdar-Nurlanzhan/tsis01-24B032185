"""Build the submission PDFs from the Markdown and CSV working sources.
Usage (from this folder): python build_pdf.py report   -> submission/01_Report.pdf
                          python build_pdf.py ai       -> submission/03_AI_Evidence.pdf
Needs reportlab and Windows fonts Arial/Courier New (paths below)."""
import csv, os, re, sys, html
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm, cm
from reportlab.lib import colors
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.utils import ImageReader
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image, PageBreak, KeepTogether, Preformatted
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
F = os.environ.get('FONT_DIR', 'C:/Windows/Fonts/')
for n, f in (('A', 'arial.ttf'), ('AB', 'arialbd.ttf'), ('AI', 'ariali.ttf'), ('M', 'cour.ttf')):
    pdfmetrics.registerFont(TTFont(n, F + f))
pdfmetrics.registerFontFamily('A', normal='A', bold='AB', italic='AI', boldItalic='AB')

ST = {
    'title': ParagraphStyle('t', fontName='AB', fontSize=18, spaceAfter=4, leading=22),
    'sub': ParagraphStyle('s', fontName='A', fontSize=10, textColor=colors.HexColor('#444444'), spaceAfter=8),
    'h1': ParagraphStyle('h1', fontName='AB', fontSize=14, spaceBefore=14, spaceAfter=5, keepWithNext=1),
    'h2': ParagraphStyle('h2', fontName='AB', fontSize=11, spaceBefore=9, spaceAfter=3, keepWithNext=1),
    'h3': ParagraphStyle('h3', fontName='AB', fontSize=9.5, spaceBefore=6, spaceAfter=2, keepWithNext=1),
    'p': ParagraphStyle('p', fontName='A', fontSize=9, leading=12, spaceAfter=4),
    'b': ParagraphStyle('b', fontName='A', fontSize=9, leading=12, leftIndent=12, bulletIndent=2, spaceAfter=2),
    'c': ParagraphStyle('c', fontName='A', fontSize=7.2, leading=8.8),
    'cap': ParagraphStyle('cap', fontName='AI', fontSize=7.8, alignment=1, textColor=colors.HexColor('#555555'), spaceAfter=6),
    'codew': ParagraphStyle('codew', fontName='A', fontSize=7.3, leading=9, backColor=colors.HexColor('#F2F2F2'), leftIndent=3, rightIndent=3),
    'code': ParagraphStyle('code', fontName='M', fontSize=7, leading=8.6, backColor=colors.HexColor('#F2F2F2'), spaceAfter=5),
}


def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    t = re.sub(r'`([^`]+)`', r'<font name="M" size="8">\1</font>', t)
    t = re.sub(r'(?<![*\w])\*(?!\s)([^*]+?)\*(?![*\w])', r'<i>\1</i>', t)
    return t


def img(path, w_cm):
    iw, ih = ImageReader(path).getSize()
    w = min(w_cm * cm, 17 * cm)
    h = w * ih / iw
    if h > 21 * cm:
        h = 21 * cm; w = h * iw / ih
    return Image(path, width=w, height=h)


def table(rows, widths=None):
    n = len(rows[0])
    if not widths:
        weights = [max(6, min(40, max(len(str(r[i])) for r in rows))) for i in range(n)]
        total = sum(weights); widths = [17 * cm * w / total for w in weights]
    data = [[Paragraph(inline(str(c)), ST['c']) for c in r] for r in rows]
    t = Table(data, colWidths=widths, repeatRows=1)
    t.setStyle(TableStyle([('GRID', (0, 0), (-1, -1), 0.4, colors.HexColor('#999999')), ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                           ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#E6E6E6')), ('LEFTPADDING', (0, 0), (-1, -1), 3),
                           ('RIGHTPADDING', (0, 0), (-1, -1), 3), ('TOPPADDING', (0, 0), (-1, -1), 2), ('BOTTOMPADDING', (0, 0), (-1, -1), 2)]))
    return t


def wrapped_code(lines):
    # fenced text is kept verbatim but long lines wrap; Arial is used so Cyrillic and Kazakh letters render
    out = []
    for ln in lines:
        t = html.escape(ln.expandtabs(4), quote=False)
        t = re.sub(r'^( +)', lambda m: '&nbsp;' * len(m.group(1)), t) or '&nbsp;'
        out.append(Paragraph(t, ST['codew']))
    out.append(Spacer(1, 5))
    return out


def md_blocks(path, base):
    text = open(path, encoding='utf-8').read().replace('\r\n', '\n')
    lines = text.split('\n'); out = []; i = 0
    while i < len(lines):
        ln = lines[i]
        if ln.startswith('```'):
            j = i + 1; buf = []
            while j < len(lines) and not lines[j].startswith('```'): buf.append(lines[j]); j += 1
            out.append(Preformatted('\n'.join(buf), ST['code'])); i = j + 1; continue
        if ln.startswith('|') and i + 1 < len(lines) and re.match(r'^\|[\s:|-]+\|$', lines[i + 1].strip()):
            rows = []; j = i
            while j < len(lines) and lines[j].startswith('|'):
                if j != i + 1: rows.append([c.strip() for c in lines[j].strip().strip('|').split('|')])
                j += 1
            out += [table(rows), Spacer(1, 5)]; i = j; continue
        m = re.match(r'^!\[(.*?)\]\((.+?)\)\s*$', ln)
        if m:
            p = os.path.normpath(os.path.join(base, m.group(2)))
            out.append(KeepTogether([img(p, 16), Paragraph(inline(m.group(1)), ST['cap'])])); i += 1; continue
        m = re.match(r'^(#{1,4}) (.+)$', ln)
        if m:
            lvl = len(m.group(1)); key = {1: 'h1', 2: 'h2', 3: 'h3', 4: 'h3'}[lvl]
            out.append(Paragraph(inline(m.group(2)), ST[key])); i += 1; continue
        m = re.match(r'^\s*(?:[-*]|\d+\.) (.+)$', ln)
        if m:
            out.append(Paragraph(inline(m.group(1)), ST['b'], bulletText='•')); i += 1; continue
        if ln.startswith('>'):
            out.append(Paragraph(inline(ln.lstrip('> ')), ST['p'])); i += 1; continue
        if ln.strip():
            buf = [ln.strip()]; j = i + 1
            while j < len(lines) and lines[j].strip() and not re.match(r'^(#|\||```|!\[|\s*[-*] |\s*\d+\. |>)', lines[j]): buf.append(lines[j].strip()); j += 1
            out.append(Paragraph(inline(' '.join(buf)), ST['p'])); i = j; continue
        i += 1
    return out


def csv_blocks(path, widths=None):
    rows = list(csv.reader(open(path, encoding='utf-8', newline='')))
    if widths:
        k = 17 * cm / (sum(widths) * cm); widths = [w * cm * k for w in widths]
    return [table(rows, widths), Spacer(1, 6)]


def build(out, title, sub, parts, footer):
    S = [Paragraph(inline(title), ST['title']), Paragraph(inline(sub), ST['sub'])]
    for kind, *a in parts:
        if kind == 'md': S += md_blocks(os.path.join(REPO, a[0]), os.path.dirname(os.path.join(REPO, a[0])))
        elif kind == 'csv': S += csv_blocks(os.path.join(REPO, a[0]), a[1] if len(a) > 1 else None)
        elif kind == 'h1': S.append(Paragraph(inline(a[0]), ST['h1']))
        elif kind == 'h2': S.append(Paragraph(inline(a[0]), ST['h2']))
        elif kind == 'p': S.append(Paragraph(inline(a[0]), ST['p']))
        elif kind == 'img': S.append(KeepTogether([img(os.path.join(REPO, a[0]), a[1]), Paragraph(inline(a[2]), ST['cap'])]))
        elif kind == 'pb': S.append(PageBreak())
        elif kind == 'raw': S += a[0]

    def foot(c, d):
        c.saveState(); c.setFont('A', 7.5); c.setFillColor(colors.grey)
        c.drawString(18 * mm, 9 * mm, footer); c.drawRightString(A4[0] - 18 * mm, 9 * mm, 'Page %d' % d.page); c.restoreState()
    doc = SimpleDocTemplate(out, pagesize=A4, leftMargin=20 * mm, rightMargin=20 * mm, topMargin=15 * mm, bottomMargin=15 * mm, title=title, author='Nurlanzhan Bagdar')
    doc.build(S, onFirstPage=foot, onLaterPages=foot)


if __name__ == '__main__':
    which = sys.argv[1] if len(sys.argv) > 1 else 'report'
    sys.path.insert(0, HERE)
    import build_config
    build_config.run(which, build)
