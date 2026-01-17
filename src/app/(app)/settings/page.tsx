'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Settings as SettingsIcon,
    User,
    Palette,
    Check,
    Plus,
    X
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Input, Badge } from '@/components/ui';
import { RESEARCH_DOMAINS } from '@/lib/types';
import { clsx } from 'clsx';

export default function SettingsPage() {
    const [displayName, setDisplayName] = useState('Researcher');
    const [email, setEmail] = useState('researcher@university.edu');
    const [selectedDomains, setSelectedDomains] = useState<string[]>(['Machine Learning', 'Natural Language Processing']);
    const [keywords, setKeywords] = useState<string[]>(['transformers', 'attention mechanisms', 'LLM']);
    const [newKeyword, setNewKeyword] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [saveMessage, setSaveMessage] = useState<string | null>(null);

    const toggleDomain = (domain: string) => {
        setSelectedDomains((prev) =>
            prev.includes(domain)
                ? prev.filter((d) => d !== domain)
                : [...prev, domain]
        );
    };

    const addKeyword = () => {
        if (newKeyword.trim() && !keywords.includes(newKeyword.trim())) {
            setKeywords([...keywords, newKeyword.trim()]);
            setNewKeyword('');
        }
    };

    const removeKeyword = (kw: string) => {
        setKeywords(keywords.filter(k => k !== kw));
    };

    const handleSave = async () => {
        setIsSaving(true);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        setIsSaving(false);
        setSaveMessage('Settings saved successfully!');
        setTimeout(() => setSaveMessage(null), 3000);
    };

    return (
        <div className="max-w-3xl mx-auto">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3 mb-8"
            >
                <div className="p-2 rounded-xl bg-gradient-to-br from-neon-emerald/20 to-neon-cyan/20 border border-neon-emerald/30">
                    <SettingsIcon className="w-6 h-6 text-neon-emerald" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Settings</h1>
                    <p className="text-sm text-foreground-muted">Manage your profile and preferences</p>
                </div>
            </motion.div>

            <div className="space-y-6">
                {/* Profile Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                >
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <User className="w-5 h-5 text-neon-cyan" />
                                <div>
                                    <CardTitle>Profile</CardTitle>
                                    <CardDescription>Your public profile information</CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-neon-violet to-neon-rose flex items-center justify-center text-white text-xl font-bold">
                                    {displayName[0]?.toUpperCase() || 'U'}
                                </div>
                                <div className="flex-1">
                                    <span className="font-semibold text-foreground">{displayName}</span>
                                    <p className="text-sm text-foreground-muted">{email}</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                                <Input
                                    label="Display Name"
                                    value={displayName}
                                    onChange={(e) => setDisplayName(e.target.value)}
                                />
                                <Input
                                    label="Email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled
                                />
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Research Interests */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-3">
                                <Palette className="w-5 h-5 text-neon-violet" />
                                <div>
                                    <CardTitle>Research Interests</CardTitle>
                                    <CardDescription>These help personalize your paper recommendations</CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div>
                                <h4 className="text-sm font-medium text-foreground mb-3">Research Domains</h4>
                                <div className="flex flex-wrap gap-2">
                                    {RESEARCH_DOMAINS.map((domain) => (
                                        <button
                                            key={domain}
                                            onClick={() => toggleDomain(domain)}
                                            className={clsx(
                                                'px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200',
                                                selectedDomains.includes(domain)
                                                    ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/40'
                                                    : 'bg-background-tertiary text-foreground-muted border border-glass-border hover:border-foreground-subtle'
                                            )}
                                        >
                                            {selectedDomains.includes(domain) && (
                                                <Check className="w-3 h-3 inline mr-1" />
                                            )}
                                            {domain}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <h4 className="text-sm font-medium text-foreground mb-3">Keywords & Topics</h4>
                                <div className="flex flex-wrap gap-2 mb-3">
                                    {keywords.map((kw) => (
                                        <Badge key={kw} variant="violet" className="pl-3 pr-1 py-1">
                                            {kw}
                                            <button
                                                onClick={() => removeKeyword(kw)}
                                                className="ml-2 p-0.5 rounded hover:bg-white/20 transition-colors"
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        </Badge>
                                    ))}
                                </div>
                                <div className="flex gap-2">
                                    <Input
                                        placeholder="Add a keyword..."
                                        value={newKeyword}
                                        onChange={(e) => setNewKeyword(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && addKeyword()}
                                    />
                                    <Button onClick={addKeyword} variant="secondary">
                                        <Plus className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Save Button */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="flex items-center justify-between"
                >
                    {saveMessage && (
                        <span className="text-neon-emerald flex items-center gap-2">
                            <Check className="w-4 h-4" />
                            {saveMessage}
                        </span>
                    )}
                    <div className="ml-auto">
                        <Button size="lg" onClick={handleSave} isLoading={isSaving}>
                            Save Changes
                        </Button>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
