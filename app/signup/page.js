"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const checkSession = async () => {
      const response = await fetch("/api/tasks", { method: "GET" });
      if (response.ok) {
        router.replace("/dashboard");
      }
    };

    checkSession();
  }, [router]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Signup failed");
      }

      localStorage.setItem("user", JSON.stringify(data.user));
      setSuccess("Signup successful. Opening dashboard...");

      const sessionCheck = await fetch("/api/tasks", { method: "GET" });
      if (!sessionCheck.ok) {
        throw new Error("Account created but session could not be started. Please login.");
      }

      router.replace("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar authenticated={false} />
      <main className="auth-page">
        <section className="auth-card card">
          <h1>Create account</h1>
          <p>Start planning your week hour by hour.</p>
          {error && <p className="form-error">{error}</p>}
          {success && <p className="form-success">{success}</p>}

          <form className="form-stack" onSubmit={handleSubmit}>
            <label>
              Name
              <input
                type="text"
                required
                value={form.name}
                onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              />
            </label>

            <label>
              Email
              <input
                type="email"
                required
                value={form.email}
                onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
              />
            </label>

            <label>
              Password
              <input
                type="password"
                minLength={6}
                required
                value={form.password}
                onChange={(event) => setForm((prev) => ({ ...prev, password: event.target.value }))}
              />
            </label>

            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? "Creating account..." : "Signup"}
            </button>
          </form>

          <p className="muted-row">
            Already registered? <Link href="/login">Login</Link>
          </p>
        </section>
      </main>
    </>
  );
}
