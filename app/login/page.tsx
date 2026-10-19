import styles from "./login.module.css";

import { LoginForm } from "@/components/login-form";
import { Logo } from "@/components/icons";

interface LoginPageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next } = await searchParams;

  return (
    <div className={styles.page}>
      <div aria-hidden className={styles.ambient}>
        <div className={styles.grid} />
        <div className={styles.orbA} />
        <div className={styles.orbB} />
        <div className={styles.scan} />
      </div>

      <div className={styles.inner}>
        <header className={styles.header}>
          <div className="flex items-center gap-3">
            <span className={styles.brandMark}>
              <Logo size={22} />
            </span>
            <div>
              <p className="text-sm font-semibold leading-none">careSkin</p>
              <p className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                Private catalog OS
              </p>
            </div>
          </div>
          <div className="hidden items-center gap-6 sm:flex">
            <span className={styles.navMuted}>Catalog</span>
            <span className={styles.navMuted}>Image Studio</span>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-accent-strong">
              Sign in
            </span>
          </div>
        </header>

        <main className={styles.main}>
          <section className={styles.hero}>
            <div className={styles.eyebrowRow}>
              <span className={styles.statusDot} />
              <span className="eyebrow">
                careSkin OS 1.0 · Internal release
              </span>
            </div>

            <h1 className={styles.display}>Command your skincare catalog.</h1>

            <p className={styles.lede}>
              Always-on product intelligence, adaptive pricing zones, and live
              catalog health metrics for your team.
            </p>

            <div className={styles.metrics}>
              <div className={styles.metricCard}>
                <div className="flex items-center justify-between gap-3">
                  <span className="mono-label">Vitality Index</span>
                  <span className="font-mono text-[11px] font-semibold text-accent-strong">
                    +12.4%
                  </span>
                </div>
                <p className={styles.metricValue}>
                  92
                  <span className="ml-1 text-base font-normal text-muted">
                    /100
                  </span>
                </p>
                <div className={styles.meter}>
                  <span className={styles.meterFill} />
                </div>
                <p className={`${styles.metricMeta} mt-2.5`}>
                  Catalog completeness, image coverage and price integrity.
                </p>
              </div>

              <div className={styles.metricCard}>
                <span className="mono-label">Catalog overview</span>
                <div className={styles.metricList}>
                  <div className={styles.metricRow}>
                    <span>Products</span>
                    <strong>248</strong>
                  </div>
                  <div className={styles.metricRow}>
                    <span>Categories</span>
                    <strong>18</strong>
                  </div>
                  <div className={styles.metricRow}>
                    <span>Team</span>
                    <strong>6</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.features}>
              <span className={styles.feature}>Role-based access</span>
              <span className={styles.feature}>Private storage</span>
              <span className={styles.feature}>Sanitized exports</span>
            </div>
          </section>

          <section className={styles.authWrap}>
            <div className={styles.authCard}>
              <div className={styles.authHeader}>
                <span className="eyebrow">Secure access</span>
                <h2 className={styles.authTitle}>Sign in to careSkin</h2>
                <p className={styles.authCopy}>
                  Use your team account. Access is invite-only and managed by a
                  supervisor.
                </p>
              </div>

              <LoginForm next={next} />

              <div className={styles.authFooter}>
                <span className="size-1.5 rounded-full bg-success" />
                Protected by Supabase Auth
              </div>
            </div>

            <p className="text-center text-xs text-muted">
              Need access? Ask a supervisor to invite you.
            </p>
          </section>
        </main>

        <footer className={styles.footer}>
          <span>careSkin · Internal use only</span>
          <span>V1.0 / Secure workspace</span>
        </footer>
      </div>
    </div>
  );
}
