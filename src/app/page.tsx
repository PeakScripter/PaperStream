'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  Sparkles,
  ArrowRight,
  Zap,
  Brain,
  Share2,
  Library,
  Search,
  TrendingUp,
  Github
} from 'lucide-react';
import { Button, Card, Badge, DataFlowBackground, MatchScore } from '@/components/ui';

const features = [
  {
    icon: Brain,
    title: 'AI-Powered Discovery',
    description: 'Semantic matching finds papers aligned with your research interests, not just keywords.',
    color: 'neon-cyan',
  },
  {
    icon: Search,
    title: 'Semantic Search',
    description: 'Search for concepts like "agentic LLM memory" and get intelligent results.',
    color: 'neon-violet',
  },
  {
    icon: Library,
    title: 'Smart Library',
    description: 'Organize papers into folders and track your reading progress.',
    color: 'neon-emerald',
  },
  {
    icon: Share2,
    title: 'Shareable Lists',
    description: 'Create public reading lists to share with colleagues and grow your network.',
    color: 'neon-rose',
  },
];

const samplePapers = [
  { title: 'Attention Mechanisms in Modern LLMs', score: 94 },
  { title: 'Self-Supervised Visual Representation Learning', score: 87 },
  { title: 'Quantum-Classical Hybrid Computing', score: 72 },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <DataFlowBackground />

      {/* Navigation */}
      <nav className="relative z-10 border-b border-glass-border bg-glass-bg backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-cyan to-neon-violet flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-background" />
            </div>
            <div>
              <span className="font-bold text-foreground">PaperStream</span>
              <span className="text-[10px] text-foreground-subtle ml-1 font-mono">INTELLIGENCE</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 pt-20 pb-32 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Badge variant="community" className="mb-6">
              ✨ Now in Open Beta
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
              Your AI Research{' '}
              <span className="bg-gradient-to-r from-neon-cyan to-neon-violet bg-clip-text text-transparent">
                Command Center
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-foreground-muted max-w-2xl mx-auto mb-8">
              Stop drowning in ArXiv. Let AI find the papers that actually matter to your research,
              with personalized match scores and semantic discovery.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register">
                <Button size="lg" className="w-full sm:w-auto">
                  Start Free
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link href="/list/demo">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                  View Demo List
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Hero Visual */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mt-16"
          >
            <Card className="p-6 max-w-xl mx-auto bg-glass-bg/80">
              <div className="flex items-center gap-4 mb-4">
                <div className="flex-1">
                  <div className="text-sm text-foreground-muted mb-1">Your personalized feed</div>
                  <div className="text-lg font-semibold text-foreground">Today&apos;s Top Matches</div>
                </div>
                <Badge variant="cyan">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  Live
                </Badge>
              </div>
              <div className="space-y-3">
                {samplePapers.map((paper, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + i * 0.1 }}
                    className="flex items-center gap-4 p-3 rounded-xl bg-background-secondary/50"
                  >
                    <MatchScore score={paper.score} size="sm" showLabel={false} />
                    <span className="text-sm text-foreground flex-1">{paper.title}</span>
                  </motion.div>
                ))}
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative z-10 py-24 px-4 bg-background-secondary/30">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Research, Reimagined
            </h2>
            <p className="text-foreground-muted max-w-xl mx-auto">
              Built by researchers, for researchers. Every feature designed to save you time
              and surface the papers that move your work forward.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card variant="interactive" className="h-full">
                  <div className={`w-12 h-12 rounded-xl bg-${feature.color}/20 flex items-center justify-center mb-4`}>
                    <feature.icon className={`w-6 h-6 text-${feature.color}`} />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-foreground-muted">{feature.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative z-10 py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <Card className="p-12 bg-gradient-to-br from-neon-violet/10 via-background-secondary to-neon-cyan/10 border-neon-violet/30">
              <Zap className="w-16 h-16 text-neon-amber mx-auto mb-6" />
              <h2 className="text-3xl font-bold text-foreground mb-4">
                Ready to accelerate your research?
              </h2>
              <p className="text-foreground-muted mb-8 max-w-md mx-auto">
                Join thousands of researchers who save hours every week with AI-powered paper discovery.
              </p>
              <Link href="/register">
                <Button size="lg">
                  Create Free Account
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-glass-border py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-foreground-muted text-sm">
            <Sparkles className="w-4 h-4" />
            <span>PaperStream Intelligence © 2026</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-foreground-muted">
            <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms</a>
            <a href="#" className="hover:text-foreground transition-colors flex items-center gap-1">
              <Github className="w-4 h-4" />
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
