import { create } from 'zustand';
import { useShallow } from 'zustand/shallow';
import type { GameState, Message, Choice, CharacterId, Gender, ChatId } from '../types/game';
import { CHARACTERS } from '../data/characters';
import { getScene } from '../data/scenes';
import { CHAT_CHARACTERS } from '../lib/llm/characterPrompts';

// Stable selectors for Zustand v5 (prevents "getSnapshot should be cached" error)
const selectMessages = (state: GameState) => state.messages;
const selectPendingChoices = (state: GameState) => state.pendingChoices;
const selectIsLoading = (state: GameState) => state.isLoading;
const selectIsTyping = (state: GameState) => state.isTyping;
const selectCurrentSceneId = (state: GameState) => state.currentSceneId;
const selectPlayerInfo = (state: GameState) => ({ name: state.playerName, gender: state.playerGender, background: state.playerBackground, selectedChatId: state.selectedChatId });
const selectRelationships = (state: GameState) => state.relationshipScores;
const selectFlags = (state: GameState) => state.flags;
const selectOnboardingComplete = (state: GameState) => state.onboardingComplete;
const selectAdvanceScene = (state: GameState) => state.advanceScene;
const selectLoadSave = (state: GameState) => state.loadSave;
const selectResetGame = (state: GameState) => state.resetGame;
const selectMakeChoice = (state: GameState) => state.makeChoice;
const selectAddMessage = (state: GameState) => state.addMessage;
const selectSetChoices = (state: GameState) => state.setChoices;
const selectClearChoices = (state: GameState) => state.clearChoices;
const selectSetLoading = (state: GameState) => state.setLoading;
const selectSetTyping = (state: GameState) => state.setTyping;
const selectSetPlayerInfo = (state: GameState) => state.setPlayerInfo;
const selectSetPlayerName = (state: GameState) => state.setPlayerName;
const selectSetPlayerGender = (state: GameState) => state.setPlayerGender;
const selectSetSelectedChat = (state: GameState) => state.setSelectedChat;
const selectUpdateRelationship = (state: GameState) => state.updateRelationship;
const selectSetFlag = (state: GameState) => state.setFlag;
const selectAddSecret = (state: GameState) => state.addSecret;
const selectSetOnboardingComplete = (state: GameState) => state.setOnboardingComplete;
const selectSaveGame = (state: GameState) => state.saveGame;

const STORAGE_KEY = 'golden-chat-save';

// Debounce timer for localStorage saves
let saveDebounceTimer: ReturnType<typeof setTimeout> | null = null;
const SAVE_DEBOUNCE_MS = 300;

function debouncedSaveToStorage(partialState: Partial<GameState>) {
  if (saveDebounceTimer) clearTimeout(saveDebounceTimer);
  saveDebounceTimer = setTimeout(() => {
    // Merge with current full state before saving to avoid corruption
    const fullState = useGameStore.getState();
    const mergedState = { ...fullState, ...partialState };
    saveToStorage(mergedState);
  }, SAVE_DEBOUNCE_MS);
}

