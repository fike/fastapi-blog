import { Route, Router } from "@solidjs/router";
import { Layout } from "./components/Layout";
import { AuthProvider } from "./context/AuthContext";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { PostPage } from "./pages/PostPage";
import { ProfilePage } from "./pages/ProfilePage";

export function App() {
  return (
    <AuthProvider>
      <Router root={Layout}>
        <Route path="/" component={HomePage} />
        <Route path="/posts/:slug" component={PostPage} />
        <Route path="/login" component={LoginPage} />
        <Route path="/profile" component={ProfilePage} />
        <Route path="/:slug" component={PostPage} />
        <Route path="*" component={NotFoundPage} />
      </Router>
    </AuthProvider>
  );
}
