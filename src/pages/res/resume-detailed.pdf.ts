import type { APIRoute } from 'astro';
import { renderResumePdf } from '../../lib/resume-pdf';

export const GET: APIRoute = () => renderResumePdf('detailed');
