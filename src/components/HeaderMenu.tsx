import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useTheme } from "../contexts/ThemeContext";
import { useAppData } from "../hooks/useAppData";
import { useAuth } from "../hooks/useAuth";
import logo from "../assets/logo.png";
import { toSlug } from "../utils/slug-helper";
import { storyApi } from "../api/endpoints/stories";
import type { SearchResult } from "../types/api/novel";

const HeaderMenu: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const appData = useAppData();
  const { user, isAuthenticated, logout, isLoading: authLoading } = useAuth();

  // State for dropdown visibility
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SearchResult[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionLoading, setSuggestionLoading] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);

  // Ensure we have safe defaults
  const genres = Array.isArray(appData?.genres) ? appData.genres : [];
  const categories = Array.isArray(appData?.categories)
    ? appData.categories
    : [];
  const isLoading = appData?.isLoading || false;

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setOpenDropdown(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleDropdown = (dropdownName: string) => {
    setOpenDropdown(openDropdown === dropdownName ? null : dropdownName);
  };

  const toLogin = () => {
    navigate("/login");
    closeAllDropdowns();
  };

  const closeAllDropdowns = () => {
    setOpenDropdown(null);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  // Search functionality
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setMobileMenuOpen(false); // Close mobile menu if open
    }
  };

  const handleSearchInputChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = e.target.value;
    setSearchQuery(value);
    if (value.length >= 3) {
      setSuggestionLoading(true);
      try {
        // Use the correct API endpoint for suggestions
        const res = await storyApi.searchStorySuggestion(value);
        if (res.success && Array.isArray(res.data) && res.data.length > 0) {
          setSuggestions(res.data);
          setShowSuggestions(true);
        } else {
          setSuggestions([]);
          setShowSuggestions(false);
        }
      } catch {
        setSuggestions([]);
        setShowSuggestions(false);
      } finally {
        setSuggestionLoading(false);
      }
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (novel: SearchResult) => {
    navigate(`/novel/${toSlug(novel.title)}/${novel.id}`);
    setShowSuggestions(false);
    setSearchQuery("");
  };

  // Safety check - if data is still not properly loaded, show a simple header
  if (!appData) {
    return (
      <header className="bg-white dark:bg-gray-800 shadow-md">
        <div className="container mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="text-xl font-bold text-gray-800 dark:text-white"
            >
              Loading...
            </Link>
          </div>
        </div>
      </header>
    );
  }

  // Show skeleton loading for dropdowns while data is loading
  const renderGenreItems = () => {
    if (isLoading) {
      return Array.from({ length: 6 }, (_, index) => (
        <div
          key={`genre-skeleton-${index}`}
          className="block px-4 py-2 text-sm text-gray-400"
        >
          Loading...
        </div>
      ));
    }

    if (!genres || !Array.isArray(genres)) {
      return (
        <div className="block px-4 py-2 text-sm text-gray-400">
          No genres available
        </div>
      );
    }

    return genres.map((genre) => (
      <Link
        key={genre.id}
        to={`/genre/${toSlug(genre.name)}/${genre.id}`}
        onClick={closeAllDropdowns}
        className="block px-4 py-2 text-sm text-white hover:bg-[#14425d] transition-colors"
      >
        {genre.name}
      </Link>
    ));
  };

  const renderCategoryItems = () => {
    if (isLoading) {
      return Array.from({ length: 3 }, (_, index) => (
        <div
          key={`category-skeleton-${index}`}
          className="block px-4 py-2 text-sm text-white hover:bg-[#14425d]"
        >
          Loading...
        </div>
      ));
    }

    if (!categories || !Array.isArray(categories)) {
      return (
        <div className="block px-4 py-2 text-sm text-white hover:bg-[#14425d]">
          No categories available
        </div>
      );
    }

    return categories.map((category) => (
      <Link
        key={category.id}
        to={`/category/${toSlug(category.name)}/${category.id}`}
        onClick={closeAllDropdowns}
        className="block px-4 py-2 text-sm text-white hover:bg-[#14425d] transition-colors"
      >
        {category.name}
      </Link>
    ));
  };

  const renderMobileGenreItems = () => {
    if (isLoading) {
      return Array.from({ length: 3 }, (_, index) => (
        <div
          key={`mobile-genre-skeleton-${index}`}
          className="block text-sm text-gray-400 py-2 px-2"
        >
          Loading...
        </div>
      ));
    }

    if (!genres || !Array.isArray(genres)) {
      return (
        <div className="block text-sm text-gray-400 py-2 px-2">
          No genres available
        </div>
      );
    }

    return genres.map((genre) => (
      <Link
        key={genre.id}
        to={`/genre/${toSlug(genre.name)}/${genre.id}`}
        onClick={() => setMobileMenuOpen(false)}
        className="block text-sm text-white py-2 px-2 rounded transition-colors hover:bg-gray-50 touch-manipulation"
      >
        {genre.name}
      </Link>
    ));
  };

  const renderMobileCategoryItems = () => {
    if (isLoading) {
      return Array.from({ length: 3 }, (_, index) => (
        <div
          key={`mobile-category-skeleton-${index}`}
          className="block text-sm text-gray-400 py-2 px-2"
        >
          Loading...
        </div>
      ));
    }

    if (!categories || !Array.isArray(categories)) {
      return (
        <div className="block text-sm text-gray-400 py-2 px-2">
          No categories available
        </div>
      );
    }

    return categories.map((category) => (
      <Link
        key={category.id}
        to={`/category/${toSlug(category.name)}/${category.id}`}
        onClick={() => setMobileMenuOpen(false)}
        className="block text-sm text-white py-2 px-2 rounded transition-colors touch-manipulation"
      >
        {category.name}
      </Link>
    ));
  };

  return (
    <header
      className="header-theme shadow-md border-b border-gray-200 relative"
      ref={headerRef}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link to="/" className="flex items-center">
              <img src={logo} alt="Novel Logo" className="h-10 w-auto mr-2" />
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-2">
            {/* Category Dropdown */}
            <div className="relative">
              <button
                onClick={() => toggleDropdown("categories")}
                className={`flex items-center text-white font-bold px-3 py-2 rounded-md text-sm transition-colors focus:outline-none 
                  ${openDropdown === "categories" ? "bg-[#2f566d]" : ""}`}
              >
                <i className="glyphicon glyphicon-list mr-1"></i>
                Danh sách
                <Icon
                  icon="mdi:chevron-down"
                  className={`ml-1 h-4 w-4 transition-transform ${
                    openDropdown === "categories" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openDropdown === "categories" && (
                <div className="absolute top-full left-0 mt-2 w-48 bg-[#2f566d] rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50">
                  <div className="py-1">{renderCategoryItems()}</div>
                </div>
              )}
            </div>

            {/* Genres Dropdown */}
            <div className="relative">
              <button
                onClick={() => toggleDropdown("genres")}
                className={`flex items-center text-white font-bold px-3 py-2 rounded-md text-sm transition-colors focus:outline-none
                  ${openDropdown === "genres" ? "bg-[#2f566d]" : ""}`}
              >
                <i className="glyphicon glyphicon-list mr-1"></i>
                Thể Loại
                <Icon
                  icon="mdi:chevron-down"
                  className={`ml-1 h-4 w-4 transition-transform ${
                    openDropdown === "genres" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openDropdown === "genres" && (
                <div className="absolute top-full left-0 mt-2 w-96 bg-[#2f566d] rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50">
                  <div className="py-1 grid grid-cols-3 gap-x-1">
                    {renderGenreItems()}
                  </div>
                </div>
              )}
            </div>

            {/* Chapter Classification Dropdown */}
            <div className="relative">
              <button
                onClick={() => toggleDropdown("chapters")}
                className={`flex items-center text-white font-bold px-3 py-2 rounded-md text-sm transition-colors focus:outline-none
                  ${openDropdown === "chapters" ? "bg-[#2f566d]" : ""}`}
              >
                <i className="glyphicon glyphicon-list mr-1"></i>
                Phân loại theo Chương
                <Icon
                  icon="mdi:chevron-down"
                  className={`ml-1 h-4 w-4 transition-transform ${
                    openDropdown === "chapters" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openDropdown === "chapters" && (
                <div className="absolute top-full left-0 mt-2 w-56 bg-[#2f566d] rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50">
                  <div className="py-1">
                    <Link
                      to="/top-truyen/0/100"
                      onClick={closeAllDropdowns}
                      className="block px-4 py-2 text-sm text-white hover:bg-[#14425d] transition-colors"
                    >
                      Dưới 100 chương
                    </Link>
                    <Link
                      to="/top-truyen/100/500"
                      onClick={closeAllDropdowns}
                      className="block px-4 py-2 text-sm text-white hover:bg-[#14425d] transition-colors"
                    >
                      100 - 500 chương
                    </Link>
                    <Link
                      to="/top-truyen/500/1000"
                      onClick={closeAllDropdowns}
                      className="block px-4 py-2 text-sm text-white hover:bg-[#14425d] transition-colors"
                    >
                      500 - 1000 chương
                    </Link>
                    <Link
                      to="/top-truyen/1000/10000"
                      onClick={closeAllDropdowns}
                      className="block px-4 py-2 text-sm text-white hover:bg-[#14425d] transition-colors"
                    >
                      Trên 1000 chương
                    </Link>
                    {/* <Link
                      to="/novels/status/completed"
                      onClick={closeAllDropdowns}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-blue-600 transition-colors"
                    >
                      Truyện hoàn thành
                    </Link> */}
                  </div>
                </div>
              )}
            </div>

            {/* Comic Menu */}
            <div>
              <Link
                to="https://nettruyenqqviet.com/"
                className="text-white font-bold px-3 py-2 rounded-md text-sm transition-colors"
                target="_blank"
              >
                <i className="glyphicon glyphicon-book mr-1"></i>
                Truyện Tranh
              </Link>
            </div>

            {/* Settings Dropdown */}
            <div className="relative">
              <button
                onClick={() => toggleDropdown("settings")}
                className={`flex items-center text-white font-bold px-3 py-2 rounded-md text-sm transition-colors focus:outline-none
                ${openDropdown === "settings" ? "bg-[#2f566d]" : ""}`}
              >
                <i className="glyphicon glyphicon-cog mr-1"></i>
                Tùy chỉnh
                <Icon
                  icon="mdi:chevron-down"
                  className={`ml-1 h-4 w-4 transition-transform ${
                    openDropdown === "settings" ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openDropdown === "settings" && (
                <div className="absolute top-full left-0 mt-2 w-48 bg-[#2f566d] rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50">
                  <div className="py-1">
                    <button
                      onClick={() => {
                        if (theme === "dark") toggleTheme();
                        closeAllDropdowns();
                      }}
                      className={`flex items-center w-full text-left px-4 py-2 text-sm hover:bg-[#14425d] transition-colors ${
                        theme === "light"
                          ? "text-white bg-[#14425d]"
                          : "text-white"
                      }`}
                    >
                      <Icon
                        icon="mdi:white-balance-sunny"
                        className="inline mr-2 h-4 w-4"
                      />
                      Xám nhạt
                      {theme === "light" && (
                        <Icon
                          icon="mdi:check"
                          className="ml-auto h-4 w-4 text-green-400"
                        />
                      )}
                    </button>
                    <button
                      onClick={() => {
                        if (theme === "light") toggleTheme();
                        closeAllDropdowns();
                      }}
                      className={`flex items-center w-full text-left px-4 py-2 text-sm hover:bg-[#14425d] transition-colors ${
                        theme === "dark"
                          ? "text-white bg-[#14425d]"
                          : "text-white"
                      }`}
                    >
                      <Icon
                        icon="mdi:moon-waning-crescent"
                        className="inline mr-2 h-4 w-4"
                      />
                      Màu tối
                      {theme === "dark" && (
                        <Icon
                          icon="mdi:check"
                          className="ml-auto h-4 w-4 text-green-400"
                        />
                      )}
                    </button>

                    {authLoading ? (
                      <div className="flex items-center px-4 py-2 text-sm text-white">
                        <Icon
                          icon="line-md:loading-loop"
                          className="inline mr-2 h-4 w-4"
                        />
                        Loading...
                      </div>
                    ) : isAuthenticated ? (
                      <div className="space-y-1">
                        <Link
                          to="/profile"
                          onClick={closeAllDropdowns}
                          className="flex items-center w-full text-left px-4 py-2 text-sm text-white hover:bg-[#14425d] transition-colors"
                        >
                          <Icon
                            icon="mdi:account"
                            className="inline mr-2 h-4 w-4"
                          />
                          Hồ sơ
                        </Link>
                        <div className="flex items-center justify-between px-4 py-2 bg-[#25506a] rounded mb-1">
                          <span className="flex items-center text-sm text-white truncate max-w-[100px]">
                            <Icon icon="mdi:account" className="mr-2 h-4 w-4" />
                            {user?.username}
                          </span>
                          <button
                            onClick={() => {
                              logout();
                              navigate("/login");
                              closeAllDropdowns();
                            }}
                            className="ml-2 px-3 py-1 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded transition-colors"
                          >
                            Logout
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={toLogin}
                        className="block w-full text-left px-4 py-2 text-sm text-white hover:bg-[#14425d] transition-colors"
                      >
                        <Icon
                          icon="mdi:login"
                          className="inline mr-2 h-4 w-4"
                        />
                        Login
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Search Box - Desktop */}
          <div className="hidden md:block flex-1 max-w-lg mx-8">
            <form onSubmit={handleSearch} className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchInputChange}
                placeholder="Tìm kiếm truyện..."
                required
                className="block w-full pl-4 pr-12 py-2 border border-gray-300 rounded-md leading-5 bg-white text-black placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                autoComplete="off"
                onFocus={() => {
                  if (suggestions.length > 0) setShowSuggestions(true);
                }}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
              />
              <button
                type="submit"
                className="absolute inset-y-0 right-0 pr-3 flex items-center hover:text-blue-600 transition-colors"
              >
                <Icon
                  icon="mdi:magnify"
                  className={`${theme === "light" ? "text-[#31708f]" : "text-[#A9CF54]"} h-5 w-5 hover:text-blue-600`}
                />
              </button>
              {showSuggestions && (
                <div className="absolute left-0 right-0 top-full bg-white dark:bg-[#111827] border-x border-b border-gray-200 dark:border-gray-500 shadow-lg z-50 rounded-b max-h-72 overflow-y-auto">
                  {suggestionLoading ? (
                    <div className="p-4 text-center text-gray-500">
                      Đang tìm kiếm...
                    </div>
                  ) : (
                    suggestions.map((novel) => (
                      <div
                        key={novel.id}
                        className="px-4 py-2 cursor-pointer hover:bg-blue-50 dark:hover:bg-gray-800 text-sm truncate"
                        onMouseDown={() => handleSuggestionClick(novel)}
                      >
                        {novel.title}
                      </div>
                    ))
                  )}
                </div>
              )}
            </form>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={toggleMobileMenu}
              className="text-white p-3 rounded-md touch-manipulation select-none relative focus:outline-none"
              aria-label="Toggle mobile menu"
            >
              <Icon
                icon="mdi:menu"
                className={`h-6 w-6 transition-opacity duration-200 ${mobileMenuOpen ? "opacity-0 pointer-events-none" : "opacity-100"}`}
              />
              <Icon
                icon="mdi:close"
                className={`h-6 w-6 absolute top-3 left-3 transition-opacity duration-200 ${mobileMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
              />
            </button>

            {/* Mobile Menu */}
            <div
              className={`absolute top-full left-0 right-0 header-theme shadow-lg border-t border-gray-200 dark:border-gray-700 z-50 transition-all duration-300 ease-in-out ${mobileMenuOpen ? "opacity-100 visible max-h-[calc(100vh-4rem)] overflow-y-auto" : "opacity-0 invisible max-h-0 overflow-hidden"}`}
            >
              <div className="px-2 pt-2 pb-3 space-y-1">
                {/* Mobile Search */}
                <div className="px-3 py-3">
                  <form onSubmit={handleSearch} className="relative">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={handleSearchInputChange}
                      placeholder="Tìm kiếm truyện..."
                      required
                      className="block w-full pl-4 pr-12 py-3 border border-gray-300 dark:border-gray-700 leading-5 bg-white dark:bg-[#223447] placeholder-gray-500 dark:placeholder-gray-400 text-gray-900 dark:text-gray-100 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 touch-manipulation"
                      autoComplete="off"
                      onFocus={() => {
                        if (suggestions.length > 0) setShowSuggestions(true);
                      }}
                      onBlur={() =>
                        setTimeout(() => setShowSuggestions(false), 150)
                      }
                    />
                    <button
                      type="submit"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      <Icon
                        icon="mdi:magnify"
                        className={`${theme === "light" ? "text-[#31708f]" : "text-[#A9CF54]"} h-5 w-5 hover:text-blue-600 dark:hover:text-blue-400`}
                      />
                    </button>
                    {/* Mobile search suggestions dropdown */}
                    {showSuggestions && (
                      <div className="absolute left-0 right-0 top-full bg-white dark:bg-[#223447] border border-gray-200 dark:border-gray-700 shadow-lg z-50 rounded-b max-h-72 overflow-y-auto">
                        {suggestionLoading ? (
                          <div className="p-4 text-center text-gray-500 dark:text-gray-300">
                            Đang tìm kiếm...
                          </div>
                        ) : (
                          suggestions.map((novel) => (
                            <div
                              key={novel.id}
                              className="px-4 py-2 cursor-pointer hover:bg-blue-50 dark:hover:bg-[#2a3a4d] text-sm truncate text-gray-900 dark:text-gray-100"
                              onMouseDown={() => handleSuggestionClick(novel)}
                            >
                              {novel.title}
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </form>
                </div>

                {/* Mobile Categories */}
                <div className="px-3 py-2 border-b header-theme border-gray-200 dark:border-gray-700">
                  <input
                    type="checkbox"
                    id="mobile-categories-toggle"
                    className="hidden peer"
                  />
                  <label
                    htmlFor="mobile-categories-toggle"
                    className="flex items-center justify-between w-full text-left text-white hover:text-blue-600 dark:hover:text-blue-400 font-medium cursor-pointer py-3 px-2 rounded-md hover:bg-gray-100 dark:hover:bg-[#2a3a4d] transition-colors select-none"
                  >
                    <span className="flex items-center">
                      <Icon
                        icon="mdi:format-list-bulleted"
                        className="mr-3 h-5 w-5"
                      />
                      Danh sách
                    </span>
                    <Icon
                      icon="mdi:chevron-down"
                      className="h-5 w-5 transition-transform duration-300 peer-checked:rotate-180"
                    />
                  </label>
                  <div className="max-h-0 overflow-hidden peer-checked:max-h-[250px] transition-all duration-300 ease-in-out rounded-b">
                    <div className="mt-2 pl-6 space-y-1 pb-2 max-h-[200px] overflow-y-auto">
                      {renderMobileCategoryItems()}
                    </div>
                  </div>
                </div>

                {/* Mobile Genres */}
                <div className="px-3 py-2 border-b text-white border-gray-200 dark:border-gray-700">
                  <input
                    type="checkbox"
                    id="mobile-genres-toggle"
                    className="hidden peer"
                  />
                  <label
                    htmlFor="mobile-genres-toggle"
                    className="flex items-center justify-between w-full text-left hover:text-blue-600 dark:hover:text-blue-400 font-medium cursor-pointer py-3 px-2 rounded-md hover:bg-gray-100 dark:hover:bg-[#2a3a4d] transition-colors select-none"
                  >
                    <span className="flex items-center">
                      <Icon icon="mdi:tag-multiple" className="mr-3 h-5 w-5" />
                      Thể Loại
                    </span>
                    <Icon
                      icon="mdi:chevron-down"
                      className="h-5 w-5 transition-transform duration-300 peer-checked:rotate-180"
                    />
                  </label>
                  <div className="max-h-0 overflow-hidden peer-checked:max-h-[300px] transition-all duration-300 ease-in-out rounded-b">
                    <div className="mt-2 pl-6 grid grid-cols-3 gap-x-2 gap-y-1 pb-2 max-h-[250px] overflow-y-auto header-theme">
                      {renderMobileGenreItems()}
                    </div>
                  </div>
                </div>

                {/* Mobile Chapter Classification */}
                <div className="px-3 py-2 border-b header-theme text-white border-gray-200 dark:border-gray-700">
                  <input
                    type="checkbox"
                    id="mobile-chapters-toggle"
                    className="hidden peer"
                  />
                  <label
                    htmlFor="mobile-chapters-toggle"
                    className="flex items-center justify-between w-full text-left text-white hover:text-blue-600 dark:hover:text-blue-400 font-medium cursor-pointer py-3 px-2 rounded-md hover:bg-gray-100 dark:hover:bg-[#2a3a4d] transition-colors select-none"
                  >
                    <span className="flex items-center">
                      <Icon
                        icon="mdi:book-open-page-variant"
                        className="mr-3 h-5 w-5"
                      />
                      Phân loại theo Chương
                    </span>
                    <Icon
                      icon="mdi:chevron-down"
                      className="h-5 w-5 transition-transform duration-300 peer-checked:rotate-180"
                    />
                  </label>
                  <div className="max-h-0 overflow-hidden peer-checked:max-h-96 transition-all duration-300 ease-in-out header-theme rounded-b">
                    <div className="mt-2 pl-6 space-y-1 pb-2 text-white">
                      <Link
                        to="/top-truyen/0/100"
                        onClick={() => setMobileMenuOpen(false)}
                        className="block text-sm hover:text-blue-600 dark:hover:text-blue-400 py-2 px-2 rounded transition-colors hover:bg-gray-100 dark:hover:bg-[#2a3a4d] touch-manipulation"
                      >
                        Dưới 100 chương
                      </Link>
                      <Link
                        to="/top-truyen/100/500"
                        onClick={() => setMobileMenuOpen(false)}
                        className="block text-sm hover:text-blue-600 dark:hover:text-blue-400 py-2 px-2 rounded transition-colors hover:bg-gray-100 dark:hover:bg-[#2a3a4d] touch-manipulation"
                      >
                        100 - 500 chương
                      </Link>
                      <Link
                        to="/top-truyen/500/1000"
                        onClick={() => setMobileMenuOpen(false)}
                        className="block text-sm hover:text-blue-600 dark:hover:text-blue-400 py-2 px-2 rounded transition-colors hover:bg-gray-100 dark:hover:bg-[#2a3a4d] touch-manipulation"
                      >
                        500 - 1000 chương
                      </Link>
                      {/* <Link
                        to="/novels/chapters/over-1000"
                        onClick={() => setMobileMenuOpen(false)} */}
                    </div>
                  </div>
                </div>

                {/* Mobile Comic */}
                <div className="px-3 py-2 text-white border-b border-gray-200 dark:border-gray-700">
                  <Link
                    to="/comics"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors py-3 px-2 rounded-md hover:bg-gray-100 dark:hover:bg-[#2a3a4d] touch-manipulation"
                  >
                    <Icon icon="mdi:book" className="mr-3 h-5 w-5" />
                    Truyện Tranh
                  </Link>
                </div>

                {/* Mobile Settings */}
                <div className="px-3 py-2 text-white">
                  <input
                    type="checkbox"
                    id="mobile-settings-toggle"
                    className="hidden peer"
                  />
                  <label
                    htmlFor="mobile-settings-toggle"
                    className="flex items-center justify-between w-full text-left hover:text-blue-600 dark:hover:text-blue-400 font-medium cursor-pointer py-3 px-2 rounded-md hover:bg-gray-100 dark:hover:bg-[#2a3a4d] transition-colors select-none"
                  >
                    <span className="flex items-center">
                      <Icon icon="mdi:cog" className="mr-3 h-5 w-5" />
                      Settings
                    </span>
                    <Icon
                      icon="mdi:chevron-down"
                      className="h-5 w-5 transition-transform duration-300 peer-checked:rotate-180"
                    />
                  </label>
                  <div className="max-h-0 overflow-hidden peer-checked:max-h-48 transition-all duration-300 ease-in-out rounded-b text-white">
                    <div className="mt-2 pl-6 space-y-1 pb-2">
                      {/* Light Mode Button */}
                      <button
                        onClick={() => {
                          if (theme === "dark") toggleTheme();
                          closeAllDropdowns();
                        }}
                        className={`flex items-center w-full text-left px-4 py-2 text-sm rounded transition-colors ${
                          theme === "light"
                            ? "bg-blue-100 text-blue-700 font-semibold"
                            : "text-white dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#2a3a4d]"
                        }`}
                      >
                        <Icon
                          icon="mdi:white-balance-sunny"
                          className="inline mr-2 h-4 w-4"
                        />
                        Xám nhạt
                        {theme === "light" && (
                          <Icon
                            icon="mdi:check"
                            className="ml-auto h-4 w-4 text-green-500"
                          />
                        )}
                      </button>
                      {/* Dark Mode Button */}
                      <button
                        onClick={() => {
                          if (theme === "light") toggleTheme();
                          closeAllDropdowns();
                        }}
                        className={`flex items-center w-full text-left px-4 py-2 text-sm rounded transition-colors ${
                          theme === "dark"
                            ? "bg-blue-100 text-blue-700 font-semibold"
                            : "text-white hover:bg-gray-100 dark:hover:bg-[#2a3a4d]"
                        }`}
                      >
                        <Icon
                          icon="mdi:moon-waning-crescent"
                          className="inline mr-2 h-4 w-4"
                        />
                        Màu tối
                        {theme === "dark" && (
                          <Icon
                            icon="mdi:check"
                            className="ml-auto h-4 w-4 text-green-500"
                          />
                        )}
                      </button>
                      {/* Auth Section */}
                      {authLoading ? (
                        <div className="flex items-center px-4 py-2 text-sm text-white dark:text-gray-200">
                          <Icon
                            icon="line-md:loading-loop"
                            className="inline mr-2 h-4 w-4"
                          />
                          Loading...
                        </div>
                      ) : isAuthenticated ? (
                        <div className="space-y-1">
                          <Link
                            to="/profile"
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center w-full text-left px-4 py-2 text-sm text-white dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#2a3a4d] transition-colors"
                          >
                            <Icon
                              icon="mdi:account"
                              className="inline mr-2 h-4 w-4"
                            />
                            Profile
                          </Link>
                          <div className="flex items-center justify-between px-4 py-2 bg-[#25506a] dark:bg-[#223447] rounded mb-1">
                            <span className="flex items-center text-sm text-white truncate max-w-[100px]">
                              <Icon
                                icon="mdi:account"
                                className="mr-2 h-4 w-4"
                              />
                              {user?.username}
                            </span>
                            <button
                              onClick={() => {
                                logout();
                                setMobileMenuOpen(false);
                                navigate("/login");
                              }}
                              className="ml-2 px-3 py-1 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded transition-colors"
                            >
                              Logout
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={toLogin}
                          className="flex items-center w-full text-left px-4 py-2 text-sm text-white dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#2a3a4d] transition-colors"
                        >
                          <Icon
                            icon="mdi:login"
                            className="inline mr-2 h-4 w-4"
                          />
                          Login
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default HeaderMenu;
