import "./globals.css";

export const metadata = {
  title: "CRUD Bookstore",
  description: "Beginner-friendly Book Management",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
