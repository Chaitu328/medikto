import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const screenshotDir = path.join(process.cwd(), 'test-screenshots');

test.beforeAll(() => {
  fs.mkdirSync(screenshotDir, { recursive: true });
});

test.describe('Medikto Website — Visual, Functional & SEO Verification', () => {
  test('Loads cleanly with zero errors, zero FOUT icon spans, and passes SEO assertions', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const failedResponses: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });
    page.on('response', (res) => {
      if (res.status() >= 400 && !res.url().includes('/api/contact')) {
        failedResponses.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });

    // 1. Zero runtime / network errors and zero Material Symbols text flashes
    expect(consoleErrors, `Console errors: ${consoleErrors.join('; ')}`).toEqual([]);
    expect(pageErrors, `Page errors: ${pageErrors.join('; ')}`).toEqual([]);
    expect(failedResponses, `Failed HTTP responses: ${failedResponses.join('; ')}`).toEqual([]);
    await expect(page.locator('.material-symbols-outlined')).toHaveCount(0);

    // 2. SEO & Structured Data checks
    const title = await page.title();
    expect(title.length).toBeGreaterThan(15);
    expect(title.length).toBeLessThanOrEqual(65);
    expect(title).toContain('Medikto');

    const h1Count = await page.locator('h1').count();
    expect(h1Count).toBe(1);

    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toContain('medikto.com');

    const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(ogImage).toBeTruthy();

    const jsonLdRaw = await page.locator('script[type="application/ld+json"]').first().textContent();
    expect(jsonLdRaw).toBeTruthy();
    const jsonLd = JSON.parse(jsonLdRaw || '{}');
    expect(JSON.stringify(jsonLd)).toContain('FAQPage');
    expect(JSON.stringify(jsonLd)).toContain('https://medikto.com');

    // Every <img> must have non-empty alt
    const imgs = page.locator('img');
    const imgCount = await imgs.count();
    for (let i = 0; i < imgCount; i++) {
      const alt = await imgs.nth(i).getAttribute('alt');
      expect((alt || '').trim().length, `Image ${i} missing alt text`).toBeGreaterThan(0);
    }

    // 3. Capture per-section desktop screenshots
    const sections: { selector: string; filename: string }[] = [
      { selector: '#home', filename: '01-hero.png' },
      { selector: '#how-it-works', filename: '02-how-it-works.png' },
      { selector: '#features', filename: '03-features-tabs.png' },
      { selector: '#for-caretakers', filename: '04-caretakers.png' },
      { selector: '#for-hospitals', filename: '05-hospitals.png' },
      { selector: '#faq', filename: '06-faq.png' },
      { selector: '#contact', filename: '07-contact.png' },
      { selector: '#site-footer', filename: '08-footer.png' },
    ];

    for (const sec of sections) {
      const el = page.locator(sec.selector);
      await expect(el).toBeVisible();
      await el.scrollIntoViewIfNeeded();
      await page.waitForTimeout(150);
      await el.screenshot({ path: path.join(screenshotDir, sec.filename) });
    }

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    await page.screenshot({
      path: path.join(screenshotDir, 'full-desktop.png'),
      fullPage: true,
    });
  });

  test('Interactive workflows across Hero, Product Tabs, FAQ, Contact, and Mobile Nav', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });

    // 1. Hero interactive dose affirmation updates status & Caregiver feed
    const affirmBtn = page.locator('#affirm-hero-dose');
    await expect(affirmBtn).toBeVisible();
    await affirmBtn.click();
    await expect(page.locator('#live-toast')).toContainText('Metformin HCl');
    await expect(page.locator('#caregiver-alerts-feed')).toContainText('Arthur Vance took Metformin HCl');

    // 2. Product Showcase tabs switch cleanly (Capture screenshots of Tab 2 & Tab 3 too)
    await page.locator('#tab-vitals').click();
    await expect(page.locator('#panel-vitals')).toBeVisible();
    await page.locator('#features').screenshot({
      path: path.join(screenshotDir, '03b-features-vitals.png'),
    });

    await page.locator('#tab-vault').click();
    await expect(page.locator('#panel-vault')).toBeVisible();
    await page.locator('#features').screenshot({
      path: path.join(screenshotDir, '03c-features-vault.png'),
    });

    // 3. FAQ accordion toggles cleanly
    const secondFaq = page.locator('#faq details').nth(1);
    await expect(secondFaq).not.toHaveAttribute('open', '');
    await secondFaq.locator('summary').click();
    await expect(secondFaq).toHaveAttribute('open', '');

    // 4. Contact form client-side validation on empty submit
    await page.locator('#contact-submit-btn').click();
    await expect(page.locator('#contact-error-banner')).toContainText(
      'Please fill in your Name, Contact Number, and Email.'
    );

    // 5. Mobile viewport + hamburger menu
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    await page.screenshot({
      path: path.join(screenshotDir, 'mobile-hero.png'),
    });

    const toggle = page.locator('#mobile-menu-toggle');
    await expect(toggle).toBeVisible();
    await toggle.click();
    await expect(page.locator('#mobile-nav-drawer')).toBeVisible();
    await page.screenshot({
      path: path.join(screenshotDir, 'mobile-nav-open.png'),
    });
  });
});
