const BASE = 'http://localhost:3000/api/chat-main';

const chats = [
  { id: 'golden_youth', name: 'ЗОЛОТАЯ МОЛОДЕЖЬ', chars: ['dilan','anais','villian'] },
  { id: 'street_kids', name: 'ДЕТИ УЛИЦ', chars: ['cap','spark','glitch'] },
  { id: 'night_shadow', name: 'ТЕНЬ НОЧИ', chars: ['vapor','jitter','echo'] }
];

async function testChat(chat, userMsg, requestId) {
  const res = await fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messages: [{ role: 'user', content: userMsg }],
      selectedChatId: chat.id,
      playerBackground: '',
      relationshipScores: {},
      sceneContext: `Test: ${userMsg}`,
      requestId
    })
  });
  const data = await res.json();
  const provider = data.provider || 'unknown';
  const charIds = [...new Set(data.responses?.map(r => r.characterId) || [])];
  const validChars = charIds.filter(c => chat.chars.includes(c) || c === 'narrator');
  const wrongChars = charIds.filter(c => !chat.chars.includes(c) && c !== 'narrator');
  
  console.log(`\n[${chat.name}] Provider: ${provider} | Chars: ${charIds.join(', ')} | Wrong: ${wrongChars.length ? wrongChars.join(', ') : 'НЕТ'}`);
  return { provider, charIds, wrongChars: wrongChars.length };
}

async function run() {
  console.log('=== ПОЛНЫЙ ТЕСТ ВСЕХ 3 ЧАТОВ ===\n');
  
  for (const chat of chats) {
    console.log(`\n--- ${chat.name} (${chat.id}) ---`);
    // Первое сообщение
    await testChat(chat, 'Привет, я новый здесь', `test-${chat.id}-1`);
    await new Promise(r => setTimeout(r, 2000));
    // Второе сообщение (контекст)
    await testChat(chat, 'Почему вы так смотрите на меня?', `test-${chat.id}-2`);
    await new Promise(r => setTimeout(r, 2000));
    // Третье сообщение (провокация)
    await testChat(chat, 'Думал, вы круче. Разочарован.', `test-${chat.id}-3`);
  }
  
  console.log('\n=== ТЕСТ ЗАВЕРШЁН ===');
}

run().catch(console.error);
