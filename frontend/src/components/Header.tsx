import {
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  Cog6ToothIcon,
  MoonIcon,
  SunIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";
import { useState } from "react";
import toast from "react-hot-toast";
import { useAppStore, useAuthStore, useChatStore } from "../store";

const Header = () => {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { user, logout } = useAuthStore();
  const { darkMode, toggleDarkMode, toggleSidebar } = useAppStore();
  const { currentSession } = useChatStore();

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
  };

  const isNewChat = !currentSession || currentSession.messages.length === 0;

  return (
    <header className="bg-chatgpt-light-bg dark:bg-chatgpt-dark-bg border-b border-chatgpt-light-border dark:border-chatgpt-dark-border px-3 sm:px-4 py-2 sm:py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2 sm:space-x-4">
          {/* Sidebar toggle button - always visible */}
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg hover:bg-chatgpt-light-surface dark:hover:bg-chatgpt-dark-surface transition-colors duration-200"
          >
            <Bars3Icon className="h-5 w-5 text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary" />
          </button>

          <div className="flex items-center space-x-2 sm:space-x-3">
            <div className="w-6 h-6 sm:w-8 sm:h-8 bg-neutral-700 rounded-lg flex items-center justify-center">
              <svg
                className="w-3 h-3 sm:w-5 sm:h-5 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            {/* Show title only if not new chat or on larger screens */}
            <div
              className={`${isNewChat ? "hidden lg:block" : "hidden sm:block"}`}
            >
              <h1 className="text-base sm:text-lg font-semibold text-chatgpt-light-text dark:text-chatgpt-dark-text">
                Project Intelligate
              </h1>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2 sm:space-x-4">
          {/* Dark Mode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg hover:bg-chatgpt-light-surface dark:hover:bg-chatgpt-dark-surface transition-colors duration-200"
            title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          >
            {darkMode ? (
              <SunIcon className="h-4 w-4 sm:h-5 sm:w-5 text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary" />
            ) : (
              <MoonIcon className="h-4 w-4 sm:h-5 sm:w-5 text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary" />
            )}
          </button>

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-1 sm:space-x-2 p-1.5 sm:p-2 rounded-lg hover:bg-chatgpt-light-surface dark:hover:bg-chatgpt-dark-surface transition-colors duration-200"
            >
              <UserCircleIcon className="h-5 w-5 sm:h-6 sm:w-6 text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary" />
              <span className="text-xs sm:text-sm font-medium text-chatgpt-light-text dark:text-chatgpt-dark-text hidden md:block">
                {user?.username}
              </span>
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-44 sm:w-48 bg-chatgpt-light-bg dark:bg-chatgpt-dark-surface rounded-lg shadow-lg border border-chatgpt-light-border dark:border-chatgpt-dark-border z-50">
                <div className="p-2 sm:p-3 border-b border-chatgpt-light-border dark:border-chatgpt-dark-border">
                  <p className="text-xs sm:text-sm font-medium text-chatgpt-light-text dark:text-chatgpt-dark-text truncate">
                    {user?.username}
                  </p>
                  <p className="text-xs text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary truncate">
                    {user?.email}
                  </p>
                  <p className="text-xs text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary capitalize">
                    {user?.role} • {user?.department}
                  </p>
                </div>

                <div className="py-1 sm:py-2">
                  <button className="flex items-center space-x-2 w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm text-chatgpt-light-text dark:text-chatgpt-dark-text hover:bg-chatgpt-light-surface-hover dark:hover:bg-chatgpt-dark-surface-hover transition-colors duration-200">
                    <Cog6ToothIcon className="h-3 w-3 sm:h-4 sm:w-4" />
                    <span>Settings</span>
                  </button>

                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-2 w-full px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors duration-200"
                  >
                    <ArrowRightOnRectangleIcon className="h-3 w-3 sm:h-4 sm:w-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
