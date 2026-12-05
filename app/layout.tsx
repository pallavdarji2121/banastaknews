
import './globals.css';
import T from './ThemeToggle';
import IC from './ImgCompress';
import RB from './ReadBar';

export const metadata = {
  title: 'બનાસ તક',
  description: 'બનાસકાંઠા અને વાવ-થરાદના તાજા સમાચાર',
};

export const viewport = {
  themeColor: '#E53935',
  width: 'device-width',
  initialScale: 1,
};

export default function L({ children }: { children: React.ReactNode }) {
  return (
    <html lang="gu" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Vadodara:wght@400;500;600;700&family=Rasa:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>

      <body
        style={{
          '--f-body': "'Hind Vadodara', sans-serif",
          '--f-head': "'Rasa', serif",
        } as React.CSSProperties}
        className="font-body bg-white text-neutral-900 dark:bg-[#0b0d12] dark:text-neutral-100"
      >
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('t')=='dark')document.documentElement.classList.add('dark')}catch(e){}",
          }}
        />

        <div className="mesh" />
        {children}
        <T />
        <IC />
        <RB />
      </body>
    </html>
  );
}
