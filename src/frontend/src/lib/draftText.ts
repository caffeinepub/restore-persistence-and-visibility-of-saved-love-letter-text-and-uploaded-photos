import type { LoveLetter, Memory, Reason } from '../backend';

export interface DraftSection {
  title: string;
  content: string[];
}

export function buildDraftSections(
  loveLetter: LoveLetter | undefined,
  reasons: Reason[] | undefined,
  memories: Memory[] | undefined
): DraftSection[] {
  const sections: DraftSection[] = [];

  // Love Letter Section
  if (loveLetter) {
    const content: string[] = [];
    if (loveLetter.title) {
      content.push(loveLetter.title);
    }
    if (loveLetter.subtitle) {
      content.push(loveLetter.subtitle);
    }
    if (loveLetter.message) {
      content.push('');
      content.push(loveLetter.message);
    }
    
    if (content.length > 0) {
      sections.push({
        title: 'Love Letter',
        content,
      });
    }
  }

  // Reasons Section
  if (reasons && reasons.length > 0) {
    const content = reasons.map((reason, index) => `${index + 1}. ${reason.text}`);
    sections.push({
      title: 'Reasons I Love You',
      content,
    });
  }

  // Memories Section
  if (memories && memories.length > 0) {
    const content = memories
      .filter(memory => memory.caption && memory.caption.trim())
      .map((memory, index) => `Memory ${index + 1}: ${memory.caption}`);
    
    if (content.length > 0) {
      sections.push({
        title: 'Our Memories',
        content,
      });
    }
  }

  return sections;
}

export function buildPlainTextDraft(sections: DraftSection[]): string {
  if (sections.length === 0) {
    return 'No content available yet. Start editing to create your draft!';
  }

  return sections
    .map(section => {
      const header = `=== ${section.title.toUpperCase()} ===`;
      const body = section.content.join('\n');
      return `${header}\n\n${body}`;
    })
    .join('\n\n\n');
}
