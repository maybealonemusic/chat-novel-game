import { create } from 'zustand';
import { useShallow } from 'zustand/shallow';
import type { GameState, Message, Choice, CharacterId, Gender, ChatId } from '../types/game';
import { CHARACTERS } from '../data/characters';
import { getScene } from '../data/scenes';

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

const initialState = {
  currentSceneId: 'name_input' as string | null,
  messages: [] as Message[],
  playerName: '',
  playerGender: 'other' as Gender,
  playerBackground: '',
  selectedChatId: null as ChatId | null,
  discoveredSecrets: [] as string[],
  relationshipScores: {
    dilan: 0,
    anais: 0,
    villian: 0,
    cap: 0,
    spark: 0,
    glitch: 0,
    vapor: 0,
    jitter: 0,
    echo: 0,
    narrator: 0,
    system: 0,
    player: 0
  } as Record<CharacterId, number>,
  flags: {} as Record<string, boolean>,
  isLoading: false,
  isTyping: false,
  pendingChoices: [] as Choice[],
  onboardingComplete: false
};

export const useGameStore = create<GameStore>()(
  (set, get) => ({
    ...initialState,

    addMessage: (messageData) => {
      const message = createMessage(
        messageData.characterId,
        messageData.content,
        messageData.type,
        messageData.metadata
      );
      set(state => {
        const newState = { messages: [...state.messages, message] };
        saveToStorage(newState);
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
        saveToStorage(newState);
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
        saveToStorage(newState);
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
        saveToStorage(newState);
        return newState;
      });
    },

    setChoices: (choices) => {
      set((_state) => {
        const newState = { pendingChoices: choices };
        saveToStorage(newState);
        return newState;
      });
    },

    clearChoices: () => {
      set((_state) => {
        const newState = { pendingChoices: [] };
        saveToStorage(newState);
        return newState;
      });
    },

    setLoading: (loading) => {
      set((_state) => {
        const newState = { isLoading: loading };
        saveToStorage(newState);
        return newState;
      });
    },

    setTyping: (typing) => {
      set((_state) => {
        const newState = { isTyping: typing };
        saveToStorage(newState);
        return newState;
      });
    },

    setPlayerInfo: (name, background) => {
      set((_state) => {
        const newState = { playerName: name, playerBackground: background };
        saveToStorage(newState);
        return newState;
      });
    },

    setPlayerName: (name) => {
      set((_state) => {
        const newState = { playerName: name };
        saveToStorage(newState);
        return newState;
      });
    },

    setPlayerGender: (gender) => {
      set((_state) => {
        const newState = { playerGender: gender };
        saveToStorage(newState);
        return newState;
      });
    },

    setSelectedChat: (chatId) => {
      set((_state) => {
        const newState = { selectedChatId: chatId };
        saveToStorage(newState);
        return newState;
      });
    },

    setOnboardingComplete: (complete) => {
      set((_state) => {
        const newState = { onboardingComplete: complete };
        saveToStorage(newState);
        return newState;
      });
    },

    advanceScene: async (sceneId: string, isAutoAdvance = false) => {
      const scene = getScene(sceneId);
      if (!scene) {
        console.warn(`Scene ${sceneId} not found`);
        // Ensure loading is turned off if we were in a choice flow
        set((_state) => ({ isLoading: false }));
        return;
      }

      // Batch all synchronous state updates to avoid multiple re-renders
      const updates: Partial<GameState> = { currentSceneId: sceneId };
      if (!isAutoAdvance) updates.isLoading = true;

      let shouldAutoAdvance = false;
      let autoAdvanceTarget: string | null = null;

      let currentMessages = get().messages;

      if (scene.narration) {
        const narrationMsg = createMessage('narrator', scene.narration, 'narration');
        currentMessages = [...currentMessages, narrationMsg];
      }

      // Inject pre-scripted character messages for this scene (e.g., first_reactions)
      if (scene.messages && scene.messages.length > 0) {
        for (const msg of scene.messages) {
          const message = createMessage(msg.characterId, msg.content, msg.type || 'dialogue');
          currentMessages = [...currentMessages, message];
        }
      }

      if (scene.choices && scene.choices.length > 0) {
        updates.pendingChoices = scene.choices;
      } else if (scene.autoAdvance && scene.nextSceneId) {
        shouldAutoAdvance = true;
        autoAdvanceTarget = scene.nextSceneId;
      }

      updates.messages = currentMessages;

      if (!isAutoAdvance) updates.isLoading = false;

      set(state => {
        const newState = { ...state, ...updates };
        saveToStorage(newState);
        return newState;
      });

      // Handle async operations after state update (delays for message appearance)
      if (scene.narration) {
        await new Promise(r => setTimeout(r, 800));
      }

      // Handle pre-scripted message delays
      if (scene.messages && scene.messages.length > 0) {
        for (const msg of scene.messages) {
          if (msg.delayMs) {
            await new Promise(r => setTimeout(r, msg.delayMs));
          }
        }
      }

      // Handle auto-advance recursively (with small delay to yield to React)
      if (shouldAutoAdvance && autoAdvanceTarget) {
        await new Promise(r => setTimeout(r, 50)); // yield to React
        await get().advanceScene(autoAdvanceTarget, true);
      }
    },

    makeChoice: async (choiceId) => {
      const { pendingChoices, currentSceneId, messages } = get();
      const choice = pendingChoices.find(c => c.id === choiceId);
      if (!choice) return;

      // Batch synchronous updates
      const playerMsg = createMessage('player', choice.text, 'dialogue');
      const updates: Partial<GameState> = {
        messages: [...messages, playerMsg],
        pendingChoices: [],
        isLoading: true
      };

      // Handle chat selection choices - set selectedChatId and determine next scene
      let nextSceneId: string | undefined = choice.leadsTo;
      if (choiceId.startsWith('choose_')) {
        const chatId = choiceId.replace('choose_', '') as ChatId;
        updates.selectedChatId = chatId;
        nextSceneId = `${chatId}_intro`;
      } else if (!nextSceneId && currentSceneId) {
        const scene = getScene(currentSceneId);
        nextSceneId = scene?.nextSceneId;
      }

      if (choice.consequence) {
        const systemMsg = createMessage('system', `⚡ ${choice.consequence}`, 'system');
        updates.messages = [...updates.messages!, systemMsg];
      }

      set(state => {
        const newState = { ...state, ...updates };
        saveToStorage(newState);
        return newState;
      });

      if (nextSceneId) {
        await get().advanceScene(nextSceneId);
      } else {
        // Just turn off loading if no next scene
        set((_state) => {
          const newState = { isLoading: false };
          saveToStorage(newState);
          return newState;
        });
      }
    },

    updateRelationship: (characterId, delta) => {
      set(state => {
        const newState = {
          relationshipScores: {
            ...state.relationshipScores,
            [characterId]: Math.max(-100, Math.min(100, state.relationshipScores[characterId] + delta))
          }
        };
        saveToStorage(newState);
        return newState;
      });
    },

    setFlag: (flag, value) => {
      set(state => {
        const newState = { flags: { ...state.flags, [flag]: value } };
        saveToStorage(newState);
        return newState;
      });
    },

    addSecret: (secret) => {
      set(state => {
        const newState = { discoveredSecrets: [...state.discoveredSecrets, secret] };
        saveToStorage(newState);
        return newState;
      });
    },

    resetGame: () => {
      set(initialState);
      localStorage.removeItem(STORAGE_KEY);
    },

    loadSave: () => {
      const saved = loadFromStorage();
      if (saved) {
        set(saved);
      }
    },

    saveGame: () => {
      // Manual save - state is already saved on each action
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