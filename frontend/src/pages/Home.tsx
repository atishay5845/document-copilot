import { Link } from 'react-router-dom'

export function Home() {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <p className="eyebrow">Document Copilot</p>
        <h1>Research, grounded in the source.</h1>
        <p className="auth-description">
          Ask questions about company filings and trace answers back to their
          source passages.
        </p>
        <div className="home-actions">
          <Link className="primary-link" to="/signup">
            Create account
          </Link>
          <Link className="secondary-link" to="/login">
            Sign in
          </Link>
        </div>
      </section>
    </main>
  )
}
