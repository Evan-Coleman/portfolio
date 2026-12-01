import type { APIRoute } from 'astro';
import { renderResumeTxt } from '../../lib/resume-txt';

export const GET: APIRoute = () => renderResumeTxt('detailed');
