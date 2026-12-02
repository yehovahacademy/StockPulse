import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import AuthLayout from "../../layouts/AuthLayout";
import PasswordInput from "../../components/ui/PasswordInput";
import { Spinner } from "../../components/ui/States";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useIntro } from "../../context/IntroContext";
import { getErrorMessage } from "../../services/api";

function strength(pw) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}
const LEVELS = [
  { label: "Too short", color: "bg-down" },
  { label: "Weak", color: "bg-down" },
  { label: "Okay", color: "bg-amber" },
  { label: "Good", color: "bg-cyan" },
  { label: "Strong", color: "bg-up" },
];

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const intro = useIntro();
  const navigate = useNavigate();
  const formRef = useRef(null);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const score = form.password ? strength(form.password) : 0;
  const level = LEVELS[score];

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setSubmitting(true);
    try {
      await register({ ...form, name: form.name.trim() });
      toast.success("Your account is ready.", "Welcome to StockPulse");
      // Intro film covers the screen first, then the dashboard is revealed behind it
      intro.play("enter");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Registration failed"));
      gsap.fromTo(formRef.current, { x: -10 }, { x: 0, duration: 0.5, ease: "elastic.out(1, 0.3)" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start tracking your stocks in under a minute."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-fg hover:text-cyan">
            Log in
          </Link>
        </>
      }
    >
      <form ref={formRef} onSubmit={onSubmit} className="space-y-5" noValidate>
        <div>
          <label className="label" htmlFor="name">Full name</label>
          <input id="name" name="name" autoComplete="name" required className="input" placeholder="Your name" value={form.name} onChange={onChange} />
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required className="input" placeholder="you@example.com" value={form.email} onChange={onChange} />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <PasswordInput id="password" name="password" autoComplete="new-password" required placeholder="At least 8 characters" value={form.password} onChange={onChange} />
          {form.password && (
            <div className="mt-2.5 flex items-center gap-3">
              <div className="flex flex-1 gap-1.5">
                {[1, 2, 3, 4].map((i) => (
                  <span key={i} className={`h-1 flex-1 rounded-full transition-colors duration-300 ${i <= score ? level.color : "bg-ink-700"}`} />
                ))}
              </div>
              <span className="text-xs text-mist-400">{level.label}</span>
            </div>
          )}
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-down/25 bg-down/10 px-3.5 py-2.5 text-sm text-down">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-primary w-full py-3" disabled={submitting || !form.name.trim() || !form.email || !form.password}>
          {submitting ? <Spinner className="h-4 w-4" /> : null}
          {submitting ? "Creating account…" : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
}
