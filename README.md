# LinkedIn AI Content Scraper

A powerful tool to scrape LinkedIn posts from the AI consulting and automation space, storing them in a database with full metrics tracking.

## ⚠️ Important Legal Notice

**This tool is for educational purposes only.** Web scraping may violate LinkedIn's Terms of Service. Use at your own risk. For production use, consider:
- LinkedIn's official API
- Proper authorization and rate limiting
- Compliance with data protection regulations (GDPR, CCPA, etc.)

## Features

- 🔍 Search and scrape LinkedIn posts by keywords
- 📊 Track engagement metrics (likes, comments, reposts, views)
- 👥 Capture author information and follower counts
- 💾 SQLite database storage
- 📄 JSON export functionality
- 📈 Statistical analysis of scraped posts
- 🎯 Focus on AI consulting and automation content

## Installation

### Prerequisites

- Node.js 18+ installed
- A LinkedIn account
- npm or yarn

### Setup

1. Clone this repository:
```bash
git clone <your-repo-url>
cd linkedin-ai-scraper
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file from the example:
```bash
cp .env.example .env
```

4. Edit `.env` and add your LinkedIn credentials:
```env
LINKEDIN_EMAIL=your-email@example.com
LINKEDIN_PASSWORD=your-password
MAX_POSTS=100
SEARCH_KEYWORDS=AI automation,AI consulting,AI business,automation agency
HEADLESS=true
```

## Usage

### Run the Scraper

```bash
# Development mode (with TypeScript)
npm run dev

# Production mode (compile first)
npm run build
npm start

# Or use the shortcut
npm run scrape
```

### Configuration Options

Edit your `.env` file to customize:

- `LINKEDIN_EMAIL` - Your LinkedIn login email (required)
- `LINKEDIN_PASSWORD` - Your LinkedIn password (required)
- `MAX_POSTS` - Maximum posts to scrape per keyword (default: 100)
- `SEARCH_KEYWORDS` - Comma-separated keywords to search for
- `HEADLESS` - Run browser in headless mode (true/false)

### Example Keywords

```env
SEARCH_KEYWORDS=AI automation,AI consulting,artificial intelligence business,automation agency,AI agency,machine learning consulting,AI implementation,business automation
```

## Output

The scraper generates three files:

### 1. `linkedin_posts.db`
SQLite database containing all scraped posts with the following schema:

```sql
posts (
  id, post_id, author_name, author_title, author_profile_url,
  author_followers, post_text, post_url, likes, comments,
  reposts, timestamp, hashtags, scraped_at, created_at
)
```

### 2. `linkedin_posts.json`
Complete JSON export of all posts:

```json
[
  {
    "id": 1,
    "post_id": "7123456789",
    "author_name": "John Doe",
    "author_title": "AI Consultant | Helping businesses automate",
    "author_profile_url": "https://linkedin.com/in/johndoe",
    "author_followers": 5000,
    "post_text": "Just helped a client save 20 hours/week with AI automation...",
    "post_url": "https://linkedin.com/feed/update/...",
    "likes": 234,
    "comments": 45,
    "reposts": 12,
    "timestamp": "2024-01-15T10:30:00Z",
    "hashtags": ["#AIAutomation", "#BusinessGrowth"],
    "scraped_at": "2024-01-20T15:00:00Z"
  }
]
```

### 3. `scrape_summary.json`
Summary report with statistics and top 20 posts:

```json
{
  "scrapeDate": "2024-01-20T15:00:00Z",
  "totalPosts": 150,
  "stats": {
    "total_posts": 150,
    "unique_authors": 89,
    "avg_likes": 156,
    "avg_comments": 23,
    "max_likes": 1500
  },
  "topPosts": [...]
}
```

## Viewing Results

### Query the Database

You can use any SQLite viewer or run queries directly:

```bash
sqlite3 linkedin_posts.db

# Example queries:
SELECT author_name, COUNT(*) as post_count
FROM posts
GROUP BY author_name
ORDER BY post_count DESC
LIMIT 10;

SELECT * FROM posts
ORDER BY likes DESC
LIMIT 20;
```

### Analyze JSON Data

```javascript
const posts = require('./linkedin_posts.json');

// Top posts by engagement
const topPosts = posts
  .sort((a, b) => b.likes - a.likes)
  .slice(0, 10);

// Most active authors
const authorStats = posts.reduce((acc, post) => {
  acc[post.author_name] = (acc[post.author_name] || 0) + 1;
  return acc;
}, {});
```

## Data Schema

### Post Object

| Field | Type | Description |
|-------|------|-------------|
| `id` | Integer | Auto-incrementing primary key |
| `post_id` | String | Unique LinkedIn post identifier |
| `author_name` | String | Author's display name |
| `author_title` | String | Author's headline/title |
| `author_profile_url` | String | Author's LinkedIn profile URL |
| `author_followers` | Integer | Author's follower count |
| `post_text` | String | Full post content |
| `post_url` | String | Direct link to the post |
| `likes` | Integer | Number of reactions/likes |
| `comments` | Integer | Number of comments |
| `reposts` | Integer | Number of shares/reposts |
| `timestamp` | String | When the post was created |
| `hashtags` | Array | List of hashtags used |
| `scraped_at` | String | When the post was scraped |

## Troubleshooting

### Login Issues

If you encounter login problems:

1. **Security Checkpoint**: LinkedIn may require verification
   - Try with `HEADLESS=false` to see the browser
   - Complete the verification manually
   - Consider using a dedicated account for scraping

2. **Two-Factor Authentication**: Disable 2FA temporarily or use an account without it

3. **Rate Limiting**: LinkedIn may block excessive requests
   - Reduce `MAX_POSTS`
   - Add delays between searches
   - Use residential proxies

### No Posts Found

- Verify your search keywords are relevant
- Check if you're logged in properly
- Try with `HEADLESS=false` to see what's happening
- LinkedIn's HTML structure may have changed (update selectors)

### Database Issues

```bash
# Reset the database
rm linkedin_posts.db

# Check database integrity
sqlite3 linkedin_posts.db "PRAGMA integrity_check;"
```

## Advanced Usage

### Custom Search

Modify `src/index.ts` to implement custom search logic:

```typescript
// Search by specific hashtags
const posts = await scraper.searchPosts('#AIAutomation');

// Search by author
const posts = await scraper.searchByAuthor('username');
```

### Data Analysis

Create custom scripts to analyze the data:

```typescript
import { LinkedInDatabase } from './src/database/schema';

const db = new LinkedInDatabase();
const posts = db.getAllPosts();

// Analyze posting times
// Find trending hashtags
// Identify top performers
// etc.
```

## Project Structure

```
linkedin-ai-scraper/
├── src/
│   ├── config/
│   │   └── config.ts          # Configuration loader
│   ├── database/
│   │   └── schema.ts          # Database operations
│   ├── scraper/
│   │   └── linkedin-scraper.ts # Core scraping logic
│   ├── types/
│   │   └── index.ts           # TypeScript interfaces
│   └── index.ts               # Main entry point
├── .env.example               # Environment template
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - See LICENSE file for details

## Disclaimer

This tool is provided as-is for educational purposes. The authors are not responsible for any misuse or violations of LinkedIn's Terms of Service. Always respect website terms of service, rate limits, and data protection regulations.

## Support

For issues and questions:
- Open an issue on GitHub
- Check existing issues for solutions
- Review LinkedIn's API documentation for official alternatives

---

**Built with:** TypeScript, Puppeteer, SQLite, Node.js
