"use client";

import { useState } from "react";
import { useData } from "@/contexts/DataContext";
import { Plus, Trash2, CheckCircle2, Circle, Trophy, Calendar, CheckSquare } from "lucide-react";

export default function HabitsPage() {
    const { data, addHabit, deleteHabit, toggleHabitDate, isMounted } = useData();
    const [isAdding, setIsAdding] = useState(false);
    const [newHabit, setNewHabit] = useState("");

    if (!isMounted) return null;

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newHabit.trim()) return;
        addHabit(newHabit.trim());
        setNewHabit("");
        setIsAdding(false);
    };

    const today = new Date();
    const todayStr = today.toISOString().split("T")[0];

    // Calculate days in current month for heatmap
    const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();
    const daysInMonth = getDaysInMonth(currentYear, currentMonth);

    // Array of YYYY-MM-DD for current month
    const monthDates = Array.from({ length: daysInMonth }, (_, i) => {
        const d = new Date(currentYear, currentMonth, i + 1);
        // Pad month and day with leading zeroes if needed
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${d.getFullYear()}-${m}-${day}`;
    });

    const getStreak = (completedDates: string[]) => {
        if (completedDates.length === 0) return 0;

        // Sort dates descending
        const sorted = [...completedDates].sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

        let streak = 0;
        let currentDate = new Date(today);
        currentDate.setHours(0, 0, 0, 0);

        // Filter out future dates just in case
        let pastDates = sorted.filter(d => new Date(d) <= currentDate);

        // Check if missed today, if so, start checking from yesterday for streak continuity
        const hasToday = pastDates.includes(todayStr);
        if (!hasToday) {
            currentDate.setDate(currentDate.getDate() - 1); // Start from yesterday
        }

        for (const d of pastDates) {
            const checkDate = new Date(d);
            checkDate.setHours(0, 0, 0, 0);

            if (checkDate.getTime() === currentDate.getTime()) {
                streak++;
                currentDate.setDate(currentDate.getDate() - 1);
            } else {
                break;
            }
        }
        return streak;
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 max-w-5xl mx-auto">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-500 bg-clip-text text-transparent">
                        Habits
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400">Build consistency and track consecutive days.</p>
                </div>
                <button
                    onClick={() => setIsAdding(!isAdding)}
                    className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors font-medium shadow-sm hover:shadow"
                >
                    <Plus className="w-4 h-4" /> New Habit
                </button>
            </div>

            {isAdding && (
                <form onSubmit={handleAdd} className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm animate-in fade-in zoom-in-95 duration-200 flex gap-3">
                    <input
                        type="text"
                        value={newHabit}
                        onChange={(e) => setNewHabit(e.target.value)}
                        placeholder="e.g. Read 10 pages, Drink Water..."
                        className="flex-1 p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        autoFocus
                    />
                    <button
                        type="button"
                        onClick={() => setIsAdding(false)}
                        className="px-4 py-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition shadow-sm font-medium"
                    >
                        Save
                    </button>
                </form>
            )}

            {data.habits.length === 0 ? (
                <div className="text-center py-20 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-800 shadow-sm">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-purple-50 dark:bg-purple-900/20 text-purple-500 mb-6">
                        <Trophy className="w-10 h-10" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No Habits Yet</h2>
                    <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                        Start building positive routines by adding your first habit. Consistency is the key to progress!
                    </p>
                    <button
                        onClick={() => setIsAdding(true)}
                        className="mt-6 px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition shadow-sm font-medium inline-flex items-center gap-2"
                    >
                        <Plus className="w-5 h-5" /> Add a habit
                    </button>
                </div>
            ) : (
                <div className="space-y-4">
                    {data.habits.map((h) => {
                        const streak = getStreak(h.completedDates);
                        const isCompletedToday = h.completedDates.includes(todayStr);

                        return (
                            <div
                                key={h.id}
                                className="p-5 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-800 shadow-sm transition-all hover:shadow group"
                            >
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={() => toggleHabitDate(h.id, todayStr)}
                                            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isCompletedToday
                                                    ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-md scale-110'
                                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-400 hover:bg-purple-100 hover:text-purple-500 dark:hover:bg-purple-900/30'
                                                }`}
                                        >
                                            {isCompletedToday ? <CheckSquare className="w-5 h-5" fill="currentColor" /> : <Circle className="w-6 h-6" />}
                                        </button>
                                        <div>
                                            <h3 className="font-bold text-lg text-gray-900 dark:text-white">{h.title}</h3>
                                            <div className="flex items-center gap-3 text-sm mt-1">
                                                <span className="flex items-center gap-1.5 text-amber-600 dark:text-amber-500 font-medium">
                                                    <Trophy className="w-4 h-4" /> {streak} day streak
                                                </span>
                                                <span className="text-gray-300 dark:text-gray-600">|</span>
                                                <span className="text-gray-500 dark:text-gray-400">
                                                    {h.completedDates.length} total completions
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => {
                                            if (confirm('Delete this habit permanently?')) deleteHabit(h.id);
                                        }}
                                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg sm:opacity-0 sm:group-hover:opacity-100 transition self-end sm:self-auto"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* Heatmap */}
                                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                                    <h4 className="flex items-center gap-2 text-sm font-medium text-gray-500 mb-3">
                                        <Calendar className="w-4 h-4" />
                                        {today.toLocaleString('default', { month: 'long', year: 'numeric' })}
                                    </h4>
                                    <div className="grid grid-cols-[repeat(auto-fill,minmax(24px,1fr))] gap-1.5 sm:gap-2">
                                        {monthDates.map(dateStr => {
                                            const isCompleted = h.completedDates.includes(dateStr);
                                            const isToday = dateStr === todayStr;
                                            const isFuture = dateStr > todayStr;

                                            const dayNumber = parseInt(dateStr.split('-')[2], 10);

                                            let colorClass = "bg-gray-100 dark:bg-gray-700"; // Default
                                            if (isCompleted) {
                                                colorClass = "bg-purple-500 shadow-sm border border-purple-600/20"; // Completed
                                            } else if (isFuture) {
                                                colorClass = "bg-gray-50 dark:bg-gray-800/50 opacity-50"; // Future
                                            } else {
                                                colorClass = "bg-gray-200 dark:bg-gray-700"; // Missed past
                                            }

                                            return (
                                                <button
                                                    key={dateStr}
                                                    disabled={isFuture}
                                                    onClick={() => !isFuture && toggleHabitDate(h.id, dateStr)}
                                                    title={`${dateStr}: ${isCompleted ? 'Completed' : (isFuture ? 'Future' : 'Missed')}`}
                                                    className={`
                            h-6 w-6 sm:h-8 sm:w-8 rounded-md flex items-center justify-center text-[10px] sm:text-xs font-medium transition-all
                            ${colorClass}
                            ${isToday ? 'ring-2 ring-purple-400 ring-offset-1 dark:ring-offset-gray-800' : ''}
                            ${!isFuture ? 'hover:ring-2 hover:ring-purple-300' : 'cursor-not-allowed'}
                            ${isCompleted ? 'text-white' : 'text-gray-400 dark:text-gray-500'}
                          `}
                                                >
                                                    {dayNumber}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
