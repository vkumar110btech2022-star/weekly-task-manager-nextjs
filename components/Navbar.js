"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function Navbar({ authenticated = false }) {
  const pathname = usePathname();
  const router = useRouter();
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const stored = localStorage.getItem("theme");
    const nextTheme = stored || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("theme", nextTheme);
    document.documentElement.dataset.theme = nextTheme;
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/logout", { method: "POST" });
    } finally {
      localStorage.removeItem("user");
      router.push("/login");
    }
  };

  const showPrivateNav = authenticated;

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link href="/" className="brand">
          Weekly Task Manager
        </Link>
        <nav className="nav-links">
          <button onClick={toggleTheme} className="btn btn-ghost" type="button">
            {theme === "dark" ? "Light" : "Dark"}
          </button>
          {!showPrivateNav && pathname !== "/login" && (
            <Link href="/login" className="nav-link">
              Login
            </Link>
          )}
          {!showPrivateNav && pathname !== "/signup" && (
            <Link href="/signup" className="nav-link">
              Signup
            </Link>
          )}
          {showPrivateNav && (
            <>
              <Link href="/dashboard" className={`nav-link nav-pill ${pathname === "/dashboard" ? "is-active" : ""}`}>
                Dashboard
              </Link>
              <Link href="/report" className={`nav-link nav-pill ${pathname === "/report" ? "is-active" : ""}`}>
                Weekly Report
              </Link>
              <button onClick={handleLogout} className="nav-pill nav-pill-button" type="button">
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
