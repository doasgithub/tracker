"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { AppData, Task, Expense, Habit } from "@/types";
import { useLocalStorage } from "@/hooks/useLocalStorage";

interface DataContextType {
    data: AppData;
    addTask: (task: Omit<Task, "id" | "createdAt">) => void;
    updateTask: (id: string, updates: Partial<Task>) => void;
    deleteTask: (id: string) => void;

    addExpense: (expense: Omit<Expense, "id" | "createdAt">) => void;
    deleteExpense: (id: string) => void;

    addHabit: (title: string) => void;
    deleteHabit: (id: string) => void;
    toggleHabitDate: (id: string, date: string) => void;

    exportData: () => void;
    importData: (jsonData: string) => void;
    clearAll: () => void;

    isMounted: boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const initialData: AppData = {
    tasks: [],
    expenses: [],
    habits: [],
};

function generateId() {
    return Math.random().toString(36).substring(2, 9);
}

export function DataProvider({ children }: { children: React.ReactNode }) {
    const [data, setData] = useLocalStorage<AppData>("mylife-tracker-data", initialData);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    const addTask = (taskInput: Omit<Task, "id" | "createdAt">) => {
        const newTask: Task = {
            ...taskInput,
            id: generateId(),
            createdAt: new Date().toISOString(),
        };
        setData((prev) => ({ ...prev, tasks: [...prev.tasks, newTask] }));
    };

    const updateTask = (id: string, updates: Partial<Task>) => {
        setData((prev) => ({
            ...prev,
            tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        }));
    };

    const deleteTask = (id: string) => {
        setData((prev) => ({
            ...prev,
            tasks: prev.tasks.filter((t) => t.id !== id),
        }));
    };

    const addExpense = (expenseInput: Omit<Expense, "id" | "createdAt">) => {
        const newExpense: Expense = {
            ...expenseInput,
            id: generateId(),
            createdAt: new Date().toISOString(),
        };
        setData((prev) => ({ ...prev, expenses: [...prev.expenses, newExpense] }));
    };

    const deleteExpense = (id: string) => {
        setData((prev) => ({
            ...prev,
            expenses: prev.expenses.filter((e) => e.id !== id),
        }));
    };

    const addHabit = (title: string) => {
        const newHabit: Habit = {
            id: generateId(),
            title,
            completedDates: [],
            createdAt: new Date().toISOString(),
        };
        setData((prev) => ({ ...prev, habits: [...prev.habits, newHabit] }));
    };

    const deleteHabit = (id: string) => {
        setData((prev) => ({
            ...prev,
            habits: prev.habits.filter((h) => h.id !== id),
        }));
    };

    const toggleHabitDate = (id: string, date: string) => {
        setData((prev) => ({
            ...prev,
            habits: prev.habits.map((h) => {
                if (h.id === id) {
                    const dates = new Set(h.completedDates);
                    if (dates.has(date)) {
                        dates.delete(date);
                    } else {
                        dates.add(date);
                    }
                    return { ...h, completedDates: Array.from(dates) };
                }
                return h;
            }),
        }));
    };

    const exportData = () => {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `mylife-tracker-export-${new Date().toISOString().split("T")[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const importData = (jsonData: string) => {
        try {
            const parsed = JSON.parse(jsonData) as Partial<AppData>;
            const newData: AppData = {
                tasks: Array.isArray(parsed.tasks) ? parsed.tasks : data.tasks,
                expenses: Array.isArray(parsed.expenses) ? parsed.expenses : data.expenses,
                habits: Array.isArray(parsed.habits) ? parsed.habits : data.habits,
            };
            setData(newData);
        } catch (e) {
            alert("Invalid JSON format");
        }
    };

    const clearAll = () => {
        setData(initialData);
    };

    return (
        <DataContext.Provider
            value={{
                data,
                addTask,
                updateTask,
                deleteTask,
                addExpense,
                deleteExpense,
                addHabit,
                deleteHabit,
                toggleHabitDate,
                exportData,
                importData,
                clearAll,
                isMounted,
            }}
        >
            {children}
        </DataContext.Provider>
    );
}

export function useData() {
    const context = useContext(DataContext);
    if (context === undefined) {
        throw new Error("useData must be used within a DataProvider");
    }
    return context;
}
