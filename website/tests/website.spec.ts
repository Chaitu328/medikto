import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

const screenshotDir = path.join(process.cwd(), 'test-screenshots');

test.beforeAll(() => {
  fs.mkdirSync(screenshotDir, { recursive: true });
});

test.describe('Medikto Website — Visual, Lazy-Load, Motion & SEO Verification', () => {
  test('Loads cleanly with zero errors, verifies all images & SEO, and captures all section screenshots', async ({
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

    // 1. Zero runtime/network errors & zero Material Symbols flashes
    expect(consoleErrors, `Console errors: ${consoleErrors.join('; ')}`).toEqual([]);
    expect(pageErrors, `Page errors: ${pageErrors.join('; ')}`).toEqual([]);
    expect(failedResponses, `Failed HTTP responses: ${failedResponses.join('; ')}`).toEqual([]);
    await expect(page.locator('.material-symbols-outlined')).toHaveCount(0);

    // 2. SEO & Structured Data checks
    const title = await page.title();
    expect(title.length).toBeGreaterThan(15);
    expect(title.length).toBeLessThanOrEqual(65);
    expect(title).toContain('Medikto');

    expect(await page.locator('h1').count()).toBe(1);

    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(canonical).toContain('medikto.com');

    const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(ogImage).toBeTruthy();

    const jsonLdRaw = await page.locator('script[type="application/ld+json"]').first().textContent();
    expect(jsonLdRaw).toBeTruthy();
    const jsonLd = JSON.parse(jsonLdRaw || '{}');
    expect(JSON.stringify(jsonLd)).toContain('FAQPage');
    expect(JSON.stringify(jsonLd)).toContain('https://medikto.com');

    // 3. Scroll through every section (triggers lazy-loaded images + InViewReveal), verify images, capture screenshots
    const sections: { selector: string; filename: string }[] = [
      { selector: '#home', filename: '01-hero.png' },
      { selector: '#how-it-works', filename: '02-how-it-works.png' },
      { selector: '#day-in-life', filename: '03-day-in-life.png' },
      { selector: '#sync-architecture', filename: '04-bento-sync.png' },
      { selector: '#features', filename: '05-features-tabs.png' },
      { selector: '#for-caretakers', filename: '06-caretakers.png' },
      { selector: '#roles-matrix', filename: '07-roles-matrix.png' },
      { selector: '#for-hospitals', filename: '08-hospitals.png' },
      { selector: '#faq', filename: '09-faq.png' },
      { selector: '#contact', filename: '10-contact.png' },
      { selector: '#site-footer', filename: '11-footer.png' },
    ];

    for (const sec of sections) {
      const el = page.locator(sec.selector);
      await expect(el).toBeVisible();
      await el.scrollIntoViewIfNeeded();
      await page.waitForTimeout(450);
      await el.screenshot({ path: path.join(screenshotDir, sec.filename) });
    }

    // Check every <img> loaded properly (after scrolling triggered lazy images)
    const imgs = page.locator('img');
    const imgCount = await imgs.count();
    expect(imgCount).toBeGreaterThanOrEqual(5);
    for (let i = 0; i < imgCount; i++) {
      const img = imgs.nth(i);
      const alt = await img.getAttribute('alt');
      expect((alt || '').trim().length, `Image ${i} missing alt text`).toBeGreaterThan(0);
      const naturalWidth = await img.evaluate((node: HTMLImageElement) => node.naturalWidth);
      expect(naturalWidth, `Image ${i} failed to load`).toBeGreaterThan(0);
    }

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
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

    await page.locator('#for-caretakers').scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    await expect(page.locator('#caregiver-alerts-feed')).toContainText('Arthur Vance took Metformin HCl');

    // 2. Product Showcase tabs switch cleanly
    await page.locator('#features').scrollIntoViewIfNeeded();
    await page.locator('#tab-vitals').click();
    await expect(page.locator('#panel-vitals')).toBeVisible();
    await page.locator('#features').screenshot({
      path: path.join(screenshotDir, '05b-features-vitals.png'),
    });

    await page.locator('#tab-vault').click();
    await expect(page.locator('#panel-vault')).toBeVisible();
    await page.locator('#features').screenshot({
      path: path.join(screenshotDir, '05c-features-vault.png'),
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
    await page.waitForTimeout(250);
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
