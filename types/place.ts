export interface Place {
    id: string;
    latitude: number;
    longitude: number;
    note: string;
    tags: string[];
    emotion: EmotionType;
    category?: CategoryType;
    photoUri?: string;
    createdAt: number;
    address?: string;
}

export type EmotionType =
    | 'happy'
    | 'peaceful'
    | 'focused'
    | 'excited'
    | 'romantic'
    | 'melancholic'
    | 'tired'
    | 'neutral';

export type CategoryType =
    | 'work'
    | 'food'
    | 'leisure'
    | 'nature'
    | 'culture'
    | 'shopping'
    | 'fitness'
    | 'other';

export const EMOTIONS: { [key in EmotionType]: { label: string; emoji: string; color: string } } = {
    happy: { label: 'Feliz', emoji: '😊', color: '#fbbf24' },
    peaceful: { label: 'Paz', emoji: '😌', color: '#34d399' },
    focused: { label: 'Foco', emoji: '🧠', color: '#60a5fa' },
    excited: { label: 'Animado', emoji: '🤩', color: '#f87171' },
    romantic: { label: 'Romântico', emoji: '💘', color: '#f472b6' },
    melancholic: { label: 'Melancólico', emoji: '🌧️', color: '#94a3b8' },
    tired: { label: 'Cansado', emoji: '😴', color: '#a78bfa' },
    neutral: { label: 'Normal', emoji: '😐', color: '#cbd5e1' },
};

export const CATEGORIES: { [key in CategoryType]: { label: string; icon: string; color: string } } = {
    work: { label: 'Trabalho', icon: 'briefcase', color: '#3b82f6' },
    food: { label: 'Comida', icon: 'restaurant', color: '#f97316' },
    leisure: { label: 'Lazer', icon: 'game-controller', color: '#8b5cf6' },
    nature: { label: 'Natureza', icon: 'leaf', color: '#22c55e' },
    culture: { label: 'Cultura', icon: 'library', color: '#ec4899' },
    shopping: { label: 'Compras', icon: 'cart', color: '#14b8a6' },
    fitness: { label: 'Exercício', icon: 'fitness', color: '#ef4444' },
    other: { label: 'Outro', icon: 'ellipsis-horizontal', color: '#64748b' },
};