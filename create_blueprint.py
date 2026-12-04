from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.enum.section import WD_SECTION

OUT = 'Master Project Blueprint Restaurant Reservations.docx'
GREEN = '1F5D4A'
LIGHT_GREEN = 'EAF4EF'
INK = RGBColor(0x1D, 0x28, 0x24)
GRAY = RGBColor(0x68, 0x75, 0x6E)

def shade(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd'); shd.set(qn('w:fill'), fill); tcPr.append(shd)

def borders(cell, color='D9D9D9'):
    tcPr = cell._tc.get_or_add_tcPr(); b = OxmlElement('w:tcBorders')
    for edge in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
        e = OxmlElement(f'w:{edge}'); e.set(qn('w:val'), 'single'); e.set(qn('w:sz'), '6'); e.set(qn('w:color'), color); b.append(e)
    tcPr.append(b)

def set_cell(cell, text, bold=False, color=None, size=9):
    cell.text = ''
    p = cell.paragraphs[0]; p.paragraph_format.space_after = Pt(2); p.paragraph_format.space_before = Pt(2)
    r = p.add_run(text); r.bold = bold; r.font.size = Pt(size); r.font.name = 'Aptos';
    if color: r.font.color.rgb = RGBColor.from_string(color)
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
    borders(cell)

def heading(doc, text, level=1):
    p = doc.add_paragraph(style=f'Heading {level}')
    p.paragraph_format.space_before = Pt(15 if level == 1 else 8); p.paragraph_format.space_after = Pt(6)
    r = p.add_run(text); r.font.name = 'Aptos Display'; r.font.color.rgb = INK
    return p

def body(doc, text, bold_lead=None):
    p = doc.add_paragraph(); p.paragraph_format.space_after = Pt(7); p.paragraph_format.line_spacing = 1.12
    if bold_lead:
        r = p.add_run(bold_lead); r.bold = True; r.font.color.rgb = INK
    r = p.add_run(text); r.font.color.rgb = INK; r.font.size = Pt(10)
    return p

def bullets(doc, items):
    for item in items:
        p = doc.add_paragraph(style='List Bullet'); p.paragraph_format.space_after = Pt(3)
        r = p.add_run(item); r.font.size = Pt(10); r.font.color.rgb = INK

def table(doc, headers, rows, widths=None):
    t = doc.add_table(rows=1, cols=len(headers)); t.alignment = WD_TABLE_ALIGNMENT.CENTER; t.autofit = False
    for i, h in enumerate(headers):
        c = t.rows[0].cells[i]; shade(c, GREEN); set_cell(c, h, True, 'FFFFFF', 8)
        if widths: c.width = Inches(widths[i])
    for n, row in enumerate(rows):
        cells = t.add_row().cells
        for i, value in enumerate(row):
            if n % 2: shade(cells[i], 'F5F8F6')
            set_cell(cells[i], value, i == 0, None, 8.7)
            if widths: cells[i].width = Inches(widths[i])
    doc.add_paragraph().paragraph_format.space_after = Pt(2)
    return t

doc = Document()
sec = doc.sections[0]
sec.top_margin = Inches(.7); sec.bottom_margin = Inches(.65); sec.left_margin = Inches(.72); sec.right_margin = Inches(.72)
styles = doc.styles
styles['Normal'].font.name = 'Aptos'; styles['Normal']._element.rPr.rFonts.set(qn('w:eastAsia'), 'Aptos')
for name in ('Title', 'Heading 1', 'Heading 2'):
    styles[name].font.color.rgb = INK

# Title page
p = doc.add_paragraph(); p.paragraph_format.space_before = Pt(82)
r = p.add_run('Master Project Blueprint'); r.font.name = 'Aptos Display'; r.font.size = Pt(30); r.bold = True; r.font.color.rgb = INK
p = doc.add_paragraph(); r = p.add_run('Restaurant reservation platform'); r.font.name = 'Aptos Display'; r.font.size = Pt(18); r.font.color.rgb = RGBColor.from_string(GREEN)
p = doc.add_paragraph(); p.paragraph_format.space_before = Pt(24); r = p.add_run('Client sharing edition  |  8 November 2026'); r.font.size = Pt(10); r.font.color.rgb = GRAY
body(doc, 'This blueprint separates completed delivery from the remaining launch work. It also defines the next product capability: an AI reservation and auto-booking assistant that can convert guest conversations into confirmed reservations under restaurant rules.')
heading(doc, 'Executive summary', 1)
body(doc, 'The platform now has a working reservation backend, a guest booking widget, and a full restaurant-management dashboard interface. The remaining work should focus on making booking availability and operator workflows production-safe, then adding the AI reservation layer on top of those trusted APIs.')
doc.add_page_break()

heading(doc, 'Completed delivery', 1)
body(doc, 'The following work is complete and has been removed from the active main-task list. It remains here only as a delivery record.')
table(doc, ['Area', 'Delivered capability'], [
    ('Reservation platform', 'NestJS microservice backend with an HTTP API gateway, authentication, restaurant management, tables, floors, reservations, notifications, and database persistence.'),
    ('Booking rules', 'Reservation validation checks table ownership, table capacity, valid start and end times, and overlapping non-cancelled reservations.'),
    ('Guest booking widget', 'Standalone React booking experience with restaurant and table selection, sign in or registration, reservation confirmation, booking history, and cancellation.'),
    ('Restaurant dashboard', 'Complete dashboard UI with reservations, floor plan, waitlist, guest book, analytics, settings, integrations, campaigns, AI pages, and a booking-widget studio.'),
    ('Floor operations UI', 'Interactive floor plan with draggable tables, table states, table inspector, floor setup, and visual table configuration.'),
    ('Reliability foundations', 'JWT-protected mutations, idempotency support, rate limiting, Kafka reservation events, notification and email event consumers, and observability configuration.'),
], [1.55, 5.55])

heading(doc, 'Current main tasks', 1)
body(doc, 'These are the remaining work items needed to move from a functional product foundation to a client-ready production rollout.')
table(doc, ['Priority', 'Work item', 'Outcome'], [
    ('P0', 'Production access controls', 'Enable CORS for approved web origins and enforce restaurant-owner authorization for restaurant, floor, table, and combination changes.'),
    ('P0', 'Restaurant reservation operations API', 'Provide a restaurant-authorized reservation list and actions to confirm, seat, complete, cancel, or mark no-show bookings.'),
    ('P0', 'Availability API', 'Return bookable table or time-slot availability for a date, party size, duration, and seating preference before reservation creation.'),
    ('P1', 'Persisted floor-plan model', 'Store table position, dimensions, shape, section, and service state in the backend so the layout is shared across staff devices.'),
    ('P1', 'Booking policy controls', 'Configure opening hours, turn times, cancellation windows, pacing, table combinations, and party-size rules by restaurant.'),
    ('P2', 'Operational notifications', 'Add delivery configuration for email or SMS confirmations, reminders, cancellations, and internal staff alerts.'),
], [.55, 2.15, 4.4])

heading(doc, 'AI reservation and auto booking', 1)
body(doc, 'This is proposed scope, not a completed feature. The assistant should use the same trusted availability and reservation APIs as the booking widget; it must not write directly to the database or bypass restaurant policies.')
table(doc, ['Capability', 'Client experience', 'Implementation guardrail'], [
    ('Conversational reservations', 'A guest can ask for a table through web chat or voice, provide date, time, party size, and seating preference, and receive suitable options.', 'The assistant calls the availability API and states only options returned by the system.'),
    ('Auto booking', 'After the guest explicitly confirms the selected option and contact details, the assistant creates the reservation and sends confirmation.', 'Use idempotency keys, final confirmation before write, and the existing conflict check.'),
    ('Alternative suggestions', 'When a request is unavailable, the assistant offers nearby time slots, compatible seating areas, or another date.', 'Suggestions come from availability results rather than language-model guesses.'),
    ('Restaurant knowledge', 'The assistant answers hours, location, house rules, accessibility, and cancellation-policy questions.', 'Use restaurant-managed knowledge and display an escalation path when information is missing.'),
    ('Staff handoff', 'Complex requests, private events, complaints, or failed booking attempts can be handed to staff with a conversation summary.', 'Keep an audit log, reason for escalation, and no automatic booking after handoff.'),
    ('Consent and safety', 'Guests understand what data is collected and can opt into marketing separately from reservation communications.', 'Minimize data retention, protect contact details, and record consent distinctly.'),
], [1.35, 2.75, 3.0])

heading(doc, 'Recommended rollout sequence', 1)
bullets(doc, [
    'Stabilize the booking contract: owner authorization, availability, operator reservation actions, and persisted floor-plan state.',
    'Connect the existing booking widget and restaurant dashboard to the production-ready API contract and validate the complete booking-to-service workflow.',
    'Launch web-chat AI reservations in a controlled pilot with explicit guest confirmation, staff handoff, and audit logging.',
    'Add voice reservations after the web-chat flow, policy handling, and failure recovery have been validated.',
    'Use post-launch metrics to tune conversion, handoff rate, booking conflicts, cancellation rate, and staff intervention time.'
])

doc.add_page_break()
heading(doc, 'Client decisions required', 1)
table(doc, ['Decision', 'Why it is needed'], [
    ('Launch channel', 'Confirm whether AI reservations begin on the website widget, phone, or both.'),
    ('Booking authority', 'Confirm whether the assistant may auto-book after explicit guest confirmation or must always request staff approval.'),
    ('Guest communications', 'Choose email, SMS, or both for confirmations and reminders, and confirm the messaging provider.'),
    ('Service policies', 'Confirm turn times, cancellation rules, deposits for large parties, and how walk-ins or no-shows are handled.'),
    ('Pilot restaurant', 'Choose the first location, operating hours, and staff members responsible for escalation during the pilot.'),
], [1.65, 5.45])

heading(doc, 'Success measures', 1)
body(doc, 'The initial target is a reliable guest experience, not maximum automation. We will measure booking completion rate, successful auto-bookings, conflict-free reservations, AI-to-staff handoff rate, first-response time, and guest cancellation or no-show patterns. These metrics should be reviewed weekly during the pilot.')

for section in doc.sections:
    footer = section.footer.paragraphs[0]; footer.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    run = footer.add_run('Restaurant reservation platform  |  Client sharing edition'); run.font.size = Pt(8); run.font.color.rgb = GRAY

doc.save(OUT)
