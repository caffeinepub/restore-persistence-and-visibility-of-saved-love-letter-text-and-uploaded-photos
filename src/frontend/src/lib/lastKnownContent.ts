import type { LoveLetter, Memory } from '../backend';
import { ExternalBlob } from '../backend';

const STORAGE_VERSION = '1.0';
const LOVE_LETTER_KEY = 'valentine_love_letter_v1';
const MEMORIES_KEY = 'valentine_memories_v1';

// Simplified memory structure for storage
interface StoredMemory {
  id: string;
  caption: string;
  imageUrl: string; // Direct URL from ExternalBlob
}

interface StoredLoveLetter {
  version: string;
  data: LoveLetter;
  timestamp: number;
}

interface StoredMemories {
  version: string;
  data: StoredMemory[];
  timestamp: number;
}

// Love Letter persistence
export function saveLastKnownLoveLetter(loveLetter: LoveLetter): void {
  try {
    const stored: StoredLoveLetter = {
      version: STORAGE_VERSION,
      data: loveLetter,
      timestamp: Date.now(),
    };
    localStorage.setItem(LOVE_LETTER_KEY, JSON.stringify(stored));
  } catch (error) {
    console.warn('Failed to save love letter to localStorage:', error);
  }
}

export function loadLastKnownLoveLetter(): LoveLetter | null {
  try {
    const item = localStorage.getItem(LOVE_LETTER_KEY);
    if (!item) return null;

    const stored: StoredLoveLetter = JSON.parse(item);
    
    // Validate version
    if (stored.version !== STORAGE_VERSION) {
      console.warn('Love letter storage version mismatch, clearing');
      localStorage.removeItem(LOVE_LETTER_KEY);
      return null;
    }

    return stored.data;
  } catch (error) {
    console.warn('Failed to load love letter from localStorage:', error);
    return null;
  }
}

// Memories persistence
export function saveLastKnownMemories(memories: Memory[]): void {
  try {
    // Convert memories to storable format
    const storedMemories: StoredMemory[] = memories.map(memory => ({
      id: memory.id,
      caption: memory.caption,
      imageUrl: memory.image.getDirectURL(),
    }));

    const stored: StoredMemories = {
      version: STORAGE_VERSION,
      data: storedMemories,
      timestamp: Date.now(),
    };

    localStorage.setItem(MEMORIES_KEY, JSON.stringify(stored));
  } catch (error) {
    console.warn('Failed to save memories to localStorage:', error);
  }
}

export function loadLastKnownMemories(): Memory[] | null {
  try {
    const item = localStorage.getItem(MEMORIES_KEY);
    if (!item) return null;

    const stored: StoredMemories = JSON.parse(item);
    
    // Validate version
    if (stored.version !== STORAGE_VERSION) {
      console.warn('Memories storage version mismatch, clearing');
      localStorage.removeItem(MEMORIES_KEY);
      return null;
    }

    // Rehydrate memories with ExternalBlob from URLs
    const memories: Memory[] = stored.data.map(storedMemory => ({
      id: storedMemory.id,
      caption: storedMemory.caption,
      image: ExternalBlob.fromURL(storedMemory.imageUrl),
    }));

    return memories;
  } catch (error) {
    console.warn('Failed to load memories from localStorage:', error);
    return null;
  }
}

export function clearLastKnownContent(): void {
  try {
    localStorage.removeItem(LOVE_LETTER_KEY);
    localStorage.removeItem(MEMORIES_KEY);
  } catch (error) {
    console.warn('Failed to clear localStorage:', error);
  }
}
