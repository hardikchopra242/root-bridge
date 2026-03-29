import type {Metadata} from 'next';
import './globals.css';
import AuthGuard from '@/components/AuthGuard';
import FirebaseSetupWarning from '@/components/FirebaseSetupWarning';
import ErrorBoundary from '@/components/ErrorBoundary';
import { ThemeProvider } from 'next-themes';

export const metadata: Metadata = {
  title: 'RootBridge | Interactive Family Tree & Genealogy Workspace',
  description: 'Build, visualize, and preserve your family history with RootBridge. Interactive family trees, intelligent auto-layout, and secure genealogy archiving.',
  keywords: ['genealogy', 'family tree', 'ancestry', 'family history', 'interactive tree', 'rootbridge'],
  openGraph: {
    title: 'RootBridge | Interactive Family Tree & Genealogy Workspace',
    description: 'Build, visualize, and preserve your family history with RootBridge.',
    type: 'website',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-gray-50 text-gray-900 dark:bg-[#0a0a0a] dark:text-white font-sans antialiased transition-colors duration-300">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <ErrorBoundary>
            <FirebaseSetupWarning />
            <AuthGuard>
              {children}
            </AuthGuard>
          </ErrorBoundary>
        </ThemeProvider>
      </body>
    </html>
  );
}
