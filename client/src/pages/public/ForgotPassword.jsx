import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowLeft, Loader2, CheckCircle2 } from "lucide-react";
import { useAuth } from "../../auth/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPassword() {
  const { forgotPassword } = useAuth();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;

    setError("");
    setLoading(true);

    try {
      await forgotPassword(email.trim().toLowerCase());
      setSuccess(true);
    } catch {
      setError("Unable to process your request. Please try again later.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-[calc(100vh-5rem)] items-center justify-center bg-zinc-950 px-4 py-12 text-white">
      <section className="w-full max-w-md rounded-3xl border border-white/10 bg-zinc-900 p-8 shadow-2xl">
        <Link
          to="/login"
          className="mb-8 inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-amber-400"
        >
          <ArrowLeft className="size-4" />
          Back to sign in
        </Link>

        <div className="mb-6 flex size-14 items-center justify-center rounded-xl border border-amber-400/20 bg-amber-400/10 text-amber-400">
          {success ? <CheckCircle2 /> : <Mail />}
        </div>

        <p className="mb-3 text-xs font-bold tracking-widest text-amber-400">
          FREEDOM DANCE STUDIO
        </p>

        <h1 className="text-3xl font-black">
          {success ? "Check your email" : "Forgot your password?"}
        </h1>

        {success ? (
          <div className="mt-5 space-y-6">
            <p role="status" className="text-sm leading-7 text-zinc-400">
              If an eligible account exists, password reset instructions
              will be sent to its email address. The link expires in
              30 minutes. Please also check your spam folder.
            </p>

            <Button asChild className="w-full bg-amber-400 font-bold text-zinc-950 hover:bg-amber-300">
              <Link to="/login">Return to sign in</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <p className="text-sm leading-6 text-zinc-400">
              Enter the email address associated with your account.
            </p>

            <div className="space-y-2">
              <Label htmlFor="recovery-email">Email address</Label>
              <Input
                id="recovery-email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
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
              {loading ? "Submitting..." : "Send reset instructions"}
            </Button>
          </form>
        )}
      </section>
    </main>
  );
}