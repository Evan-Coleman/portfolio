import PDFDocument from 'pdfkit';
import { resumes, type ResumeVariant, type Role } from '../data/resume';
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
  type ContactPart,
} from './resume-export';

// Built for résumé parsers first: one column, standard fonts, and every piece of text drawn in
// the order it is read, so position-based and stream-based extractors return the same thing.
const R = 'Helvetica';
const B = 'Helvetica-Bold';
const I = 'Helvetica-Oblique';
const BODY = 9.5;
const MARGIN = 43.2; // 0.6in

export async function renderResumePdf(variant: ResumeVariant): Promise<Response> {
  const data = resumes[variant];
  const isDetailed = variant === 'detailed';
  const maxPages = isDetailed ? 2 : 1;

  const gap = isDetailed ? 2 : 1;
  const bulletGap = isDetailed ? 3 : 0;
  const firstBulletGap = isDetailed ? 1.5 : 0;
  const roleGap = isDetailed ? 11 : 4;
  const subsectionGap = isDetailed ? 5 : 3;
  const headingBefore = isDetailed ? 10 : 7;
  const headingRuleOffset = isDetailed ? 1.5 : 1;
  const headingAfter = isDetailed ? 5 : 4;
  const skillGap = isDetailed ? 2 : 0;
  const projectGap = isDetailed ? 3 : 0;

  const doc = new PDFDocument({
    size: 'LETTER',
    margins: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN },
    pdfVersion: '1.7',
    tagged: true,
    lang: 'en-US',
    displayTitle: true,
    info: {
      Title: docTitleFor(variant),
      Author: docAuthor,
      Subject: docSubject,
      Keywords: docKeywords,
    },
  });
  const chunks: Buffer[] = [];
  doc.on('data', (c: Buffer) => chunks.push(c));
  const done = new Promise<void>((resolve) => doc.on('end', () => resolve()));
  let pages = 1;
  doc.on('pageAdded', () => (pages += 1));

  const left = MARGIN;
  const width = doc.page.width - 2 * MARGIN;
  const maxY = () => doc.page.height - MARGIN;
  const lineHeight = () => doc.currentLineHeight(true) + gap;

  const ensureSpace = (needed: number) => {
    if (isDetailed && doc.y + needed > maxY()) {
      doc.addPage();
    }
  };

  const bulletHeight = (text: string) => {
    doc.font(R).fontSize(BODY);
    return doc.heightOfString(text, { width: width - 16, lineGap: gap });
  };

  // Tags give the file a logical structure (headings, paragraphs, lists, links) for screen
  // readers and for tools that follow structure rather than position.
  const root = doc.struct('Document');
  doc.addStructure(root);
  type Parent = PDFKit.PDFStructureElement;
  const tag = (type: string, draw: () => void, parent: Parent = root) => {
    parent.add(doc.struct(type, {}, draw));
  };

  const heading = (text: string, minFollowingHeight = 28) => {
    ensureSpace(24 + minFollowingHeight);
    if (doc.y > MARGIN + 4) doc.y += headingBefore;
    tag('H2', () => {
      doc.font(B).fontSize(11).text(text.toUpperCase(), left, doc.y, { width, lineGap: 0 });
    });
    const y = doc.y + headingRuleOffset;
    doc.markContent('Artifact', { type: 'Layout' });
    doc.moveTo(left, y).lineTo(left + width, y).lineWidth(0.6).strokeColor('black').stroke();
    doc.endMarkedContent();
    doc.y = y + headingAfter;
  };

  /**
   * Left text with a right-aligned date on the same line. The gap between them is filled with
   * real spaces: extractors that read the content stream (pdfminer and what is built on it)
   * otherwise treat a far-right date as a separate block and drop it into the bullets below.
   */
  const dated = (type: string, font: string, text: string, date: string) => {
    const y = doc.y;
    doc.font(R).fontSize(BODY);
    const dateWidth = doc.widthOfString(date);
    const space = doc.widthOfString(' ');
    const textWidth = doc.font(font).widthOfString(text);
    const gapWidth = width - textWidth - dateWidth;
    if (gapWidth < 3 * space) {
      tag(type, () => doc.text(text, left, y, { width: width - dateWidth - 8, lineGap: gap }));
      const after = doc.y;
      tag('P', () => doc.font(R).text(date, left, y, { width, align: 'right', lineGap: gap }));
      doc.y = after;
      return;
    }
    const count = Math.ceil(gapWidth / (2 * space));
    tag(type, () => doc.text(text, left, y, { lineBreak: false }));
    tag('P', () => {
      doc.font(R).text(' '.repeat(count), left + textWidth, y, {
        lineBreak: false,
        characterSpacing: gapWidth / count - space,
      });
      doc.text(date, left + width - dateWidth, y, { lineBreak: false, characterSpacing: 0 });
    });
    doc.x = left;
    doc.y = y + lineHeight();
  };

  /** One centered line of contact details, each address its own link. */
  const contactLine = (parts: ContactPart[]) => {
    const y = doc.y;
    let x = left + (width - doc.widthOfString(parts.map((p) => p.text).join(SEP))) / 2;
    const line = doc.struct('P');
    root.add(line);
    const put = (text: string, link?: string) => {
      doc.text(text, x, y, { lineBreak: false, link });
      x += doc.widthOfString(text);
    };
    parts.forEach((part, i) => {
      if (i) line.add(() => put(SEP));
      if (part.href) line.add(doc.struct('Link', {}, () => put(part.text, part.href)));
      else line.add(() => put(part.text));
    });
    line.end();
    doc.x = left;
    doc.y = y + lineHeight();
  };

  const drawBullets = (items: string[]) => {
    const list = doc.struct('L');
    root.add(list);
    items.forEach((h, idx) => {
      const topPad = idx === 0 ? firstBulletGap : bulletGap;
      if (isDetailed && doc.y + topPad + bulletHeight(h) > maxY()) {
        doc.addPage();
      } else {
        doc.y += topPad;
      }
      const y = doc.y;
      const item = doc.struct('LI');
      list.add(item);
      tag('Lbl', () => doc.font(R).fontSize(BODY).text('•', left + 4, y, { lineBreak: false }), item);
      tag('LBody', () => doc.font(R).fontSize(BODY).text(h, left + 16, y, { width: width - 16, lineGap: gap }), item);
      item.end();
    });
    list.end();
  };

  const estimateRoleHeight = (role: Role) => {
    doc.font(R).fontSize(BODY);
    const headerH = 2 * lineHeight() + 4;
    const bulletsH = role.highlights.reduce(
      (sum, h, idx) => sum + (idx === 0 ? firstBulletGap : bulletGap) + bulletHeight(h),
      0,
    );
    return headerH + bulletsH;
  };

  doc.fillColor('black');
  tag('H1', () => {
    doc.font(B).fontSize(20).text(docAuthor, left, doc.y, { width, align: 'center' });
  });
  if (isDetailed) doc.y += 1;
  tag('P', () => {
    doc.font(B).fontSize(10.5).text(data.headline, left, doc.y, { width, align: 'center' });
  });
  doc.y += isDetailed ? 2 : 1;

  // Contact details on one line; a long private email or phone number moves the rest to a second.
  doc.font(R).fontSize(BODY);
  const rows: ContactPart[][] = [];
  for (const part of contactParts()) {
    const row = rows[rows.length - 1];
    if (row && doc.widthOfString([...row, part].map((p) => p.text).join(SEP)) <= width) row.push(part);
    else rows.push([part]);
  }
  rows.forEach(contactLine);
  tag('P', () => {
    doc.font(R).fontSize(BODY).text(authorizationParts.join(SEP), left, doc.y, {
      width,
      align: 'center',
      lineGap: gap,
    });
  });

  heading('Summary');
  tag('P', () => {
    doc.font(R).fontSize(BODY).text(data.summary, left, doc.y, { width, lineGap: gap });
  });

  heading('Experience');
  data.roles.forEach((role, i) => {
    if (isDetailed) {
      const keepWhole = !role.sections?.length && role.highlights.length <= 4;
      const minNeeded = keepWhole
        ? (i ? roleGap : 0) + estimateRoleHeight(role)
        : (i ? roleGap : 0) + 2 * lineHeight() + bulletHeight(role.highlights[0]) + 4;

      if (doc.y + minNeeded > maxY()) {
        doc.addPage();
      } else if (i) {
        doc.y += roleGap;
      }
    } else if (i) {
      doc.y += roleGap;
    }

    dated('H3', B, role.title, dateRange(role));
    tag('P', () => {
      doc.font(I).fontSize(BODY).text(roleDetail(role), left, doc.y, { width, lineGap: gap });
    });

    drawBullets(role.highlights);

    if (role.sections?.length) {
      for (const sec of role.sections) {
        const subHeaderPlusFirst = subsectionGap + lineHeight() + 2 + bulletHeight(sec.highlights[0]);
        if (isDetailed && doc.y + subHeaderPlusFirst > maxY()) {
          doc.addPage();
        } else {
          doc.y += subsectionGap;
        }
        tag('H4', () => {
          doc
            .font(B)
            .fontSize(BODY)
            .text(sec.title, left, doc.y, { width, continued: Boolean(sec.note), lineGap: gap });
          if (sec.note) {
            doc.font(I).fontSize(BODY).text(` (${sec.note})`, { lineGap: gap });
          }
        });
        doc.x = left;
        drawBullets(sec.highlights);
      }
    }
  });

  heading('Technical Skills', 52);
  data.skills.forEach((g, idx) => {
    if (idx && skillGap) doc.y += skillGap;
    tag('P', () => {
      doc.font(B).fontSize(BODY).text(`${g.label}: `, left, doc.y, { width, continued: true, lineGap: gap });
      doc.font(R).text(g.items.join(', '));
    });
  });

  if (data.sideProjects.length) {
    heading('Personal Projects', 48);
    data.sideProjects.forEach((p, idx) => {
      if (idx && projectGap) doc.y += projectGap;
      const para = doc.struct('P');
      root.add(para);
      para.add(() => {
        doc.font(B).fontSize(BODY).text(p.name, left, doc.y, { width, continued: true, lineGap: gap });
        if (p.link) doc.font(R).text(' (', { continued: true });
      });
      if (p.link) {
        const { link } = p;
        para.add(doc.struct('Link', {}, () => doc.text(link, { continued: true, link: `https://${link}` })));
      }
      para.add(() => doc.font(R).text(`${p.link ? ')' : ''} – ${p.detail}`, { link: null }));
      para.end();
    });
  }

  heading('Education', 20);
  dated('P', R, educationLine(), data.education.year);

  root.end();
  doc.end();
  await done;

  if (pages > maxPages || (isDetailed && pages !== 2)) {
    throw new Error(
      `resume (${variant}) rendered ${pages} page(s); expected ${maxPages}. Adjust text in src/data/resume.ts.`,
    );
  }

  return new Response(new Uint8Array(Buffer.concat(chunks)), {
    headers: { 'Content-Type': 'application/pdf' },
  });
}
