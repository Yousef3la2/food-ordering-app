// not-found.tsx needs a root layout; the real one, with <html>, is in [locale]/layout.tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
