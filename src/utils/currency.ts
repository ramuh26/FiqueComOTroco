export type DenominationKind = 'note' | 'coin';

export interface Denomination {
  /** Valor em centavos (ex: 5000 = R$ 50,00) */
  cents: number;
  label: string;
  shortLabel: string;
  kind: DenominationKind;
  bgColor: string;
  borderColor: string;
  textColor: string;
}

export interface BreakdownItem {
  denomination: Denomination;
  count: number;
}

export type VerificationStatus = 'exact' | 'missing' | 'excess';

export interface VerificationResult {
  status: VerificationStatus;
  differenceCents: number;
}

/**
 * Cédulas e moedas oficiais do Real (BRL) em ordem decrescente,
 * com paleta inspirada nas cores reais para facilitar a identificação visual.
 */
export const BRL_DENOMINATIONS: Denomination[] = [
  {
    cents: 20000,
    label: 'R$ 200',
    shortLabel: '200',
    kind: 'note',
    bgColor: '#E8ECEF',
    borderColor: '#64748B',
    textColor: '#1E293B',
  },
  {
    cents: 10000,
    label: 'R$ 100',
    shortLabel: '100',
    kind: 'note',
    bgColor: '#E0F2FE',
    borderColor: '#0284C7',
    textColor: '#0C4A6E',
  },
  {
    cents: 5000,
    label: 'R$ 50',
    shortLabel: '50',
    kind: 'note',
    bgColor: '#FEF3C7',
    borderColor: '#B45309',
    textColor: '#78350F',
  },
  {
    cents: 2000,
    label: 'R$ 20',
    shortLabel: '20',
    kind: 'note',
    bgColor: '#FFEDD5',
    borderColor: '#EA580C',
    textColor: '#7C2D12',
  },
  {
    cents: 1000,
    label: 'R$ 10',
    shortLabel: '10',
    kind: 'note',
    bgColor: '#FEE2E2',
    borderColor: '#DC2626',
    textColor: '#7F1D1D',
  },
  {
    cents: 500,
    label: 'R$ 5',
    shortLabel: '5',
    kind: 'note',
    bgColor: '#F3E8FF',
    borderColor: '#9333EA',
    textColor: '#581C87',
  },
  {
    cents: 200,
    label: 'R$ 2',
    shortLabel: '2',
    kind: 'note',
    bgColor: '#DBEAFE',
    borderColor: '#2563EB',
    textColor: '#1E3A8A',
  },
  {
    cents: 100,
    label: 'R$ 1',
    shortLabel: '1',
    kind: 'coin',
    bgColor: '#FEF9C3',
    borderColor: '#CA8A04',
    textColor: '#713F12',
  },
  {
    cents: 50,
    label: '50¢',
    shortLabel: '0,50',
    kind: 'coin',
    bgColor: '#F1F5F9',
    borderColor: '#64748B',
    textColor: '#334155',
  },
  {
    cents: 25,
    label: '25¢',
    shortLabel: '0,25',
    kind: 'coin',
    bgColor: '#FEF3C7',
    borderColor: '#D97706',
    textColor: '#78350F',
  },
  {
    cents: 10,
    label: '10¢',
    shortLabel: '0,10',
    kind: 'coin',
    bgColor: '#FEF3C7',
    borderColor: '#B45309',
    textColor: '#78350F',
  },
  {
    cents: 5,
    label: '5¢',
    shortLabel: '0,05',
    kind: 'coin',
    bgColor: '#FFEDD5',
    borderColor: '#C2410C',
    textColor: '#7C2D12',
  },
  {
    cents: 1,
    label: '1¢',
    shortLabel: '0,01',
    kind: 'coin',
    bgColor: '#F1F5F9',
    borderColor: '#94A3B8',
    textColor: '#475569',
  },
];

/** Atalhos de cédulas mais comuns entregues ao pagar em dinheiro */
export const QUICK_PAYMENT_NOTES = BRL_DENOMINATIONS.filter(
  (d) => d.kind === 'note'
);

