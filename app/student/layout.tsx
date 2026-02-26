import { GamificationHeader } from "@/features/gamification/components/GamificationHeader";

export default function StudentLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-gray-50">
            <GamificationHeader />
            <main>{children}</main>
        </div>
    );
}
