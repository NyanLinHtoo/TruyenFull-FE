# Novel Reading App (Frontend)

A modern, responsive web application for reading novels online, built with React and TypeScript.

## Tech Stack

- **React** (with Hooks)
- **TypeScript**
- **Vite** (for fast development and build)
- **React Router** (routing)
- **Tailwind CSS** (utility-first styling)
- **@iconify/react** (icon library)
- **Context API** (global state: theme, app data, breadcrumbs)
- **Custom API Layer** (for backend communication)

## Project Structure

```
novel-fe/
├── public/                # Static assets (images, icons, etc.)
├── src/
│   ├── api/               # API clients and endpoint definitions
│   ├── assets/            # App images, logo, and CSS
│   ├── components/        # Reusable UI components (cards, menus, etc.)
│   ├── contexts/          # React context providers (theme, app data, breadcrumbs)
│   ├── hooks/             # Custom React hooks
│   ├── layout/            # Layout and shell components
│   ├── pages/             # Route-based page components
│   ├── routes/            # Route definitions
│   ├── types/             # TypeScript types and interfaces
│   └── utils/             # Utility functions and helpers
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Main Pages & Features

- **HomePage**: Hot novels, new updates, featured banners, and navigation.
- **Category/Genre Listing**: Filter novels by category or genre, with safe loading and error states.
- **Search**: Search novels by keyword, with results and breadcrumb updates.
- **Novel Detail**: Novel info, author, status, chapters, and "Same Author" recommendations.
- **Chapter Detail**: Read individual chapters.
- **Login/Register**: User authentication pages.
- **NotFound**: 404 error page.

## UI Components

- **HeaderMenu**: Navigation, search bar (with required input), genre/category dropdowns.
- **BreadCrumb**: Context-driven breadcrumbs, customizable per page.
- **NovelCard / FullNovelCard**: Book-style cards with cover, title, and status ribbon.
- **StoryGenreSide, HomeNovelHotList, NewStoryUpdate, etc.**: Various sidebar and list components.
- **FooterMenu**: Footer with contact info.

## Key Features

- **Robust Search**: Search input in header, routes to `/search?q=term`, updates breadcrumbs.
- **Breadcrumbs**: Context-driven, set by each page, rendered in layout.
- **Safe Data Handling**: All `.map()` usages on genres/categories are guarded; loading and empty states are handled gracefully.
- **Responsive Design**: Mobile and desktop layouts, adaptive navigation.
- **Book-like Card Design**: Consistent aspect ratio for covers, with max dimensions for a realistic book look.
- **API Integration**: All data fetched from backend endpoints, with error and loading handling.

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Customization

- **Theme**: Light/dark mode toggle via context.
- **API Endpoints**: Configure in `src/api/` as needed.
- **Assets**: Add/replace images in `public/` or `src/assets/`.

## Contact

For support or feedback, contact: [contact@truyenfull.vision](mailto:contact@truyenfull.vision)
