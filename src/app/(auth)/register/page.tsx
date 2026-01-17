'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, User, ArrowRight, ArrowLeft, Github, Loader2, Check } from 'lucide-react';
import { Button, Input, Card, CardContent, Badge } from '@/components/ui';
import { createClient } from '@/lib/supabase/client';
import { RESEARCH_DOMAINS } from '@/lib/types';

type Step = 'credentials' | 'domains' | 'complete';

export default function RegisterPage() {
    const router = useRouter();
    const [step, setStep] = useState<Step>('credentials');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [selectedDomains, setSelectedDomains] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const toggleDomain = (domain: string) => {
        setSelectedDomains((prev) =>
            prev.includes(domain)
                ? prev.filter((d) => d !== domain)
                : [...prev, domain]
        );
    };

    const handleCredentialsSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !password || !displayName) {
            setError('Please fill in all fields');
            return;
        }
        if (password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }
        setError(null);
        setStep('domains');
    };

    const handleCompleteSignup = async () => {
        if (selectedDomains.length === 0) {
            setError('Please select at least one research domain');
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const supabase = createClient();

            // Create the user account
            // Profile is automatically created by DB trigger (handle_new_user)
            const { data, error: signUpError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        display_name: displayName,
                        research_domains: selectedDomains,
                    },
                },
            });

            if (signUpError) throw signUpError;

            // Check if session was established (might need email confirmation)
            if (data.user && !data.session) {
                // Optional: Show a message about email confirmation if your auth settings require it
                // For now, we just proceed to the complete step
            }

            setStep('complete');

            // Redirect after a short delay
            setTimeout(() => {
                router.push('/dashboard');
            }, 2000);
        } catch (err: any) {
            setError(err.message || 'Failed to create account');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSocialLogin = async (provider: 'google' | 'github') => {
        try {
            const supabase = createClient();
            await supabase.auth.signInWithOAuth({
                provider,
                options: {
                    redirectTo: `${window.location.origin}/auth/callback`,
                },
            });
        } catch (err: any) {
            setError(err.message || 'Failed to sign up');
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
        >
            {/* Logo & Header */}
            <div className="text-center mb-8">
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-neon-cyan to-neon-violet mb-4"
                >
                    <span className="text-2xl font-bold text-background">PS</span>
                </motion.div>
                <h1 className="text-2xl font-bold text-foreground mb-2">
                    {step === 'credentials' && 'Create your account'}
                    {step === 'domains' && 'Select your interests'}
                    {step === 'complete' && 'Welcome aboard!'}
                </h1>
                <p className="text-foreground-muted">
                    {step === 'credentials' && 'Start discovering papers tailored to you'}
                    {step === 'domains' && 'Help us personalize your research feed'}
                    {step === 'complete' && 'Your account is ready'}
                </p>
            </div>

            {/* Progress Indicator */}
            <div className="flex items-center justify-center gap-2 mb-6">
                {['credentials', 'domains', 'complete'].map((s, i) => (
                    <div
                        key={s}
                        className={`h-1.5 rounded-full transition-all duration-300 ${s === step
                            ? 'w-8 bg-gradient-to-r from-neon-cyan to-neon-violet'
                            : i < ['credentials', 'domains', 'complete'].indexOf(step)
                                ? 'w-4 bg-neon-emerald'
                                : 'w-4 bg-glass-border'
                            }`}
                    />
                ))}
            </div>

            <Card className="backdrop-blur-xl">
                <CardContent className="p-6">
                    <AnimatePresence mode="wait">
                        {/* Step 1: Credentials */}
                        {step === 'credentials' && (
                            <motion.div
                                key="credentials"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                            >
                                <form onSubmit={handleCredentialsSubmit} className="space-y-4">
                                    <Input
                                        type="text"
                                        placeholder="Display name"
                                        value={displayName}
                                        onChange={(e) => setDisplayName(e.target.value)}
                                        icon={<User size={18} />}
                                        required
                                    />
                                    <Input
                                        type="email"
                                        placeholder="Email address"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        icon={<Mail size={18} />}
                                        required
                                    />
                                    <Input
                                        type="password"
                                        placeholder="Password (min 6 characters)"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        icon={<Lock size={18} />}
                                        required
                                    />

                                    {error && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="p-3 rounded-lg bg-neon-rose/10 border border-neon-rose/30 text-neon-rose text-sm"
                                        >
                                            {error}
                                        </motion.div>
                                    )}

                                    <Button type="submit" className="w-full">
                                        <ArrowRight className="w-4 h-4 mr-2" />
                                        Continue
                                    </Button>
                                </form>

                                {/* Divider */}
                                <div className="relative my-6">
                                    <div className="absolute inset-0 flex items-center">
                                        <div className="w-full border-t border-glass-border" />
                                    </div>
                                    <div className="relative flex justify-center text-xs">
                                        <span className="px-4 bg-background-secondary text-foreground-subtle">
                                            or continue with
                                        </span>
                                    </div>
                                </div>

                                {/* Social Login */}
                                <div className="grid grid-cols-2 gap-3">
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={() => handleSocialLogin('google')}
                                        className="w-full"
                                    >
                                        <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
                                            <path
                                                fill="currentColor"
                                                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                            />
                                            <path
                                                fill="currentColor"
                                                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                            />
                                            <path
                                                fill="currentColor"
                                                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                            />
                                            <path
                                                fill="currentColor"
                                                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                            />
                                        </svg>
                                        Google
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={() => handleSocialLogin('github')}
                                        className="w-full"
                                    >
                                        <Github className="w-4 h-4 mr-2" />
                                        GitHub
                                    </Button>
                                </div>
                            </motion.div>
                        )}

                        {/* Step 2: Research Domains */}
                        {step === 'domains' && (
                            <motion.div
                                key="domains"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                            >
                                <p className="text-sm text-foreground-muted mb-4">
                                    Select your research areas (choose at least one):
                                </p>
                                <div className="flex flex-wrap gap-2 mb-6">
                                    {RESEARCH_DOMAINS.map((domain) => (
                                        <button
                                            key={domain}
                                            type="button"
                                            onClick={() => toggleDomain(domain)}
                                            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${selectedDomains.includes(domain)
                                                ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/40'
                                                : 'bg-background-tertiary text-foreground-muted border border-glass-border hover:border-foreground-subtle'
                                                }`}
                                        >
                                            {selectedDomains.includes(domain) && (
                                                <Check className="w-3 h-3 inline mr-1" />
                                            )}
                                            {domain}
                                        </button>
                                    ))}
                                </div>

                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="p-3 rounded-lg bg-neon-rose/10 border border-neon-rose/30 text-neon-rose text-sm mb-4"
                                    >
                                        {error}
                                    </motion.div>
                                )}

                                <div className="flex gap-3">
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        onClick={() => setStep('credentials')}
                                        className="w-full"
                                    >
                                        <ArrowLeft className="w-4 h-4 mr-2" />
                                        Back
                                    </Button>
                                    <Button
                                        type="button"
                                        onClick={handleCompleteSignup}
                                        disabled={isLoading}
                                        className="w-full"
                                    >
                                        {isLoading ? (
                                            <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                        ) : (
                                            <ArrowRight className="w-4 h-4 mr-2" />
                                        )}
                                        Complete
                                    </Button>
                                </div>
                            </motion.div>
                        )}

                        {/* Step 3: Complete */}
                        {step === 'complete' && (
                            <motion.div
                                key="complete"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="text-center py-8"
                            >
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: 'spring', delay: 0.2 }}
                                    className="w-20 h-20 rounded-full bg-neon-emerald/20 flex items-center justify-center mx-auto mb-4"
                                >
                                    <Check className="w-10 h-10 text-neon-emerald" />
                                </motion.div>
                                <h3 className="text-xl font-semibold text-foreground mb-2">
                                    You&apos;re all set!
                                </h3>
                                <p className="text-foreground-muted mb-4">
                                    Redirecting to your dashboard...
                                </p>
                                <div className="flex items-center justify-center gap-2">
                                    <Badge variant="community">Community</Badge>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </CardContent>
            </Card>

            {/* Footer */}
            {step === 'credentials' && (
                <p className="text-center text-sm text-foreground-muted mt-6">
                    Already have an account?{' '}
                    <Link
                        href="/login"
                        className="text-neon-cyan hover:underline font-medium"
                    >
                        Sign in
                    </Link>
                </p>
            )}
        </motion.div>
    );
}
