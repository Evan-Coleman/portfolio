import type { APIRoute } from 'astro';
import { renderResumeDocx } from '../../lib/resume-docx';

export const GET: APIRoute = () => renderResumeDocx('detailed');
