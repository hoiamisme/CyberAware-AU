/**
 * Utility functions for formatting and cleaning content
 */

/**
 * Clean markdown symbols and format content for display
 * @param content - Raw content string that may contain markdown
 * @returns Cleaned HTML string ready for display
 */
export function cleanAndFormatContent(content: string): string {
  if (!content) return '';
  
  return content
    // Remove markdown headers (# ## ### etc.)
    .replace(/#+\s*/g, '')
    // Convert **bold** to <strong>
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    // Convert *italic* to <em>
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    // Convert markdown unordered lists to bullet points
    .replace(/^\s*[-*+]\s+/gm, '• ')
    // Remove numbered list markers (1. 2. etc.)
    .replace(/^\s*\d+\.\s+/gm, '')
    // Convert newlines to <br>
    .replace(/\n/g, '<br>')
    // Clean up multiple consecutive spaces
    .replace(/\s{2,}/g, ' ')
    // Trim whitespace
    .trim();
}

/**
 * Strip all markdown and HTML for plain text display
 * @param content - Content with markdown/HTML
 * @returns Plain text content
 */
export function stripMarkdown(content: string): string {
  if (!content) return '';
  
  return content
    // Remove markdown headers
    .replace(/#+\s*/g, '')
    // Remove bold/italic markers
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    // Remove list markers
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    // Remove HTML tags
    .replace(/<[^>]*>/g, '')
    // Clean up whitespace
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/**
 * Extract headings from markdown content
 * @param content - Content with markdown headers
 * @returns Array of headings with their level and text
 */
export function extractHeadings(content: string): { level: number; text: string }[] {
  if (!content) return [];
  
  const headingRegex = /^(#{1,6})\s+(.+)$/gm;
  const headings: { level: number; text: string }[] = [];
  let match;
  
  while ((match = headingRegex.exec(content)) !== null) {
    headings.push({
      level: match[1].length,
      text: match[2].trim()
    });
  }
  
  return headings;
}
