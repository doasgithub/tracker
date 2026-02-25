"use client";

import { useData } from "@/contexts/DataContext";
import { useTheme } from "@/contexts/ThemeContext";
import {
    Download,
    Upload,
    Trash2,
    Moon,
    Sun,
    Settings as SettingsIcon,
    HardDrive,
    AlertTriangle,
    FileJson
} from "lucide-react";
import { useRef, useState } from "react";

export default function SettingsPage() {
    const { exportData, importData, clearAll, isMounted, data } = useData();
    const { theme, toggleTheme } = useTheme();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [showClearConfirm, setShowClearConfirm] = useState(false);
    const [importStatus, setImportStatus] = useState<string | null>(null);

    if (!isMounted) return null;

    const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const content = event.target?.result as string;
                importData(content);
                setImportStatus("Data imported successfully!");
                setTimeout(() => setImportStatus(null), 3000);
            } catch (err) {
                setImportStatus("Error: Invalid JSON file.");
                setTimeout(() => setImportStatus(null), 3000);
            }
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        };
        reader.readAsText(file);
    };

    const handleClearAll = () => {
        clearAll();
        setShowClearConfirm(false);
        setImportStatus("All data cleared.");
        setTimeout(() => setImportStatus(null), 3000);
    };

    const stats = [
        { label: "Total Tasks", value: data.tasks.length },
        { label: "Total Expenses", value: data.expenses.length },
        { label: "Total Habits", value: data.habits.length },
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500 max-w-4xl mx-auto">
            <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent mb-2">
                    Settings
                </h1>
                <p className="text-gray-500 dark:text-gray-400">Manage your preferences and data.</p>
            </div>

            {importStatus && (
                <div className={`p-4 rounded-xl shadow-sm border ${importStatus.includes("Error") ? "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400" : "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400"}`}>
                    {importStatus}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">

                    {/* Appearance */}
                    <section className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm">
                        <h2 className="text-xl font-bold flex items-center gap-2 mb-6 text-gray-900 dark:text-white">
                            <Sun className="w-5 h-5 text-amber-500 dark:text-amber-400" />
                            Appearance
                        </h2>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-medium">Theme Mode</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">Switch between light and dark colors.</p>
                            </div>
                            <button
                                onClick={toggleTheme}
                                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition font-medium"
                            >
                                {theme === "light" ? (
                                    <><Moon className="w-4 h-4" /> Dark Mode</>
                                ) : (
                                    <><Sun className="w-4 h-4" /> Light Mode</>
                                )}
                            </button>
                        </div>
                    </section>

                    {/* Data Management */}
                    <section className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm">
                        <h2 className="text-xl font-bold flex items-center gap-2 mb-6 text-gray-900 dark:text-white">
                            <HardDrive className="w-5 h-5 text-blue-500" />
                            Data Management
                        </h2>

                        <div className="space-y-6">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <p className="font-medium text-gray-900 dark:text-white">Export Data</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Save a copy of your data to your device.</p>
                                </div>
                                <button
                                    onClick={exportData}
                                    className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition shadow-sm font-medium w-full sm:w-auto justify-center"
                                >
                                    <Download className="w-4 h-4" /> Download JSON
                                </button>
                            </div>

                            <div className="h-px w-full bg-gray-100 dark:bg-gray-700" />

                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <p className="font-medium text-gray-900 dark:text-white">Import Data</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">Restore your data from a previously saved backup.</p>
                                </div>
                                <div className="w-full sm:w-auto">
                                    <input
                                        type="file"
                                        accept=".json"
                                        className="hidden"
                                        ref={fileInputRef}
                                        onChange={handleImport}
                                    />
                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        className="flex items-center gap-2 px-4 py-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-xl transition w-full justify-center font-medium"
                                    >
                                        <Upload className="w-4 h-4" /> Upload JSON
                                    </button>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Danger Zone */}
                    <section className="bg-red-50 dark:bg-red-900/10 rounded-2xl p-6 border border-red-100 dark:border-red-900/30">
                        <h2 className="text-xl font-bold flex items-center gap-2 mb-6 text-red-700 dark:text-red-500">
                            <AlertTriangle className="w-5 h-5" />
                            Danger Zone
                        </h2>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <p className="font-medium text-red-800 dark:text-red-400">Clear All Data</p>
                                <p className="text-sm text-red-600 dark:text-red-500/80 max-w-sm">This will permanently delete all your tasks, expenses, and habits. This action cannot be undone.</p>
                            </div>

                            {!showClearConfirm ? (
                                <button
                                    onClick={() => setShowClearConfirm(true)}
                                    className="flex items-center gap-2 px-4 py-2.5 bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 text-red-700 dark:text-red-400 rounded-xl transition font-medium w-full sm:w-auto justify-center whitespace-nowrap"
                                >
                                    <Trash2 className="w-4 h-4" /> Erase Data
                                </button>
                            ) : (
                                <div className="flex items-center gap-2 w-full sm:w-auto">
                                    <button
                                        onClick={() => setShowClearConfirm(false)}
                                        className="flex-1 px-4 py-2.5 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-xl transition font-medium"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleClearAll}
                                        className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-xl transition font-medium shadow-sm"
                                    >
                                        Confirm
                                    </button>
                                </div>
                            )}
                        </div>
                    </section>
                </div>

                {/* Info Panel */}
                <div className="space-y-6">
                    <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-md">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-white/20 rounded-lg">
                                <FileJson className="w-6 h-6" />
                            </div>
                            <h3 className="font-bold text-lg">Storage Info</h3>
                        </div>
                        <p className="text-blue-100 text-sm mb-6 leading-relaxed">
                            Your data stays private and is saved only on your device. Nothing is shared or uploaded anywhere.
                        </p>
                        <div className="space-y-3">
                            {stats.map(s => (
                                <div key={s.label} className="flex items-center justify-between p-3 rounded-xl bg-white/10 backdrop-blur-sm">
                                    <span className="text-sm font-medium text-blue-100">{s.label}</span>
                                    <span className="font-bold">{s.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="p-6 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700 text-center text-sm text-gray-500 dark:text-gray-400">
                        <SettingsIcon className="w-8 h-8 mx-auto mb-3 text-gray-400 dark:text-gray-500 opacity-50" />
                        <p>MyLife Tracker</p>
                        <p className="mt-1">Version 1.0.0</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
