"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    Home,
    CheckSquare,
    CreditCard,
    Activity,
    Settings,
    Menu,
    X
} from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/contexts/ThemeContext";

const links = [
    { href: "/", label: "Dashboard", icon: Home },
    { href: "/tasks", label: "Tasks", icon: CheckSquare },
    { href: "/expenses", label: "Expenses", icon: CreditCard },
    { href: "/habits", label: "Habits", icon: Activity },
    { href: "/settings", label: "Settings", icon: Settings },
];

export default function Sidebar() {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const { theme, toggleTheme } = useTheme();

    // Close sidebar on route change on mobile
    useEffect(() => {
        setIsOpen(false);
    }, [pathname]);

    const navContent = (
        <div className="flex flex-col h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transition-colors w-64 shadow-xl md:shadow-none">
            <div className="p-6">
                <Link href="/" className="flex items-center gap-2 text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    <Activity className="h-6 w-6 text-blue-600" />
                    MyLife
                </Link>
            </div>

            <nav className="flex-1 px-4 space-y-2">
                {links.map(({ href, label, icon: Icon }) => {
                    const active = pathname === href;
                    return (
                        <Link
                            key={href}
                            href={href}
                            className={cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all font-medium",
                                active
                                    ? "bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 shadow-sm"
                                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800/60 hover:text-gray-900 dark:hover:text-gray-200"
                            )}
                        >
                            <Icon className={cn("h-5 w-5", active ? "text-blue-600 dark:text-blue-400" : "")} />
                            {label}
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-gray-200 dark:border-gray-800">
                <button
                    onClick={toggleTheme}
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                >
                    {theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode"}
                </button>
            </div>
        </div>
    );

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="md:hidden fixed top-4 right-4 z-40 p-2 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300"
            >
                <Menu className="w-6 h-6" />
            </button>

            {/* Mobile Sidebar */}
            {isOpen && (
                <div className="fixed inset-0 z-50 md:hidden flex">
                    <div
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
                        onClick={() => setIsOpen(false)}
                    />
                    <div className="relative w-64 max-w-sm flex-1">
                        <button
                            onClick={() => setIsOpen(false)}
                            className="absolute top-4 -right-12 p-2 bg-white dark:bg-gray-800 rounded-full text-gray-700 dark:text-gray-300"
                        >
                            <X className="w-6 h-6" />
                        </button>
                        {navContent}
                    </div>
                </div>
            )}

            {/* Desktop Sidebar */}
            <div className="hidden md:flex h-full relative z-30">
                {navContent}
            </div>
        </>
    );
}
