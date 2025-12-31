export interface LinkedInPost {
  id?: number;
  postId: string;
  authorName: string;
  authorTitle: string;
  authorProfileUrl: string;
  authorFollowers: number;
  postText: string;
  postUrl: string;
  likes: number;
  comments: number;
  reposts: number;
  timestamp: string;
  hashtags: string[];
  scrapedAt: string;
}

export interface ScraperConfig {
  email: string;
  password: string;
  maxPosts: number;
  keywords: string[];
  headless: boolean;
}

export interface DatabaseStats {
  totalPosts: number;
  uniqueAuthors: number;
  avgLikes: number;
  avgComments: number;
  topHashtags: { hashtag: string; count: number }[];
}
