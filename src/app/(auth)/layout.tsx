import { DataFlowBackground } from '@/components/ui';

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen relative flex items-center justify-center px-4 py-12">
            <DataFlowBackground />
            <div className="relative z-10 w-full max-w-md">
                {children}
            </div>
        </div>
    );
}
