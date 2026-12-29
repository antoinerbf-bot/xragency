// Internal preview only — BAT V8.2, 30 December 2026.
export const commercialPolicy2027 = {
  currency: "EUR",
  taxMode: "HT",
  initialMonths: 6,
  publicationApproved: false,
  checkoutEnabled: false,
  signatureEnabled: false,
  contractualTermsApproved: false,
  headline: "Votre site offert. Six mois pour faire la différence.",
  disclosure: "La création standard du site est incluse dans les formules éligibles. Le périmètre, les frais éventuels et les conditions sont détaillés avant signature.",
  plans: [
    { id: "essentiel", name: "Essentiel", monthly: 350, siteCandidate: "Vitrine Pro", optional: false },
    { id: "croissance", name: "Croissance", monthly: 500, siteCandidate: "Business", optional: false },
    { id: "impact", name: "Impact", monthly: 1000, siteCandidate: "Premium / boutique", optional: false },
    { id: "signature", name: "Signature", monthly: 1500, siteCandidate: "Premium / boutique", optional: true },
  ],
} as const;

export function getCommercialPreview2027() {
  return commercialPolicy2027.plans.map(plan => ({
    ...plan,
    initialMonths: commercialPolicy2027.initialMonths,
    initialTotal: plan.monthly * commercialPolicy2027.initialMonths,
    eligibilityConfirmed: false,
  }));
}
