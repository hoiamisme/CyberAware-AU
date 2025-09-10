/**
 * Utility to clean markdown symbols from text content
 */

export function cleanMarkdown(text: string | null | undefined): string {
  if (!text) return '';
  
  return text
    // Remove markdown headers (# ## ### #### ##### ######)
    .replace(/^#{1,6}\s+/gm, '')
    // Remove bold/italic markers (** __ * _)
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/_(.*?)_/g, '$1')
    // Remove code blocks (```)
    .replace(/```[\s\S]*?```/g, '')
    // Remove inline code (`)
    .replace(/`([^`]+)`/g, '$1')
    // Remove links [text](url)
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove images ![alt](url)
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    // Remove horizontal rules (--- or ***)
    .replace(/^(---|\*\*\*)$/gm, '')
    // Remove list markers (- * +)
    .replace(/^[\s]*[-\*\+]\s+/gm, '')
    // Remove numbered lists (1. 2. etc)
    .replace(/^[\s]*\d+\.\s+/gm, '')
    // Remove blockquotes (>)
    .replace(/^>\s+/gm, '')
    // Remove extra whitespace and trim
    .replace(/\n\s*\n/g, '\n')
    .replace(/^\s+|\s+$/g, '')
    .trim();
}

export function cleanMarkdownForDisplay(content: string | null | undefined): string {
  const cleaned = cleanMarkdown(content);
  
  // Convert to paragraphs for better display
  return cleaned
    .split('\n')
    .filter(line => line.trim().length > 0)
    .map(line => line.trim())
    .join('\n\n');
}
