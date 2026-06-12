'use client';
export const CONVO_AGENT_ID = process.env.NEXT_PUBLIC_CONVO_AGENT_ID;
export const CONVO_API_KEY = process.env.NEXT_PUBLIC_CONVO_API_KEY;
export const HEYGEN_API_KEY = process.env.NEXT_PUBLIC_HEYGEN_API_KEY;
export const HEYGEN_URL = process.env.NEXT_PUBLIC_HEYGEN_URL;

export const HEYGEN_KNOWLEDGE_ID = process.env.NEXT_PUBLIC_HEYGEN_KNOWLEDGE_ID;
export const HEYGEN_AVATAR_ID = process.env.NEXT_PUBLIC_HEYGEN_AVATAR_ID;

export const OPEN_AI_KEY = process.env.NEXT_PUBLIC_OPENAI_API_KEY;

export const API_SERVICE_URL = process.env.NEXT_PUBLIC_API_SERVICE_URL;

export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

export const APP_ENV = process.env.NEXT_PUBLIC_APP_ENV || 'development';

export const unAuthorizedEvent = 'unAuthorizedEvent';

const DEFAULT_MAX_UPLOAD_SIZE = 50 * 1024 * 1024;
const parsedMaxUploadSize = Number(process.env.NEXT_PUBLIC_MAX_UPLOAD_SIZE);
export const MAX_UPLOAD_SIZE = Number.isFinite(parsedMaxUploadSize) && parsedMaxUploadSize > 0 ? parsedMaxUploadSize : DEFAULT_MAX_UPLOAD_SIZE;
