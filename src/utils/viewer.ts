import { LinkedInDatabase } from '../database/schema';

/**
 * Utility script to view and analyze scraped LinkedIn posts
 */

function displayTopPosts(limit: number = 10): void {
  const db = new LinkedInDatabase();
  const posts = db.getAllPosts();

  console.log(`\n🏆 Top ${limit} Posts by Engagement\n`);
  console.log('='.repeat(80));

  posts
    .sort((a, b) => (b.likes + b.comments * 2) - (a.likes + a.comments * 2))
    .slice(0, limit)
    .forEach((post, index) => {
      console.log(`\n${index + 1}. ${post.author_name}`);
      console.log(`   ${post.author_title}`);
      console.log(`   💬 ${post.comments} comments | ❤️ ${post.likes} likes | 🔄 ${post.reposts} reposts`);
      console.log(`   📝 ${post.post_text?.substring(0, 100)}...`);
      console.log(`   🔗 ${post.post_url}`);
    });

  db.close();
}

function displayAuthorStats(): void {
  const db = new LinkedInDatabase();
  const posts = db.getAllPosts();

  const authorStats: { [key: string]: { count: number; totalLikes: number; totalComments: number } } = {};

  posts.forEach(post => {
    if (!authorStats[post.author_name]) {
      authorStats[post.author_name] = { count: 0, totalLikes: 0, totalComments: 0 };
    }
    authorStats[post.author_name].count++;
    authorStats[post.author_name].totalLikes += post.likes;
    authorStats[post.author_name].totalComments += post.comments;
  });

  const topAuthors = Object.entries(authorStats)
    .map(([name, stats]) => ({
      name,
      ...stats,
      avgLikes: Math.round(stats.totalLikes / stats.count),
      avgComments: Math.round(stats.totalComments / stats.count)
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  console.log('\n👥 Top 10 Most Active Authors\n');
  console.log('='.repeat(80));

  topAuthors.forEach((author, index) => {
    console.log(`\n${index + 1}. ${author.name}`);
    console.log(`   Posts: ${author.count} | Avg Likes: ${author.avgLikes} | Avg Comments: ${author.avgComments}`);
  });

  db.close();
}

function displayHashtagStats(): void {
  const db = new LinkedInDatabase();
  const posts = db.getAllPosts();

  const hashtagCount: { [key: string]: number } = {};

  posts.forEach(post => {
    post.hashtags.forEach((tag: string) => {
      hashtagCount[tag] = (hashtagCount[tag] || 0) + 1;
    });
  });

  const topHashtags = Object.entries(hashtagCount)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 20);

  console.log('\n🏷️  Top 20 Hashtags\n');
  console.log('='.repeat(80));

  topHashtags.forEach((item, index) => {
    console.log(`${index + 1}. ${item.tag} - ${item.count} posts`);
  });

  db.close();
}

// Main execution
if (require.main === module) {
  const args = process.argv.slice(2);
  const command = args[0] || 'all';

  switch (command) {
    case 'posts':
      displayTopPosts(parseInt(args[1]) || 10);
      break;
    case 'authors':
      displayAuthorStats();
      break;
    case 'hashtags':
      displayHashtagStats();
      break;
    case 'all':
    default:
      displayTopPosts(10);
      displayAuthorStats();
      displayHashtagStats();
      break;
  }
}

export { displayTopPosts, displayAuthorStats, displayHashtagStats };
