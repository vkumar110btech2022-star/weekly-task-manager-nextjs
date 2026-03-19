import Link from "next/link";
import Navbar from "@/components/Navbar";

export default function Home() {
  return (
    <>
      <Navbar authenticated={false} />
      <main className="hero-page">
        <section className="hero-content card">
          <p className="eyebrow">Weekly Planner System</p>
          <h1>Plan every hour. Track every outcome.</h1>
          <p>
            Organize tasks for Monday through Sunday, monitor missed work automatically,
            and generate weekly productivity reports in a clean dashboard.
          </p>
          <div className="hero-actions">
            <Link href="/signup" className="btn btn-primary">
              Create account
            </Link>
            <Link href="/login" className="btn btn-secondary">
              Login
            </Link>
          </div>
          <div className="hero-foot">
            <span>7 days</span>
            <span>24 hours</span>
            <span>100% your data</span>
          </div>
        </section>
      </main>
    </>
  );
}
