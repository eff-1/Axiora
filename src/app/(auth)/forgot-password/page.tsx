import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-logo">
            <div className="auth-logo-icon">A</div>
            <span className="auth-logo-text">Axiora</span>
          </div>

          <h1 className="auth-heading">Reset your password</h1>
          <p className="auth-subheading">
            Enter your email and we&apos;ll send you a link to reset your password
          </p>

          <form className="auth-form">
            <div className="form-group">
              <label className="form-label" htmlFor="reset-email">
                Email address
              </label>
              <input
                className="form-input"
                id="reset-email"
                type="email"
                placeholder="you@company.com"
                autoComplete="email"
              />
            </div>

            <button type="button" className="btn btn-primary btn-lg btn-full">
              Send Reset Link
            </button>
          </form>
        </div>

        <p className="auth-footer">
          Remember your password?{" "}
          <Link href="/login" className="form-link">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
