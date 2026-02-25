"use client";

import { useData } from "@/contexts/DataContext";
import {
  CheckSquare,
  Clock,
  TrendingUp,
  CheckCircle,
  Plus
} from "lucide-react";
import Link from "next/link";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

export default function Dashboard() {
  const { data, isMounted } = useData();

  if (!isMounted) return null;

  const todayStr = new Date().toISOString().split("T")[0];
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  // Tasks statistics
  const todaysTasks = data.tasks.filter((t) => t.dueDate.startsWith(todayStr)).length;
  const pendingTasks = data.tasks.filter((t) => !t.completed).length;
  const completedTasks = data.tasks.filter((t) => t.completed).length;

  // Expenses statistics
  const monthlyExpenses = data.expenses.filter((e) => {
    const d = new Date(e.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });
  const monthlyTotal = monthlyExpenses.reduce((sum, e) => sum + e.amount, 0);

  // Group expenses by day for chart
  const expensesByDay = Array.from({ length: 30 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    const dateStr = d.toISOString().split("T")[0];
    const total = data.expenses
      .filter((e) => e.date === dateStr)
      .reduce((sum, e) => sum + e.amount, 0);
    return { date: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }), amount: total };
  });

  const StatCard = ({ title, value, icon: Icon, colorClass, gradient }: { title: string, value: string | number, icon: any, colorClass?: string, gradient: string }) => (
    <div className={`p-6 rounded-2xl bg-white dark:bg-gray-800 shadow-sm border border-gray-100 dark:border-gray-800 transition-all hover:shadow-md`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-gray-900 dark:text-white">{value}</h3>
        </div>
        <div className={`p-3 rounded-xl ${gradient} text-white`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-gray-500 dark:text-gray-400">Welcome back! Here's your overview.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/tasks" className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium">
            <Plus className="w-4 h-4" /> Task
          </Link>
          <Link href="/expenses" className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors font-medium">
            <Plus className="w-4 h-4" /> Expense
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Today's Tasks"
          value={todaysTasks}
          icon={CheckSquare}
          gradient="bg-gradient-to-br from-blue-500 to-indigo-600"
        />
        <StatCard
          title="Pending Tasks"
          value={pendingTasks}
          icon={Clock}
          gradient="bg-gradient-to-br from-amber-400 to-orange-500"
        />
        <StatCard
          title="Monthly Expenses"
          value={`$${monthlyTotal.toFixed(2)}`}
          icon={TrendingUp}
          gradient="bg-gradient-to-br from-emerald-500 to-teal-600"
        />
        <StatCard
          title="Completed Tasks"
          value={completedTasks}
          icon={CheckCircle}
          gradient="bg-gradient-to-br from-purple-500 to-pink-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-gray-800 shadow-sm border border-gray-100 dark:border-gray-800">
          <h3 className="text-lg font-bold mb-4">Expense Trends (Last 30 Days)</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={expensesByDay}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" className="opacity-20 dark:opacity-40" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dx={-10} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ fontWeight: 'bold', color: '#111827' }}
                />
                <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-gray-800 shadow-sm border border-gray-100 dark:border-gray-800">
          <h3 className="text-lg font-bold mb-4">Recent Habits</h3>
          <div className="space-y-4">
            {data.habits.length === 0 ? (
              <p className="text-gray-500 text-sm">No habits added yet.</p>
            ) : (
              data.habits.slice(0, 5).map(habit => {
                const isCompletedToday = habit.completedDates.includes(todayStr);
                return (
                  <div key={habit.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-900/50">
                    <span className="font-medium text-sm">{habit.title}</span>
                    <span className={`text-xs px-2 py-1 rounded-full ${isCompletedToday ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-gray-200 text-gray-600 dark:bg-gray-800 dark:text-gray-400'}`}>
                      {isCompletedToday ? 'Done' : 'Pending'}
                    </span>
                  </div>
                )
              })
            )}
            <Link href="/habits" className="block text-center text-sm text-blue-600 hover:text-blue-700 font-medium pt-2">
              View all habits &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
