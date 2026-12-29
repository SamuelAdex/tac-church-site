"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { buildingAccount } from "@/utils/cathedral";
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

const QUICK = [5000, 20000, 50000, 100000];

/** `building`: gifts for the cathedral only. Shows its own account and labels the payment in Paystack. */
const SupportUsButton = ({ setIsPaymentModal, building = false }) => {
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
    ...(building && {
      metadata: { custom_fields: [{ display_name: "Purpose", variable_name: "purpose", value: "Church building project" }] },
    }),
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
      <p className="eyebrow text-ember">{building ? "Church building project" : "Give"}</p>
      <h3 className="display mt-3 text-display-sm">{building ? "Help us raise the walls." : "Thank you for sowing."}</h3>

      <div className="mt-8 flex gap-6 border-b border-ink/15" role="tablist">
        {tabs.map((t, i) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === i}
            onClick={() => setTab(i)}
            className={`-mb-px border-b-2 pb-3 text-sm font-semibold transition-colors ${
              tab === i ? "border-lemon text-ink" : "border-transparent text-stone hover:text-ink"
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
          {building && (
            <div className="!mt-4 flex flex-wrap gap-2">
              {QUICK.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setAmount(String(n))}
                  aria-pressed={naira === n}
                  className={`tabular rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                    naira === n ? "border-ink bg-ink text-paper" : "border-ink/20 hover:border-ink"
                  }`}
                >
                  ₦{n.toLocaleString("en-NG")}
                </button>
              ))}
            </div>
          )}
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
          {building && (
            <AccountCard label="Church building project" accountName={buildingAccount.name} accountNumber={buildingAccount.number} bankName={buildingAccount.bank} />
          )}
          {!building &&
            ACCOUNTS.map((a) => (
              <AccountCard key={a.number} label={a.label} accountName="THE ARENA OF CHAMPIONS" accountNumber={a.number} bankName={a.bank} />
            ))}
        </div>
      )}
    </div>
  );
};

export default SupportUsButton;
