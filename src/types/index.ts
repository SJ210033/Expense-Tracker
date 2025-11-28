export type PaymentType = 'cash' | 'bank';

export interface Expense {
  id: string;
  amount: number;
  description: string;
  date: string;
  paymentType: PaymentType;
  createdAt: string;
}

export interface LendTransaction {
  id: string;
  amount: number;
  paymentType: PaymentType;
  date: string;
  createdAt: string;
}

export interface LendRecord {
  id: string;
  name: string;
  totalAmount: number;
  transactions: LendTransaction[];
  createdAt: string;
  updatedAt: string;
}

export type IncomeType = 'salary' | 'lend_return' | 'other';

export interface Income {
  id: string;
  amount: number;
  description: string;
  incomeType: IncomeType;
  date: string;
  paymentType: PaymentType;
  createdAt: string;
  borrowerName?: string; // For lend_return type
}

export interface Balance {
  cash: number;
  bank: number;
}

export type Theme = 'light' | 'dark';

export interface ThemeColors {
  background: string;
  card: string;
  text: string;
  textSecondary: string;
  border: string;
  primary: string;
  success: string;
  danger: string;
  tabBar: string;
  tabBarInactive: string;
}

export type RootTabParamList = {
  ExistingAmount: undefined;
  ExpenseTrack: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  Main: undefined;
  AddExpense: undefined;
};