/**
 * Converte texto digitado (apenas dígitos) em centavos inteiros.
 * Ex.: "1250" -> 1250 centavos (R$ 12,50). Limita a R$ 999.999,99.
 */
export function digitsToCents(raw: string): number {
  const digitsOnly = raw.replace(/\D/g, '').slice(0, 8);
  if (!digitsOnly) return 0;
  return Number.parseInt(digitsOnly, 10);
}

/**
 * Formata centavos em moeda brasileira (ex: 1250 -> "R$ 12,50").
 * Implementação determinística sem depender de Intl/ICU no Android.
 */
export function formatBRL(cents: number): string {
  const isNegative = cents < 0;
  const absCents = Math.abs(Math.round(cents));
  const reais = Math.floor(absCents / 100);
  const centavos = absCents % 100;

  const reaisFormatted = reais
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const centavosFormatted = centavos.toString().padStart(2, '0');

  return `${isNegative ? '-' : ''}R$ ${reaisFormatted},${centavosFormatted}`;
}

/**
 * Gera frase natural em pt-BR para leitura por voz (TTS).
 */
export function formatBRLSpeech(cents: number): string {
  const absCents = Math.abs(Math.round(cents));
  if (absCents === 0) return 'zero reais';

  const reais = Math.floor(absCents / 100);
  const centavos = absCents % 100;

  const parts: string[] = [];
  if (reais > 0) {
    parts.push(`${reais} ${reais === 1 ? 'real' : 'reais'}`);
  }
  if (centavos > 0) {
    parts.push(`${centavos} ${centavos === 1 ? 'centavo' : 'centavos'}`);
  }

  return parts.join(' e ');
}

/**
 * Calcula a combinação com menor número de cédulas e moedas para um valor em centavos.
 */
export function calculateChangeBreakdown(changeCents: number): BreakdownItem[] {
  let remaining = Math.max(0, Math.round(changeCents));
  const result: BreakdownItem[] = [];

  for (const denom of BRL_DENOMINATIONS) {
    if (remaining >= denom.cents) {
      const count = Math.floor(remaining / denom.cents);
      result.push({ denomination: denom, count });
      remaining -= count * denom.cents;
    }
  }

  return result;
}

/**
 * Adiciona um dígito ao valor em centavos (estilo máquina de cartão).
 */
export function appendDigitToCents(cents: number, digit: number): number {
  const safeDigit = Math.max(0, Math.min(9, Math.floor(digit)));
  const next = Math.max(0, Math.round(cents)) * 10 + safeDigit;
  return Math.min(next, 99999999);
}

/**
 * Remove o último dígito do valor em centavos.
 */
export function backspaceCents(cents: number): number {
  return Math.floor(Math.max(0, Math.round(cents)) / 10);
}

/**
 * Gera descrição falada das cédulas e moedas sugeridas para o troco.
 */
export function formatBreakdownSpeech(breakdown: BreakdownItem[]): string {
  if (breakdown.length === 0) return '';

  const parts = breakdown.map(({ denomination, count }) => {
    const isCoin = denomination.kind === 'coin';
    const unitWord = isCoin
      ? count === 1
        ? 'moeda'
        : 'moedas'
      : count === 1
        ? 'nota'
        : 'notas';
    return `${count} ${unitWord} de ${formatBRLSpeech(denomination.cents)}`;
  });

  if (parts.length === 1) return parts[0];
  return `${parts.slice(0, -1).join(', ')} e ${parts[parts.length - 1]}`;
}

/**
 * Avalia se o troco recebido na mão bate com o troco calculado.
 */
export function evaluateVerification(
  expectedChangeCents: number,
  receivedCents: number
): VerificationResult {
  const diff = receivedCents - expectedChangeCents;
  if (diff === 0) {
    return { status: 'exact', differenceCents: 0 };
  }
  if (diff < 0) {
    return { status: 'missing', differenceCents: Math.abs(diff) };
  }
  return { status: 'excess', differenceCents: diff };
}
