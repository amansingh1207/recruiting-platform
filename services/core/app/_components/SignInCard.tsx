"use client";

import { useState, type FormEvent } from "react";
import { ApiError, apiJson } from "../_lib/api";
import { safeNextPath, storeSession } from "../_lib/session";
import { Alert } from "./Feedback";
import { Button } from "./Button";
import { Field } from "./Field";
import { Icon } from "./icons";
import styles from "./SignInCard.module.css";

interface FieldErrors {
  email?: string;
  password?: string;
}

interface FormAlert {
  title: string;
  detail?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!email.trim()) {
    errors.email = "Enter your email.";
  } else if (!EMAIL_PATTERN.test(email.trim())) {
    errors.email = "Enter a valid email, e.g. name@company.com.";
  }
  if (!password) {
    errors.password = "Enter your password.";
  }
  return errors;
}

export function SignInCard() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [alert, setAlert] = useState<FormAlert | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function changeEmail(value: string) {
    setEmail(value);
    setAlert(null);
    setErrors((current) => (current.email ? { ...current, email: undefined } : current));
  }

  function changePassword(value: string) {
    setPassword(value);
    setAlert(null);
    setErrors((current) => (current.password ? { ...current, password: undefined } : current));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const formData = new FormData(event.currentTarget);
    const submittedEmail = String(formData.get("email") ?? "");
    const submittedPassword = String(formData.get("password") ?? "");
    setEmail(submittedEmail);
    setPassword(submittedPassword);

    const nextErrors = validate(submittedEmail, submittedPassword);
    setErrors(nextErrors);
    setAlert(null);

    if (nextErrors.email || nextErrors.password) {
      requestAnimationFrame(() => {
        document.querySelector<HTMLInputElement>("input[aria-invalid='true']")?.focus();
      });
      return;
    }

    setSubmitting(true);

    try {
      const result = await apiJson<{ token: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: submittedEmail.trim(), password: submittedPassword }),
      });

      storeSession(result.token, submittedEmail.trim());
      const next = safeNextPath(new URLSearchParams(window.location.search).get("next"));
      window.location.replace(next);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setAlert({ title: "Email or password is incorrect." });
      } else if (error instanceof ApiError && error.code === "NETWORK") {
        setAlert({
          title: "Couldn't reach the server",
          detail: "Check your connection and try again.",
        });
      } else if (error instanceof ApiError && error.status >= 500) {
        setAlert({ title: "Something went wrong on our side", detail: "Try again." });
      } else if (error instanceof ApiError) {
        setAlert({ title: "Check your details", detail: error.message });
      } else {
        setAlert({
          title: "Couldn't reach the server",
          detail: "Check your connection and try again.",
        });
      }
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.card}>
      <form
        className={styles.form}
        method="post"
        noValidate
        onSubmit={handleSubmit}
        aria-busy={submitting || undefined}
      >
        <div className={styles.brand}>
          <span className={styles.mark} aria-hidden="true">
            R
          </span>
          <span className={styles.wordmark}>Recruiting</span>
        </div>

        <div className={styles.intro}>
          <h1 className={styles.title}>Sign in</h1>
          <p className={styles.subtitle}>
            Use your work email and password to open your workspace.
          </p>
        </div>

        <div className={styles.fields}>
          <Field
            label="Email"
            hint="Required"
            type="email"
            name="email"
            value={email}
            placeholder="name@company.com"
            autoComplete="email"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            required
            error={errors.email}
            onChange={(event) => changeEmail(event.target.value)}
          />
          <Field
            label="Password"
            hint="Required"
            type="password"
            name="password"
            value={password}
            autoComplete="current-password"
            required
            error={errors.password}
            onChange={(event) => changePassword(event.target.value)}
          />
        </div>

        {alert ? (
          <Alert title={alert.title}>
            {alert.detail ? <p>{alert.detail}</p> : null}
          </Alert>
        ) : null}

        <Button type="submit" variant="primary" loading={submitting} className={styles.submit}>
          Sign in
        </Button>
      </form>

      <aside className={styles.aside} aria-label="About Recruiting">
        <div className={styles.grid} aria-hidden="true" />
        <div className={styles.asideBody}>
          <p className={styles.product}>Recruiting</p>
          <p className={styles.headline}>Your hiring day in one workspace.</p>
          <p className={styles.sentence}>
            Sign in once to review open jobs, search candidates, move applications through every
            stage, and keep each conversation in the notes.
          </p>
          <ul className={styles.capabilities}>
            <li>
              <Icon name="check" size={14} className={styles.check} />
              Jobs, candidates and applications in one place
            </li>
            <li>
              <Icon name="check" size={14} className={styles.check} />
              Every application grouped by stage
            </li>
            <li>
              <Icon name="check" size={14} className={styles.check} />
              Notes attached to each application
            </li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
