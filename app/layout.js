import "../styles/globals.css";

export const metadata = {
  title: "Weekly Task Manager",
  description: "Production-grade weekly planner with reports and smart tracking",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
