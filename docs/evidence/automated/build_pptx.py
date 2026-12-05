"""Build submission/05_presentation.pptx from the repository facts (python-pptx).
Run from this folder: python build_pptx.py"""
import json, os
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
sub = json.load(open(os.path.join(REPO, 'submission.json'), encoding='utf-8'))
res = json.load(open(os.path.join(REPO, 'docs/evidence/test-results-local.json'), encoding='utf-8'))
dep_path = os.path.join(REPO, 'docs/evidence/test-results-deployed.json')
dep = json.load(open(dep_path, encoding='utf-8')) if os.path.exists(dep_path) else []
passed = sum(r['result'] == 'PASS' for r in res)
dpassed = sum(r['result'] == 'PASS' for r in dep)
shots = os.path.join(REPO, 'docs/evidence/shots')
ev = os.path.join(REPO, 'docs/evidence')

INK = RGBColor(0x12, 0x28, 0x4F); TEAL = RGBColor(0x0B, 0x6E, 0x7A); GOLD = RGBColor(0xC9, 0xA2, 0x27); BG = RGBColor(0xFB, 0xF6, 0xEC); GREY = RGBColor(0x44, 0x4F, 0x66)
prs = Presentation(); prs.slide_width = Inches(13.333); prs.slide_height = Inches(7.5)
blank = prs.slide_layouts[6]


def slide(title, bullets=None, image=None, img_w=5.2, notes=None, small=False):
    s = prs.slides.add_slide(blank)
    s.background.fill.solid(); s.background.fill.fore_color.rgb = BG
    bar = s.shapes.add_shape(1, 0, 0, prs.slide_width, Inches(0.18)); bar.fill.solid(); bar.fill.fore_color.rgb = TEAL; bar.line.fill.background()
    gold = s.shapes.add_shape(1, Inches(11.4), 0, Inches(1.93), Inches(0.18)); gold.fill.solid(); gold.fill.fore_color.rgb = GOLD; gold.line.fill.background()
    tb = s.shapes.add_textbox(Inches(0.7), Inches(0.45), Inches(12), Inches(1.0)); p = tb.text_frame.paragraphs[0]; p.text = title
    p.font.size = Pt(34); p.font.bold = True; p.font.color.rgb = INK; p.font.name = 'Arial'
    width = 12 if image is None else 12 - img_w - 0.4
    if bullets:
        box = s.shapes.add_textbox(Inches(0.7), Inches(1.6), Inches(width), Inches(5.3)); tf = box.text_frame; tf.word_wrap = True
        for i, b in enumerate(bullets):
            para = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
            para.text = '• ' + b; para.font.size = Pt(17 if small else 21); para.font.color.rgb = GREY; para.font.name = 'Arial'; para.space_after = Pt(9)
    if image and os.path.exists(image):
        s.shapes.add_picture(image, Inches(13.333 - img_w - 0.6), Inches(1.6), width=Inches(img_w))
    if notes: s.notes_slide.notes_text_frame.text = notes
    return s


# 1 title
s = prs.slides.add_slide(blank); s.background.fill.solid(); s.background.fill.fore_color.rgb = INK
for text, size, color, top, bold in (('Personal website in three languages', 44, RGBColor(255, 255, 255), 2.2, True), ('TSIS #01 · Software Engineering', 24, RGBColor(0x8F, 0xD3, 0xDA), 3.6, False),
                                     ('Nurlanzhan Bagdar · ID %s · group %s' % (sub['student_id'], sub['group']), 20, RGBColor(255, 255, 255), 4.4, False),
                                     (sub['site_url'], 18, GOLD, 5.1, False)):
    tb = s.shapes.add_textbox(Inches(0.9), Inches(top), Inches(11.5), Inches(1)); p = tb.text_frame.paragraphs[0]; p.text = text
    p.font.size = Pt(size); p.font.bold = bold; p.font.color.rgb = color; p.font.name = 'Arial'

slide('Development history', [
    'Requirements first: 10 FR, 8 NFR, 8 user stories, 15 acceptance criteria, two iterations',
    'Privacy and ethics review before any code: what is public, private or omitted',
    'Design: sitemap, wireframes, sequence and component diagrams, 5 design decisions',
    'First version generated with Claude Code from the written requirements; saved unchanged',
    'Then inspected, tested, reviewed by AI agents, corrected and refactored',
    'Hosted free on InfinityFree over HTTPS; release tag v1.0'], notes='Order of work follows the eight tasks of the assignment.')
slide('Key features and attributes', [
    'One page, eight sections: intro, education, subjects, activities, projects, plans, contact, privacy',
    'Kazakh, Russian and English; the language is remembered and can be shared with ?lang=',
    'Responsive: no horizontal scrolling at 375 px; mobile menu',
    'Accessible: skip link, visible focus, axe-core with no serious violations',
    'No cookies, forms, trackers or third-party code; content policy meta tag',
    'Only true facts about the student; private data is not published'], image=os.path.join(shots, 'local-en-mobile.png'), img_w=2.6)
slide('Architecture', [
    'Static HTML, CSS and JavaScript, no framework and no build step',
    'Texts live in content.js (kk, ru, en); links and keys in data.js; index.html only holds keys',
    'app.js: language, menu, animations; DOM filled with textContent only',
    'Only the language code is stored in localStorage',
    'Decision trade-offs recorded in docs/03_design.md'], image=os.path.join(ev, 'diagram-components.png'), img_w=6.2, small=True)
slide('Working with an AI assistant', [
    'Context engineering: requirements, repository map, constraints and rules given to every prompt',
    '7 real exchanges: planning, implementation, testing, debugging, refactoring, two reviews',
    'Every AI finding was verified by me before a decision (accepted / corrected / rejected)',
    'Examples: focus fix after the menu closes was accepted; a "header covers headings" claim was not reproducible and rejected',
    'The AI got a fact wrong too (it removed "like" from a hobby sentence): the student\'s own text decided'])
slide('Testing and results', [
    '%d automated browser checks on the local build: %d passed' % (len(res), passed),
    ('%d checks on the public HTTPS site: %d passed' % (len(dep), dpassed)) if dep else 'Checks on the public site: see docs/06_deployment.md',
    'Every acceptance criterion maps to at least one test (docs/tests.csv)',
    'Languages, 375 px layout, links, privacy scan, accessibility, errors, performance',
    'Manual test with another person recorded in docs/04_testing.md'], image=os.path.join(shots, 'local-kk-desktop.png'), img_w=3.4, small=True)
slide('Challenges', [
    'First generated page hid sections until scrolled; found with a full-page screenshot',
    'Kazakh quality: AI draft, AI review and the student\'s own review are all needed',
    'Free hosting: no custom headers, so the security policy is a meta tag',
    'Honest evidence: failures of my own tests were kept and explained, not hidden',
    'Limits: subject and project lists need JavaScript; no screen-reader test; Chromium only'])
slide('Summary', [
    'A complete trilingual personal website with traceable engineering evidence',
    'Requirements → design → code → tests → review → deployment, all in the public repository',
    'Next improvement: confirm every Kazakh sentence with a native reader and add a Firefox run',
    'Repository: ' + sub['repo_url'], 'Website: ' + sub['site_url']])
os.makedirs(os.path.join(REPO, 'submission'), exist_ok=True)
prs.save(os.path.join(REPO, 'submission/05_presentation.pptx'))
print('saved', len(prs.slides), 'slides')
