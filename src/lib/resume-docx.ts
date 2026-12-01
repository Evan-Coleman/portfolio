import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  LevelFormat,
  LineRuleType,
  Packer,
  Paragraph,
  Tab,
  TabStopType,
  TextRun,
} from 'docx';
import { resumes, type ResumeVariant } from '../data/resume';
import {
  SEP,
  authorizationParts,
  contactParts,
  dateRange,
  docAuthor,
  docKeywords,
  docSubject,
  docTitleFor,
  educationLine,
  roleDetail,
} from './resume-export';

// Built for résumé parsers first: one column, no tables or text boxes, real Word styles
// (Title, Heading 1, Heading 2, List Paragraph) and plain-text contact details.
const FONT = 'Arial';
const BODY = 19; // half-points (9.5pt)
// 0.575in in twips: a hair narrower than the PDF's margin, so a line that fits there cannot
// wrap here when Word measures a word a fraction wider.
const MARGIN = 828;
const WIDTH = 12240 - 2 * MARGIN;
const BLACK = '000000';

const exact = (points: number) => ({ line: points * 20, lineRule: LineRuleType.EXACT });

const t = (text: string, o: Record<string, unknown> = {}) => new TextRun({ text, ...o });

const centered = (text: string, o: Record<string, unknown> = {}) =>
  new Paragraph({ alignment: AlignmentType.CENTER, children: [t(text, o)] });

const heading = (text: string) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [t(text.toUpperCase())] });

/** Left text with a right-aligned date on the same line, by tab stop (no table). */
const dated = (left: TextRun, date: string, options: Record<string, unknown> = {}) =>
  new Paragraph({
    tabStops: [{ type: TabStopType.RIGHT, position: WIDTH }],
    children: [left, new TextRun({ children: [new Tab(), date], bold: false })],
    ...options,
  });

export async function renderResumeDocx(variant: ResumeVariant): Promise<Response> {
  const data = resumes[variant];
  const isDetailed = variant === 'detailed';
  const line = exact(isDetailed ? 12.2 : 11.5);
  const bulletAfter = isDetailed ? 45 : 0;
  const roleBefore = isDetailed ? 180 : 80;
  const headingBefore = isDetailed ? 180 : 140;
  const headingAfter = isDetailed ? 80 : 60;

  const doc = new Document({
    title: docTitleFor(variant),
    subject: docSubject,
    creator: docAuthor,
    lastModifiedBy: docAuthor,
    keywords: docKeywords,
    styles: {
      default: {
        document: {
          run: { font: FONT, size: BODY, color: BLACK, language: { value: 'en-US' } },
          paragraph: { spacing: line },
        },
        title: {
          run: { font: FONT, size: 40, bold: true, color: BLACK },
          paragraph: { alignment: AlignmentType.CENTER, spacing: exact(24) },
        },
        heading1: {
          run: { font: FONT, size: 22, bold: true, color: BLACK },
          paragraph: {
            spacing: { before: headingBefore, after: headingAfter, ...exact(13) },
            keepNext: true,
            border: { bottom: { style: BorderStyle.SINGLE, size: 6, space: 1, color: BLACK } },
          },
        },
        heading2: {
          run: { font: FONT, size: BODY, bold: true, color: BLACK },
          paragraph: { spacing: line, keepNext: true },
        },
        listParagraph: {
          run: { font: FONT, size: BODY, color: BLACK },
          paragraph: { spacing: { after: bulletAfter, ...line } },
        },
      },
    },
    numbering: {
      config: [
        {
          reference: 'bullets',
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: '•',
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 320, hanging: 240 } } },
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: 12240, height: 15840 },
            margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN },
          },
        },
        children: [
          new Paragraph({ heading: HeadingLevel.TITLE, children: [t(docAuthor)] }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: exact(13),
            children: [t(data.headline, { bold: true, size: 21 })],
          }),
          centered(
            contactParts()
              .map((part) => part.text)
              .join(SEP),
          ),
          centered(authorizationParts.join(SEP)),

          heading('Summary'),
          new Paragraph({ children: [t(data.summary)] }),

          heading('Experience'),
          ...data.roles.flatMap((role, i) => [
            dated(t(role.title), dateRange(role), {
              heading: HeadingLevel.HEADING_2,
              spacing: { before: i ? roleBefore : 0, ...line },
            }),
            new Paragraph({ keepNext: true, children: [t(roleDetail(role), { italics: true })] }),
            ...role.highlights.map(
              (h) => new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: [t(h)] }),
            ),
            ...(role.sections ?? []).flatMap((sec) => [
              new Paragraph({
                keepNext: true,
                spacing: { before: 90, after: 20, ...line },
                children: [
                  t(sec.title, { bold: true }),
                  ...(sec.note ? [t(` (${sec.note})`, { italics: true })] : []),
                ],
              }),
              ...sec.highlights.map(
                (h) => new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: [t(h)] }),
              ),
            ]),
          ]),

          heading('Technical Skills'),
          ...data.skills.map(
            (g) =>
              new Paragraph({
                spacing: { after: isDetailed ? 30 : 0, ...line },
                children: [t(`${g.label}: `, { bold: true }), t(g.items.join(', '))],
              }),
          ),

          ...(data.sideProjects.length
            ? [
                heading('Personal Projects'),
                ...data.sideProjects.map(
                  (p) =>
                    new Paragraph({
                      spacing: { after: isDetailed ? 40 : 0, ...line },
                      children: [t(p.name, { bold: true }), t(`${p.link ? ` (${p.link})` : ''} – ${p.detail}`)],
                    }),
                ),
              ]
            : []),

          heading('Education'),
          dated(t(educationLine()), data.education.year),
        ],
      },
    ],
  });
  const buf = await Packer.toBuffer(doc);
  return new Response(new Uint8Array(buf), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    },
  });
}
