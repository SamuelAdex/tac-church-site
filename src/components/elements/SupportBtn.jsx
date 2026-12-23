"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { AccountCard } from "./AccountCard";

// Paystack touches `window`, so it is only loaded in the browser.
const PaystackButton = dynamic(() => import("react-paystack").then((mod) => mod.PaystackButton), { ssr: false });

const ACCOUNTS = [
  { label: "Dollar account", number: "0895422175", bank: "NUBAN: Dollar Acc." },
  { label: "Pounds sterling", number: "0895422182", bank: "NUBAN: Pounds Sterling" },
  { label: "Euro account", number: "0895422199", bank: "NUBAN: EURO" },
  { label: "Partnership", number: "0913759153", bank: "NUBAN: Partnership" },
  { label: "Church building project", number: "0913759146", bank: "NUBAN: Church Building Project" },
];

const SupportUsButton = ({ setIsPaymentModal }) => {
  const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_KEY;
  const [amount, setAmount] = useState("");
  const [email, setEmail] = useState("");
  const [isClient, setIsClient] = useState(false);
  const [tab, setTab] = useState(0);

  useEffect(() => setIsClient(true), []);

  const naira = Number(amount);
  const valid = /\S+@\S+\.\S+/.test(email) && naira > 0;

  const componentProps = {
    email,
    amount: Math.round(naira * 100), // kobo
    reference: `${Date.now()}`,
    currency: "NGN",
    publicKey,
    text: "Give securely with Paystack",
    onSuccess: () => {
      toast("Thank you for giving. God bless you.");
      setIsPaymentModal(false);
    },
    onClose: () => {},
  };

  const tabs = ["Give in Naira", "Bank transfer"];

  return (
    <div className="p-7 md:p-10">
      <p className="eyebrow text-ember">Give</p>
      <h3 className="mt-3 font-serif text-display-sm font-light">Thank you for sowing.</h3>

      <div className="mt-8 flex gap-6 border-b border-ink/15" role="tablist">
        {tabs.map((t, i) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === i}
            onClick={() => setTab(i)}
            className={`-mb-px border-b-2 pb-3 text-sm font-semibold transition-colors ${
              tab === i ? "border-ember text-ink" : "border-transparent text-stone hover:text-ink"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 0 ? (
        <div className="mt-8 space-y-7">
          <label className="block">
            <span className="eyebrow text-stone">Email</span>
            <input type="email" className="field" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </label>
          <label className="block">
            <span className="eyebrow text-stone">Amount (₦)</span>
            <input
              inputMode="numeric"
              className="field tabular"
              placeholder="5,000"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))}
            />
          </label>
          {isClient && (
            <PaystackButton
              {...componentProps}
              disabled={!valid}
              className="btn-ink w-full disabled:cursor-not-allowed disabled:opacity-50"
            />
          )}
          <p className="text-xs text-stone">Payments are processed securely by Paystack.</p>
        </div>
      ) : (
        <div className="mt-6 max-h-[22rem] divide-y divide-ink/10 overflow-y-auto">
          {ACCOUNTS.map((a) => (
            <AccountCard key={a.number} label={a.label} accountName="THE ARENA OF CHAMPIONS" accountNumber={a.number} bankName={a.bank} />
          ))}
        </div>
      )}
    </div>
  );
};

export default SupportUsButton;
