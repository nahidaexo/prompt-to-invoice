"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loginStyles } from "@/assets/dummyStyles";
import { useAuth } from "@/context/AuthContext";
import ThemeToggle from "@/components/ThemeToggle";

const Signup = () => {
  const router = useRouter();
  const { register, resendConfirmation } = useAuth();

  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [rateLimited, setRateLimited] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState("");

  const onResend = async () => {
    setResending(true);
    setResendMessage("");
    const result = await resendConfirmation(confirmationEmail);
    setResending(false);
    setResendMessage(result.ok ? "Confirmation email requested. Check your inbox and spam folder." : result.error);
  };

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (rateLimited) return;

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setSubmitting(true);
    const result = await register(form);
    setSubmitting(false);
    if (result.ok && result.needsEmailConfirmation) {
      setConfirmationEmail(form.email.trim());
      setForm((current) => ({ ...current, password: "" }));
    } else if (result.ok) {
      router.replace("/app/dashboard");
    } else {
      setError(result.error || "Registration failed");
      if(result.rateLimited) setRateLimited(true);
    }
  };

  return (
    <div className={loginStyles.root}>
      <div className="absolute right-4 top-4 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>
      <div className={loginStyles.container}>
        <div className={loginStyles.formContainer}>
          <h1 className={loginStyles.title}>Create your account</h1>
          <p className={loginStyles.subtitle}>Start generating invoices in seconds</p>

          {error && <div role="alert" className={loginStyles.error}>{error}{rateLimited && <p className="mt-2 text-sm">If your account is already confirmed, use <Link href="/login" className="font-semibold underline underline-offset-4">Sign in</Link>. New confirmation emails will become available once the server-side limit resets.</p>}</div>}
          {confirmationEmail && (
            <div role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-sm leading-relaxed">
              <p className="font-semibold text-emerald-500">Check your email to finish signing up</p>
              <p className="mt-2">If this email is eligible for signup, a confirmation link was sent to <strong>{confirmationEmail}</strong>. Open that link, then sign in to your account. Check spam if it is missing.</p>
              <p className="mt-2 text-xs opacity-75">If you already opened a link and it expired, request a fresh confirmation email instead of repeatedly signing up.</p>
              <button type="button" onClick={onResend} disabled={resending} className="mt-4 rounded-lg border border-current/30 px-3 py-2 font-semibold disabled:opacity-50">{resending ? "Sending..." : "Resend confirmation email"}</button>
              {resendMessage && <p role="status" className="mt-2 text-xs">{resendMessage}</p>}
              <Link href="/login" className="mt-4 ml-3 inline-block font-semibold underline underline-offset-4">Go to sign in</Link>
            </div>
          )}

          {!confirmationEmail && <form className={loginStyles.form} onSubmit={onSubmit}>
            <div className={loginStyles.formGroup}>
              <label className={loginStyles.label} htmlFor="name">
                Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                className={loginStyles.input}
                value={form.name}
                onChange={onChange}
              />
            </div>

            <div className={loginStyles.formGroup}>
              <label className={loginStyles.label} htmlFor="email">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className={loginStyles.input}
                value={form.email}
                onChange={onChange}
              />
            </div>

            <div className={loginStyles.formGroup}>
              <label className={loginStyles.label} htmlFor="password">
                Password
              </label>
              <div className={loginStyles.passwordContainer}>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  className={loginStyles.passwordInput}
                  value={form.password}
                  onChange={onChange}
                />
                <button
                  type="button"
                  className={loginStyles.passwordToggle}
                  onClick={() => setShowPassword((s) => !s)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className={loginStyles.submitButton}
              disabled={submitting || rateLimited}
            >
              {submitting ? "Creating account..." : rateLimited ? "Email sending temporarily limited" : "Sign up"}
            </button>
          </form>}

          <div className={loginStyles.signupContainer}>
            Already have an account?{" "}
            <Link href="/login" className={loginStyles.signupLink}>
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
