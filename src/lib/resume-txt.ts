import { resumes, type ResumeVariant } from '../data/resume';
import {
  ascii,
  authorizationParts,
  contactParts,
  dateRange,
  docAuthor,
  educationLine,
  roleDetail,
  sectionHeadingText,
} from './resume-export';

// The copy for pasting into application forms: ASCII only, nothing centered, one fact per line
// in the header and in each role's heading, and hard-wrapped so it reads the same in any text box.
const COLS = 80;

function wrap(text: string, first = '', rest = first): string[] {
  const lines: string[] = [];
  let line = first;
  let empty = true;
  for (const word of ascii(text).split(/\s+/)) {
    if (!empty && line.length + 1 + word.length > COLS) {
      lines.push(line);
      line = rest + word;
    } else {
      line += (empty ? '' : ' ') + word;
    }
    empty = false;
  }
  lines.push(line);
  return lines;
}

export function renderResumeTxt(variant: ResumeVariant): Response {
  const data = resumes[variant];
  const out: string[] = [];
  out.push(...wrap(docAuthor), ...wrap(data.headline));
  for (const part of contactParts()) out.push(...wrap(part.text));
  for (const part of authorizationParts) out.push(...wrap(part));
  out.push('');

  out.push('SUMMARY', ...wrap(data.summary), '');

  out.push('EXPERIENCE');
  for (const role of data.roles) {
    out.push('', ...wrap(role.title), ...wrap(roleDetail(role)), dateRange(role));
    for (const h of role.highlights) out.push(...wrap(h, '- ', '  '));
    if (role.sections?.length) {
      for (const sec of role.sections) {
        out.push('', ...wrap(sectionHeadingText(sec)));
        for (const h of sec.highlights) out.push(...wrap(h, '- ', '  '));
      }
    }
  }
  out.push('');

  out.push('TECHNICAL SKILLS');
  for (const g of data.skills) out.push(...wrap(`${g.label}: ${g.items.join(', ')}`, '', '  '));
  out.push('');

  if (data.sideProjects.length) {
    out.push('PERSONAL PROJECTS');
    for (const p of data.sideProjects) {
      out.push(...wrap(`${p.name}${p.link ? ` (${p.link})` : ''} - ${p.detail}`, '', '  '));
    }
    out.push('');
  }

  out.push('EDUCATION', ...wrap(`${educationLine()}, ${data.education.year}`, '', '  '), '');

  return new Response(out.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
