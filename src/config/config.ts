import * as dotenv from 'dotenv';
import { ScraperConfig } from '../types';

dotenv.config();

export function loadConfig(): ScraperConfig {
  const email = process.env.LINKEDIN_EMAIL;
  const password = process.env.LINKEDIN_PASSWORD;

  if (!email || !password) {
    throw new Error(
      '❌ LinkedIn credentials not found! Please set LINKEDIN_EMAIL and LINKEDIN_PASSWORD in .env file'
    );
  }

  const maxPosts = parseInt(process.env.MAX_POSTS || '100', 10);
  const keywordsString = process.env.SEARCH_KEYWORDS || 'AI automation,AI consulting';
  const keywords = keywordsString.split(',').map(k => k.trim());
  const headless = process.env.HEADLESS !== 'false';

  return {
    email,
    password,
    maxPosts,
    keywords,
    headless
  };
}
