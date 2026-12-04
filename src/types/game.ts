export type CharacterId = 'dilan' | 'anais' | 'villian' | 'narrator' | 'system' | 'player';

export type Gender = 'male' | 'female' | 'other';

export interface Character {
  id: CharacterId;
  name: string;
  displayName: string;
  color: string;
  avatar: string; // emoji or initial
  personality: string;
  speakingStyle: string;
  isPlayer: boolean;
  isNarrator: boolean;
  isSystem: boolean;
}

export type MessageType = 'dialogue' | 'narration' | 'system' | 'choice' | 'internal';

export interface Message {
  id: string;
  characterId: CharacterId;
  characterName: string;
  characterColor: string;
  characterAvatar: string;
  content: string;
  type: MessageType;
  timestamp: number;
  isTyping?: boolean;
  metadata?: {
    sceneId?: string;
    choices?: Choice[];
    internalThought?: string;
  };
}

export interface Choice {
  id: string;
  text: string;
  consequence?: string; // hint about what might happen
  leadsTo?: string; // scene id
}

export type MessageInput = {
  characterId: CharacterId;
  content: string;
  type?: MessageType;
  metadata?: Message['metadata'];
};

export interface Scene {
  id: string;
  title: string;
  description: string;
  charactersPresent: CharacterId[];
  narration?: string;
  choices?: Choice[];
  autoAdvance?: boolean;
  nextSceneId?: string;
  // Pre-scripted character messages to inject when scene loads (for initial flow without LLM)
  messages?: Array<{
    characterId: CharacterId;
    content: string;
    type?: MessageType;
    delayMs?: number;
  }>;
}

export interface GameState {
  currentSceneId: string | null;
  messages: Message[];
  playerName: string;
  playerGender: Gender;
  playerBackground: string;
  selectedCharacterId: CharacterId | null; // для превью: с кем общаться
  discoveredSecrets: string[];
  relationshipScores: Record<CharacterId, number>;
  flags: Record<string, boolean>;
  isLoading: boolean;
  isTyping: boolean;
  pendingChoices: Choice[];
  onboardingComplete: boolean;

  // Actions
  addMessage: (message: MessageInput) => void;
  addTypingIndicator: (characterId: CharacterId) => void;
  removeTypingIndicator: (characterId: CharacterId) => void;
  replaceTypingWithMessage: (characterId: CharacterId, content: string, type?: MessageType, metadata?: Message['metadata']) => void;
  setChoices: (choices: Choice[]) => void;
  clearChoices: () => void;
  setLoading: (loading: boolean) => void;
  setTyping: (typing: boolean) => void;
  setPlayerInfo: (name: string, background: string) => void;
  setPlayerName: (name: string) => void;
  setPlayerGender: (gender: Gender) => void;
  setSelectedCharacter: (characterId: CharacterId) => void;
  advanceScene: (sceneId: string, isAutoAdvance?: boolean) => Promise<void>;
  makeChoice: (choiceId: string) => Promise<void>;
  updateRelationship: (characterId: CharacterId, delta: number) => void;
  setFlag: (flag: string, value: boolean) => void;
  addSecret: (secret: string) => void;
  setOnboardingComplete: (complete: boolean) => void;
  resetGame: () => void;
  loadSave: () => void;
  saveGame: () => void;
}

export interface LLMRequest {
  systemPrompt: string;
  messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>;
  temperature?: number;
  maxTokens?: number;
}

export interface LLMResponse {
  content: string;
  usage?: {
    inputTokens: number;
    outputTokens: number;
  };
}