import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const source = await readFile(new URL('../lib/toolkit-checkout.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } });
const { toolkitCheckout } = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
const env = { TOOLKIT_STRIPE_ONE_TIME_URL: 'https://buy.stripe.com/a1B2c3', TOOLKIT_STRIPE_MONTHLY_URL: 'https://buy.stripe.com/D4e5F6', TOOLKIT_PAYMENTS_ENABLED: 'true', TOOLKIT_DELIVERY_READY: 'true' };
const closed = { ready: false, oneTime: null, monthly: null };

test('sales stay closed without explicit checkout and delivery configuration', () => {
  assert.deepEqual(toolkitCheckout({}), closed);
  for (const key of Object.keys(env)) {
    const missing = { ...env }; delete missing[key];
    assert.deepEqual(toolkitCheckout(missing), closed);
  }
  assert.deepEqual(toolkitCheckout({ ...env, TOOLKIT_DELIVERY_READY: 'false' }), closed);
  assert.deepEqual(toolkitCheckout({ ...env, TOOLKIT_PAYMENTS_ENABLED: 'TRUE' }), closed);
});

test('only complete live Stripe Payment Links are published', () => {
  assert.deepEqual(toolkitCheckout(env), { ready: true, oneTime: env.TOOLKIT_STRIPE_ONE_TIME_URL, monthly: env.TOOLKIT_STRIPE_MONTHLY_URL });
  for (const url of ['https://buy.stripe.com/test_a1B2c3', 'http://buy.stripe.com/a1B2c3', 'https://buy.stripe.com.evil.test/a1B2c3', 'https://user:pass@buy.stripe.com/a1B2c3', 'https://buy.stripe.com:8443/a1B2c3', 'https://buy.stripe.com/a1B2c3?discount=unverified', 'https://buy.stripe.com/a1B2c3#redirect', 'https://buy.stripe.com/', 'javascript:alert(1)', 'https://checkout.stripe.com/a1B2c3']) {
    for (const key of ['TOOLKIT_STRIPE_ONE_TIME_URL', 'TOOLKIT_STRIPE_MONTHLY_URL']) assert.deepEqual(toolkitCheckout({ ...env, [key]: url }), closed, url);
  }
});
