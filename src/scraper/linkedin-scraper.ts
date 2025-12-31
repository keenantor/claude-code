import puppeteer, { Browser, Page } from 'puppeteer';
import { LinkedInPost, ScraperConfig } from '../types';

export class LinkedInScraper {
  private browser: Browser | null = null;
  private page: Page | null = null;
  private config: ScraperConfig;

  constructor(config: ScraperConfig) {
    this.config = config;
  }

  async initialize(): Promise<void> {
    console.log('🚀 Launching browser...');
    this.browser = await puppeteer.launch({
      headless: this.config.headless,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu',
        '--window-size=1920x1080'
      ]
    });

    this.page = await this.browser.newPage();
    await this.page.setViewport({ width: 1920, height: 1080 });
    await this.page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );
  }

  async login(): Promise<void> {
    if (!this.page) throw new Error('Browser not initialized');

    console.log('🔐 Logging into LinkedIn...');
    await this.page.goto('https://www.linkedin.com/login', { waitUntil: 'networkidle2' });

    await this.page.type('#username', this.config.email, { delay: 100 });
    await this.page.type('#password', this.config.password, { delay: 100 });

    await Promise.all([
      this.page.click('button[type="submit"]'),
      this.page.waitForNavigation({ waitUntil: 'networkidle2' })
    ]);

    // Check if login was successful
    const currentUrl = this.page.url();
    if (currentUrl.includes('checkpoint') || currentUrl.includes('challenge')) {
      throw new Error('❌ Login failed: Security checkpoint detected. Please login manually or use a different account.');
    }

    console.log('✅ Successfully logged in!');
    await this.page.waitForTimeout(2000);
  }

  async searchPosts(keyword: string): Promise<LinkedInPost[]> {
    if (!this.page) throw new Error('Browser not initialized');

    console.log(`🔍 Searching for posts with keyword: "${keyword}"`);
    const encodedKeyword = encodeURIComponent(keyword);
    const searchUrl = `https://www.linkedin.com/search/results/content/?keywords=${encodedKeyword}&sortBy=%22date_posted%22`;

    await this.page.goto(searchUrl, { waitUntil: 'networkidle2', timeout: 30000 });
    await this.page.waitForTimeout(3000);

    const posts: LinkedInPost[] = [];
    let scrollAttempts = 0;
    const maxScrolls = 10;

    while (posts.length < this.config.maxPosts && scrollAttempts < maxScrolls) {
      await this.scrollPage();
      await this.page.waitForTimeout(2000);

      const extractedPosts = await this.extractPostsFromPage();

      for (const post of extractedPosts) {
        if (!posts.find(p => p.postId === post.postId)) {
          posts.push(post);
          console.log(`📝 Extracted post ${posts.length}: ${post.authorName} - ${post.likes} likes`);
        }
      }

      scrollAttempts++;

      if (extractedPosts.length === 0) {
        console.log('⚠️ No more posts found, stopping scroll...');
        break;
      }
    }

    console.log(`✅ Found ${posts.length} posts for keyword: "${keyword}"`);
    return posts;
  }

  private async scrollPage(): Promise<void> {
    if (!this.page) return;

    await this.page.evaluate(() => {
      window.scrollBy(0, window.innerHeight);
    });
  }

  private async extractPostsFromPage(): Promise<LinkedInPost[]> {
    if (!this.page) return [];

    const posts = await this.page.evaluate(() => {
      const postElements = document.querySelectorAll('.feed-shared-update-v2');
      const extractedPosts: any[] = [];

      postElements.forEach((postEl) => {
        try {
          // Extract post ID from data attribute or URL
          const postLink = postEl.querySelector('a[href*="/feed/update/"]') as HTMLAnchorElement;
          const postUrl = postLink?.href || '';
          const postId = postUrl.match(/urn:li:activity:(\d+)/)?.[1] ||
                        postUrl.match(/feed\/update\/(.*?)\//)?.[1] ||
                        `post-${Date.now()}-${Math.random()}`;

          // Author information
          const authorNameEl = postEl.querySelector('.update-components-actor__name span span') as HTMLElement;
          const authorName = authorNameEl?.innerText?.trim() || 'Unknown';

          const authorTitleEl = postEl.querySelector('.update-components-actor__description') as HTMLElement;
          const authorTitle = authorTitleEl?.innerText?.trim() || '';

          const authorLinkEl = postEl.querySelector('a[href*="/in/"]') as HTMLAnchorElement;
          const authorProfileUrl = authorLinkEl?.href || '';

          // Post text
          const postTextEl = postEl.querySelector('.feed-shared-update-v2__description') as HTMLElement;
          let postText = postTextEl?.innerText?.trim() || '';

          // Sometimes the text is in a different selector
          if (!postText) {
            const altTextEl = postEl.querySelector('.feed-shared-text__text-view') as HTMLElement;
            postText = altTextEl?.innerText?.trim() || '';
          }

          // Extract hashtags
          const hashtagEls = postEl.querySelectorAll('a[href*="/feed/hashtag/"]');
          const hashtags: string[] = [];
          hashtagEls.forEach(tag => {
            const hashtagText = (tag as HTMLElement).innerText?.trim();
            if (hashtagText) hashtags.push(hashtagText);
          });

          // Engagement metrics
          const socialCountsEl = postEl.querySelector('.social-details-social-counts');

          // Likes/Reactions
          const likesEl = socialCountsEl?.querySelector('.social-details-social-counts__reactions-count') as HTMLElement;
          const likesText = likesEl?.innerText?.trim() || '0';
          const likes = this.parseEngagementCount(likesText);

          // Comments
          const commentsEl = socialCountsEl?.querySelector('button[aria-label*="comment"]') as HTMLElement;
          const commentsText = commentsEl?.innerText?.trim() || '0';
          const comments = this.parseEngagementCount(commentsText);

          // Reposts (shares)
          const repostsEl = socialCountsEl?.querySelector('button[aria-label*="repost"]') as HTMLElement;
          const repostsText = repostsEl?.innerText?.trim() || '0';
          const reposts = this.parseEngagementCount(repostsText);

          // Timestamp
          const timestampEl = postEl.querySelector('.update-components-actor__sub-description time') as HTMLElement;
          const timestamp = timestampEl?.getAttribute('datetime') || new Date().toISOString();

          extractedPosts.push({
            postId,
            authorName,
            authorTitle,
            authorProfileUrl,
            authorFollowers: 0, // Will be extracted separately if needed
            postText,
            postUrl,
            likes,
            comments,
            reposts,
            timestamp,
            hashtags,
            scrapedAt: new Date().toISOString()
          });
        } catch (error) {
          console.error('Error extracting post:', error);
        }
      });

      return extractedPosts;
    });

    // Helper function injected into page context
    await this.page.evaluate(() => {
      (window as any).parseEngagementCount = function(text: string): number {
        if (!text) return 0;
        text = text.replace(/,/g, '').toLowerCase();
        if (text.includes('k')) {
          return Math.round(parseFloat(text) * 1000);
        } else if (text.includes('m')) {
          return Math.round(parseFloat(text) * 1000000);
        }
        return parseInt(text) || 0;
      };
    });

    return posts;
  }

  async scrapeAll(): Promise<LinkedInPost[]> {
    const allPosts: LinkedInPost[] = [];

    for (const keyword of this.config.keywords) {
      try {
        const posts = await this.searchPosts(keyword);
        allPosts.push(...posts);
        await this.page?.waitForTimeout(3000); // Rate limiting
      } catch (error) {
        console.error(`❌ Error scraping keyword "${keyword}":`, error);
      }
    }

    // Remove duplicates based on postId
    const uniquePosts = Array.from(
      new Map(allPosts.map(post => [post.postId, post])).values()
    );

    console.log(`\n✅ Total unique posts scraped: ${uniquePosts.length}`);
    return uniquePosts;
  }

  async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      console.log('🔒 Browser closed');
    }
  }
}
