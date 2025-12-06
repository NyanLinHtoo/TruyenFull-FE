import  type { BaseEntity } from './common';

// Novel/Story related types
export interface Genre {
  id: string;
  name: string;
  description?: string;
  slug?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  slug: string;
}

export interface Author extends BaseEntity {
  name: string;
  bio?: string;
  avatar?: string;
  slug: string;
}

export interface Chapter {
  id: number;
  story_id: number;
  title: string;
  content: string;
  number: number;
  views: number;
  created_at: string;
  updated_at: string;
}

export interface Story {
  id: number;
  title: string;
  author: string;
  description: string;
  cover_image: string;
  status: 'ongoing' | 'completed' | 'hiatus';
  views: number;
  likes: number;
  created_at: string;
  updated_at: string;
  genres?: Genre[];
  categories?: Category[];
  chapters?: Chapter[];
  slug?: string;
}


  export interface StoryResponseListing {
    id: number;
    title: string;
    author: string;
    description: string;
    cover_image: string;
    status: 'ongoing' | 'completed' | 'hiatus';
    views: number;
    likes: number;
    created_at: string;
    updated_at: string;
    latest_chapter?: {
      id: number;
      story_id: number;
      title: string;
      number: number;
    };
    genres?: Genre[];
    category?: Category;
    total_chapters: number;
    is_new: boolean;
    is_complete: boolean;
    is_hot: boolean;
    slug?: string;
  }

  // export interface Comment {
  //   id: number;
  //   story_id: number;
  //   chapter_id?: number;
  //   user_id: number;
  //   content: string;
  //   // likes: number;
  //   created_at: string;
  //   updated_at: string;
  //   userInfo: {
  //     id: number;
  //     username: string;
  //     full_name?: string;
  //     avatar?: string;
  //     slug: string;
  //   }
  // }

  export interface CommentResponseListing {
    id: number;
    story_id: number;
    chapter_id?: number;
    user_id: number;
    content: string;
    // likes: number;
    created_at: string;
    updated_at: string;
    userInfo: {
      id: number;
      username: string;
      full_name?: string;
      avatar?: string;
      slug: string;
    }
  }

export interface ChapterDetailResponse{
  id: number;
  story_id: number;
  title: string;
  number: number;
  content: string;
  views: number;
  created_at: string;
  updated_at: string;
  previous_chapter?: {
    id: number;
    title: string;
    number: number;
  };
  next_chapter?: {
    id: number;
    title: string;
    number: number;
  };
}

export interface ChapterNavigationInfo {
  id: number;
  title: string;
  number: number;
}

export interface SearchResult {
  id: number;
  title: string;
}

// Search and filter types
export interface StorySearchParams {
  category_id?: number;
  genre_id?: number;
  is_hot?: boolean;
  is_new?: boolean;
  is_complete?: boolean;
  has_cover?: boolean;
  min_chapter?: number;
  page?: number;
  limit?: number;
}

export interface HotStoryParams {
  period?: 'today' | 'week' | 'month' | 'year' | 'all-time';
  category_id?: number;
  genre_id?: number;
  page?: number;
  limit?: number;
}

export interface CommentBody {
  user_id?: number;
  story_id?: number;
  chapter_id?: number;
  content?: string;
}
export interface HotStoryResponse {
  id: number;
  title: string;
  author: string;
  description: string;
  cover_image: string;
  status: string;
  views: number;
  likes: number;
  ratings: number;
  average_rating: number;
  shares: number;
  is_warning: boolean;
  created_at: string;
  updated_at: string;
}

// Search story with latest chapter types
export interface StoryWithLatestChapter {
  id: number;
  title: string;
  author: string;
  description: string;
  cover_image: string;
  status: string;
  views: number;
  likes: number;
  created_at: string;
  updated_at: string;
  latest_chapter?: Chapter | null;
}