import { useEffect, useState } from "react";
import Modal from "./ui/Modal";
import { Spinner } from "./ui/States";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { addHolding } from "../services/portfolioService";
import { getErrorMessage } from "../services/api";
import { formatUSD } from "../utils/format";

/** Add a stock to the portfolio. `defaultSymbol`/`defaultPrice` prefill from a stock page. */
export default function AddHoldingModal({ open, onClose, onAdded, defaultSymbol = "", defaultPrice = null }) {
  const { user } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ symbol: "", quantity: "", averagePrice: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm({ symbol: defaultSymbol, quantity: "", averagePrice: defaultPrice ? String(defaultPrice) : "" });
      setError("");
    }
  }, [open, defaultSymbol, defaultPrice]);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const qty = Number(form.quantity);
  const price = Number(form.averagePrice);
  const valid = form.symbol.trim() && Number.isInteger(qty) && qty > 0 && price > 0;

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!valid) return;
    setSaving(true);
    setError("");
    try {
      await addHolding(form);
      toast.success(`${form.symbol.trim().toUpperCase()} added to your portfolio`);
      onAdded?.();
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, "Couldn't add this holding"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Add to portfolio" subtitle="Record a stock you own to track its value and P&L.">
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="label" htmlFor="h-symbol">Symbol</label>
          <input
            id="h-symbol"
            name="symbol"
            className="input uppercase placeholder:normal-case"
            placeholder="e.g. AAPL"
            value={form.symbol}
            onChange={onChange}
            disabled={Boolean(defaultSymbol)}
            autoFocus={!defaultSymbol}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="h-qty">Quantity</label>
            <input id="h-qty" name="quantity" type="number" min="1" step="1" inputMode="numeric" className="input num" placeholder="10" value={form.quantity} onChange={onChange} autoFocus={Boolean(defaultSymbol)} />
          </div>
          <div>
            <label className="label" htmlFor="h-price">Avg. buy price ($)</label>
            <input id="h-price" name="averagePrice" type="number" min="0" step="0.05" inputMode="decimal" className="input num" placeholder="3500.00" value={form.averagePrice} onChange={onChange} />
          </div>
        </div>

        {valid && (
          <div className="flex items-center justify-between rounded-xl border border-line bg-ink-900 px-4 py-3 text-sm">
            <span className="text-mist-400">Amount invested</span>
            <span className="num font-semibold text-fg">{formatUSD(qty * price)}</span>
          </div>
        )}

        {error && (
          <p role="alert" className="rounded-xl border border-down/25 bg-down/10 px-3.5 py-2.5 text-sm text-down">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="btn btn-ghost">
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={!valid || saving}>
            {saving && <Spinner className="h-4 w-4" />} Add holding
          </button>
        </div>
      </form>
    </Modal>
  );
}
