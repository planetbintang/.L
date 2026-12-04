const { test, expect } = require('@playwright/test');

test('situs PLANETBINTANG memuat browser internal tanpa membuka tab baru', async ({ page, context }) => {
  await page.goto('/');
  await expect(page.locator('#pbGithubOpen')).toHaveCount(1);
  await expect(page.locator('#pbGithubPanel')).toHaveCount(1);

  // Buka halaman mesin pencari melalui tampilan situs untuk menguji kontrol browser.
  await page.evaluate(() => {
    const search = document.querySelector('#searchPage');
    if (search) search.hidden = false;
  });
  await page.locator('#pbGithubOpen').click();
  await expect(page.locator('#pbGithubPanel')).toHaveClass(/is-active/);

  const popups = [];
  context.on('page', popup => popups.push(popup));
  await expect(page.locator('#pbgRepo')).toHaveValue('planetbintang/.L');
  await expect(page.locator('#pbgRef')).toHaveValue('io');
  await expect(page.locator('#pbgLoad')).toBeVisible();
  expect(popups).toHaveLength(0);
});

test('GitHub API publik dapat dijangkau dari browser', async ({ request }) => {
  const response = await request.get('https://api.github.com/repos/planetbintang/.L', {
    headers: { Accept: 'application/vnd.github+json' }
  });
  expect(response.ok()).toBeTruthy();
  const repo = await response.json();
  expect(repo.full_name).toBe('planetbintang/.L');
});
