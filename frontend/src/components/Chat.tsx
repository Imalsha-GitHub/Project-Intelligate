import {
  CpuChipIcon,
  DocumentTextIcon,
  PaperAirplaneIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { chatAPI, knowledgeAPI } from "../services/api";
import { useAppStore, useAuthStore, useChatStore } from "../store";
import MessageContent from "./MessageContent";

interface PromptTemplate {
  id: string;
  title: string;
  description: string;
  content: string;
}

const Chat = () => {
  const [message, setMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [prompts, setPrompts] = useState<PromptTemplate[]>([]);
  const [showPrompts, setShowPrompts] = useState(true);

  const { currentSession, addMessage, setLoading, isLoading } = useChatStore();
  const { user } = useAuthStore();

  useEffect(() => {
    loadPromptTemplates();
  }, []);

  const loadPromptTemplates = async () => {
    try {
      const templates = await knowledgeAPI.getPromptTemplates();
      setPrompts(templates);
    } catch (error) {
      console.error("Failed to load prompt templates:", error);
    }
  };

  const handleSendMessage = async (messageText?: string) => {
    const textToSend = messageText || message;
    if (!textToSend.trim()) return;

    const wasNewChat = !currentSession || currentSession.messages.length === 0;

    setMessage("");
    setIsTyping(true);
    setShowPrompts(false);
    setLoading(true);

    // Create user message object to add to state immediately
    const userMessage = {
      id: Date.now(), // Temporary ID, will be replaced when we reload the session
      role: "user" as const,
      content: textToSend,
      timestamp: new Date().toISOString(),
    };

    // Add user message to state immediately for better UX
    addMessage(userMessage);

    try {
      const response = await chatAPI.sendMessage(
        textToSend,
        currentSession?.id
      );
      addMessage(response);

      // If this was a new session (no currentSession), reload sessions to get the new session
      if (!currentSession) {
        const sessions = await chatAPI.getSessions();
        const { setSessions, setCurrentSession } = useChatStore.getState();
        setSessions(sessions);
        // Set the most recent session as current (it should be the new one)
        if (sessions.length > 0) {
          const newestSession = sessions[0]; // Assuming sessions are ordered by most recent
          const fullSession = await chatAPI.getSession(newestSession.id);
          setCurrentSession(fullSession);
        }
      }

      // Show sidebar after first message on desktop
      if (wasNewChat && window.innerWidth >= 1024) {
        const { setSidebarOpen } = useAppStore.getState();
        setSidebarOpen(true);
      }

      toast.success("Message sent successfully");
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.detail || "Failed to send message";
      toast.error(errorMessage);
    } finally {
      setIsTyping(false);
      setLoading(false);
    }
  };

  const handlePromptSelect = (prompt: PromptTemplate) => {
    setMessage(prompt.content);
    setShowPrompts(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Conditional layout based on whether there are messages */}
      {currentSession?.messages?.length === 0 ? (
        /* Centered layout for new chat */
        <div className="flex-1 flex flex-col justify-center items-center p-3 sm:p-4 welcome-animation min-h-0">
          {/* Compact Welcome Section */}
          <div className="text-center mb-6 sm:mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-neutral-100 dark:bg-chatgpt-dark-surface rounded-full mb-3 sm:mb-4">
              <SparklesIcon className="h-6 w-6 sm:h-8 sm:w-8 text-neutral-600 dark:text-chatgpt-dark-text-secondary" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-chatgpt-light-text dark:text-chatgpt-dark-text mb-2 sm:mb-3">
              How can I help you today?
            </h1>
            <p className="text-sm sm:text-base text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary max-w-lg mx-auto px-4">
              I'm Intelligate, your AI assistant. Ask me anything!
            </p>
          </div>

          {/* Centered Message Input - Main Focus */}
          <div className="w-full max-w-2xl mx-auto mb-6 sm:mb-8">
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="flex-1">
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Message Intelligate..."
                  className="w-full px-4 sm:px-6 py-3 sm:py-4 border border-chatgpt-light-border dark:border-chatgpt-dark-border rounded-2xl focus:ring-2 focus:ring-neutral-400 focus:border-neutral-400 resize-none bg-chatgpt-light-bg dark:bg-chatgpt-dark-surface text-chatgpt-light-text dark:text-chatgpt-dark-text placeholder-chatgpt-light-text-secondary dark:placeholder-chatgpt-dark-text-secondary text-sm sm:text-base centered-input min-h-[48px] sm:min-h-[56px]"
                  rows={Math.min(message.split("\n").length, 3)}
                  disabled={isLoading}
                />
              </div>
              <button
                onClick={() => handleSendMessage()}
                disabled={!message.trim() || isLoading}
                className="flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 bg-neutral-700 hover:bg-neutral-800 disabled:bg-neutral-300 dark:disabled:bg-neutral-600 text-white rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center"
              >
                <PaperAirplaneIcon className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            </div>
          </div>

          {/* Compact Prompt Templates - Below the centered input */}
          {showPrompts && (
            <div className="w-full max-w-4xl mx-auto">
              <h3 className="text-sm sm:text-base font-medium text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary text-center mb-3 sm:mb-4">
                Or try these suggestions
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-2 sm:gap-3 max-h-48 overflow-y-auto custom-scrollbar">
                {prompts.slice(0, 6).map((prompt) => (
                  <div
                    key={prompt.id}
                    onClick={() => handlePromptSelect(prompt)}
                    className="suggestion-card group bg-chatgpt-light-bg dark:bg-chatgpt-dark-surface border border-chatgpt-light-border dark:border-chatgpt-dark-border rounded-lg p-3 sm:p-4 cursor-pointer hover:border-neutral-400 dark:hover:border-neutral-500"
                  >
                    <div className="flex items-start space-x-2">
                      <div className="flex-shrink-0">
                        <DocumentTextIcon className="h-4 w-4 sm:h-5 sm:w-5 text-neutral-500 dark:text-chatgpt-dark-text-secondary group-hover:text-neutral-600 dark:group-hover:text-chatgpt-dark-text" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs sm:text-sm font-medium text-chatgpt-light-text dark:text-chatgpt-dark-text group-hover:text-neutral-700 dark:group-hover:text-chatgpt-dark-text mb-1">
                          {prompt.title}
                        </h4>
                        <p className="text-xs text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary line-clamp-2">
                          {prompt.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Traditional chat layout with messages */
        <>
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {currentSession?.messages?.map((msg) => (
              <div key={msg.id} className={`chat-message ${msg.role}`}>
                {msg.role === "user" ? (
                  /* User Message - Compact right-aligned chat bubble */
                  <div className="py-2 sm:py-3">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6">
                      <div className="flex justify-end">
                        <div className="max-w-xs sm:max-w-md md:max-w-lg bg-chatgpt-light-user-bubble dark:bg-chatgpt-dark-user-bubble rounded-2xl px-4 py-2 sm:px-5 sm:py-3">
                          <div className="text-sm sm:text-base text-chatgpt-light-text dark:text-chatgpt-dark-text">
                            <MessageContent content={msg.content} role="user" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* AI Message - Full width like ChatGPT */
                  <div className="bg-chatgpt-light-bg dark:bg-chatgpt-dark-bg py-4 sm:py-6">
                    <div className="max-w-4xl mx-auto px-4 sm:px-6">
                      <div className="flex items-start space-x-3 sm:space-x-4">
                        <div className="flex-shrink-0">
                          <div className="w-7 h-7 sm:w-8 sm:h-8 bg-chatgpt-light-surface dark:bg-chatgpt-dark-surface rounded-full flex items-center justify-center">
                            <CpuChipIcon className="h-4 w-4 sm:h-4 sm:w-4 text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary" />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm sm:text-base text-chatgpt-light-text dark:text-chatgpt-dark-text">
                            <MessageContent
                              content={msg.content}
                              role="assistant"
                            />
                          </div>
                          <div className="flex items-center justify-between mt-2 text-xs text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary">
                            <span>
                              {new Date(msg.timestamp).toLocaleTimeString()}
                            </span>
                            {msg.tokens_used && (
                              <span className="flex items-center space-x-1">
                                <CpuChipIcon className="h-3 w-3" />
                                <span>{msg.tokens_used} tokens</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="bg-chatgpt-light-bg dark:bg-chatgpt-dark-bg py-4 sm:py-6">
                <div className="max-w-4xl mx-auto px-4 sm:px-6">
                  <div className="flex items-start space-x-3 sm:space-x-4">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 bg-chatgpt-light-surface dark:bg-chatgpt-dark-surface rounded-full flex items-center justify-center">
                      <CpuChipIcon className="h-4 w-4 sm:h-4 sm:w-4 text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary" />
                    </div>
                    <div className="flex-1">
                      <div className="typing-indicator">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Message Input */}
          <div className="bg-chatgpt-light-bg dark:bg-chatgpt-dark-bg border-t border-chatgpt-light-border dark:border-chatgpt-dark-border p-3 sm:p-4">
            <div className="flex items-center space-x-2 sm:space-x-3 max-w-4xl mx-auto">
              <div className="flex-1">
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Message Intelligate..."
                  className="w-full px-3 sm:px-4 py-2 sm:py-3 border border-chatgpt-light-border dark:border-chatgpt-dark-border rounded-2xl focus:ring-2 focus:ring-neutral-400 focus:border-neutral-400 resize-none bg-chatgpt-light-bg dark:bg-chatgpt-dark-surface text-chatgpt-light-text dark:text-chatgpt-dark-text placeholder-chatgpt-light-text-secondary dark:placeholder-chatgpt-dark-text-secondary text-sm sm:text-base min-h-[40px] sm:min-h-[48px]"
                  rows={Math.min(message.split("\n").length, 4)}
                  disabled={isLoading}
                />
              </div>
              <button
                onClick={() => handleSendMessage()}
                disabled={!message.trim() || isLoading}
                className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 bg-neutral-700 hover:bg-neutral-800 disabled:bg-neutral-300 dark:disabled:bg-neutral-600 text-white rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center"
              >
                <PaperAirplaneIcon className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Chat;
