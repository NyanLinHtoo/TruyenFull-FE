import { createBrowserRouter } from "react-router-dom";
import Layout from "../layout/Layout";
import HomePage from "../pages/HomePage";
import NotFound from "../pages/NotFound";
import CategoryGenreListingPage from "../pages/CategoryGenreListingPage";
import NovelChapterDetailPage from "../pages/NovelChapterDetailPage";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import ProtectedProfilePage from "../components/ProtectedProfilePage";
import ForgotPasswordPage from "../pages/ForgotPasswordPage";
import ResetPasswordPage from "../pages/ResetPasswordPage";
import ProtectedChangePassword from "../components/ProtectedChangePasswordPage";

import NovelDetailWrapper from "../components/NovelDetailWrapper";

const AppRouter = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: HomePage },
      { path: "/genre/:slug/:id", Component: CategoryGenreListingPage }, // For genre/genre-slug/genre-id (slug uses toSlug util by name or title)
      { path: "/category/:slug/:id", Component: CategoryGenreListingPage }, // For category/category-slug/category-id (slug uses toSlug util by name or title)
      { path: "/top-truyen/:min/:max", Component: CategoryGenreListingPage }, // For top-truyen/min-chapters/max-chapters (uses min_chapter and max_chapter params, no category/genre filter)

      { path: "/search", Component: CategoryGenreListingPage }, // For search (no params, just search results)

      { path: "/novel/:slug/:id", Component: NovelDetailWrapper }, // For novel/novel-slug-title/novel-id (slug uses toSlug util by name or title)
      {
        path: "/detail/:slug/:id/chapter/:chapterId",
        Component: NovelChapterDetailPage,
      }, // For detail/novel-slug-title/novel-id/chapter/chapter_id (slug uses toSlug util by name or title)
      { path: "/profile", Component: ProtectedProfilePage }, // For user profile page
      // { path: "/search", Component: SearchStoryPage }, // For search/search-text (slug uses toSlug util by search text)
      {
        path: "/change-password",
        Component: ProtectedChangePassword,
      },
      { path: "*", Component: NotFound },
    ],
  },
  {
    path: "/login",
    Component: LoginPage,
  },
  {
    path: "/register",
    Component: RegisterPage,
  },
  {
    path: "/forgot-password",
    Component: ForgotPasswordPage,
  },
  {
    path: "/reset-password",
    Component: ResetPasswordPage,
  },
]);

export default AppRouter;
