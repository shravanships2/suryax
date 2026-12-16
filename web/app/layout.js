/* SuryaX Solar Roof Planner. Copyright (c) 2026 Shravan Chaudhary. All rights reserved.
   Developed by Shravan Chaudhary for ST Green Energy, Agra. Proprietary software:
   not for copying or redistribution without his written permission. */
import './globals.css';

export const metadata = {
  title: 'Solar design · ST Green Energy',
  description: 'Your rooftop solar design by ST Green Energy, Agra.',
  robots: { index: false, follow: false },
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#1B5E20' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
