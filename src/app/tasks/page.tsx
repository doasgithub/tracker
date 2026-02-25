"use client";

import { useState } from "react";
import { useData } from "@/contexts/DataContext";
import { Task, Priority } from "@/types";
import { Plus, Trash2, Edit2, CheckCircle, Circle, Save, X } from "lucide-react";

type FilterType = "All" | "Today" | "Completed" | "Pending" | "Low" | "Medium" | "High";

export default function TasksPage() {
    const { data, addTask, updateTask, deleteTask, isMounted } = useData();
    const [filter, setFilter] = useState<FilterType>("All");

    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    const [title, setTitle] = useState("");
    const [dueDate, setDueDate] = useState("");
    const [priority, setPriority] = useState<Priority>("Medium");

    if (!isMounted) return null;

    const handleAddStart = () => {
        setTitle("");
        setDueDate(new Date().toISOString().split("T")[0]);
        setPriority("Medium");
        setIsAdding(true);
        setEditingId(null);
    };

    const handleEditStart = (t: Task) => {
        setTitle(t.title);
        setDueDate(t.dueDate);
        setPriority(t.priority);
        setEditingId(t.id);
        setIsAdding(false);
    };

    const handleSave = () => {
        if (!title.trim()) return;
        if (editingId) {
            updateTask(editingId, { title, dueDate, priority });
            setEditingId(null);
        } else {
            addTask({ title, completed: false, dueDate, priority });
            setIsAdding(false);
        }
    };

    const handleCancel = () => {
        setIsAdding(false);
        setEditingId(null);
    };

    const todayStr = new Date().toISOString().split("T")[0];

    const filteredTasks = data.tasks.filter((t) => {
        if (filter === "All") return true;
        if (filter === "Today") return t.dueDate === todayStr;
        if (filter === "Completed") return t.completed;
        if (filter === "Pending") return !t.completed;
        if (["Low", "Medium", "High"].includes(filter)) return t.priority === filter;
        return true;
    });

    const priorityColors = {
        Low: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
        Medium: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
        High: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
    };

    const filters: FilterType[] = ["All", "Today", "Pending", "Completed", "High", "Medium", "Low"];

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 max-w-4xl mx-auto">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
                        Tasks
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400">Manage your daily tasks and priorities.</p>
                </div>
                <button
                    onClick={handleAddStart}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors font-medium shadow-sm hover:shadow"
                >
                    <Plus className="w-4 h-4" /> New Task
                </button>
            </div>

            <div className="flex flex-wrap gap-2">
                {filters.map((f) => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === f
                                ? "bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900"
                                : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                            }`}
                    >
                        {f}
                    </button>
                ))}
            </div>

            {(isAdding || editingId) && (
                <div className="p-4 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm animate-in fade-in zoom-in-95 duration-200">
                    <h3 className="text-lg font-bold mb-4">{editingId ? "Edit Task" : "Add New Task"}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                        <div className="md:col-span-6">
                            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Title</label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="What needs to be done?"
                                autoFocus
                                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                            />
                        </div>
                        <div className="md:col-span-3">
                            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Due Date</label>
                            <input
                                type="date"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                                className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div className="md:col-span-3">
                            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Priority</label>
                            <select
                                value={priority}
                                onChange={(e) => setPriority(e.target.value as Priority)}
                                className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                            </select>
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 mt-4">
                        <button
                            onClick={handleCancel}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                        >
                            <X className="w-4 h-4" /> Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition shadow-sm font-medium"
                        >
                            <Save className="w-4 h-4" /> Save Task
                        </button>
                    </div>
                </div>
            )}

            <div className="space-y-3">
                {filteredTasks.length === 0 && !isAdding && (
                    <div className="text-center py-12 rounded-2xl bg-white dark:bg-gray-800 border-2 border-dashed border-gray-200 dark:border-gray-700">
                        <p className="text-gray-500 dark:text-gray-400">No tasks found. Try changing filters or add a new one.</p>
                    </div>
                )}
                {filteredTasks.map((t) => (
                    <div
                        key={t.id}
                        className={`flex items-center justify-between p-4 rounded-xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow transition group
              ${t.completed ? 'opacity-70' : ''}
            `}
                    >
                        <div className="flex items-center gap-4 flex-1">
                            <button
                                onClick={() => updateTask(t.id, { completed: !t.completed })}
                                className="text-gray-400 hover:text-blue-600 transition-colors"
                                title={t.completed ? "Mark pending" : "Mark completed"}
                            >
                                {t.completed ? <CheckCircle className="w-6 h-6 text-emerald-500" /> : <Circle className="w-6 h-6" />}
                            </button>
                            <div className="flex-1">
                                <p className={`font-medium ${t.completed ? "line-through text-gray-500" : "text-gray-900 dark:text-gray-100"}`}>
                                    {t.title}
                                </p>
                                <div className="flex items-center gap-3 mt-1 text-sm text-gray-500 dark:text-gray-400">
                                    <span className="flex items-center gap-1">
                                        {new Date(t.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </span>
                                    <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600" />
                                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${priorityColors[t.priority]}`}>
                                        {t.priority}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-1 ml-4 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                                onClick={() => handleEditStart(t)}
                                className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-700 rounded-lg transition"
                            >
                                <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => {
                                    if (confirm("Are you sure you want to delete this task?")) {
                                        deleteTask(t.id);
                                    }
                                }}
                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-gray-700 rounded-lg transition"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
