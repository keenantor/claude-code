# Quick Start Guide

Get started with the LinkedIn AI Content Scraper in 5 minutes!

## 1. Install Dependencies

```bash
npm install
```

## 2. Set Up Credentials

Create a `.env` file:

```bash
cp .env.example .env
```

Edit `.env` with your details:

```env
LINKEDIN_EMAIL=your-email@example.com
LINKEDIN_PASSWORD=your-password
MAX_POSTS=50
SEARCH_KEYWORDS=AI automation,AI consulting
HEADLESS=true
```

## 3. Run the Scraper

```bash
npm run dev
```

That's it! The scraper will:
- Login to LinkedIn
- Search for posts matching your keywords
- Save to `linkedin_posts.db`
- Export to `linkedin_posts.json`
- Generate `scrape_summary.json`

## 4. View Your Data

```bash
# View all stats
npm run view

# View top posts only
npm run view:posts

# View author statistics
npm run view:authors

# View hashtag trends
npm run view:hashtags
```

## Example Output

```
🤖 LinkedIn AI Content Scraper

==================================================
📋 Configuration loaded:
   Max posts: 50
   Keywords: AI automation, AI consulting
   Headless: true

✅ Database initialized

🔐 Logging into LinkedIn...
✅ Successfully logged in!

🔍 Searching for posts with keyword: "AI automation"
📝 Extracted post 1: John Doe - 234 likes
📝 Extracted post 2: Jane Smith - 189 likes
...

💾 Saving posts to database...
✅ Saved 50 posts to database

📊 Database Statistics:
   Total posts: 50
   Unique authors: 35
   Average likes: 156
   Average comments: 23
   Max likes: 1500

✅ Exported all posts to: linkedin_posts.json
✅ Created summary report: scrape_summary.json

🎉 Scraping completed successfully!
```

## Common Issues

### "Login failed"
- Check your credentials in `.env`
- Try with `HEADLESS=false` to see the browser
- LinkedIn may require manual verification

### "No posts found"
- Verify your keywords are correct
- Check if you're logged in properly
- Try different search terms

### Database locked
```bash
rm linkedin_posts.db
# Run scraper again
```

## Next Steps

- Analyze your data in `linkedin_posts.json`
- Query the SQLite database
- Customize search keywords
- Schedule automated scraping (use cron jobs)

## Need Help?

Check the full [README.md](README.md) for detailed documentation.
