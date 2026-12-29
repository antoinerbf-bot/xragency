import { useState } from "react";
import { commercialPolicy2027, getCommercialPreview2027 } from "@/lib/commercial-2027";

const plans = getCommercialPreview2027();
const euros = (value: number) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(value);

export function CommercialPreview2027() {
  const [selected, setSelected] = useState<string>("croissance");
  const plan = plans.find(p => p.id === selected) ?? plans[1];
  return (
    <section aria-labelledby="commercial-2027" className="my-14 rounded-3xl border border-[#c5a880] bg-[#f3eee5] p-5 text-[#38271e] sm:p-10">
      <p className="text-xs font-semibold uppercase tracking-widest">Préproduction interne · Conditions à valider</p>
      <h2 id="commercial-2027" className="mt-4 font-display text-3xl font-semibold sm:text-5xl">{commercialPolicy2027.headline}</h2>
      <p className="mt-4 max-w-3xl leading-relaxed">{commercialPolicy2027.disclosure}</p>
      <fieldset className="mt-8">
        <legend className="mb-4 font-semibold">Comparer les accompagnements</legend>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {plans.map(p => (
            <label key={p.id} className={`cursor-pointer rounded-2xl border p-5 focus-within:ring-2 focus-within:ring-[#765638] ${selected === p.id ? "border-[#765638] bg-white" : "border-[#d6c6b3] bg-[#faf8f3]"}`}>
              <input type="radio" name="commercial-plan" value={p.id} checked={selected === p.id} onChange={() => setSelected(p.id)} />
              <span className="ml-2 font-semibold">{p.name}{p.optional ? " (option)" : ""}</span>
              <span className="mt-4 block text-2xl font-semibold">{euros(p.monthly)} <span className="text-sm font-normal">HT/mois</span></span>
              <span className="mt-2 block text-sm">{euros(p.initialTotal)} HT sur six mois</span>
              <span className="mt-3 block text-sm">Site candidat : {p.siteCandidate}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div aria-live="polite" className="mt-6 rounded-2xl bg-[#38271e] p-6 text-[#fffaf1]">
        <p className="text-sm">Simulation indicative · {plan.name}</p>
        <p className="mt-2 text-3xl font-semibold">{euros(plan.initialTotal)} HT</p>
        <p className="mt-2 text-sm">6 mensualités de {euros(plan.monthly)} HT. Taxes, frais distincts et éligibilité à confirmer.</p>
        <p className="mt-4 text-sm">Bilan au sixième mois, puis proposition de poursuite mensuelle selon les conditions convenues.</p>
        <button type="button" disabled className="mt-5 rounded-full border border-white/40 px-5 py-3 opacity-70">Devis et signature non activés</button>
      </div>
    </section>
  );
}
