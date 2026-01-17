'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Library,
    Settings,
    LogOut,
    Sparkles,
    Menu,
    X,
    Folder,
    Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { clsx } from 'clsx';

const navItems = [
    { href: '/dashboard', label: 'Discovery', icon: LayoutDashboard },
    { href: '/lists', label: 'Lists', icon: Folder },
    { href: '/discover', label: 'Community', icon: Globe },
    { href: '/library', label: 'Library', icon: Library },
    { href: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
    const pathname = usePathname();
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const NavContent = () => (
        <>
            {/* Logo */}
            <div className="flex items-center gap-3 px-4 py-6 border-b border-glass-border">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-cyan to-neon-violet flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-background" />
                </div>
                <div>
                    <h1 className="font-bold text-foreground">PaperStream</h1>
                    <p className="text-[10px] text-foreground-subtle font-mono">INTELLIGENCE</p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-2">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setIsMobileOpen(false)}
                            className={clsx(
                                'flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200',
                                isActive
                                    ? 'bg-gradient-to-r from-neon-cyan/20 to-neon-violet/20 text-foreground border border-neon-cyan/30'
                                    : 'text-foreground-muted hover:text-foreground hover:bg-white/5'
                            )}
                        >
                            <item.icon className={clsx('w-5 h-5', isActive && 'text-neon-cyan')} />
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            {/* User Section */}
            <div className="p-4 border-t border-glass-border">
                <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-neon-violet to-neon-rose flex items-center justify-center text-white font-bold">
                        U
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground truncate">User</p>
                        <p className="text-xs text-foreground-muted">researcher@email.com</p>
                    </div>
                </div>
                <button className="flex items-center gap-2 w-full px-4 py-2 rounded-lg text-foreground-muted hover:text-foreground hover:bg-white/5 transition-colors text-sm">
                    <LogOut className="w-4 h-4" />
                    Sign out
                </button>
            </div>
        </>
    );

    return (
        <>
            {/* Desktop Sidebar */}
            <aside className="hidden lg:flex flex-col w-64 h-screen fixed left-0 top-0 glass-card border-r border-glass-border rounded-none">
                <NavContent />
            </aside>

            {/* Mobile Header */}
            <header className="lg:hidden fixed top-0 left-0 right-0 z-50 h-16 glass-card border-b border-glass-border rounded-none flex items-center justify-between px-4">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-cyan to-neon-violet flex items-center justify-center">
                        <Sparkles className="w-4 h-4 text-background" />
                    </div>
                    <span className="font-bold text-foreground">PaperStream</span>
                </div>
                <button
                    onClick={() => setIsMobileOpen(!isMobileOpen)}
                    className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                >
                    {isMobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </header>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isMobileOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="lg:hidden fixed inset-0 z-40 bg-black/60"
                            onClick={() => setIsMobileOpen(false)}
                        />
                        <motion.aside
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ type: 'spring', damping: 25 }}
                            className="lg:hidden fixed left-0 top-0 bottom-0 z-50 w-64 glass-card border-r border-glass-border rounded-none flex flex-col"
                        >
                            <NavContent />
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>
        </>
    );
}
