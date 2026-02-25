"use client";

import { useState, useMemo } from "react";
import { useData } from "@/contexts/DataContext";
import { ExpenseCategory } from "@/types";
import { Plus, Trash2, PieChart as PieChartIcon, List, DollarSign, Calendar, Tag } from "lucide-react";
import {
    PieChart,
    Pie,
    Cell,
    Tooltip as RechartsTooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid
} from "recharts";

const CATEGORIES: ExpenseCategory[] = ["Food", "Transport", "Bills", "Entertainment", "Other"];
const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
    Food: "#f59e0b", // amber
    Transport: "#3b82f6", // blue
    Bills: "#ef4444", // red
    Entertainment: "#8b5cf6", // purple
    Other: "#64748b", // slate
};

export default function ExpensesPage() {
    const { data, addExpense, deleteExpense, isMounted } = useData();

    const [isAdding, setIsAdding] = useState(false);
    const [amount, setAmount] = useState("");
    const [category, setCategory] = useState<ExpenseCategory>("Food");
    const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
    const [notes, setNotes] = useState("");

    const [view, setView] = useState<"list" | "chart">("list");
    const [filterMonth, setFilterMonth] = useState(new Date().getMonth());
    const [filterYear, setFilterYear] = useState(new Date().getFullYear());

    if (!isMounted) return null;

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault();
        if (!amount || isNaN(Number(amount))) return;

        addExpense({
            amount: Number(amount),
            category,
            date,
            notes
        });

        setIsAdding(false);
        setAmount("");
        setNotes("");
    };

    const currentMonthExpenses = data.expenses.filter((e) => {
        const d = new Date(e.date);
        return d.getMonth() === filterMonth && d.getFullYear() === filterYear;
    });

    const monthlyTotal = currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0);

    const categoryTotals = useMemo(() => {
        const totals: Record<string, number> = {};
        CATEGORIES.forEach(c => totals[c] = 0);
        currentMonthExpenses.forEach(e => {
            totals[e.category] = (totals[e.category] || 0) + e.amount;
        });
        return CATEGORIES.map(name => ({
            name,
            value: totals[name]
        })).filter(c => c.value > 0);
    }, [currentMonthExpenses]);

    // Generate list of months with data for filter
    const availableMonths = useMemo(() => {
        const months = new Set<string>();
        months.add(`${new Date().getFullYear()}-${new Date().getMonth()}`); // Always include current month
        data.expenses.forEach(e => {
            const d = new Date(e.date);
            months.add(`${d.getFullYear()}-${d.getMonth()}`);
        });

        return Array.from(months).map(m => {
            const [year, month] = m.split('-').map(Number);
            return {
                label: new Date(year, month).toLocaleString('default', { month: 'long', year: 'numeric' }),
                value: m,
                year,
                month
            };
        }).sort((a, b) => b.year - a.year || b.month - a.month);
    }, [data.expenses]);

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 max-w-5xl mx-auto">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
                        Expenses
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400">Track and analyze your spending.</p>
                </div>
                <div className="flex items-center gap-2">
                    <select
                        className="p-2 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-lg text-sm font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
                        value={`${filterYear}-${filterMonth}`}
                        onChange={(e) => {
                            const [y, m] = e.target.value.split('-').map(Number);
                            setFilterYear(y);
                            setFilterMonth(m);
                        }}
                    >
                        {availableMonths.map(m => (
                            <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                    </select>
                    <button
                        onClick={() => setIsAdding(!isAdding)}
                        className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors font-medium shadow-sm hover:shadow"
                    >
                        <Plus className="w-4 h-4" /> Add Expense
                    </button>
                </div>
            </div>

            {isAdding && (
                <form onSubmit={handleAdd} className="p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm animate-in fade-in zoom-in-95 duration-200">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><DollarSign className="w-5 h-5 text-emerald-500" /> New Expense</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Amount</label>
                            <div className="relative">
                                <span className="absolute left-3 top-2.5 text-gray-400">$</span>
                                <input
                                    type="number"
                                    step="0.01"
                                    required
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="w-full pl-8 p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                    placeholder="0.00"
                                    autoFocus
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Category</label>
                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                                className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            >
                                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Date</label>
                            <input
                                type="date"
                                required
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Notes (Optional)</label>
                            <input
                                type="text"
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                placeholder="What was this for?"
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 mt-4">
                        <button
                            type="button"
                            onClick={() => setIsAdding(false)}
                            className="px-4 py-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition shadow-sm font-medium"
                        >
                            Save Expense
                        </button>
                    </div>
                </form>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm hover:shadow-md transition-shadow">
                    <p className="text-emerald-100 font-medium mb-1">Monthly Total</p>
                    <h2 className="text-4xl font-bold">${monthlyTotal.toFixed(2)}</h2>
                    <p className="text-emerald-100 text-sm mt-2 opacity-80">{currentMonthExpenses.length} transactions</p>
                </div>

                <div className="md:col-span-2 p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col justify-center">
                    <p className="text-gray-500 dark:text-gray-400 font-medium mb-3">Top Category</p>
                    {categoryTotals.length > 0 ? (
                        <div className="flex items-center gap-4">
                            <div
                                className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold"
                                style={{ backgroundColor: CATEGORY_COLORS[categoryTotals.sort((a, b) => b.value - a.value)[0].name as ExpenseCategory] }}
                            >
                                {categoryTotals[0].name.charAt(0)}
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold">{categoryTotals[0].name}</h3>
                                <p className="text-gray-500">${categoryTotals[0].value.toFixed(2)} ({(categoryTotals[0].value / monthlyTotal * 100).toFixed(0)}%)</p>
                            </div>
                        </div>
                    ) : (
                        <p className="text-gray-400">No expenses this month</p>
                    )}
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
                <div className="border-b border-gray-100 dark:border-gray-800 px-6 py-4 flex justify-between items-center bg-gray-50/50 dark:bg-gray-900/50">
                    <h3 className="font-bold text-lg text-gray-800 dark:text-gray-200">Detailed Breakdown</h3>
                    <div className="flex bg-gray-200 dark:bg-gray-700 rounded-lg p-1">
                        <button
                            onClick={() => setView("list")}
                            className={`p-1.5 rounded-md transition-colors ${view === "list" ? "bg-white dark:bg-gray-800 shadow-sm text-emerald-600" : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"}`}
                            title="List View"
                        >
                            <List className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setView("chart")}
                            className={`p-1.5 rounded-md transition-colors ${view === "chart" ? "bg-white dark:bg-gray-800 shadow-sm text-emerald-600" : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"}`}
                            title="Chart View"
                        >
                            <PieChartIcon className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                <div className="p-6">
                    {currentMonthExpenses.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-500 mb-4">
                                <DollarSign className="w-8 h-8" />
                            </div>
                            <p className="text-gray-500 dark:text-gray-400 text-lg">No expenses recorded for this month.</p>
                            <button onClick={() => setIsAdding(true)} className="text-emerald-600 hover:text-emerald-700 font-medium mt-2">Add your first expense</button>
                        </div>
                    ) : (
                        view === "list" ? (
                            <div className="space-y-3">
                                {[...currentMonthExpenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(e => (
                                    <div key={e.id} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors group">
                                        <div className="flex items-center gap-4">
                                            <div
                                                className="w-10 h-10 rounded-full flex items-center justify-center text-white flex-shrink-0 shadow-sm"
                                                style={{ backgroundColor: CATEGORY_COLORS[e.category] }}
                                            >
                                                <Tag className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900 dark:text-white">${e.amount.toFixed(2)}</p>
                                                <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                                                    <span className="font-medium px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800">{e.category}</span>
                                                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(e.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                                                    {e.notes && <span className="text-gray-400 truncate max-w-[150px] sm:max-w-xs">• {e.notes}</span>}
                                                </div>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => {
                                                if (confirm("Delete this expense?")) deleteExpense(e.id);
                                            }}
                                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg opacity-0 group-hover:opacity-100 transition"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                                <div className="h-64">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={categoryTotals}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={80}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {categoryTotals.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name as ExpenseCategory]} />
                                                ))}
                                            </Pie>
                                            <RechartsTooltip
                                                formatter={(value: any) => `$${Number(value).toFixed(2)}`}
                                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-700 dark:text-gray-300 mb-4">Category Breakdown</h4>
                                    <div className="space-y-3">
                                        {categoryTotals.sort((a, b) => b.value - a.value).map(c => (
                                            <div key={c.name}>
                                                <div className="flex justify-between text-sm mb-1">
                                                    <span className="flex items-center gap-2">
                                                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[c.name as ExpenseCategory] }}></span>
                                                        {c.name}
                                                    </span>
                                                    <span className="font-medium">${c.value.toFixed(2)}</span>
                                                </div>
                                                <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2 overflow-hidden">
                                                    <div
                                                        className="h-full rounded-full"
                                                        style={{
                                                            width: `${(c.value / monthlyTotal) * 100}%`,
                                                            backgroundColor: CATEGORY_COLORS[c.name as ExpenseCategory]
                                                        }}
                                                    ></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )
                    )}
                </div>
            </div>
        </div>
    );
}
