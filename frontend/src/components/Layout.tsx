import { A, useLocation } from "@solidjs/router";
import { Show, type ParentComponent } from "solid-js";
import { useAuth } from "../context/AuthContext";
import { ThemeToggle } from "./ThemeToggle";

export const Layout: ParentComponent = (props) => {
  const location = useLocation();
  const auth = useAuth();

  const isCurrent = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <div class="app-shell">
      <a class="skip-link" href="#main-content">
        Skip to content
      </a>

      <header class="site-header">
        <div class="site-header-inner">
          <A href="/" class="site-brand">
            ABlogsys
          </A>

          <div class="header-actions">
            <nav class="site-nav" aria-label="Primary navigation">
              <A
                href="/"
                class="nav-link"
                aria-current={isCurrent("/") ? "page" : undefined}
              >
                Articles
              </A>
              <A
                href="/profile"
                class="nav-link"
                aria-current={isCurrent("/profile") ? "page" : undefined}
              >
                <Show when={auth.isAuthenticated()} fallback="Profile">
                  @{auth.username()}
                </Show>
              </A>
              <Show
                when={!auth.isAuthenticated()}
                fallback={
                  <button
                    type="button"
                    class="nav-link"
                    style={{ border: "0", background: "transparent", cursor: "pointer" }}
                    onClick={() => auth.signOut()}
                  >
                    Sign out
                  </button>
                }
              >
                <A
                  href="/login"
                  class="nav-link"
                  aria-current={isCurrent("/login") ? "page" : undefined}
                >
                  Sign in
                </A>
              </Show>
            </nav>

            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="main-content" class="site-main">
        {props.children}
      </main>

      <footer class="site-footer">
        <div class="site-footer-inner">
          <span>ABlogsys — FastAPI &amp; SolidJS</span>
          <span>Technical writing &amp; engineering notes</span>
        </div>
      </footer>
    </div>
  );
};
