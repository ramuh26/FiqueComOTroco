import assert from 'node:assert/strict';
import test from 'node:test';
import {
  appendDigitToCents,
  backspaceCents,
  calculateChangeBreakdown,
  digitsToCents,
  evaluateVerification,
  formatBRL,
  formatBRLSpeech,
  formatBreakdownSpeech,
} from './currency.ts';

test('digitsToCents converte entrada numérica para centavos inteiros', () => {
  assert.equal(digitsToCents(''), 0);
  assert.equal(digitsToCents('1550'), 1550);
  assert.equal(digitsToCents('R$ 20,00'), 2000);
});

test('formatBRL formata valores em Real brasileiro', () => {
  assert.equal(formatBRL(0), 'R$ 0,00');
  assert.equal(formatBRL(1550), 'R$ 15,50');
  assert.equal(formatBRL(100000), 'R$ 1.000,00');
});

test('formatBRLSpeech gera texto natural em português', () => {
  assert.equal(formatBRLSpeech(0), 'zero reais');
  assert.equal(formatBRLSpeech(100), '1 real');
  assert.equal(formatBRLSpeech(1425), '14 reais e 25 centavos');
  assert.equal(formatBRLSpeech(50), '50 centavos');
});

test('calculateChangeBreakdown calcula combinação mínima de cédulas e moedas', () => {
  const breakdown = calculateChangeBreakdown(3785); // R$ 37,85
  assert.deepEqual(
    breakdown.map((item) => [item.denomination.cents, item.count]),
    [
      [2000, 1],
      [1000, 1],
      [500, 1],
      [200, 1],
      [50, 1],
      [25, 1],
      [10, 1],
    ]
  );
});

test('evaluateVerification identifica troco exato, faltante e excedente', () => {
  assert.deepEqual(evaluateVerification(1500, 1500), {
    status: 'exact',
    differenceCents: 0,
  });
  assert.deepEqual(evaluateVerification(1500, 1000), {
    status: 'missing',
    differenceCents: 500,
  });
  assert.deepEqual(evaluateVerification(1500, 2000), {
    status: 'excess',
    differenceCents: 500,
  });
});

test('appendDigitToCents e backspaceCents manipulam dígitos em centavos', () => {
  assert.equal(appendDigitToCents(0, 5), 5);
  assert.equal(appendDigitToCents(15, 0), 150);
  assert.equal(backspaceCents(155), 15);
  assert.equal(backspaceCents(5), 0);
});

test('formatBreakdownSpeech descreve cédulas e moedas em português', () => {
  const breakdown = calculateChangeBreakdown(1425); // 1x10, 2x2, 1x0.25
  assert.equal(
    formatBreakdownSpeech(breakdown),
    '1 nota de 10 reais, 2 notas de 2 reais e 1 moeda de 25 centavos'
  );
});
