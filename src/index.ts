import { LinkedInScraper } from './scraper/linkedin-scraper';
import { LinkedInDatabase } from './database/schema';
import { loadConfig } from './config/config';
import * as fs from 'fs';
import * as path from 'path';

async function main() {
  console.log('🤖 LinkedIn AI Content Scraper\n');
  console.log('=' .repeat(50));

  let scraper: LinkedInScraper | null = null;
  let db: LinkedInDatabase | null = null;

  try {
    // Load configuration
    const config = loadConfig();
    console.log(`📋 Configuration loaded:`);
    console.log(`   Max posts: ${config.maxPosts}`);
    console.log(`   Keywords: ${config.keywords.join(', ')}`);
    console.log(`   Headless: ${config.headless}\n`);

    // Initialize database
    db = new LinkedInDatabase('linkedin_posts.db');
    console.log('✅ Database initialized\n');

    // Initialize scraper
    scraper = new LinkedInScraper(config);
    await scraper.initialize();

    // Login to LinkedIn
    await scraper.login();

    // Scrape posts
    console.log('\n' + '='.repeat(50));
    console.log('Starting scraping process...\n');
    const posts = await scraper.scrapeAll();

    // Save to database
    console.log('\n' + '='.repeat(50));
    console.log('💾 Saving posts to database...\n');
    let savedCount = 0;

    for (const post of posts) {
      try {
        db.insertPost(post);
        savedCount++;
      } catch (error) {
        console.error(`Error saving post ${post.postId}:`, error);
      }
    }

    console.log(`✅ Saved ${savedCount} posts to database`);

    // Get and display stats
    const stats = db.getStats();
    console.log('\n' + '='.repeat(50));
    console.log('📊 Database Statistics:');
    console.log(`   Total posts: ${stats.total_posts}`);
    console.log(`   Unique authors: ${stats.unique_authors}`);
    console.log(`   Average likes: ${Math.round(stats.avg_likes)}`);
    console.log(`   Average comments: ${Math.round(stats.avg_comments)}`);
    console.log(`   Max likes: ${stats.max_likes}`);

    // Export to JSON
    const jsonPath = path.join(process.cwd(), 'linkedin_posts.json');
    db.exportToJSON(jsonPath);
    console.log(`\n✅ Exported all posts to: ${jsonPath}`);

    // Create summary file with top posts
    const allPosts = db.getAllPosts();
    const topPosts = allPosts.slice(0, 20);

    const summary = {
      scrapeDate: new Date().toISOString(),
      totalPosts: allPosts.length,
      stats,
      topPosts: topPosts.map(post => ({
        author: post.author_name,
        title: post.author_title,
        likes: post.likes,
        comments: post.comments,
        excerpt: post.post_text?.substring(0, 150) + '...',
        url: post.post_url
      }))
    };

    const summaryPath = path.join(process.cwd(), 'scrape_summary.json');
    fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2));
    console.log(`✅ Created summary report: ${summaryPath}`);

    console.log('\n' + '='.repeat(50));
    console.log('🎉 Scraping completed successfully!\n');

  } catch (error) {
    console.error('\n❌ Error during scraping:', error);
    process.exit(1);
  } finally {
    // Cleanup
    if (scraper) {
      await scraper.close();
    }
    if (db) {
      db.close();
    }
  }
}

// Run the scraper
main().catch(console.error);
