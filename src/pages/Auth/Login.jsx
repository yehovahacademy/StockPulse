import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import gsap from "gsap";
import AuthLayout from "../../layouts/AuthLayout";
import PasswordInput from "../../components/ui/PasswordInput";
import { Spinner } from "../../components/ui/States";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useIntro } from "../../context/IntroContext";
import { getErrorMessage } from "../../services/api";
import { firstName } from "../../utils/format";

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const intro = useIntro();
  const navigate = useNavigate();
  const location = useLocation();
  const formRef = useRef(null);
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const user = await login(form);
      toast.success(`Welcome back, ${firstName(user)}!`);
      // Intro film covers the screen first, then the dashboard is revealed behind it
      intro.play("enter");
      navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Login failed"));
      gsap.fromTo(formRef.current, { x: -10 }, { x: 0, duration: 0.5, ease: "elastic.out(1, 0.3)" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to check on your stocks."
      footer={
        <>
          New to StockPulse?{" "}
          <Link to="/register" className="font-semibold text-fg hover:text-cyan">
            Create an account
          </Link>
        </>
      }
    >
      <form ref={formRef} onSubmit={onSubmit} className="space-y-5" noValidate>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required className="input" placeholder="you@example.com" value={form.email} onChange={onChange} />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <PasswordInput id="password" name="password" autoComplete="current-password" required placeholder="••••••••" value={form.password} onChange={onChange} />
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-down/25 bg-down/10 px-3.5 py-2.5 text-sm text-down">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-primary w-full py-3" disabled={submitting || !form.email || !form.password}>
          {submitting ? <Spinner className="h-4 w-4" /> : null}
          {submitting ? "Logging in…" : "Log in"}
        </button>
      </form>
    </AuthLayout>
  );
}