function saveToStorage(state: Partial<GameState>) {
  try {
    const toSave = {
      currentSceneId: state.currentSceneId,
      messages: state.messages,
      playerName: state.playerName,
      playerGender: state.playerGender,
      playerBackground: state.playerBackground,
      selectedChatId: state.selectedChatId,
      discoveredSecrets: state.discoveredSecrets,
      relationshipScores: state.relationshipScores,
      flags: state.flags,
      onboardingComplete: state.onboardingComplete
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch (e) {
    console.warn('Failed to save game:', e);
  }
}

function loadFromStorage(): Partial<GameState> | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    return JSON.parse(saved);
  } catch (e) {
    console.warn('Failed to load game:', e);
    return null;
  }
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function createMessage(
  characterId: CharacterId,
  content: string,
  type: Message['type'] = 'dialogue',
  metadata?: Message['metadata']
): Message {
  const char = CHARACTERS[characterId];
  return {
    id: generateId(),
    characterId,
    characterName: char.displayName,
    characterColor: char.color,
    characterAvatar: char.avatar,
    content,
    type,
    timestamp: Date.now(),
    metadata
  };
}

function createTypingMessage(characterId: CharacterId): Message {
  const char = CHARACTERS[characterId];
  return {
    id: `typing-${generateId()}`,
    characterId,
    characterName: char.displayName,
    characterColor: char.color,
    characterAvatar: char.avatar,
    content: '',
    type: 'dialogue',
    timestamp: Date.now(),
    isTyping: true
  };
}

type MessageInput = {
  characterId: CharacterId;
  content: string;
  type?: Message['type'];
  metadata?: Message['metadata'];
};

interface GameStore extends GameState {
  addMessage: (message: MessageInput) => void;
  addTypingIndicator: (characterId: CharacterId) => void;
  removeTypingIndicator: (characterId: CharacterId) => void;
  replaceTypingWithMessage: (characterId: CharacterId, content: string, type?: Message['type'], metadata?: Message['metadata']) => void;
  setChoices: (choices: Choice[]) => void;
  clearChoices: () => void;
  setLoading: (loading: boolean) => void;
  setTyping: (typing: boolean) => void;
  setPlayerInfo: (name: string, background: string) => void;
  setPlayerName: (name: string) => void;
  setPlayerGender: (gender: Gender) => void;
  setSelectedChat: (chatId: ChatId) => void;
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

// Load saved state synchronously at initialization
function getInitialState() {
  const saved = loadFromStorage();
  if (saved) {
    return { ...initialState, ...saved };
  }
  return initialState;
}

// Default relationship scores per chat (used for initialization and reset)
// Using Partial<Record<CharacterId, number>> since each chat only has its own characters
export const DEFAULT_RELATIONSHIPS: Record<ChatId, Partial<Record<CharacterId, number>>> = {
  golden_youth: {
    dilan: 0,
    anais: 0,
    villian: 0
  },
  street_kids: {
    cap: 0,
    spark: 0,
    glitch: 0
  },
  night_shadow: {
    vapor: 0,
    jitter: 0,
    echo: 0
  }
};

const initialState = {
  currentSceneId: 'name_input' as string | null,
  messages: [] as Message[],
  playerName: '',
  playerGender: 'male' as Gender,
  playerBackground: '',
  selectedChatId: null as ChatId | null,
  discoveredSecrets: [] as string[],
  // Relationship scores isolated per chat: Record<ChatId, Partial<Record<CharacterId, number>>>
  relationshipScores: DEFAULT_RELATIONSHIPS,
  flags: {} as Record<string, boolean>,
  isLoading: false,
  isTyping: false,
  pendingChoices: [] as Choice[],
  onboardingComplete: false
};

export const useGameStore = create<GameStore>()(
  (set, get) => ({
    ...getInitialState(),

    addMessage: (messageData) => {
      const message = createMessage(
        messageData.characterId,
        messageData.content,
        messageData.type,
        messageData.metadata
      );
      set(state => {
        const newState = { messages: [...state.messages, message] };
        debouncedSaveToStorage(newState);
        return newState;
      });
    },

    addTypingIndicator: (characterId) => {
      const typingMsg = createTypingMessage(characterId);
      set(state => {
        const newState = {
          messages: [...state.messages, typingMsg],
          isTyping: true
        };
        debouncedSaveToStorage(newState);
        return newState;
      });
    },

    removeTypingIndicator: (characterId) => {
      set(state => {
        const newMessages = state.messages.filter(m => !(m.isTyping && m.characterId === characterId));
        const newState = {
          messages: newMessages,
          isTyping: newMessages.some(m => m.isTyping && m.characterId !== characterId)
        };
        debouncedSaveToStorage(newState);
        return newState;
      });
    },

    replaceTypingWithMessage: (characterId, content, type = 'dialogue', metadata) => {
      set(state => {
        const typingIndex = state.messages.findIndex(m => m.isTyping && m.characterId === characterId);
        if (typingIndex === -1) return state;

        const newMessage = createMessage(characterId, content, type, metadata);
        const newMessages = [...state.messages];
        newMessages[typingIndex] = newMessage;

        const newState = {
          messages: newMessages,
          isTyping: newMessages.some(m => m.isTyping)
        };
        debouncedSaveToStorage(newState);
        return newState;
      });
    },

    setChoices: (choices) => {
      set((_state) => {
        const newState = { pendingChoices: choices };
        debouncedSaveToStorage(newState);
        return newState;
      });
    },

    clearChoices: () => {
      set((_state) => {
        const newState = { pendingChoices: [] };
        debouncedSaveToStorage(newState);
        return newState;
      });
    },

    setLoading: (loading) => {
      set((_state) => {
        const newState = { isLoading: loading };
        debouncedSaveToStorage(newState);
        return newState;
      });
    },

    setTyping: (typing) => {
      set((_state) => {
        const newState = { isTyping: typing };
        debouncedSaveToStorage(newState);
        return newState;
      });
    },

    setPlayerInfo: (name, background) => {
      set((_state) => {
        const newState = { playerName: name, playerBackground: background };
        debouncedSaveToStorage(newState);
        return newState;
      });
    },

    setPlayerName: (name) => {
      set((_state) => {
        const newState = { playerName: name };
        debouncedSaveToStorage(newState);
        return newState;
      });
    },

    setPlayerGender: (gender) => {
      set((_state) => {
        const newState = { playerGender: gender };
        debouncedSaveToStorage(newState);
        return newState;
      });
    },

    setSelectedChat: (chatId) => {
      set((state) => {
        // Reset chat-specific state when switching chats
        // Preserve existing relationships for the target chat, only initialize if missing
        const newState = {
          selectedChatId: chatId,
          currentSceneId: null,
          messages: [],
          pendingChoices: [],
          // Keep existing relationships for this chat, only initialize with defaults if missing
          relationshipScores: {
            ...state.relationshipScores,
            [chatId]: state.relationshipScores[chatId] || DEFAULT_RELATIONSHIPS[chatId] || {}
          }
        };
        debouncedSaveToStorage(newState);
        return newState;
      });
    },

    setOnboardingComplete: (complete) => {
      set((_state) => {
        const newState = { onboardingComplete: complete };
        debouncedSaveToStorage(newState);
        return newState;
      });
    },

    advanceScene: async (sceneId: string, isAutoAdvance = false) => {
      const scene = getScene(sceneId);
      if (!scene) {
        console.warn(`Scene ${sceneId} not found`);
        set((_state) => ({ isLoading: false }));
        return;
      }

      // Use functional updates to avoid stale reads during async operations
      const shouldAutoAdvance = scene.autoAdvance && !!scene.nextSceneId;
      const autoAdvanceTarget = scene.nextSceneId || null;

      // First, apply all synchronous updates atomically
      set(state => {
        let currentMessages = state.messages;

        if (scene.narration) {
          const narrationMsg = createMessage('narrator', scene.narration, 'narration');
          currentMessages = [...currentMessages, narrationMsg];
        }

        if (scene.messages && scene.messages.length > 0) {
          for (const msg of scene.messages) {
            const message = createMessage(msg.characterId, msg.content, msg.type || 'dialogue');
            currentMessages = [...currentMessages, message];
          }
        }

        const updates: Partial<GameState> = {
          currentSceneId: sceneId,
          messages: currentMessages,
          isLoading: !isAutoAdvance // Keep loading true for non-auto-advance until all async ops complete
        };

        if (scene.choices && scene.choices.length > 0) {
          updates.pendingChoices = scene.choices;
        }

        const newState = { ...state, ...updates };
        debouncedSaveToStorage(newState);
        return newState;
      });

      try {
        // Handle async operations after state update
        if (scene.narration) {
          await new Promise(r => setTimeout(r, 800));
        }

        if (scene.messages && scene.messages.length > 0) {
          for (const msg of scene.messages) {
            if (msg.delayMs) {
              await new Promise(r => setTimeout(r, msg.delayMs));
            }
          }
        }

        // Handle auto-advance recursively
        if (shouldAutoAdvance && autoAdvanceTarget) {
          await new Promise(r => setTimeout(r, 50)); // yield to React
          await get().advanceScene(autoAdvanceTarget, true);
        } else if (!isAutoAdvance) {
          // Only turn off loading for non-auto-advance scenes after all async ops complete
          set((_state) => ({ isLoading: false }));
        }
      } catch (error) {
        console.error('[advanceScene] Error during async operations:', error);
        set((_state) => ({ isLoading: false }));
      }
    },

    makeChoice: async (choiceId) => {
      const { pendingChoices, currentSceneId } = get();
      const choice = pendingChoices.find(c => c.id === choiceId);
      if (!choice) return;

      // Handle chat selection choices - validate chatId
      let nextSceneId: string | undefined = choice.leadsTo;
      let newSelectedChatId: ChatId | undefined;

      if (choiceId.startsWith('choose_')) {
        const chatId = choiceId.replace('choose_', '');
        // Validate chatId against known chats
        const validChats = ['golden_youth', 'street_kids', 'night_shadow'] as ChatId[];
        if (!validChats.includes(chatId as ChatId)) {
          console.warn(`Invalid chatId from choice: ${chatId}`);
          return;
        }
        newSelectedChatId = chatId as ChatId;
        nextSceneId = `${chatId}_intro`;
      } else if (!nextSceneId && currentSceneId) {
        const scene = getScene(currentSceneId);
        nextSceneId = scene?.nextSceneId;
      }

      // Apply synchronous updates using functional update to avoid race conditions
      set(state => {
        let updatedMessages = [...state.messages, createMessage('player', choice.text, 'dialogue')];

        if (choice.consequence) {
          const systemMsg = createMessage('system', `⚡ ${choice.consequence}`, 'system');
          updatedMessages = [...updatedMessages, systemMsg];
        }

        const updates: Partial<GameState> = {
          messages: updatedMessages,
          pendingChoices: [],
          isLoading: true
        };

        if (newSelectedChatId) {
          updates.selectedChatId = newSelectedChatId;
        }

        const newState = { ...state, ...updates };
        debouncedSaveToStorage(newState);
        return newState;
      });

      try {
        if (nextSceneId) {
          // Small delay to let consequence message be visible before advancing
          await new Promise(r => setTimeout(r, 300));
          await get().advanceScene(nextSceneId);
        } else {
          set((_state) => ({ isLoading: false }));
        }
      } catch (error) {
        console.error('[makeChoice] Error advancing scene:', error);
        set((_state) => ({ isLoading: false }));
      }
    },

    updateRelationship: (characterId, delta) => {
      set(state => {
        const chatId = state.selectedChatId || 'golden_youth';
        // Validate that characterId belongs to the current chat
        const validCharacters = CHAT_CHARACTERS[chatId] || [];
        if (!validCharacters.includes(characterId)) {
          console.warn(`[updateRelationship] Character ${characterId} does not belong to chat ${chatId}. Valid: ${validCharacters.join(', ')}`);
          return state; // Silently ignore invalid updates
        }
        const currentScores = state.relationshipScores[chatId] || {};
        const newState = {
          relationshipScores: {
            ...state.relationshipScores,
            [chatId]: {
              ...currentScores,
              [characterId]: Math.max(-100, Math.min(100, (currentScores[characterId] || 0) + delta))
            }
          }
        };
        debouncedSaveToStorage(newState);
        return newState;
      });
    },

    setFlag: (flag, value) => {
      set(state => {
        const newState = { flags: { ...state.flags, [flag]: value } };
        debouncedSaveToStorage(newState);
        return newState;
      });
    },

    addSecret: (secret) => {
      set(state => {
        const newState = { discoveredSecrets: [...state.discoveredSecrets, secret] };
        debouncedSaveToStorage(newState);
        return newState;
      });
    },

    resetGame: () => {
      if (saveDebounceTimer) clearTimeout(saveDebounceTimer);
      set(initialState);
      localStorage.removeItem(STORAGE_KEY);
    },

    loadSave: () => {
      const saved = loadFromStorage();
      if (saved) {
        // Merge with initialState to ensure new fields get defaults
        set({ ...initialState, ...saved });
      }
    },

    saveGame: () => {
      // Manual save - state is already saved on each action
      // Force immediate save by clearing debounce timer and saving
      if (saveDebounceTimer) clearTimeout(saveDebounceTimer);
      saveToStorage(get());
    }
  })
);

export const useMessages = () => useGameStore(useShallow(selectMessages));
export const usePendingChoices = () => useGameStore(useShallow(selectPendingChoices));
export const useIsLoading = () => useGameStore(selectIsLoading);
export const useIsTyping = () => useGameStore(selectIsTyping);
export const useCurrentScene = () => useGameStore(selectCurrentSceneId);
export const usePlayerInfo = () => useGameStore(useShallow(selectPlayerInfo));
export const useRelationships = () => useGameStore(useShallow(selectRelationships));
export const useFlags = () => useGameStore(useShallow(selectFlags));
export const useOnboardingComplete = () => useGameStore(selectOnboardingComplete);
export const useAdvanceScene = () => useGameStore(selectAdvanceScene);
export const useLoadSave = () => useGameStore(selectLoadSave);
export const useResetGame = () => useGameStore(selectResetGame);
export const useCurrentSceneId = () => useGameStore(selectCurrentSceneId);
export const useMakeChoice = () => useGameStore(selectMakeChoice);
export const useAddMessage = () => useGameStore(selectAddMessage);
export const useSetChoices = () => useGameStore(selectSetChoices);
export const useClearChoices = () => useGameStore(selectClearChoices);
export const useSetLoading = () => useGameStore(selectSetLoading);
export const useSetTyping = () => useGameStore(selectSetTyping);
export const useSetPlayerInfo = () => useGameStore(selectSetPlayerInfo);
export const useSetPlayerName = () => useGameStore(selectSetPlayerName);
export const useSetPlayerGender = () => useGameStore(selectSetPlayerGender);
export const useSetSelectedChat = () => useGameStore(selectSetSelectedChat);
export const useUpdateRelationship = () => useGameStore(selectUpdateRelationship);
export const useSetFlag = () => useGameStore(selectSetFlag);
export const useAddSecret = () => useGameStore(selectAddSecret);
export const useSetOnboardingComplete = () => useGameStore(selectSetOnboardingComplete);
export const useSaveGame = () => useGameStore(selectSaveGame);