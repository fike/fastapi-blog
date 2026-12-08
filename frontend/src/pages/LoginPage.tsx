import { useNavigate } from "@solidjs/router";
import { AlertCircle, CheckCircle2 } from "lucide-solid";
import { Show, createEffect, createSignal, onCleanup } from "solid-js";
import { useAuth } from "../context/AuthContext";
import { registerUser } from "../lib/api";
import { attachAccessibleValidation } from "../lib/formValidation";

type AuthMode = "login" | "register";

export function LoginPage() {
  const auth = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = createSignal<AuthMode>("login");
  const [username, setUsername] = createSignal("");
  const [email, setEmail] = createSignal("");
  const [profile, setProfile] = createSignal("");
  const [password, setPassword] = createSignal("");
  const [submitting, setSubmitting] = createSignal(false);
  const [errorMessage, setErrorMessage] = createSignal<string | null>(null);
  const [successMessage, setSuccessMessage] = createSignal<string | null>(null);

  let formRef: HTMLFormElement | undefined;

  createEffect(() => {
    document.title =
      mode() === "login" ? "Sign in — ABlogsys" : "Create account — ABlogsys";
  });

  createEffect(() => {
    mode();
    if (!formRef) return;
    const detach = attachAccessibleValidation(formRef);
    onCleanup(detach);
  });

  const handleSubmit = async (event: SubmitEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const form = event.currentTarget as HTMLFormElement;
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector<HTMLElement>(":invalid");
      firstInvalid?.focus();
      return;
    }

    setSubmitting(true);
    try {
      if (mode() === "register") {
        await registerUser({
          username: username().trim(),
          email: email().trim(),
          profile: profile().trim(),
          password: password(),
        });
        setSuccessMessage("Account created. Signing you in...");
      }

      await auth.signIn(username().trim(), password());
      navigate("/profile", { replace: true });
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Authentication failed. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section class="form-panel" aria-labelledby="auth-heading">
      <div class="mode-tabs" role="tablist" aria-label="Authentication mode">
        <button
          type="button"
          role="tab"
          class="mode-tab"
          aria-selected={mode() === "login"}
          onClick={() => {
            setMode("login");
            setErrorMessage(null);
            setSuccessMessage(null);
          }}
        >
          Sign in
        </button>
        <button
          type="button"
          role="tab"
          class="mode-tab"
          aria-selected={mode() === "register"}
          onClick={() => {
            setMode("register");
            setErrorMessage(null);
            setSuccessMessage(null);
          }}
        >
          Create account
        </button>
      </div>

      <h1 id="auth-heading" class="section-heading">
        {mode() === "login" ? "Sign in to ABlogsys" : "Create an author account"}
      </h1>

      <form
        ref={formRef}
        class="form-stack"
        onSubmit={(e) => void handleSubmit(e)}
        novalidate
      >
        <Show when={errorMessage()}>
          {(msg) => (
            <div class="status-banner status-banner-error" role="alert">
              <AlertCircle size={17} aria-hidden="true" style={{ "flex-shrink": 0, "margin-top": "2px" }} />
              <span>{msg()}</span>
            </div>
          )}
        </Show>

        <Show when={successMessage()}>
          {(msg) => (
            <div class="status-banner status-banner-success" role="status">
              <CheckCircle2 size={17} aria-hidden="true" style={{ "flex-shrink": 0, "margin-top": "2px" }} />
              <span>{msg()}</span>
            </div>
          )}
        </Show>

        <div class="field">
          <label for="auth-username" class="field-label">
            Username
          </label>
          <span id="auth-username-hint" class="field-hint">
            {mode() === "register"
              ? "At least 5 characters."
              : "Your registered ABlogsys username."}
          </span>
          <input
            id="auth-username"
            name="username"
            type="text"
            class="field-input"
            required
            minLength={mode() === "register" ? 5 : 1}
            pattern={mode() === "register" ? ".{5,}" : undefined}
            autocomplete="username"
            aria-describedby="auth-username-hint"
            data-error="auth-username-error"
            value={username()}
            onInput={(e) => setUsername(e.currentTarget.value)}
          />
          <div id="auth-username-error" class="field-error">
            <AlertCircle size={14} aria-hidden="true" />
            <span>
              {mode() === "register"
                ? "Enter a username with at least 5 characters."
                : "Enter your username."}
            </span>
          </div>
        </div>

        <Show when={mode() === "register"}>
          <div class="field">
            <label for="auth-email" class="field-label">
              Email address
            </label>
            <span id="auth-email-hint" class="field-hint">
              Format: you@example.com
            </span>
            <input
              id="auth-email"
              name="email"
              type="email"
              class="field-input"
              required
              autocomplete="email"
              aria-describedby="auth-email-hint"
              data-error="auth-email-error"
              value={email()}
              onInput={(e) => setEmail(e.currentTarget.value)}
            />
            <div id="auth-email-error" class="field-error">
              <AlertCircle size={14} aria-hidden="true" />
              <span>Enter a valid email address such as you@example.com.</span>
            </div>
          </div>

          <div class="field">
            <label for="auth-profile" class="field-label">
              Author bio / role
            </label>
            <span id="auth-profile-hint" class="field-hint">
              Short role or focus area (e.g., Backend Engineer).
            </span>
            <input
              id="auth-profile"
              name="profile"
              type="text"
              class="field-input"
              required
              aria-describedby="auth-profile-hint"
              data-error="auth-profile-error"
              value={profile()}
              onInput={(e) => setProfile(e.currentTarget.value)}
            />
            <div id="auth-profile-error" class="field-error">
              <AlertCircle size={14} aria-hidden="true" />
              <span>Enter a short author bio or role.</span>
            </div>
          </div>
        </Show>

        <div class="field">
          <label for="auth-password" class="field-label">
            Password
          </label>
          <span id="auth-password-hint" class="field-hint">
            {mode() === "register"
              ? "Use at least 8 characters."
              : "Enter your account password."}
          </span>
          <input
            id="auth-password"
            name="password"
            type="password"
            class="field-input"
            required
            minLength={mode() === "register" ? 8 : 1}
            pattern={mode() === "register" ? ".{8,}" : undefined}
            autocomplete={mode() === "register" ? "new-password" : "current-password"}
            aria-describedby="auth-password-hint"
            data-error="auth-password-error"
            value={password()}
            onInput={(e) => setPassword(e.currentTarget.value)}
          />
          <div id="auth-password-error" class="field-error">
            <AlertCircle size={14} aria-hidden="true" />
            <span>
              {mode() === "register"
                ? "Password must be at least 8 characters."
                : "Enter your password."}
            </span>
          </div>
        </div>

        <button type="submit" class="btn btn-primary" disabled={submitting()}>
          {submitting()
            ? mode() === "login"
              ? "Signing in..."
              : "Creating account..."
            : mode() === "login"
              ? "Sign in"
              : "Create account"}
        </button>
      </form>
    </section>
  );
}
