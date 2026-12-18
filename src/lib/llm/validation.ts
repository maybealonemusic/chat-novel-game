import { CHAT_CHARACTERS } from './characterPrompts';

export const VALID_CHAT_IDS = ['golden_youth', 'street_kids', 'night_shadow'] as const;
export const VALID_MESSAGE_TYPES = ['dialogue', 'narration', 'internal'] as const;

// Valid character IDs per chat (including narrator)
export const VALID_CHARACTER_IDS: Record<string, string[]> = {
  golden_youth: [...CHAT_CHARACTERS.golden_youth, 'narrator'],
  street_kids: [...CHAT_CHARACTERS.street_kids, 'narrator'],
  night_shadow: [...CHAT_CHARACTERS.night_shadow, 'narrator']
};

/**
 * Validate LLM response structure and content
 * Returns only valid messages, logs warnings for invalid ones
 */
export function validateResponses(responses: any, chatId: string): any[] {
  if (!Array.isArray(responses)) {
    console.warn('[validateResponses] Response is not an array');
    return [];
  }

  const validIds = VALID_CHARACTER_IDS[chatId] || VALID_CHARACTER_IDS.golden_youth;

  const validResponses = responses.filter((msg: any, index: number) => {
    // Check required fields
    if (!msg || typeof msg !== 'object') {
      console.warn(`[validateResponses] Message ${index} is not an object`);
      return false;
    }

    if (!msg.characterId || typeof msg.characterId !== 'string') {
      console.warn(`[validateResponses] Message ${index} missing or invalid characterId`);
      return false;
    }

    if (!msg.content || typeof msg.content !== 'string') {
      console.warn(`[validateResponses] Message ${index} missing or invalid content`);
      return false;
    }

    if (!msg.type || !VALID_MESSAGE_TYPES.includes(msg.type)) {
      console.warn(`[validateResponses] Message ${index} missing or invalid type: ${msg.type}`);
      return false;
    }

    // Validate characterId against allowed list for this chat
    if (!validIds.includes(msg.characterId)) {
      console.warn(`[validateResponses] Message ${index} has invalid characterId for chat ${chatId}: ${msg.characterId}. Valid: ${validIds.join(', ')}`);
      return false;
    }

    // Optional: validate delayMs if present
    if (msg.delayMs !== undefined && (typeof msg.delayMs !== 'number' || msg.delayMs < 0 || msg.delayMs > 10000)) {
      console.warn(`[validateResponses] Message ${index} has invalid delayMs: ${msg.delayMs}`);
      return false;
    }

    return true;
  });

  if (validResponses.length !== responses.length) {
    console.warn(`[validateResponses] Filtered ${responses.length - validResponses.length} invalid messages`);
  }

  return validResponses;
}

/**
 * Validate and normalize selectedChatId
 */
export function validateChatId(selectedChatId: string): string {
  if (VALID_CHAT_IDS.includes(selectedChatId as typeof VALID_CHAT_IDS[number])) {
    return selectedChatId;
  }
  console.warn(`[validateChatId] Invalid selectedChatId: ${selectedChatId}, defaulting to golden_youth`);
  return 'golden_youth';
}

/**
 * Server-side derive charactersPresent from chatId for security
 * (Don't trust client-provided charactersPresent)
 */
export function getServerCharactersPresent(chatId: string): string[] {
  const chatChars = CHAT_CHARACTERS[chatId] || CHAT_CHARACTERS.golden_youth;
  return ['narrator', 'system', ...chatChars];
}