export type Priority = "Low" | "Medium" | "High";

export interface Task {
    id: string;
    title: string;
    completed: boolean;
    dueDate: string;
    priority: Priority;
    createdAt: string;
}

export type ExpenseCategory = "Food" | "Transport" | "Bills" | "Entertainment" | "Other";

export interface Expense {
    id: string;
    amount: number;
    category: ExpenseCategory;
    date: string;
    notes?: string;
    createdAt: string;
}

export interface Habit {
    id: string;
    title: string;
    completedDates: string[]; // YYYY-MM-DD strings
    createdAt: string;
}

export interface AppData {
    tasks: Task[];
    expenses: Expense[];
    habits: Habit[];
}
