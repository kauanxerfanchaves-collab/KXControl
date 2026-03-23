import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type TransactionType = 'income' | 'expense';

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  limit?: number;
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  date: string;
  type: TransactionType;
  category: string;
  account?: string;
  isRecurring?: boolean;
}

export const CATEGORIES: Record<string, Category> = {
  housing: { id: 'housing', name: 'Moradia', icon: 'Home', color: '#94a3b8', limit: 2000 },
  food: { id: 'food', name: 'Alimentação', icon: 'Utensils', color: '#94a3b8', limit: 800 },
  transport: { id: 'transport', name: 'Transporte', icon: 'Car', color: '#94a3b8', limit: 400 },
  leisure: { id: 'leisure', name: 'Lazer', icon: 'Gamepad2', color: '#94a3b8', limit: 500 },
  health: { id: 'health', name: 'Saúde', icon: 'Pill', color: '#94a3b8', limit: 300 },
  education: { id: 'education', name: 'Educação', icon: 'GraduationCap', color: '#94a3b8', limit: 600 },
  investments: { id: 'investments', name: 'Investimentos', icon: 'Coins', color: '#94a3b8' },
  salary: { id: 'salary', name: 'Salário', icon: 'Briefcase', color: '#94a3b8' },
  other: { id: 'other', name: 'Outros', icon: 'MoreHorizontal', color: '#94a3b8' },
};
