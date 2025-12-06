# API Client Documentation

This document explains how to use the API client in your Novel Reader application.

## 📁 Project Structure

```
src/
├── api/
│   ├── index.ts              # Main API exports
│   ├── apiClient.ts          # Core API client with interceptors
│   └── endpoints/
│       ├── stories.ts        # Story-related API calls
│       ├── chapters.ts       # Chapter-related API calls
│       ├── genres.ts         # Genre & Category API calls
│       └── comics.ts         # Comic-related API calls
├── types/api/
│   ├── index.ts              # Type exports
│   ├── common.ts             # Common API types
│   └── novel.ts              # Novel-specific types
├── hooks/
│   └── useApi.ts             # React hooks for API calls
├── utils/
│   └── api.ts                # API utilities and helpers
└── examples/
    └── ApiUsageExamples.tsx  # Usage examples
```

## 🚀 Quick Start

### 1. Environment Setup

Create a `.env` file in your project root:

```env
VITE_API_BASE_URL=https://localhost:10271
VITE_APP_NAME=Novel Reader
VITE_MAX_FILE_SIZE_MB=10
```

### 2. Basic Usage

```tsx
import { storyApi, useApi } from '../api';

// In your component
const { data: stories, loading, error } = useApi(
  storyApi.getStories,
  true // execute on mount
);
```

## 📚 API Endpoints

### Stories API (`storyApi`)

```tsx
// Get all stories with pagination
const stories = await storyApi.getStories({ page: 1, pageSize: 20 });

// Get single story
const story = await storyApi.getStoryById('story-id');

// Search stories
const results = await storyApi.searchStories('fantasy', { 
  genres: ['fantasy', 'adventure'] 
});

// Create new story
const newStory = await storyApi.createStory({
  title: 'My Story',
  description: 'A great story',
  genreIds: ['genre1', 'genre2']
});
```

### Chapters API (`chapterApi`)

```tsx
// Get chapters for a story
const chapters = await chapterApi.getChaptersByStory('story-id');

// Get single chapter
const chapter = await chapterApi.getChapterById('chapter-id');

// Create new chapter
const newChapter = await chapterApi.createChapter({
  title: 'Chapter 1',
  content: 'Chapter content...',
  storyId: 'story-id',
  chapterNumber: 1
});
```

### Genres & Categories API

```tsx
// Get all genres
const genres = await genreApi.getGenres();

// Get all categories
const categories = await categoryApi.getCategories();
```

### Comics API (`comicApi`)

```tsx
// Get all comics
const comics = await comicApi.getComics();

// Search comics
const results = await comicApi.searchComics('superhero');
```

## 🎣 React Hooks

### Basic API Hook

```tsx
import { useApi } from '../hooks/useApi';
import { storyApi } from '../api';

const MyComponent = () => {
  const { data, loading, error, refresh } = useApi(
    storyApi.getStories,
    true // execute on mount
  );

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {data?.map(story => (
        <div key={story.id}>{story.title}</div>
      ))}
      <button onClick={refresh}>Refresh</button>
    </div>
  );
};
```

### Paginated API Hook

```tsx
import { usePaginatedApi } from '../hooks/useApi';

const StoriesList = () => {
  const {
    data: stories,
    loading,
    error,
    page,
    totalPages,
    nextPage,
    prevPage,
    hasNextPage,
    hasPrevPage
  } = usePaginatedApi(storyApi.getStories, 20, true);

  return (
    <div>
      {stories.map(story => <div key={story.id}>{story.title}</div>)}
      
      <div>
        <button onClick={prevPage} disabled={!hasPrevPage}>
          Previous
        </button>
        <span>Page {page} of {totalPages}</span>
        <button onClick={nextPage} disabled={!hasNextPage}>
          Next
        </button>
      </div>
    </div>
  );
};
```

### Search Hook with Debouncing

```tsx
import { useSearchApi } from '../hooks/useApi';

const SearchComponent = () => {
  const { data, loading, query, setQuery } = useSearchApi(
    storyApi.searchStories,
    500, // 500ms debounce
    3    // minimum 3 characters
  );

  return (
    <div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search stories..."
      />
      
      {loading && <div>Searching...</div>}
      {data.map(story => (
        <div key={story.id}>{story.title}</div>
      ))}
    </div>
  );
};
```

