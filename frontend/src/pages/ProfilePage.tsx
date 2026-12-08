import { A } from "@solidjs/router";
import { AlertCircle, CheckCircle2, LogOut } from "lucide-solid";
import {
  For,
  Show,
  createEffect,
  createResource,
  createSignal,
  onCleanup,
} from "solid-js";
import { PostCard } from "../components/PostCard";
import { useAuth } from "../context/AuthContext";
import { getMyPosts, updateUserProfile } from "../lib/api";
import { attachAccessibleValidation } from "../lib/formValidation";

export function ProfilePage() {
  const auth = useAuth();

  const [email, setEmail] = createSignal("");
  const [profileBio, setProfileBio] = createSignal("");
  const [newPassword, setNewPassword] = createSignal("");
  const [saving, setSaving] = createSignal(false);
  const [errorMessage, setErrorMessage] = createSignal<string | null>(null);
  const [successMessage, setSuccessMessage] = createSignal<string | null>(null);

  let formRef: HTMLFormElement | undefined;

  const [myPosts] = createResource(
    () => auth.token(),
    (token) => getMyPosts(token),
  );

  createEffect(() => {
    document.title = auth.username()
      ? `@${auth.username()} — Profile — ABlogsys`
      : "Profile — ABlogsys";
  });

  createEffect(() => {
    const user = auth.user();
    if (user) {
      setEmail(user.email);
      setProfileBio(user.profile);
    }
  });

  createEffect(() => {
    if (auth.isAuthenticated() && formRef) {
      const detach = attachAccessibleValidation(formRef);
      onCleanup(detach);
    }
  });

  const handleSave = async (event: SubmitEvent) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const form = event.currentTarget as HTMLFormElement;
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector<HTMLElement>(":invalid");
      firstInvalid?.focus();
      return;
    }

    const currentUsername = auth.username();
    const token = auth.token();
    if (!currentUsername || !token) return;

    setSaving(true);
    try {
      const updated = await updateUserProfile(
        currentUsername,
        {
          username: currentUsername,
          email: email().trim(),
          profile: profileBio().trim(),
          disabled: auth.user()?.disabled ?? false,
          password: newPassword().trim() ? newPassword() : null,
        },
        token,
      );
      auth.setUser(updated);
      setNewPassword("");
      setSuccessMessage("Profile updated.");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not update profile.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Show
      when={auth.isAuthenticated()}
      fallback={
        <section class="state-panel">
          <h1 class="state-title">Sign in to view your author profile</h1>
          <p class="state-description">
            Manage your account details and review the articles you have published on ABlogsys.
          </p>
          <A href="/login" class="btn btn-primary">
            Sign in
          </A>
        </section>
      }
    >
      <div class="profile-sections">
        <header class="page-header">
          <div class="article-row">
            <div>
              <h1 class="page-title">@{auth.username()}</h1>
              <Show when={auth.user()?.profile}>
                {(bio) => <p class="page-subtitle">{bio()}</p>}
              </Show>
            </div>
            <button
              type="button"
              class="btn btn-secondary"
              onClick={() => auth.signOut()}
            >
              <LogOut size={15} aria-hidden="true" />
              Sign out
            </button>
          </div>
        </header>

        <section aria-labelledby="account-settings-heading">
          <h2 id="account-settings-heading" class="section-heading">
            Account details
          </h2>

          <div class="form-panel form-panel-wide">
            <form
              ref={formRef}
              class="form-stack"
              onSubmit={(e) => void handleSave(e)}
              novalidate
            >
              <Show when={errorMessage()}>
                {(msg) => (
                  <div class="status-banner status-banner-error" role="alert">
                    <AlertCircle size={17} aria-hidden="true" />
                    <span>{msg()}</span>
                  </div>
                )}
              </Show>

              <Show when={successMessage()}>
                {(msg) => (
                  <div class="status-banner status-banner-success" role="status">
                    <CheckCircle2 size={17} aria-hidden="true" />
                    <span>{msg()}</span>
                  </div>
                )}
              </Show>

              <div class="field">
                <label for="profile-email" class="field-label">
                  Email address
                </label>
                <span id="profile-email-hint" class="field-hint">
                  Used for your author record.
                </span>
                <input
                  id="profile-email"
                  type="email"
                  class="field-input"
                  required
                  autocomplete="email"
                  aria-describedby="profile-email-hint"
                  data-error="profile-email-error"
                  value={email()}
                  onInput={(e) => setEmail(e.currentTarget.value)}
                />
                <div id="profile-email-error" class="field-error">
                  <AlertCircle size={14} aria-hidden="true" />
                  <span>Enter a valid email address.</span>
                </div>
              </div>

              <div class="field">
                <label for="profile-bio" class="field-label">
                  Author bio / role
                </label>
                <span id="profile-bio-hint" class="field-hint">
                  Displayed on your profile header.
                </span>
                <input
                  id="profile-bio"
                  type="text"
                  class="field-input"
                  required
                  aria-describedby="profile-bio-hint"
                  data-error="profile-bio-error"
                  value={profileBio()}
                  onInput={(e) => setProfileBio(e.currentTarget.value)}
                />
                <div id="profile-bio-error" class="field-error">
                  <AlertCircle size={14} aria-hidden="true" />
                  <span>Enter your author bio or role.</span>
                </div>
              </div>

              <div class="field">
                <label for="profile-password" class="field-label">
                  New password (optional)
                </label>
                <span id="profile-password-hint" class="field-hint">
                  Leave blank to keep your current password.
                </span>
                <input
                  id="profile-password"
                  type="password"
                  class="field-input"
                  minLength={8}
                  autocomplete="new-password"
                  aria-describedby="profile-password-hint"
                  data-error="profile-password-error"
                  value={newPassword()}
                  onInput={(e) => setNewPassword(e.currentTarget.value)}
                />
                <div id="profile-password-error" class="field-error">
                  <AlertCircle size={14} aria-hidden="true" />
                  <span>New password must be at least 8 characters.</span>
                </div>
              </div>

              <div>
                <button type="submit" class="btn btn-primary" disabled={saving()}>
                  {saving() ? "Saving changes..." : "Save changes"}
                </button>
              </div>
            </form>
          </div>
        </section>

        <section aria-labelledby="my-posts-heading">
          <h2 id="my-posts-heading" class="section-heading">
            Your published articles
          </h2>

          <Show when={myPosts.loading}>
            <div class="skeleton-list" aria-busy="true">
              <div class="skeleton-row">
                <div class="skeleton-bar skeleton-bar-title" />
                <div class="skeleton-bar skeleton-bar-line" />
              </div>
            </div>
          </Show>

          <Show when={!myPosts.loading && myPosts.error}>
            <div class="state-panel" role="alert">
              <p class="state-description">
                {myPosts.error instanceof Error
                  ? myPosts.error.message
                  : "Unable to load your published articles."}
              </p>
            </div>
          </Show>

          <Show when={myPosts.state === "ready" ? myPosts() : undefined}>
            {(data) => (
              <Show
                when={data().items.length > 0}
                fallback={
                  <div class="state-panel">
                    <p class="state-description">
                      You have not published any articles yet.
                    </p>
                  </div>
                }
              >
                <ul class="article-list">
                  <For each={data().items}>
                    {(post) => <PostCard post={post} />}
                  </For>
                </ul>
              </Show>
            )}
          </Show>
        </section>
      </div>
    </Show>
  );
}
