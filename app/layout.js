import './globals.css';

export const metadata = {
  title: 'Packit — pack like you planned it',
  description: 'AI packing lists based on your destination, dates, weather and plans.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet" />
        <script dangerouslySetInnerHTML={{ __html: "try{document.documentElement.dataset.theme=localStorage.getItem('packit-theme')||'sunset'}catch(e){}" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
