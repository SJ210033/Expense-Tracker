import AsyncStorage from '@react-native-async-storage/async-storage';
import { Expense, Balance, Theme, LendRecord, Income } from '../types';

const STORAGE_KEY = '@expenses';
const BALANCE_KEY = '@balance';
const THEME_KEY = '@theme';
const LEND_KEY = '@lendRecords';
const INCOME_KEY = '@income';

export const storageService = {
  async getExpenses(): Promise<Expense[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error reading expenses:', error);
      return [];
    }
  },

  async saveExpenses(expenses: Expense[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    } catch (error) {
      console.error('Error saving expenses:', error);
    }
  },

  async addExpense(expense: Expense): Promise<void> {
    try {
      const expenses = await this.getExpenses();
      expenses.push(expense);
      await this.saveExpenses(expenses);
      
      // Update balance
      const balance = await this.getBalance();
      if (expense.paymentType === 'cash') {
        balance.cash -= expense.amount;
      } else {
        balance.bank -= expense.amount;
      }
      await this.saveBalance(balance);
    } catch (error) {
      console.error('Error adding expense:', error);
    }
  },

  async deleteExpense(id: string): Promise<void> {
    try {
      const expenses = await this.getExpenses();
      const expense = expenses.find(exp => exp.id === id);
      if (expense) {
        const balance = await this.getBalance();
        if (expense.paymentType === 'cash') {
          balance.cash += expense.amount;
        } else {
          balance.bank += expense.amount;
        }
        await this.saveBalance(balance);
      }
      
      const filtered = expenses.filter(exp => exp.id !== id);
      await this.saveExpenses(filtered);
    } catch (error) {
      console.error('Error deleting expense:', error);
    }
  },

  async getBalance(): Promise<Balance> {
    try {
      const data = await AsyncStorage.getItem(BALANCE_KEY);
      return data ? JSON.parse(data) : { cash: 0, bank: 0 };
    } catch (error) {
      console.error('Error reading balance:', error);
      return { cash: 0, bank: 0 };
    }
  },

  async saveBalance(balance: Balance): Promise<void> {
    try {
      await AsyncStorage.setItem(BALANCE_KEY, JSON.stringify(balance));
    } catch (error) {
      console.error('Error saving balance:', error);
    }
  },

  async updateBalance(cash: number, bank: number): Promise<void> {
    try {
      await this.saveBalance({ cash, bank });
    } catch (error) {
      console.error('Error updating balance:', error);
    }
  },

  async getTheme(): Promise<Theme> {
    try {
      const theme = await AsyncStorage.getItem(THEME_KEY);
      return (theme as Theme) || 'dark';
    } catch (error) {
      console.error('Error reading theme:', error);
      return 'dark';
    }
  },

  async saveTheme(theme: Theme): Promise<void> {
    try {
      await AsyncStorage.setItem(THEME_KEY, theme);
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  },

  async clearAll(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing expenses:', error);
    }
  },

  // Lend Records Methods
  async getLendRecords(): Promise<LendRecord[]> {
    try {
      const data = await AsyncStorage.getItem(LEND_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error reading lend records:', error);
      return [];
    }
  },

  async saveLendRecords(records: LendRecord[]): Promise<void> {
    try {
      await AsyncStorage.setItem(LEND_KEY, JSON.stringify(records));
    } catch (error) {
      console.error('Error saving lend records:', error);
    }
  },

  async addLendTransaction(name: string, amount: number, paymentType: PaymentType = 'cash'): Promise<void> {
    try {
      const records = await this.getLendRecords();
      const existingRecord = records.find(record => record.name.toLowerCase() === name.toLowerCase());
      
      const transaction = {
        id: Date.now().toString(),
        amount,
        paymentType,
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      };

      if (existingRecord) {
        existingRecord.totalAmount += amount;
        existingRecord.transactions.push(transaction);
        existingRecord.updatedAt = new Date().toISOString();
      } else {
        const newRecord: LendRecord = {
          id: Date.now().toString(),
          name,
          totalAmount: amount,
          transactions: [transaction],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        records.push(newRecord);
      }

      await this.saveLendRecords(records);
      
      // Update balance (reduce from specified payment type)
      const balance = await this.getBalance();
      if (paymentType === 'cash') {
        balance.cash -= amount;
      } else {
        balance.bank -= amount;
      }
      await this.saveBalance(balance);
    } catch (error) {
      console.error('Error adding lend transaction:', error);
    }
  },

  // Income Methods
  async getIncome(): Promise<Income[]> {
    try {
      const data = await AsyncStorage.getItem(INCOME_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error reading income:', error);
      return [];
    }
  },

  async saveIncome(income: Income[]): Promise<void> {
    try {
      await AsyncStorage.setItem(INCOME_KEY, JSON.stringify(income));
    } catch (error) {
      console.error('Error saving income:', error);
    }
  },

  async reduceLendAmount(name: string, amount: number): Promise<void> {
    try {
      const records = await this.getLendRecords();
      const record = records.find(r => r.name.toLowerCase() === name.toLowerCase());
      
      if (record) {
        record.totalAmount = Math.max(0, record.totalAmount - amount);
        record.updatedAt = new Date().toISOString();
        
        // Add a return transaction with negative amount
        const returnTransaction = {
          id: Date.now().toString(),
          amount: -amount,
          paymentType: 'cash' as PaymentType, // Default for returns
          date: new Date().toISOString(),
          createdAt: new Date().toISOString(),
        };
        record.transactions.push(returnTransaction);
        
        await this.saveLendRecords(records);
      }
    } catch (error) {
      console.error('Error reducing lend amount:', error);
    }
  },

  async addIncome(income: Income): Promise<void> {
    try {
      const incomeList = await this.getIncome();
      incomeList.push(income);
      await this.saveIncome(incomeList);
      
      // Update balance (add to cash/bank)
      const balance = await this.getBalance();
      if (income.paymentType === 'cash') {
        balance.cash += income.amount;
      } else {
        balance.bank += income.amount;
      }
      await this.saveBalance(balance);
    } catch (error) {
      console.error('Error adding income:', error);
    }
  }
};
