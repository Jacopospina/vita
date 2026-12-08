export interface BillingDetails {
  company: string
  email: string
  /** ISO 3166 two-letter code. */
  country: string
  /** Optional. Starts with the country's two-letter code, e.g. DE123456789. */
  vatId: string
}

export const countries = [
  { code: "AT", name: "Austria" },
  { code: "AU", name: "Australia" },
  { code: "BE", name: "Belgium" },
  { code: "BR", name: "Brazil" },
  { code: "CA", name: "Canada" },
  { code: "CH", name: "Switzerland" },
  { code: "CZ", name: "Czechia" },
  { code: "DE", name: "Germany" },
  { code: "DK", name: "Denmark" },
  { code: "EE", name: "Estonia" },
  { code: "ES", name: "Spain" },
  { code: "FI", name: "Finland" },
  { code: "FR", name: "France" },
  { code: "GB", name: "United Kingdom" },
  { code: "GR", name: "Greece" },
  { code: "IE", name: "Ireland" },
  { code: "IN", name: "India" },
  { code: "IT", name: "Italy" },
  { code: "JP", name: "Japan" },
  { code: "LT", name: "Lithuania" },
  { code: "LU", name: "Luxembourg" },
  { code: "MX", name: "Mexico" },
  { code: "NL", name: "Netherlands" },
  { code: "NO", name: "Norway" },
  { code: "NZ", name: "New Zealand" },
  { code: "PL", name: "Poland" },
  { code: "PT", name: "Portugal" },
  { code: "SE", name: "Sweden" },
  { code: "SG", name: "Singapore" },
  { code: "US", name: "United States" },
]

/** Saves a workspace's billing details. The billing service is slow, and about 1 save in 4 times out. */
export async function saveBilling(details: BillingDetails): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 900))
  if (Math.random() < 0.25) throw new Error("The billing service didn't respond in time")
  if (!countries.some((c) => c.code === details.country)) throw new Error(`Unknown country ${details.country}`)
}
