import { expect, test, type Page } from '@playwright/test';
import { createHash } from 'node:crypto';

const email = process.env.KUTAX_E2E_EMAIL ?? 'demo@kutax.test';
const password = process.env.KUTAX_E2E_PASSWORD ?? process.env.DEVELOPMENT_SEED_PASSWORD ?? '';

test.describe('public pages', () => {
  test('legal pages and the bilingual disclaimer are reachable without signing in', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('doesn’t lodge your return')).toBeVisible();
    await page.getByRole('button', { name: '切换到中文' }).click();
    await expect(page.getByText('不代你提交报税表')).toBeVisible();
    await page.getByRole('link', { name: '隐私' }).click();
    await expect(page.getByRole('status')).toContainText('草稿');
    await page.getByRole('link', { name: '使用条款' }).click();
    await expect(page.getByRole('heading', { name: '使用条款' })).toBeVisible();
    await page.getByRole('link', { name: '联系我们' }).click();
    await expect(page.getByText('[contact email]').first()).toBeVisible();
  });
});

test.describe('signed-in tax flow', () => {
  test.skip(!password, 'Set KUTAX_E2E_PASSWORD or DEVELOPMENT_SEED_PASSWORD to the development seed password.');

  test('sign in, consent, recognise a synthetic receipt, claim, and prepare a tax pack', async ({ page }) => {
    await signIn(page);
    await selectYear(page, 2025);
    await switchLanguage(page, '切换到中文');
    await expect(page.getByRole('link', { name: '收据' })).toBeVisible();
    await switchLanguage(page, 'English');

    await configureAi(page);
    await consentToAi(page);
    await reviewRules(page);

    const merchant = `Synthetic Union ${createHash('sha256').update(String(Date.now())).digest('hex').slice(0, 8)}`;
    await uploadSyntheticReceipt(page, merchant);
    await page.goto('/review');
    await page.getByRole('link', { name: new RegExp(merchant) }).click();
    await expect(page.locator('#r-merchant')).toHaveValue(merchant);
    await expect(page.locator('#r-amount')).toHaveValue('120');
    await page.getByRole('button', { name: /Expense:/ }).click();
    await page.getByRole('option', { name: 'Union fees' }).click();
    await page.locator('#r-declared').check();
    const claimed = page.waitForResponse((response) => response.url().includes('/claim') && response.request().method() === 'POST');
    await page.getByRole('button', { name: 'Confirm and claim' }).click();
    expect((await claimed).ok()).toBeTruthy();

    await page.goto('/summary');
    await expect(page.getByText(merchant).first()).toBeVisible();
    await expect(page.getByText(`Unallocated receipt balance: ${merchant}`)).toHaveCount(0);
    await expect(page.getByText('$120.00').first()).toBeVisible();
    const approve = page.getByRole('button', { name: new RegExp(`Approve .*${merchant}|Approve Union`) });
    if (await approve.count()) {
      await page.locator('input[id^="approve-"]').first().check();
      await approve.first().click();
    }
    await expect(page.getByText(/edits require fresh approval/)).toBeVisible();

    await page.getByRole('button', { name: 'Check & prepare' }).click();
    await expect(page.getByText('Deductions you can claim')).toBeVisible();
    await page.locator('#pack-approve').check();
    const prepare = page.getByRole('button', { name: 'Prepare tax package' });
    await expect(prepare).toBeEnabled();
    await prepare.click();
    await expect(page.getByText('Tax pack prepared', { exact: true })).toBeVisible({ timeout: 60_000 });
    await expect(page.locator('.chip', { hasText: 'Complete' })).toBeVisible({ timeout: 60_000 });
  });
});

async function signIn(page: Page) {
  await page.goto('/');
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.locator('form').getByRole('button', { name: 'Sign in' }).click();
  await expect(page.locator('#financial-year')).toBeVisible();
}

async function switchLanguage(page: Page, name: string) {
  const choice = page.getByRole('button', { name: new RegExp(name) });
  if (!(await choice.isVisible().catch(() => false))) await page.locator('button.avatar').click();
  await choice.click();
}

async function selectYear(page: Page, year: number) {
  await page.locator('#financial-year').click();
  await page.locator(`#year-${year}`).click();
  await expect(page.locator('#financial-year')).toContainText(String(year));
}

async function configureAi(page: Page) {
  await page.goto('/settings?tab=ai');
  const enabled = page.locator('input[name="enabled"]');
  if (!(await enabled.isChecked())) await enabled.check();
  await page.locator('select[name="provider"]').selectOption('Groq');
  await page.locator('input[name="apiKey"]').fill('synthetic-e2e-key');
  await page.locator('input[name="model"]').fill('synthetic-vision');
  await page.locator('input[name="textModel"]').fill('synthetic-text');
  await page.locator('input[name="region"]').fill('Australia');
  await page.locator('textarea[name="retentionNotice"]').fill('Synthetic retention notice for end-to-end tests.');
  await page.getByRole('button', { name: 'Save AI settings' }).click();
  await expect(page.getByText('AI settings saved. Users can now give consent in their settings.')).toBeVisible();
}

async function consentToAi(page: Page) {
  await page.goto('/settings?tab=ai');
  const consent = page.getByRole('checkbox', { name: /I consent to sending receipt content/ });
  if (!(await consent.isChecked())) await consent.check();
  await page.getByRole('button', { name: 'Save AI preference' }).click();
  await expect(page.getByText('AI privacy preference saved.')).toBeVisible();
}

async function reviewRules(page: Page) {
  await page.goto('/summary');
  await expect(page.locator('#rule-review')).toBeVisible();
  const review = page.getByRole('button', { name: /Record review of/ });
  const reviewed = page.getByText('Administrator: tax rules for this year');
  await expect(review.or(reviewed)).toBeVisible();
  if (await review.isVisible()) {
    await page.locator('#batch-confirm').check();
    await review.click();
    await expect(page.getByText(/rules reviewed/)).toBeVisible();
  }
}

async function uploadSyntheticReceipt(page: Page, merchant: string) {
  const candidate = {
    merchant: { value: merchant, confidence: 0.99, evidence: merchant },
    date: { value: '2026-03-15', confidence: 0.99, evidence: '2026-03-15' },
    amount: { value: 120, confidence: 0.99, evidence: '120.00' },
    gst: { value: 0, confidence: 0.9, evidence: '0.00' },
    currency: 'AUD',
    category: { value: 'UnionFees', confidence: 0.8, evidence: 'union fees' },
  };
  const pdf = `%PDF-1.4\n%KUTAX-SYNTHETIC:${Buffer.from(JSON.stringify(candidate)).toString('base64')}\n%%EOF\n`;
  await page.goto('/');
  await page.locator('input[type="file"][accept*="pdf"]').first().setInputFiles({
    name: `${merchant}.pdf`,
    mimeType: 'application/pdf',
    buffer: Buffer.from(pdf),
  });
  const aiAsk = page.getByRole('button', { name: 'Yes, use AI' });
  if (await aiAsk.isVisible().catch(() => false)) await aiAsk.click();
  await expect(page.getByText(/file landed safely|Stored/)).toBeVisible({ timeout: 60_000 });
}
