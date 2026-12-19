// Countries customers can order from and ship to. WooCommerce is the source of truth
// (Settings → Selling location: all countries except the blocked list); this list mirrors it
// for the address forms. Keep BLOCKED_COUNTRIES in sync with woocommerce_all_except_countries.
export const BLOCKED_COUNTRIES = ["BY", "CU", "IR", "KP", "RU", "SY"] as const

const ISO_CODES = "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(" ")

const blocked = new Set<string>(BLOCKED_COUNTRIES)
const names = new Intl.DisplayNames(["en"], { type: "region" })

/** Allowed countries as { code, name }, sorted by name, with the United States first. */
export const SHIPPING_COUNTRIES = ISO_CODES
  .filter(code => !blocked.has(code))
  .map(code => ({ code, name: names.of(code) ?? code }))
  .sort((a, b) => a.code === "US" ? -1 : b.code === "US" ? 1 : a.name.localeCompare(b.name))

const allowed = new Set(SHIPPING_COUNTRIES.map(country => country.code))
export const isShippingCountry = (code: string) => allowed.has(code.toUpperCase())

// U.S. states we do not ship to: Hawaii and Alaska (store owner, 2026-12-19). Every other
// U.S. address and every allowed country still ships. In WooCommerce a "Hawaii and Alaska"
// shipping zone with no shipping methods sits above the "United States (US)" zone, so these
// addresses get no shipping rate there either. Keep the two lists in sync.
// The Instagram/Facebook Shop is narrower (contiguous U.S. only); that is set in Meta, not here.
export const BLOCKED_US_STATES = ["AK", "HI"] as const
export const BLOCKED_US_STATES_NOTE = "We don't ship to Hawaii or Alaska. We ship to all other U.S. states and most countries worldwide."
const blockedStates = new Set<string>(BLOCKED_US_STATES)
export const isShippingAddress = (country: string, state: string) => isShippingCountry(country) && !(country.toUpperCase() === "US" && blockedStates.has(state.trim().toUpperCase()))
