import { Header } from '@/components/layout/header';
import { AppSidebar } from '@/components/layout/sidebar';

export default function TacticalBoardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppSidebar>
        <div className="flex flex-col">
          <Header />
          <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
            {children}
          </main>
        </div>
    </AppSidebar>
  );
}
