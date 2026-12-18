export function getFallbackResponses(selectedChatId: string, _sceneContext?: string): any[] {
  const fallbacks: Record<string, any[]> = {
    golden_youth: [
      { characterId: 'narrator', content: '(Тишина в чате раскалывается. Три пары глаз изучают незваного гостя.)', type: 'narration', delayMs: 500 },
      { characterId: 'dilan', content: 'О, смотрите-ка. Новичок решил заговорить. 😂', type: 'dialogue', delayMs: 1200 },
      { characterId: 'anais', content: 'Диллан, не будь грубым... он просто потерялся. Так, милый? 💎', type: 'dialogue', delayMs: 2000 },
      { characterId: 'villian', content: 'Интересный ход. Прямолинейность или наивность? Время покажет.', type: 'dialogue', delayMs: 2800 }
    ],
    street_kids: [
      { characterId: 'narrator', content: '(Кап откладывает телефон. Глаза не поднимает, но ты чувствуешь — он тебя сканирует целиком.)', type: 'narration', delayMs: 500 },
      { characterId: 'cap', content: 'Новый заговорил. Хорошо — значит не немота. 🧢', type: 'dialogue', delayMs: 1200 },
      { characterId: 'spark', content: 'О, живое! 😂 Братан, ты кто вообще? Залет случайный или за кем пришёл? ⚡', type: 'dialogue', delayMs: 2000 },
      { characterId: 'glitch', content: 'Сканирую... Чистый. Без фона. 👻', type: 'dialogue', delayMs: 2600 }
    ],
    night_shadow: [
      { characterId: 'narrator', content: '(Тишина. Три тени в сети. Они не спешат. Профессионалы не спешат.)', type: 'narration', delayMs: 600 },
      { characterId: 'vapor', content: 'Новый участник заговорил. Рассматриваю. 🌫️', type: 'dialogue', delayMs: 1400 },
      { characterId: 'jitter', content: 'О-о-о! Свежая кровь! 🎰 Порт открыт, фаервол... прошёл. Неплохо. 📊💀', type: 'dialogue', delayMs: 2200 },
      { characterId: 'echo', content: '...наблюдаю. 🎧', type: 'dialogue', delayMs: 2800 }
    ]
  };

  return fallbacks[selectedChatId] || fallbacks.golden_youth;
}