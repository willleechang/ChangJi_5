
export enum TransactionType {
  EXPENSE = 'EXPENSE',
  INCOME = 'INCOME'
}

export type PeriodType = 'day' | 'week' | 'month' | 'year';

export interface Account {
  id: string;
  name: string;
  color: string;
  password?: string;
}

export interface Transaction {
  id: string;
  accountId: string;
  amount: number;
  category: string;
  date: string;
  note: string;
  type: TransactionType;
  photo?: string;
}

export interface ReceiptData {
  amount: number;
  category: string;
  date: string;
  note: string;
}

export interface CoinParticle {
  id: number;
  x: number;
  y: number;
  rotation: number;
  scale: number;
  vx: number;
  vy: number;
}
