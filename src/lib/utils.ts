import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function getRelationshipLabel(score: number): { label: string; color: string } {
  if (score >= 50) return { label: 'Доверие', color: '#6ee07c' };
  if (score >= 20) return { label: 'Симпатия', color: '#4ecdc4' };
  if (score >= -10) return { label: 'Нейтрально', color: '#ffa502' };
  if (score >= -40) return { label: 'Недоверие', color: '#ff6b9d' };
  return { label: 'Вражда', color: '#ff4757' };
}