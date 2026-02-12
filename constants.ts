
import { Language, Scenario } from './types';

export const LANGUAGES: Language[] = ['English', 'Japanese', 'Korean', 'Spanish', 'French'];

export const SCENARIOS: Scenario[] = [
  { id: '1', title: 'Coffee Shop', description: 'Order a coffee and a pastry', icon: '☕', category: 'Daily' },
  { id: '2', title: 'Airport Check-in', description: 'Check in your luggage and get boarding pass', icon: '✈️', category: 'Travel' },
  { id: '3', title: 'Job Interview', description: 'Practice a common interview setup', icon: '💼', category: 'Work' },
  { id: '4', title: 'Grocery Shopping', description: 'Find items and pay at the counter', icon: '🛒', category: 'Shopping' },
];

export const SRS_INTERVALS = [0, 1, 3, 7, 14, 30]; // Days
