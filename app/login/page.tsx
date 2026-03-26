"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import {
  fetchProfileRoleForUserId,
  formatAuthErrorMessage,
  getPostLoginRedirectPath,
  signInWithPassword,
} from "@/services/auth";

function IconMail({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 7l8 5 8-5M4 7v10a1 1 0 001 1h14a1 1 0 001-1V7M4 7l8 5 8-5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconLock({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [registeredBanner, setRegisteredBanner] = useState(false);
  const [authErrorBanner, setAuthErrorBanner] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setEmail("");
    setPassword("");

    const handlePageShow = () => {
      setEmail("");
      setPassword("");
    };
    window.addEventListener("pageshow", handlePageShow);

    const params = new URLSearchParams(window.location.search);
    setRegisteredBanner(params.get("registered") === "1");
    const authError = params.get("authError");
    if (!authError) {
      setAuthErrorBanner(null);
      return;
    }
    const messageByReason: Record<string, string> = {
      no_user: "Please sign in to continue.",
      supabase_unavailable: "Authentication service is currently unavailable.",
      profile_unreadable:
        "We could not read your profile due to access policy. Contact the Training Unit to update profile RLS.",
      profile_missing:
        "No profile row was found for this account. Contact the Training Unit.",
      role_not_admin: "Your account is not authorized for admin access.",
    };
    setAuthErrorBanner(
      messageByReason[authError] ??
        "Access denied. Please contact the Training Unit.",
    );

    return () => {
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, []);

  useEffect(() => {
    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setCheckingSession(false);
      return;
    }

    let cancelled = false;

    void (async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (cancelled || !session?.user) {
        if (!cancelled) setCheckingSession(false);
        return;
      }

      const { role, error } = await fetchProfileRoleForUserId(session.user.id);
      if (cancelled) return;

      if (role && !error) {
        router.replace(getPostLoginRedirectPath(role));
        return;
      }

      router.replace("/admin");
    })();

    return () => {
      cancelled = true;
    };
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage("Please enter your email and password.");
      setIsSubmitting(false);
      return;
    }

    const { user, error: signInError } = await signInWithPassword({
      email: trimmedEmail,
      password,
    });

    if (signInError || !user) {
      setErrorMessage(formatAuthErrorMessage(signInError));
      setIsSubmitting(false);
      return;
    }

    const { role, error: profileError } = await fetchProfileRoleForUserId(user.id);

    if (!role || profileError) {
      router.push("/admin");
      router.refresh();
      return;
    }

    router.push(getPostLoginRedirectPath(role));
    router.refresh();
  }

  if (checkingSession) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f4f6f8]">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          aria-hidden
        >
          <div className="absolute left-1/4 top-0 h-96 w-96 rounded-full bg-portal-green/[0.07] blur-3xl" />
          <div className="absolute bottom-0 right-1/4 h-80 w-80 rounded-full bg-slate-300/30 blur-3xl" />
        </div>
        <div className="relative flex flex-col items-center gap-5">
          <div className="h-11 w-11 animate-spin rounded-full border-2 border-portal-green/30 border-t-portal-green" />
          <p className="text-sm font-medium tracking-wide text-slate-600">
            Checking session…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f6f8] lg:flex-row">
      {/* Brand panel */}
      <aside className="relative flex min-h-[42vh] flex-col justify-between overflow-hidden bg-gradient-to-b from-portal-green via-[#003d22] to-portal-green-dark px-8 py-10 text-white sm:min-h-0 sm:py-12 lg:w-[min(44%,520px)] lg:min-h-screen lg:shrink-0 lg:py-14">
        {/* Texture + glow */}
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:28px_28px] opacity-90" />
          <div className="absolute -right-24 top-1/4 h-72 w-72 rounded-full bg-emerald-400/15 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-black/20 blur-3xl" />
        </div>
        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-medium text-white/90 backdrop-blur-sm transition hover:border-white/35 hover:bg-white/10"
          >
            <span aria-hidden className="text-base leading-none">
              ←
            </span>
            Back to home
          </Link>

          <div className="mt-12 flex items-start gap-5 sm:mt-14">
            <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-white/[0.12] p-2.5 shadow-[0_8px_32px_rgba(0,0,0,0.2)] backdrop-blur-md">
              <Image
                src="/umatlogo.jpg"
                alt="UMaT"
                width={54}
                height={64}
                className="h-auto w-auto rounded-lg object-contain"
                priority
              />
            </div>
            <div className="min-w-0 pt-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-emerald-100/90">
                Training Unit
              </p>
              <h2 className="mt-2 text-[1.35rem] font-extrabold leading-[1.25] tracking-tight text-white sm:text-2xl">
                Internship Knowledge Management System
              </h2>
            </div>
          </div>

          <div className="mt-10 h-px max-w-[220px] bg-gradient-to-r from-white/35 to-transparent" />

          <p className="mt-8 max-w-[min(100%,22rem)] text-[15px] leading-relaxed text-white/85">
            Official guidance, resources, and notices for internship support—one
            secure portal for students and staff.
          </p>
        </div>

        <div className="relative z-10 mt-10 flex items-center gap-4 lg:mt-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[10px] font-bold text-white/80">
            U
          </div>
          <div>
            <p className="text-xs font-semibold text-white/90">University of Mines and Technology</p>
            <p className="text-[11px] text-white/55">Tarkwa · Ghana</p>
          </div>
        </div>
      </aside>

      {/* Form column */}
      <div className="relative flex flex-1 flex-col justify-center px-4 py-10 sm:px-10 lg:px-12 lg:py-16 xl:px-20">
        {/* Soft ambient background */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          <div className="absolute right-0 top-0 h-[min(70%,520px)] w-[min(70%,520px)] translate-x-1/4 -translate-y-1/4 rounded-full bg-portal-green/[0.04] blur-3xl" />
          <div className="absolute bottom-0 left-0 h-64 w-64 -translate-x-1/4 translate-y-1/4 rounded-full bg-slate-200/40 blur-3xl" />
        </div>

        <div className="relative mx-auto w-full max-w-[440px]">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-portal-green">
            Secure sign-in
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-[2rem] sm:leading-tight">
            Welcome back
          </h1>
          <p className="mt-2 hidden text-[15px] leading-relaxed text-slate-600 lg:block">
            Sign in with your email and password to continue.
          </p>
          <p className="mt-2 text-[15px] leading-relaxed text-slate-600 lg:hidden">
            Use your Training Unit credentials to continue.
          </p>

          <div className="mt-9 rounded-[1.35rem] border border-slate-200/80 bg-white p-8 shadow-[0_0_0_1px_rgba(0,0,0,0.02),0_2px_8px_rgba(0,0,0,0.04),0_24px_48px_-12px_rgba(0,77,38,0.12)] sm:p-9">
            <div className="mb-8 flex items-center gap-3">
              <span className="h-1 w-10 rounded-full bg-gradient-to-r from-portal-green to-portal-green-light" />
              <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Credentials
              </span>
            </div>

            <form
              className="space-y-5"
              onSubmit={handleSubmit}
              noValidate
              aria-busy={isSubmitting}
              autoComplete="off"
            >
              {registeredBanner ? (
                <div
                  className="rounded-xl border border-emerald-200/80 bg-emerald-50/90 px-4 py-3 text-sm leading-5 text-emerald-900"
                  role="status"
                >
                  Registration successful. If email confirmation is required,
                  check your inbox and then sign in.
                </div>
              ) : null}

              {authErrorBanner ? (
                <div
                  className="rounded-xl border border-amber-200/80 bg-amber-50/90 px-4 py-3 text-sm leading-5 text-amber-900"
                  role="status"
                >
                  {authErrorBanner}
                </div>
              ) : null}

              {errorMessage ? (
                <div
                  className="rounded-xl border border-red-200/80 bg-red-50/90 px-4 py-3 text-sm leading-5 text-red-900"
                  role="alert"
                >
                  {errorMessage}
                </div>
              ) : null}

              <div>
                <label
                  htmlFor="login-email"
                  className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500"
                >
                  Email
                </label>
                <div className="relative">
                  <IconMail className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="off"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@umat.edu.gh"
                    disabled={isSubmitting}
                    className="w-full rounded-xl border border-slate-200/90 bg-slate-50/90 py-3.5 pl-12 pr-4 text-sm text-slate-900 outline-none ring-0 transition placeholder:text-slate-400 focus:border-portal-green/40 focus:bg-white focus:ring-2 focus:ring-portal-green/15 disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500"
                >
                  Password
                </label>
                <div className="relative">
                  <IconLock className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    disabled={isSubmitting}
                    className="w-full rounded-xl border border-slate-200/90 bg-slate-50/90 py-3.5 pl-12 pr-16 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-portal-green/40 focus:bg-white focus:ring-2 focus:ring-portal-green/15 disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    disabled={isSubmitting}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-60"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="group relative w-full overflow-hidden rounded-xl bg-portal-green py-3.5 text-sm font-bold uppercase tracking-[0.14em] text-white shadow-md shadow-portal-green/25 transition hover:bg-portal-green-dark hover:shadow-lg hover:shadow-portal-green/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-portal-green focus-visible:ring-offset-2 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-70 disabled:active:translate-y-0"
              >
                <span className="relative z-10">
                  {isSubmitting ? "Signing in…" : "Login"}
                </span>
                <span
                  className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 transition group-hover:opacity-100"
                  aria-hidden
                />
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-slate-600">
              Don&apos;t have an account?{" "}
              <Link
                href="/signup"
                className="font-semibold text-portal-green transition hover:text-portal-green-dark hover:underline"
              >
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
