import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { 
  ClipboardIcon, 
  CheckIcon 
} from '@heroicons/react/24/outline';
import { useAppStore } from '../store';

interface MessageContentProps {
  content: string;
  className?: string;
  role?: 'user' | 'assistant';
}

interface CodeBlockProps {
  language: string;
  code: string;
  isDark: boolean;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ language, code, isDark }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  return (
    <div className="relative group my-2 sm:my-4">
      <div className="flex items-center justify-between bg-chatgpt-light-surface dark:bg-chatgpt-dark-surface px-2 sm:px-4 py-1.5 sm:py-2 rounded-t-lg border-b border-chatgpt-light-border dark:border-chatgpt-dark-border">
        <span className="text-xs font-medium text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary uppercase">
          {language || 'code'}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center space-x-1 px-1.5 sm:px-2 py-0.5 sm:py-1 text-xs bg-chatgpt-light-bg dark:bg-chatgpt-dark-surface-hover border border-chatgpt-light-border dark:border-chatgpt-dark-border rounded hover:bg-chatgpt-light-surface-hover dark:hover:bg-chatgpt-dark-surface transition-colors duration-200"
          title="Copy code"
        >
          {copied ? (
            <>
              <CheckIcon className="h-3 w-3 text-chatgpt-accent" />
              <span className="text-chatgpt-accent hidden sm:inline">Copied!</span>
            </>
          ) : (
            <>
              <ClipboardIcon className="h-3 w-3 text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary" />
              <span className="text-chatgpt-light-text-secondary dark:text-chatgpt-dark-text-secondary hidden sm:inline">Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="rounded-b-lg overflow-hidden">
        <SyntaxHighlighter
          language={language.toLowerCase()}
          style={isDark ? oneDark : oneLight}
          customStyle={{
            margin: 0,
            borderRadius: 0,
            fontSize: '0.75rem',
            lineHeight: '1.4',
          }}
          className="text-xs sm:text-sm"
          showLineNumbers={code.split('\n').length > 5}
          wrapLines={true}
          wrapLongLines={true}
        >
          {code}
        </SyntaxHighlighter>
      </div>
    </div>
  );
};

interface ContentPart {
  type: 'text' | 'code';
  content: string;
  language?: string;
}

const MessageContent: React.FC<MessageContentProps> = ({ content, className = '', role = 'assistant' }) => {
  const { darkMode } = useAppStore();

  // Determine text colors based on role
  // User messages use theme-appropriate colors for readability
  // Assistant messages use theme-appropriate colors
  const getTextColors = () => {
    if (role === 'user') {
      return {
        heading: 'text-chatgpt-light-text dark:text-chatgpt-dark-text',
        paragraph: 'text-chatgpt-light-text dark:text-chatgpt-dark-text',
        bold: 'text-chatgpt-light-text dark:text-chatgpt-dark-text'
      };
    } else {
      return {
        heading: 'text-chatgpt-light-text dark:text-chatgpt-dark-text',
        paragraph: 'text-chatgpt-light-text dark:text-chatgpt-dark-text', 
        bold: 'text-chatgpt-light-text dark:text-chatgpt-dark-text'
      };
    }
  };

  const textColors = getTextColors();

  // Function to render formatted text with markdown-style support
  const renderFormattedText = (text: string) => {
    const lines = text.split('\n');
    const elements: React.ReactNode[] = [];
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // Check for headings
      if (line.startsWith('### ')) {
        elements.push(
          <h3 key={i} className={`text-base sm:text-lg font-bold ${textColors.heading} mt-4 mb-2 first:mt-0`}>
            {processInlineFormatting(line.substring(4))}
          </h3>
        );
      } else if (line.startsWith('## ')) {
        elements.push(
          <h2 key={i} className={`text-lg sm:text-xl font-bold ${textColors.heading} mt-5 mb-3 first:mt-0`}>
            {processInlineFormatting(line.substring(3))}
          </h2>
        );
      } else if (line.startsWith('# ')) {
        elements.push(
          <h1 key={i} className={`text-xl sm:text-2xl font-bold ${textColors.heading} mt-6 mb-4 first:mt-0`}>
            {processInlineFormatting(line.substring(2))}
          </h1>
        );
      } else if (line.trim() === '') {
        // Empty line for spacing
        elements.push(<div key={i} className="h-3"></div>);
      } else {
        // Regular paragraph
        elements.push(
          <p key={i} className={`text-sm sm:text-base ${textColors.paragraph} leading-relaxed mb-3 last:mb-0`}>
            {processInlineFormatting(line)}
          </p>
        );
      }
    }
    
    return elements;
  };

  // Function to process inline formatting (bold, etc.)
  const processInlineFormatting = (text: string): React.ReactNode => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={index} className={`font-bold ${textColors.bold}`}>
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  // Parse content to separate text and code blocks
  const parseContent = (text: string): ContentPart[] => {
    // Regex to match code blocks with optional language
    const codeBlockRegex = /```(\w+)?\n?([\s\S]*?)```/g;
    const parts: ContentPart[] = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(text)) !== null) {
      // Add text before code block
      if (match.index > lastIndex) {
        const textContent = text.slice(lastIndex, match.index).trim();
        if (textContent) {
          parts.push({ type: 'text', content: textContent });
        }
      }

      // Add code block
      const language = match[1] || 'text';
      const code = match[2].trim();
      parts.push({ type: 'code', content: code, language });

      lastIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (lastIndex < text.length) {
      const remainingText = text.slice(lastIndex).trim();
      if (remainingText) {
        parts.push({ type: 'text', content: remainingText });
      }
    }

    return parts.length > 0 ? parts : [{ type: 'text', content: text }];
  };

  const contentParts = parseContent(content);

  return (
    <div className={className}>
      {contentParts.map((part, index) => {
        if (part.type === 'code') {
          return (
            <CodeBlock
              key={index}
              language={part.language || 'text'}
              code={part.content}
              isDark={darkMode}
            />
          );
        } else {
          // For user messages, don't use prose styling to avoid color conflicts
          // For assistant messages, use prose styling but with our custom colors
          const wrapperClass = role === 'user' 
            ? "max-w-none" 
            : "prose prose-sm dark:prose-invert max-w-none [&>*]:!text-inherit";
          
          return (
            <div key={index} className={wrapperClass}>
              {renderFormattedText(part.content)}
            </div>
          );
        }
      })}
    </div>
  );
};

export default MessageContent;
