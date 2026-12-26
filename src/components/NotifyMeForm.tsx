import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Download, LoaderCircle, Mail, UserRound } from "lucide-react";
import { windowsDownloadUrl, type AuraSystem } from "../lib/aura";

const roles = [
  "Student",
  "Developer",
  "Designer",
  "Knowledge Worker",
  "Artist / Creator",
  "Founder / Entrepreneur",
  "Other",
];

const questions = ["What’s your name?", "What’s your email?", "What’s your role?"];

export default function NotifyMeForm({ system }: { system: AuraSystem }) {
  const windows = system === "windows";
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [otherRole, setOtherRole] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const request = useRef<AbortController | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const complete = step === questions.length;
  const profession = (role === "Other" ? otherRole : role).trim();

  useEffect(() => () => request.current?.abort(), []);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    const focusField = step === 1 || (step === 0 && matchMedia("(pointer: fine)").matches);
    const target = focusField ? input.current : title.current;
    target?.focus({ preventScroll: true });
  }, [step]);

  function changeStep(next: number, message = "") {
    setError(message);
    setStep(next);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (request.current || complete) return;
    const field = input.current;
    if (step === 0 && !name.trim()) {
      setError("Enter your name to continue.");
      field?.focus();
      return;
    }
    if (step === 1 && !field?.validity.valid) {
      setError("Enter a valid email address.");
      field?.focus();
      return;
    }
    if (step < questions.length - 1) {
      changeStep(step + 1);
      return;
    }
    if (!profession) {
      setError(role ? "Enter your role." : "Choose a role to continue.");
      field?.focus();
      return;
    }

    const controller = new AbortController();
    request.current = controller;
    setSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), profession, system }),
        signal: controller.signal,
      });
      const data = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok && data.error === "Email already registered") {
        changeStep(1, "This email is already registered. Try another address.");
        return;
      }
      if (!response.ok || !data.success) {
        setError(data.error || "We couldn’t save your details. Please try again.");
        return;
      }

      changeStep(questions.length);
      if (windows) window.location.assign(windowsDownloadUrl);
    } catch {
      if (!controller.signal.aborted) setError("We couldn’t connect. Please try again.");
    } finally {
      request.current = null;
      setSubmitting(false);
    }
  }

  const backToAura = (
    <Link className="signup-back" to="/aura">
      <ArrowLeft size={18} aria-hidden="true" /> Back to Aura
    </Link>
  );
  const platform = (
    <span className="signup-platform">
      {windows ? "Aura for Windows" : "Aura for Mac waitlist"}
    </span>
  );

  if (complete) {
    return (
      <div className="signup-panel signup-step">
        {platform}
        <h1 id="signup-title" tabIndex={-1} ref={title}>
          {windows ? "Your download is starting." : "You’re on the list."}
        </h1>
        <p className="signup-message">
          {windows
            ? "Open the installer to set up Aura. If the download didn’t start, try again below."
            : <>We’ll email <strong>{email}</strong> when Aura is available for Mac.</>}
        </p>
        <div className="signup-actions">
          {backToAura}
          {windows && (
            <a className="signup-primary" href={windowsDownloadUrl}>
              Download again <Download size={18} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <form className="signup-panel" onSubmit={handleSubmit} noValidate aria-busy={submitting}>
      <div className="signup-meta">
        {platform}
        <span aria-live="polite">Step {step + 1} of {questions.length}</span>
      </div>
      <div className="signup-progress" aria-hidden="true">
        {questions.map((question, i) => <span key={question} data-active={i <= step} />)}
      </div>
      <div className="signup-step" key={step} onChange={() => setError("")}>
        <h1 id="signup-title" tabIndex={-1} ref={title}>
          {step < 2 ? <label htmlFor="signup-field">{questions[step]}</label> : questions[step]}
        </h1>
        {step < 2 ? (
          <div className="signup-field">
            {step === 0 ? <UserRound aria-hidden="true" /> : <Mail aria-hidden="true" />}
            <input
              ref={input}
              id="signup-field"
              name={step === 0 ? "name" : "email"}
              type={step === 0 ? "text" : "email"}
              autoComplete={step === 0 ? "name" : "email"}
              placeholder={step === 0 ? "Full name" : "you@example.com"}
              value={step === 0 ? name : email}
              onChange={event => (step === 0 ? setName : setEmail)(event.target.value)}
              aria-invalid={!!error}
              aria-describedby={error ? "signup-error" : undefined}
              required
            />
          </div>
        ) : (
          <fieldset disabled={submitting} aria-labelledby="signup-title"
            aria-describedby={error ? "signup-error" : undefined} className="signup-roles">
            {roles.map(option => (
              <label key={option}>
                <input type="radio" name="role" value={option} checked={role === option}
                  onChange={() => setRole(option)} className="sr-only" required />
                <span>{option}</span>
                <Check size={16} aria-hidden="true" />
              </label>
            ))}
            {role === "Other" && (
              <div className="signup-field">
                <input ref={input} type="text" name="otherRole" value={otherRole} autoComplete="organization-title"
                  aria-label="Your role" placeholder="Your role" required
                  onChange={event => setOtherRole(event.target.value)} />
              </div>
            )}
          </fieldset>
        )}
        {error && <p id="signup-error" role="alert">{error}</p>}
      </div>
      <div className="signup-actions">
        {step === 0 ? backToAura : (
          <button type="button" className="signup-back" onClick={() => changeStep(step - 1)} disabled={submitting}>
            <ArrowLeft size={18} aria-hidden="true" /> Back
          </button>
        )}
        <button type="submit" className="signup-primary" disabled={submitting}>
          {submitting ? "Submitting…" : step < 2 ? "Continue" : windows ? "Download Aura" : "Join waitlist"}
          {submitting ? <LoaderCircle size={18} className="motion-safe:animate-spin" aria-hidden="true" />
            : step === 2 && windows ? <Download size={18} aria-hidden="true" />
            : <ArrowRight size={18} aria-hidden="true" />}
        </button>
      </div>
    </form>
  );
}
