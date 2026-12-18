export {
  CHARACTER_PROMPTS,
  CHAT_CHARACTERS
} from './characterPrompts';

export {
  buildSystemPrompt,
  type BuildSystemPromptOptions
} from './systemPrompt';

export {
  tryNvidia,
  tryGroq,
  tryOpenRouter
} from './providers';

export {
  getFallbackResponses
} from './fallbacks';

export {
  buildMessages,
  parseJSONResponse,
  getLastPlayerMessage
} from './utils';

export {
  validateResponses,
  validateChatId,
  getServerCharactersPresent,
  VALID_CHAT_IDS,
  VALID_MESSAGE_TYPES,
  VALID_CHARACTER_IDS
} from './validation';

export {
  recordMetric,
  getMetrics,
  getMetricsSummary,
  clearMetrics
} from './metrics';

// Chat metadata for providers
export const CHAT_NAMES: Record<string, string> = {
  golden_youth: 'ЗОЛОТАЯ МОЛОДЕЖЬ',
  street_kids: 'ДЕТИ УЛИЦ',
  night_shadow: 'ТЕНЬ НОЧИ'
};

export const CHAT_VIBES: Record<string, string> = {
  golden_youth: 'Роскошь, цинизм, опасные игры. Дети олигархов играют во власть.',
  street_kids: 'Братство, драйв, лояльность. Crew с улиц по понятиям.',
  night_shadow: 'Нуар, профессионализм, тайны. Подполье, наёмники, хакеры.'
};