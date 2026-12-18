export function buildMessages(messages: any[], maxHistory = 20): any[] {
  return messages
    .filter((m: any) => !m.isTyping && m.type !== 'choice')
    .slice(-maxHistory)
    .map((m: any) => {
      // Use characterId as role for better LLM context, fallback to 'assistant' for narrator/system
      const roleMap: Record<string, string> = {
        player: 'user',
        narrator: 'system',
        system: 'system'
      };
      const role = roleMap[m.characterId] || 'assistant';
      // Use characterName if available, otherwise characterId
      const displayName = m.characterName || m.characterId;
      return {
        role,
        content: `[${displayName}]: ${m.content}`
      };
    });
}

export function parseJSONResponse(content: string): any[] | null {
  if (!content || typeof content !== 'string') return null;

  // Step 1: Strip markdown code blocks (```json ... ``` or ``` ... ```)
  let cleaned = content
    .replace(/```(?:json)?\s*([\s\S]*?)\s*```/g, '$1')
    .trim();

  // Step 2: Try to find JSON array or object
  const tryParse = (str: string): any[] | null => {
    try {
      const parsed = JSON.parse(str);
      if (Array.isArray(parsed)) return parsed;
      // Single object with required fields -> wrap in array
      if (parsed && typeof parsed === 'object' && parsed.characterId && parsed.content && parsed.type) {
        return [parsed];
      }
      // Object with single key that's an array
      const keys = Object.keys(parsed);
      if (keys.length === 1 && Array.isArray(parsed[keys[0]])) {
        return parsed[keys[0]];
      }
      return null;
    } catch {
      return null;
    }
  };

  // Try direct parse first
  let result = tryParse(cleaned);
  if (result) return result;

  // Step 3: Extract JSON using regex (array or object)
  const patterns = [
    /\[[\s\S]*\]/,           // Array (greedy to capture nested)
    /\{[\s\S]*\}/,           // Object (greedy)
  ];

  for (const pattern of patterns) {
    const match = cleaned.match(pattern);
    if (match) {
      result = tryParse(match[0]);
      if (result) return result;
    }
  }

  // Step 4: Attempt repair - common issues
  // Unclosed brackets
  const repairAttempts = [
    cleaned + ']',           // Missing closing bracket
    cleaned + '}',           // Missing closing brace
    '[' + cleaned + ']',     // Wrap in array
    '{' + cleaned + '}',     // Wrap in object
  ];

  for (const attempt of repairAttempts) {
    result = tryParse(attempt);
    if (result) return result;
  }

  return null;
}

export function getLastPlayerMessage(messages: any[]): string | undefined {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m.characterId === 'player' && !m.isTyping && m.type !== 'choice' && m.content.trim()) {
      return m.content.trim();
    }
  }
  return undefined;
}