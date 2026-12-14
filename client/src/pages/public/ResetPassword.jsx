import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LockKeyhole, CheckCircle2, Loader2 } from "lucide-react";
import { useAuth } from "../../auth/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ResetPassword() {
  const { resetPassword } = useAuth();

  const [token, setToken] = useState(() =>
    new URLSearchParams(window.location.hash.slice(1)).get("token") || ""
  );

  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const validToken = /^[a-f0-9]{64}$/.test(token);

  useEffect(() => {
    // Remove the sensitive token from the visible browser URL.
    if (window.location.hash) {
      window.history.replaceState(
        window.history.state,
        "",
        window.location.pathname
      );
    }
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading || !validToken) return;

    setError("");

    if (
      password.length < 12 ||
      new TextEncoder().encode(password).length > 72
    ) {
      setError("Use at least 12 characters and no more than 72 UTF-8 bytes.");
      return;
    }

    if (password !== confirmation) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await resetPassword(token, password);
      setPassword("");
      setConfirmation("");
      setToken("");
      setSuccess(true);
    } catch (err) {
      setError(
        err.response?.status === 400
          ? "This reset link is invalid or expired. Request a new link."
          : "Unable to reset your password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-[calc(100vh-5rem)] items-center justify-center bg-zinc-950 px-4 py-12 text-white">
      <section className="w-full max-w-md rounded-3xl border border-white/10 bg-zinc-900 p-8 shadow-2xl">

        <div className="mb-6 flex size-14 items-center justify-center rounded-xl border border-amber-400/20 bg-amber-400/10 text-amber-400">
          {success ? <CheckCircle2 /> : <LockKeyhole />}
        </div>

        <p className="mb-3 text-xs font-bold tracking-widest text-amber-400">
          FREEDOM DANCE STUDIO
        </p>

        <h1 className="text-3xl font-black">
          {success ? "Password updated!" : "Create a new password"}
        </h1>

        {success ? (
          <div className="mt-6 space-y-5">
            <p role="status" className="text-sm leading-7 text-zinc-400">
              Your password has been changed. Previous login sessions
              have been revoked. Please sign in with your new password.
            </p>

            <Button asChild className="w-full bg-amber-400 font-bold text-zinc-950 hover:bg-amber-300">
              <Link to="/login">Sign in</Link>
            </Button>
          </div>
        ) : !validToken ? (
          <div className="mt-6 space-y-5">
            <p className="text-sm text-zinc-400">
              This password reset link is missing or invalid.
            </p>

            <Button asChild className="w-full bg-amber-400 font-bold text-zinc-950 hover:bg-amber-300">
              <Link to="/forgot-password">Request a new link</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="new-password">New password</Label>

              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={12}
                maxLength={72}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="h-12 border-white/10 bg-zinc-950 text-white"
              />

              <p className="text-xs text-zinc-400">
                Minimum 12 characters, maximum 72 UTF-8 bytes.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm password</Label>

              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                required
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                className="h-12 border-white/10 bg-zinc-950 text-white"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-red-500/10 p-3 text-sm text-red-300">
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="h-12 w-full bg-amber-400 font-bold text-zinc-950 hover:bg-amber-300"
            >
              {loading && <Loader2 className="mr-2 size-4 animate-spin" />}
              {loading ? "Updating password..." : "Reset password"}
            </Button>

            <Link
              to="/forgot-password"
              className="block text-center text-sm text-amber-400"
            >
              Request another reset link
            </Link>
          </form>
        )}
      </section>
    </main>
  );
}