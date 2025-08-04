import {
  ArchiveBoxIcon,
  ChatBubbleLeftIcon,
  ClockIcon,
  EllipsisVerticalIcon,
  PencilIcon,
  PlusIcon,
  ShareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { chatAPI } from "../services/api";
import type { ChatSession } from "../store";
import { useChatStore } from "../store";
import DeleteChatModal from "./DeleteChatModal";

interface SidebarProps {
  onNewChat: () => void;
}

const Sidebar = ({ onNewChat }: SidebarProps) => {
  const { sessions, setSessions, currentSession, setCurrentSession } =
    useChatStore();
  const [isLoading, setIsLoading] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [editingSession, setEditingSession] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    session: ChatSession | null;
  }>({
    isOpen: false,
    session: null,
  });

  useEffect(() => {
    loadChatSessions();
  }, []);

  const loadChatSessions = async () => {
    setIsLoading(true);
    try {
      const sessionsData = await chatAPI.getSessions();
      setSessions(sessionsData);
    } catch (error) {
      console.error("Failed to load chat sessions:", error);
      toast.error("Failed to load chat history");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSessionSelect = async (session: ChatSession) => {
    try {
      const fullSession = await chatAPI.getSession(session.id);
      setCurrentSession(fullSession);
    } catch (error) {
      console.error("Failed to load session:", error);
      toast.error("Failed to load chat session");
    }
  };

  const handleDeleteSession = (sessionId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveDropdown(null);

    const session = sessions.find((s) => s.id === sessionId);
    if (session) {
      setDeleteModal({ isOpen: true, session });
    }
  };

  const confirmDeleteSession = async () => {
    if (!deleteModal.session) return;

    try {
      await chatAPI.deleteSession(deleteModal.session.id);
      setSessions(sessions.filter((s) => s.id !== deleteModal.session!.id));

      if (currentSession?.id === deleteModal.session.id) {
        setCurrentSession(null);
        onNewChat();
      }

      toast.success("Chat session deleted");
    } catch (error) {
      console.error("Failed to delete session:", error);
      toast.error("Failed to delete chat session");
    }
  };

  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, session: null });
  };

  // New handler functions for dropdown menu actions
  const handleDropdownClick = (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveDropdown(activeDropdown === sessionId ? null : sessionId);
  };

  const handleShareSession = async (sessionId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveDropdown(null);

    try {
      // For now, copy the session URL to clipboard
      const sessionUrl = `${window.location.origin}/chat/${sessionId}`;
      await navigator.clipboard.writeText(sessionUrl);
      toast.success("Chat link copied to clipboard");
    } catch (error) {
      console.error("Failed to share session:", error);
      toast.error("Failed to share chat");
    }
  };

  const handleRenameSession = (session: ChatSession, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveDropdown(null);
    setEditingSession(session.id.toString());
    setEditTitle(session.title || "Untitled Chat");
  };

  const handleSaveRename = async (sessionId: number) => {
    if (!editTitle.trim()) {
      setEditingSession(null);
      return;
    }

    try {
      // Note: This would need a backend API endpoint to update session title
      // For now, we'll update it locally
      const updatedSessions = sessions.map((s) =>
        s.id === sessionId ? { ...s, title: editTitle.trim() } : s
      );
      setSessions(updatedSessions);

      if (currentSession?.id === sessionId) {
        setCurrentSession({ ...currentSession, title: editTitle.trim() });
      }

      setEditingSession(null);
      toast.success("Chat renamed successfully");
    } catch (error) {
      console.error("Failed to rename session:", error);
      toast.error("Failed to rename chat");
    }
  };

  const handleCancelRename = () => {
    setEditingSession(null);
    setEditTitle("");
  };

  const handleArchiveSession = async (
    sessionId: number,
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    setActiveDropdown(null);

    try {
      // For now, just remove from current view
      // In a real app, this would call an archive API
      setSessions(sessions.filter((s) => s.id !== sessionId));

      if (currentSession?.id === sessionId) {
        setCurrentSession(null);
        onNewChat();
      }

      toast.success("Chat archived");
    } catch (error) {
      console.error("Failed to archive session:", error);
      toast.error("Failed to archive chat");
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      setActiveDropdown(null);
    };

    if (activeDropdown) {
      document.addEventListener("click", handleClickOutside);
      return () => document.removeEventListener("click", handleClickOutside);
    }
  }, [activeDropdown]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return "Today";
    if (diffDays === 2) return "Yesterday";
    if (diffDays <= 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="w-64 sm:w-72 lg:w-80 bg-chatgpt-light-surface dark:bg-chatgpt-dark-bg border-r border-chatgpt-light-border dark:border-chatgpt-dark-border flex flex-col h-full">
      {/* Header */}
      <div className="p-3 sm:p-4 border-b border-chatgpt-light-border dark:border-chatgpt-dark-border">
        <button
          onClick={onNewChat}
          className="w-full btn-primary flex items-center justify-center space-x-2 text-sm sm:text-base"
        >
          <PlusIcon className="h-4 w-4" />
          <span>New Chat</span>
        </button>
      </div>

      {/* Chat Sessions */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="p-3 sm:p-4">
          <h3 className="text-xs sm:text-sm font-medium text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary mb-3">
            Recent Chats
          </h3>

          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-neutral-200 dark:bg-chatgpt-dark-surface h-16 rounded-lg"></div>
                </div>
              ))}
            </div>
          ) : sessions.length === 0 ? (
            <div className="text-center py-8">
              <ChatBubbleLeftIcon className="h-12 w-12 text-neutral-400 dark:text-chatgpt-dark-text-secondary mx-auto mb-3" />
              <p className="text-sm text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary">
                No chat history yet
              </p>
              <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">
                Start a new conversation to see it here
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  onClick={() => handleSessionSelect(session)}
                  className={`p-2 sm:p-3 rounded-lg cursor-pointer transition-colors duration-200 group ${
                    currentSession?.id === session.id
                      ? "bg-neutral-100 dark:bg-chatgpt-dark-surface-hover border border-neutral-200 dark:border-chatgpt-dark-border"
                      : "bg-chatgpt-light-bg dark:bg-chatgpt-dark-surface border border-chatgpt-light-border dark:border-chatgpt-dark-border hover:bg-chatgpt-light-surface dark:hover:bg-chatgpt-dark-surface-hover"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      {editingSession === session.id.toString() ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                handleSaveRename(session.id);
                              } else if (e.key === "Escape") {
                                handleCancelRename();
                              }
                            }}
                            className="w-full px-2 py-1 text-xs sm:text-sm font-medium bg-chatgpt-light-bg dark:bg-chatgpt-dark-bg border border-chatgpt-light-border dark:border-chatgpt-dark-border rounded focus:ring-1 focus:ring-chatgpt-accent focus:outline-none"
                            placeholder="Enter chat title"
                            autoFocus
                          />
                          <div className="flex justify-end space-x-2">
                            <button
                              onClick={handleCancelRename}
                              className="text-xs text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary hover:text-chatgpt-light-text dark:hover:text-chatgpt-dark-text transition-colors"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleSaveRename(session.id)}
                              className="text-xs text-chatgpt-accent hover:text-chatgpt-accent-hover font-medium transition-colors"
                            >
                              Save
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <h4 className="text-xs sm:text-sm font-medium text-chatgpt-light-text dark:text-chatgpt-dark-text truncate">
                            {session.title || "Untitled Chat"}
                          </h4>
                          <div className="flex items-center mt-1 text-xs text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary">
                            <ClockIcon className="h-3 w-3 mr-1" />
                            <span className="text-xs">
                              {formatDate(session.updated_at)}
                            </span>
                          </div>
                          <p className="text-xs text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary mt-1">
                            {session.messages?.length || 0} messages
                          </p>
                        </>
                      )}
                    </div>

                    {editingSession !== session.id.toString() && (
                      <div className="relative ml-2">
                        <button
                          onClick={(e) =>
                            handleDropdownClick(session.id.toString(), e)
                          }
                          className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-chatgpt-light-surface-hover dark:hover:bg-chatgpt-dark-surface-hover transition-all duration-200"
                          title="More options"
                        >
                          <EllipsisVerticalIcon className="h-4 w-4 text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary" />
                        </button>

                        {activeDropdown === session.id.toString() && (
                          <div className="absolute right-0 top-full mt-1 w-48 bg-chatgpt-light-bg dark:bg-chatgpt-dark-surface rounded-lg shadow-lg border border-chatgpt-light-border dark:border-chatgpt-dark-border overflow-hidden z-20">
                            <button
                              onClick={(e) => handleShareSession(session.id, e)}
                              className="flex items-center space-x-3 px-4 py-3 text-sm w-full text-left hover:bg-chatgpt-light-surface-hover dark:hover:bg-chatgpt-dark-surface-hover transition-colors duration-200"
                            >
                              <ShareIcon className="h-4 w-4 text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary" />
                              <span className="text-chatgpt-light-text dark:text-chatgpt-dark-text">
                                Share
                              </span>
                            </button>

                            <button
                              onClick={(e) => handleRenameSession(session, e)}
                              className="flex items-center space-x-3 px-4 py-3 text-sm w-full text-left hover:bg-chatgpt-light-surface-hover dark:hover:bg-chatgpt-dark-surface-hover transition-colors duration-200"
                            >
                              <PencilIcon className="h-4 w-4 text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary" />
                              <span className="text-chatgpt-light-text dark:text-chatgpt-dark-text">
                                Rename
                              </span>
                            </button>

                            <button
                              onClick={(e) =>
                                handleArchiveSession(session.id, e)
                              }
                              className="flex items-center space-x-3 px-4 py-3 text-sm w-full text-left hover:bg-chatgpt-light-surface-hover dark:hover:bg-chatgpt-dark-surface-hover transition-colors duration-200"
                            >
                              <ArchiveBoxIcon className="h-4 w-4 text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary" />
                              <span className="text-chatgpt-light-text dark:text-chatgpt-dark-text">
                                Archive
                              </span>
                            </button>

                            <div className="border-t border-chatgpt-light-border dark:border-chatgpt-dark-border">
                              <button
                                onClick={(e) =>
                                  handleDeleteSession(session.id, e)
                                }
                                className="flex items-center space-x-3 px-4 py-3 text-sm w-full text-left hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors duration-200"
                              >
                                <TrashIcon className="h-4 w-4 text-red-500" />
                                <span className="text-red-500">Delete</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="p-3 sm:p-4 border-t border-chatgpt-light-border dark:border-chatgpt-dark-border">
        <div className="text-xs text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary text-center">
          <p>Project Intelligate v1.0</p>
          <p>© 2025 Imaz</p>
        </div>
      </div>

      {/* Delete Chat Modal */}
      <DeleteChatModal
        isOpen={deleteModal.isOpen}
        onClose={closeDeleteModal}
        onConfirm={confirmDeleteSession}
        chatTitle={deleteModal.session?.title || "Untitled Chat"}
      />
    </div>
  );
};

export default Sidebar;