## 📤 File Upload

```tsx
import { storyApi } from '../api';

const uploadCover = async (storyId: string, file: File) => {
  try {
    const result = await storyApi.uploadCoverImage(
      storyId,
      file,
      (progress) => console.log(`Upload: ${progress}%`)
    );
    console.log('Upload successful:', result);
  } catch (error) {
    console.error('Upload failed:', error);
  }
};
```

## 🔐 Authentication

The API client automatically handles authentication tokens:

```tsx
import { apiClient } from '../api';

// Set token (usually after login)
apiClient.setAuthToken('your-jwt-token');

// Clear token (usually after logout)
apiClient.clearAuthToken();
```

## 🛠️ Error Handling

```tsx
import { handleApiError, showErrorMessage } from '../utils/api';

try {
  const story = await storyApi.getStoryById('invalid-id');
} catch (error) {
  // Get user-friendly error message
  const message = handleApiError(error);
  
  // Or show error with toast (implement your toast system)
  showErrorMessage(error);
}
```

## 🎯 Best Practices

### 1. Use Hooks for Components
```tsx
// ✅ Good - Use hooks in components
const { data, loading, error } = useApi(storyApi.getStories, true);

// ❌ Avoid - Direct API calls in components
useEffect(() => {
  storyApi.getStories().then(setStories);
}, []);
```

### 2. Handle Loading States
```tsx
// ✅ Good - Always handle loading and error states
if (loading) return <Spinner />;
if (error) return <ErrorMessage error={error} />;
return <StoryList stories={data} />;
```

### 3. Use TypeScript
```tsx
// ✅ Good - Typed API responses
const { data } = useApi<Story[]>(storyApi.getStories, true);

// ✅ Good - Typed parameters
const searchParams: SearchParams = {
  query: 'fantasy',
  genres: ['fantasy'],
  sortBy: 'rating'
};
```

### 4. Cache When Appropriate
```tsx
import { apiCache } from '../utils/api';

// Cache frequently accessed data
const cacheKey = 'popular-stories';
let stories = apiCache.get(cacheKey);

if (!stories) {
  stories = await storyApi.getPopularStories();
  apiCache.set(cacheKey, stories, 10); // Cache for 10 minutes
}
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | API base URL | `http://localhost:3000` |
| `VITE_MAX_FILE_SIZE_MB` | Max file upload size | `10` |
| `VITE_DEFAULT_PAGE_SIZE` | Default pagination size | `20` |
| `VITE_API_CACHE_TTL_MINUTES` | Cache TTL in minutes | `5` |

### Customizing the API Client

```tsx
// Extend the API client
import { apiClient } from '../api';

// Add custom headers
apiClient.client.defaults.headers['X-Custom-Header'] = 'value';

// Add custom interceptor
apiClient.client.interceptors.response.use(
  response => {
    // Custom response handling
    return response;
  },
  error => {
    // Custom error handling
    return Promise.reject(error);
  }
);
```

## 🧪 Testing

Example test with the API:

```tsx
import { storyApi } from '../api';

// Mock the API client for testing
jest.mock('../api/apiClient');

test('should fetch stories', async () => {
  const mockStories = [{ id: '1', title: 'Test Story' }];
  (storyApi.getStories as jest.Mock).mockResolvedValue({
    data: mockStories,
    success: true
  });

  const result = await storyApi.getStories();
  expect(result.data).toEqual(mockStories);
});
```

## 🚨 Common Issues

### 1. CORS Issues
Make sure your backend API allows requests from your frontend domain.

### 2. Authentication Errors
Ensure tokens are properly stored and sent with requests.

### 3. Network Timeouts
The default timeout is 10 seconds. Adjust if needed:

```tsx
// In apiClient.ts
this.client = axios.create({
  baseURL: this.baseURL,
  timeout: 30000, // 30 seconds
});
```

## 📈 Performance Tips

1. **Use pagination** for large datasets
2. **Implement caching** for frequently accessed data
3. **Debounce search queries** to reduce API calls
4. **Use React.memo** for components that render API data
5. **Implement virtual scrolling** for very long lists

---

This API client provides a robust foundation for your Novel Reader application with proper TypeScript support, error handling, and React integration.
