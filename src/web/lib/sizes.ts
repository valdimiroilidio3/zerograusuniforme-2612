// ── Tamanhos oficiais Zero Graus ─────────────────────────────────────────

export const KIDS_SIZES = [
  { value: "nr4",  label: "nr4",  age: "3–4 anos" },
  { value: "nr6",  label: "nr6",  age: "5–6 anos" },
  { value: "nr8",  label: "nr8",  age: "7–8 anos" },
  { value: "nr10", label: "nr10", age: "9–10 anos" },
  { value: "nr12", label: "nr12", age: "11–12 anos" },
  { value: "nr14", label: "nr14", age: "13–14 anos" },
  { value: "nr16", label: "nr16", age: "15–16 anos" },
] as const;

export const ADULT_SIZES = [
  { value: "XS",  label: "XS"  },
  { value: "S",   label: "S"   },
  { value: "M",   label: "M"   },
  { value: "L",   label: "L"   },
  { value: "XL",  label: "XL"  },
  { value: "XXL", label: "XXL" },
] as const;

export const ALL_KIDS  = KIDS_SIZES.map(s => s.value);
export const ALL_ADULT = ADULT_SIZES.map(s => s.value);

/** Todas as opções juntas (crianças primeiro, adultos depois) */
export const ALL_SIZES = [...ALL_KIDS, ...ALL_ADULT];

/** Dado um tamanho, devolve a faixa etária (só para crianças) */
export function getSizeAge(size: string): string | null {
  return KIDS_SIZES.find(s => s.value === size)?.age ?? null;
}

/** True se o tamanho pertence à série infantil */
export const isKidsSize  = (s: string) => ALL_KIDS.includes(s as typeof ALL_KIDS[number]);
export const isAdultSize = (s: string) => ALL_ADULT.includes(s as typeof ALL_ADULT[number]);
