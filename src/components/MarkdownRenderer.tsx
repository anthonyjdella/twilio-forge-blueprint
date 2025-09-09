'use client';

import { marked } from 'marked';
import { useMemo, useState, useEffect } from 'react';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

export default function MarkdownRenderer({ content, className = '' }: MarkdownRendererProps) {
  const [isClient, setIsClient] = useState(false);
  
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Syntax highlighting will be handled by Prism.js

  // Add copy functionality and syntax highlighting to terminal blocks after render
  useEffect(() => {
    if (!isClient) return;

    const addCopyButtons = () => {
      const terminalBlocks = document.querySelectorAll('.terminal-block');
      
      terminalBlocks.forEach((block, index) => {
        // Skip if copy button already exists
        if (block.querySelector('.copy-button')) return;
        
        const header = block.querySelector('.bg-gray-800');
        const codeElement = block.querySelector('code');
        
        if (header && codeElement) {
          const codeText = codeElement.textContent || '';
          
          // Check if this is a JavaScript code block
          const langIndicator = header.querySelector('.text-gray-400');
          const language = langIndicator?.textContent?.toLowerCase() || '';
          const isJavaScript = ['javascript', 'js', 'jsx', 'typescript', 'ts', 'tsx'].includes(language);
          
          // Decode HTML entities for pattern matching  
          const tempDiv = document.createElement('div');
          tempDiv.innerHTML = codeText;
          const decodedText = tempDiv.textContent || tempDiv.innerText || codeText;
          
          // Apply Prism.js syntax highlighting for JavaScript code
          if (isJavaScript && codeElement && !codeElement.classList.contains('prism-highlighted')) {
            // Dynamic import of Prism.js to avoid SSR issues
            import('prismjs').then(async (Prism) => {
              // Import JavaScript language support
              await import('prismjs/components/prism-javascript');
              
              // Get the code text and clean it
              const codeText = codeElement.textContent || '';
              
              // Apply Prism syntax highlighting
              const highlightedCode = Prism.default.highlight(codeText, Prism.default.languages.javascript, 'javascript');
              codeElement.innerHTML = highlightedCode;
              codeElement.classList.add('prism-highlighted');
            }).catch(console.error);
          }
          
          // Create copy button
          const copyButton = document.createElement('button');
          copyButton.className = 'copy-button text-gray-400 hover:text-white transition-colors p-0 rounded hover:bg-gray-700 ml-2 inline-flex items-center justify-center w-4 h-4';
          copyButton.title = 'Copy code';
          copyButton.innerHTML = `
            <svg class="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
            </svg>
          `;
          
          // Add click handler
          copyButton.addEventListener('click', async () => {
            try {
              await navigator.clipboard.writeText(codeText);
              // Show success feedback
              const originalHTML = copyButton.innerHTML;
              copyButton.innerHTML = `
                <svg class="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                </svg>
              `;
              setTimeout(() => {
                copyButton.innerHTML = originalHTML;
              }, 2000);
            } catch (err) {
              console.error('Failed to copy:', err);
            }
          });
          
          // Find the language indicator and add button right after it (reuse langIndicator)
          if (langIndicator && langIndicator.parentNode) {
            // Insert the copy button directly after the language indicator
            langIndicator.parentNode.insertBefore(copyButton, langIndicator.nextSibling);
          }
        }
      });
    };

    // Add copy buttons after a short delay to ensure DOM is ready
    const timer = setTimeout(addCopyButtons, 100);
    
    return () => clearTimeout(timer);
  }, [isClient, content]); // Re-run when content changes

  const renderedContent = useMemo(() => {
    // Only process content on client-side to prevent hydration mismatch
    if (!isClient) {
      return '';
    }
    
    
    // Handle non-string content by converting it
    let processedContent = content;
    
    if (typeof content !== 'string') {
      console.warn('MarkdownRenderer received non-string content:', content, 'Type:', typeof content);
      
      // Try to convert object content to string
      if (content && typeof content === 'object') {
        // If it has a content property, use that
        if ('content' in content && typeof content.content === 'string') {
          processedContent = content.content;
        }
        // If it has a text property, use that
        else if ('text' in content && typeof content.text === 'string') {
          processedContent = content.text;
        }
        // Otherwise, try to stringify it
        else {
          try {
            processedContent = JSON.stringify(content, null, 2);
          } catch {
            processedContent = '[Invalid content object]';
          }
        }
      } else {
        processedContent = String(content || '');
      }
    }
    
    if (!processedContent || processedContent.trim() === '') {
      return '<p class="text-gray-500">No content available</p>';
    }

    try {
      // Use basic marked parsing with simple configuration
      marked.setOptions({
        breaks: true,
        gfm: true,
        langPrefix: 'language-',
        highlight: null,
      });

      // Simple approach - just parse the markdown and then post-process
      const baseResult = marked.parse(processedContent) as string;
      
      // Base parsing complete
      
      // Post-process the HTML to apply our custom styling
      let styledResult = baseResult;
      
      // Style headings - NO INLINE STYLES, LET CSS HANDLE IT
      styledResult = styledResult.replace(
        /<h1([^>]*)>(.*?)<\/h1>/g, 
        '<h1 class="text-3xl font-bold mt-8 mb-6 text-primary-navy border-b-2 border-accent-red-light pb-2">$2</h1>'
      );
      styledResult = styledResult.replace(
        /<h2([^>]*)>(.*?)<\/h2>/g, 
        '<h2 class="text-xl font-semibold mb-3 text-primary-navy bg-accent-gray-lightest px-4 py-2 rounded-lg border-l-4 border-accent-red-light mt-6 mb-4">$2</h2>'
      );
      styledResult = styledResult.replace(
        /<h3([^>]*)>(.*?)<\/h3>/g, 
        '<h3 class="text-lg font-medium mt-4 mb-2 text-primary-navy">$2</h3>'
      );
      // h4-h6 styling is handled by CSS - no inline classes needed
      // Remove any existing classes to let CSS take over
      styledResult = styledResult.replace(
        /<h([4-6])([^>]*)>(.*?)<\/h[4-6]>/g, 
        '<h$1>$3</h$1>'
      );
      
      // Style links
      styledResult = styledResult.replace(
        /<a\s+href="([^"]*)"([^>]*)>/g, 
        '<a href="$1" target="_blank" rel="noopener noreferrer" class="text-blue-600 hover:text-blue-800 underline">'
      );
      
      // Process ALL code blocks with consistent terminal styling and multi-line command support
      styledResult = styledResult.replace(
        /<pre><code class="language-([^"]*)">([\s\S]*?)<\/code><\/pre>/g,
        (_match: string, lang: string, codeContent: string) => {
          let decodedContent = codeContent
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&#x27;/g, "'")
            // Format multi-line commands properly for bash/shell
            .replace(lang === 'bash' ? /&&\s*/g : /(?!.*)/g, ' &&\n')
            .replace(lang === 'bash' ? /;\s*/g : /(?!.*)/g, ';\n')
            .replace(lang === 'bash' ? /\|\s*/g : /(?!.*)/g, ' |\n');
          
          const displayLang = lang || 'code';
          const isShell = ['bash', 'sh', 'shell', 'zsh'].includes(lang);
          const isJavaScript = ['javascript', 'js', 'jsx', 'typescript', 'ts', 'tsx'].includes(lang);
          
          // Syntax highlighting will be applied via DOM manipulation after render
          
          return `<div class="rounded-xl overflow-hidden shadow-2xl border border-gray-700 bg-gray-900 terminal-block">
            <div class="bg-gray-800 px-4 py-3 flex items-center justify-between border-b border-gray-600">
              <div class="flex items-center space-x-3">
                <div class="flex space-x-2">
                  <div class="w-3 h-3 rounded-full bg-red-500 shadow-sm terminal-dot"></div>
                  <div class="w-3 h-3 rounded-full bg-yellow-400 shadow-sm terminal-dot"></div>
                  <div class="w-3 h-3 rounded-full bg-green-500 shadow-sm terminal-dot"></div>
                </div>
                <div class="text-gray-300 text-xs font-mono ml-2">Terminal</div>
              </div>
              <div class="text-gray-400 text-xs font-mono">${displayLang}</div>
            </div>
            <pre class="bg-gray-900 text-white overflow-x-auto font-mono text-sm leading-loose tracking-wide terminal-content" style="margin-top: 80px !important; padding: 24px !important; color: white !important;"><code class="font-mono text-white terminal-code" style="padding-left: 16px !important; display: block !important; color: white !important;">${decodedContent}</code></pre>
          </div>`;
        }
      );
      
      // Remove any empty paragraphs or paragraphs that might contain only terminal blocks
      styledResult = styledResult.replace(
        /<p[^>]*>\s*<div[^>]*class="[^"]*terminal-block[^"]*"[^>]*>/g,
        '<div class="rounded-xl overflow-hidden shadow-2xl border border-gray-700 bg-gray-900 terminal-block">'
      );
      
      // Remove any closing </p> tags that might be after terminal blocks
      styledResult = styledResult.replace(
        /<\/div>\s*<\/p>/g,
        '</div>'
      );

      // Style paragraphs - NO INLINE STYLES (AFTER code block processing)
      styledResult = styledResult.replace(
        /<p([^>]*)>/g, 
        '<p class="text-gray-800 leading-relaxed mb-4">'
      );
      

      // Handle code blocks without language classes
      styledResult = styledResult.replace(
        /<pre><code([^>]*)>([\s\S]*?)<\/code><\/pre>/g,
        (_match: string, _attrs: string, codeContent: string) => {
          let decodedContent = codeContent
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&#x27;/g, "'");
          
          // Syntax highlighting will be applied via DOM manipulation after render
          
          return `<div class="rounded-xl overflow-hidden shadow-2xl border border-gray-700 bg-gray-900 terminal-block">
            <div class="bg-gray-800 px-4 py-3 flex items-center justify-between border-b border-gray-600">
              <div class="flex items-center space-x-3">
                <div class="flex space-x-2">
                  <div class="w-3 h-3 rounded-full bg-red-500 shadow-sm terminal-dot"></div>
                  <div class="w-3 h-3 rounded-full bg-yellow-400 shadow-sm terminal-dot"></div>
                  <div class="w-3 h-3 rounded-full bg-green-500 shadow-sm terminal-dot"></div>
                </div>
                <div class="text-gray-300 text-xs font-mono ml-2">Terminal</div>
              </div>
              <div class="text-gray-400 text-xs font-mono">bash</div>
            </div>
            <pre class="bg-gray-900 text-white overflow-x-auto font-mono text-sm leading-loose tracking-wide terminal-content" style="margin-top: 80px !important; padding: 24px !important; color: white !important;"><code class="font-mono text-white terminal-code" style="padding-left: 16px !important; display: block !important; color: white !important;">${decodedContent}</code></pre>
          </div>`;
        }
      );

      
      // Style lists - NO INLINE STYLES
      styledResult = styledResult.replace(
        /<ol([^>]*)>/g, 
        '<ol class="list-decimal ml-6 my-4 space-y-2">'
      );
      styledResult = styledResult.replace(
        /<ul([^>]*)>/g, 
        '<ul class="list-disc ml-6 my-4 space-y-2">'
      );
      
      // Style all list items - NO INLINE STYLES
      styledResult = styledResult.replace(
        /<li([^>]*)>/g, 
        '<li class="text-gray-900">'
      );
      
      // Style task lists (checkboxes) - keep accent color only
      styledResult = styledResult.replace(
        /<input type="checkbox"([^>]*?)>/g, 
        '<input type="checkbox"$1 class="mr-2 align-middle" style="accent-color: #F22F46; margin-top: -2px;">'
      );
      
      // Fix checklist items - NO INLINE COLOR STYLES
      styledResult = styledResult.replace(
        /<li([^>]*?)>\s*<input type="checkbox"/g, 
        '<li class="flex items-start gap-2" style="list-style: none; margin-left: -1.5rem;"><input type="checkbox"'
      );
      
      // Style blockquotes - NO INLINE STYLES
      styledResult = styledResult.replace(
        /<blockquote([^>]*)>/g, 
        '<blockquote class="border-l-4 border-gray-300 pl-4 py-2 my-4 bg-gray-50 italic">'
      );
      
      // Convert GitHub-style callouts and special info boxes - NO INLINE COLOR STYLES
      styledResult = styledResult.replace(
        /<blockquote([^>]*?)>\s*<p([^>]*?)>\s*\[!NOTE\]\s*(.*?)<\/p>\s*<\/blockquote>/gs,
        '<div class="my-6 p-4 rounded-lg border-l-4 border-blue-500 bg-blue-50"><div class="flex items-center mb-3"><svg class="w-5 h-5 text-blue-600 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"></path></svg><span class="font-semibold text-blue-800 text-sm uppercase tracking-wide">Note</span></div><div class="text-blue-900 text-sm leading-relaxed">$3</div></div>'
      );
      
      styledResult = styledResult.replace(
        /<blockquote([^>]*?)>\s*<p([^>]*?)>\s*\[!IMPORTANT\]\s*(.*?)<\/p>\s*<\/blockquote>/gs,
        '<div class="my-6 p-4 rounded-lg border-l-4 border-red-500 bg-red-50"><div class="flex items-center mb-3"><svg class="w-5 h-5 text-red-600 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path></svg><span class="font-semibold text-red-800 text-sm uppercase tracking-wide">Important</span></div><div class="text-red-900 text-sm leading-relaxed">$3</div></div>'
      );
      
      styledResult = styledResult.replace(
        /<blockquote([^>]*?)>\s*<p([^>]*?)>\s*\[!WARNING\]\s*(.*?)<\/p>\s*<\/blockquote>/gs,
        '<div class="my-6 p-4 rounded-lg border-l-4 border-yellow-500 bg-yellow-50"><div class="flex items-center mb-3"><svg class="w-5 h-5 text-yellow-600 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path></svg><span class="font-semibold text-yellow-800 text-sm uppercase tracking-wide">Warning</span></div><div class="text-yellow-900 text-sm leading-relaxed">$3</div></div>'
      );
      
      styledResult = styledResult.replace(
        /<blockquote([^>]*?)>\s*<p([^>]*?)>\s*\[!TIP\]\s*(.*?)<\/p>\s*<\/blockquote>/gs,
        '<div class="my-6 p-4 rounded-lg border-l-4 border-green-500 bg-green-50"><div class="flex items-center mb-3"><svg class="w-5 h-5 text-green-600 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clip-rule="evenodd"></path></svg><span class="font-semibold text-green-800 text-sm uppercase tracking-wide">Tip</span></div><div class="text-green-900 text-sm leading-relaxed">$3</div></div>'
      );
      
      // Legacy format support - NO INLINE COLOR STYLES
      styledResult = styledResult.replace(
        /<blockquote([^>]*?)>\s*<p([^>]*?)>\s*\*\*Note:\*\*(.*?)<\/p>\s*<\/blockquote>/gs,
        '<div class="my-6 p-4 rounded-lg border-l-4 border-blue-500 bg-blue-50"><div class="flex items-center mb-3"><svg class="w-5 h-5 text-blue-600 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"></path></svg><span class="font-semibold text-blue-800 text-sm uppercase tracking-wide">Note</span></div><div class="text-blue-900 text-sm leading-relaxed">$3</div></div>'
      );
      
      return styledResult;
    } catch (error) {
      // Fallback to escaped HTML content - NO INLINE STYLES
      const escapedContent = processedContent
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n\n/g, '</p><p class="text-gray-800 leading-relaxed mb-4">')
        .replace(/\n/g, '<br>');
      return `<div class="text-gray-800"><p class="text-gray-800 leading-relaxed mb-4">${escapedContent}</p></div>`;
    }
  }, [content, isClient]);

  // Prevent hydration mismatch by only rendering on client
  if (!isClient) {
    return (
      <div className={`prose max-w-none markdown-content ${className}`}>
        <div className="animate-pulse bg-gray-200 h-4 w-3/4 mb-2"></div>
        <div className="animate-pulse bg-gray-200 h-4 w-1/2 mb-2"></div>
        <div className="animate-pulse bg-gray-200 h-4 w-2/3"></div>
      </div>
    );
  }

  return (
    <div 
      className={`prose max-w-none markdown-content ${className}`}
      dangerouslySetInnerHTML={{ __html: renderedContent }}
    />
  );
}