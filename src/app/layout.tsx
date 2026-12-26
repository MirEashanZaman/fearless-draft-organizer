import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Fearless Draft Organizer — LoL Pro Series Draft Room',
  description:
    'Standalone Bo3/Bo5 League of Legends Fearless Draft organizer with Soft/Hard lockout tracking, composition balance, tactical notes, and JSON import/export.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0b0d14] font-sans text-[#eef0f5]">
        {children}
      </body>
    </html>
  );
}
