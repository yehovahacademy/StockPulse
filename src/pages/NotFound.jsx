import { useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

export default function NotFound() {
  const ref = useRef(null);
  useGSAP(
    () => {
      gsap.fromTo(".nf-line", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2, ease: "power2.inOut" });
      gsap.from(".nf-fade", { y: 20, opacity: 0, stagger: 0.1, duration: 0.8, delay: 0.6, ease: "power3.out" });
    },
    { scope: ref }
  );

  return (
    <div ref={ref} className="grid min-h-screen place-items-center px-5 text-center">
      <div>
        <svg viewBox="0 0 400 120" className="mx-auto w-80" aria-hidden="true">
          <path
            className="nf-line"
            d="M0 30 L80 34 L120 50 L160 44 L200 70 L240 66 L280 96 L320 90 L400 116"
            fill="none"
            stroke="#ff5c7a"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset="1"
          />
        </svg>
        <p className="nf-fade num mt-6 text-sm text-down">404 · −100.00%</p>
        <h1 className="nf-fade mt-2 font-display text-4xl font-bold text-fg">This page crashed hard.</h1>
        <p className="nf-fade mt-3 text-mist-400">The page you're looking for doesn't exist or was moved.</p>
        <Link to="/" className="nf-fade btn btn-primary mt-8">
          Back to safety
        </Link>
      </div>
    </div>
  );
}
