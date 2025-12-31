import Database from 'better-sqlite3';
import path from 'path';

export class LinkedInDatabase {
  private db: Database.Database;

  constructor(dbPath: string = 'linkedin_posts.db') {
    this.db = new Database(dbPath);
    this.initializeDatabase();
  }

  private initializeDatabase(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        post_id TEXT UNIQUE NOT NULL,
        author_name TEXT NOT NULL,
        author_title TEXT,
        author_profile_url TEXT,
        author_followers INTEGER DEFAULT 0,
        post_text TEXT,
        post_url TEXT,
        likes INTEGER DEFAULT 0,
        comments INTEGER DEFAULT 0,
        reposts INTEGER DEFAULT 0,
        timestamp TEXT,
        hashtags TEXT,
        scraped_at TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_author_name ON posts(author_name);
      CREATE INDEX IF NOT EXISTS idx_post_id ON posts(post_id);
      CREATE INDEX IF NOT EXISTS idx_scraped_at ON posts(scraped_at);
      CREATE INDEX IF NOT EXISTS idx_likes ON posts(likes);
    `);
  }

  insertPost(post: any): void {
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO posts (
        post_id, author_name, author_title, author_profile_url,
        author_followers, post_text, post_url, likes, comments,
        reposts, timestamp, hashtags, scraped_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      post.postId,
      post.authorName,
      post.authorTitle,
      post.authorProfileUrl,
      post.authorFollowers,
      post.postText,
      post.postUrl,
      post.likes,
      post.comments,
      post.reposts,
      post.timestamp,
      JSON.stringify(post.hashtags),
      post.scrapedAt
    );
  }

  getAllPosts(): any[] {
    const stmt = this.db.prepare('SELECT * FROM posts ORDER BY likes DESC');
    const posts = stmt.all();

    return posts.map(post => ({
      ...post,
      hashtags: JSON.parse(post.hashtags || '[]')
    }));
  }

  getPostCount(): number {
    const result = this.db.prepare('SELECT COUNT(*) as count FROM posts').get() as { count: number };
    return result.count;
  }

  getStats(): any {
    const stats = this.db.prepare(`
      SELECT
        COUNT(*) as total_posts,
        COUNT(DISTINCT author_name) as unique_authors,
        AVG(likes) as avg_likes,
        AVG(comments) as avg_comments,
        MAX(likes) as max_likes
      FROM posts
    `).get();

    return stats;
  }

  exportToJSON(filePath: string): void {
    const posts = this.getAllPosts();
    const fs = require('fs');
    fs.writeFileSync(filePath, JSON.stringify(posts, null, 2));
  }

  close(): void {
    this.db.close();
  }
}
