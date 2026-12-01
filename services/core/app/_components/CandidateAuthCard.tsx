"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ApiError } from "../_lib/api";
import {
  CANDIDATE_HOME_PATH,
  CANDIDATE_LOGIN_PATH,
  candidateJson,
  storeCandidateSession,
} from "../_lib/candidateSession";
import { safeNextPath } from "../_lib/session";
import { Alert } from "./Feedback";
import { Button } from "./Button";
import { Field } from "./Field";
import { Icon } from "./icons";
import styles from "./SignInCard.module.css";
import own from "./CandidateAuthCard.module.css";

type Mode = "login" | "signup";

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
}

interface FormAlert {
  title: string;
  detail?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

function validate(mode: Mode, name: string, email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  if (mode === "signup" && !name.trim()) {
    errors.name = "Enter your full name.";
  }
  if (!email.trim()) {
    errors.email = "Enter your email.";
  } else if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = "Enter a valid email, e.g. name@example.com.";
  }
  if (!password) {
    errors.password = "Enter your password.";
  } else if (mode === "signup" && password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return errors;
}

function sentence(text: string): string {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) + (/[.!?]$/.test(text) ? "" : ".") : text;
}

/** The next path from the URL, kept when switching between sign-in and sign-up. */
function nextParam(): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("next");
}

function withNext(path: string, next: string | null): string {
  return next ? `${path}?next=${encodeURIComponent(next)}` : path;
}

export function CandidateAuthCard({ mode }: { mode: Mode }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [alert, setAlert] = useState<FormAlert | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const isSignup = mode === "signup";

  function clearError(field: keyof FieldErrors) {
    setAlert(null);
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = validate(mode, name, email, password);
    setErrors(nextErrors);
    setAlert(null);
    if (nextErrors.name || nextErrors.email || nextErrors.password) {
      requestAnimationFrame(() => {
        document.querySelector<HTMLInputElement>("input[aria-invalid='true']")?.focus();
      });
      return;
    }

    setSubmitting(true);
    try {
      const result = await candidateJson<{ token: string; email: string }>(
        isSignup ? "/public/candidate/signup" : "/public/candidate/login",
        {
          method: "POST",
          body: JSON.stringify(
            isSignup ? { name: name.trim(), email: email.trim(), password } : { email: email.trim(), password },
          ),
        },
      );
      storeCandidateSession(result.token, result.email);
      const next = nextParam();
      window.location.replace(next ? safeNextPath(next) : CANDIDATE_HOME_PATH);
    } catch (error) {
      if (!isSignup && error instanceof ApiError && error.status === 401) {
        setAlert({ title: "Email or password is incorrect." });
      } else if (isSignup && error instanceof ApiError && error.status === 409) {
        setErrors({ email: "This email already has an account. Sign in instead." });
      } else if (error instanceof ApiError && error.code === "NETWORK") {
        setAlert({ title: "Couldn't reach the server", detail: "Check your connection and try again." });
      } else if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
        setAlert({ title: "Check your details", detail: sentence(error.message) });
      } else {
        setAlert({ title: "Something went wrong on our side", detail: "Try again." });
      }
      setSubmitting(false);
    }
  }

  const next = nextParam();

  return (
    <div className={styles.card}>
      <form className={styles.form} method="post" noValidate onSubmit={handleSubmit} aria-busy={submitting || undefined}>
        <div className={styles.brand}>
          <span className={styles.mark} aria-hidden="true">
            R
          </span>
          <span className={styles.wordmark}>Recruiting · Candidates</span>
        </div>

        <div className={styles.intro}>
          <h1 className={styles.title}>{isSignup ? "Create your account" : "Sign in to apply"}</h1>
          <p className={styles.subtitle}>
            {isSignup
              ? "One account lets you apply to open jobs and keeps your details ready for the next one."
              : "Sign in with the email and password you used to create your candidate account."}
          </p>
        </div>

        <div className={styles.fields}>
          {isSignup ? (
            <Field
              label="Full name"
              hint="Required"
              name="name"
              value={name}
              autoComplete="name"
              required
              error={errors.name}
              onChange={(event) => {
                setName(event.target.value);
                clearError("name");
              }}
            />
          ) : null}
          <Field
            label="Email"
            hint="Required"
            type="email"
            name="email"
            value={email}
            placeholder="name@example.com"
            autoComplete="email"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            required
            error={errors.email}
            onChange={(event) => {
              setEmail(event.target.value);
              clearError("email");
            }}
          />
          <Field
            label="Password"
            hint={isSignup ? `At least ${MIN_PASSWORD_LENGTH} characters` : "Required"}
            type="password"
            name="password"
            value={password}
            autoComplete={isSignup ? "new-password" : "current-password"}
            required
            error={errors.password}
            onChange={(event) => {
              setPassword(event.target.value);
              clearError("password");
            }}
          />
        </div>

        {alert ? (
          <Alert title={alert.title}>{alert.detail ? <p>{alert.detail}</p> : null}</Alert>
        ) : null}

        <Button type="submit" variant="primary" loading={submitting} className={styles.submit}>
          {isSignup ? "Create account" : "Sign in"}
        </Button>

        <p className={own.switch}>
          {isSignup ? "Already have an account? " : "New here? "}
          <Link className={own.link} href={withNext(isSignup ? CANDIDATE_LOGIN_PATH : "/candidate/signup", next)}>
            {isSignup ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </form>

      <aside className={styles.aside} aria-label="About applying">
        <div className={styles.grid} aria-hidden="true" />
        <div className={styles.asideBody}>
          <p className={styles.product}>For candidates</p>
          <p className={styles.headline}>Apply in minutes, with one account.</p>
          <p className={styles.sentence}>
            Create an account once, then pick an open job and send your resume. Recruiters see your
            application right away.
          </p>
          <ul className={styles.capabilities}>
            <li>
              <Icon name="check" size={14} className={styles.check} />
              Browse open jobs
            </li>
            <li>
              <Icon name="check" size={14} className={styles.check} />
              Apply with a PDF resume
            </li>
            <li>
              <Icon name="check" size={14} className={styles.check} />
              Your name and email filled in for you
            </li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
