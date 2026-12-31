import { test, expect } from './fixtures';

test('the original names enter in order and the personal file follows the pointer', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/');
  await expect(page.locator('.anime-backdrop')).toHaveAttribute('data-animation', 'running');
  const title = page.getByRole('heading', { name: '赛博刹那', exact: true });
  const english = page.locator('.hero-english .cp-word');
  await expect(title.locator('.cp-char')).toHaveText(['赛', '博', '刹', '那']);
  await expect(english).toHaveText('CYBERMOT');
  await expect(page.getByText('THE MOMENT IS INFINITE.')).toBeVisible();
  const delays = await page.locator('#home .cp-char').evaluateAll(chars =>
    chars.map(char => Math.round(parseFloat(getComputedStyle(char).animationDelay) * 1000)));
  expect(delays).toEqual([60, 170, 280, 390, 520, 565, 610, 655, 700, 745, 790, 835]);
  await expect(title.locator('.cp-char').first()).toHaveCSS('animation-duration', '0.82s');
  const card = page.getByRole('link', { name: '赛博刹那的个人空间卡片' });
  await expect(card).toHaveAttribute('href', '/about');
  await expect(card.getByRole('img')).toHaveAttribute('src', '/images/avatar.jpg');
  await expect(card).toHaveCSS('animation-name', 'none');
  await expect(card).toContainText('THIS IS ME.');
  const transform = () => card.evaluate(el => getComputedStyle(el).transform);
  const initial = await transform();
  await page.mouse.move(1050, 310);
  await expect.poll(transform).not.toEqual(initial);
  await expect.poll(() => title.evaluate(el => el.style.getPropertyValue('--g-top'))).not.toBe('');
  await page.getByRole('button', { name: '关闭空间动效' }).click();
  await expect(title.locator('.cp-char').first()).toHaveCSS('animation-name', 'none');
  await expect.poll(transform).toEqual(initial);
  await card.click();
  await expect(page).toHaveURL(/\/about$/);
});

test.describe('touch controls', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('on mobile the portrait opens the profile and the compact music dock stays clear', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const card = page.getByRole('link', { name: '赛博刹那的个人空间卡片' });
    await expect(card).toBeInViewport({ ratio: .95 });
    await expect(page.locator('.hero-english .cp-char').last()).toHaveCSS('animation-name', 'none');
    await expect(page.locator('.hero-english .cp-char').last()).toHaveCSS('opacity', '1');
    const dock = page.getByRole('complementary', { name: '全站音乐播放器' });
    const player = (await dock.boundingBox())!;
    expect(player.width).toBeLessThanOrEqual(54);
    const avatar = (await card.getByRole('img').boundingBox())!;
    expect(avatar.y + avatar.height).toBeLessThan(player.y);
    const note = (await page.locator('.hero-art .floating-note').boundingBox())!;
    expect(note.x + note.width).toBeLessThan(player.x);
    await dock.getByRole('button', { name: '展开音乐歌单' }).tap();
    await expect(dock.getByRole('slider', { name: '音乐音量' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dock.getByRole('button', { name: '展开音乐歌单' })).toBeFocused();
    await card.tap();
    await expect(page).toHaveURL(/\/about$/);
  });
});

test('the exchange board preserves drafts, posts only the edited message, and remembers its nickname', async ({ page }) => {
  const messages: Record<string, unknown>[] = [];
  await page.route('**/api/comments*', route => {
    if (route.request().method() === 'POST') {
      const body = route.request().postDataJSON();
      messages.push(body);
      return route.fulfill({ json: { comment: { ...body, id: '1', createdAt: Date.now() } } });
    }
    const comments = messages.map((message, i) => ({ ...message, id: String(i + 1), createdAt: Date.now() }));
    return route.fulfill({ json: { comments, authorMode: false } });
  });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (value: string) => { document.documentElement.dataset.copied = value; } },
    });
  });
  await page.goto('/friends');
  await expect(page.getByRole('heading', { name: '朋友们的站点' })).toHaveCount(0);
  const collection = page.getByRole('region', { name: '灵感收藏' });
  await expect(collection.getByRole('link', { name: /YHMX/ })).toHaveAttribute('href', 'https://yhmx6.github.io/YHMX/');
  await expect(collection.getByRole('link', { name: /Emil/ })).toHaveAttribute('href', 'https://emilkowal.ski/');
  await page.getByRole('link', { name: '交换友链' }).click();
  await expect(page.locator('#exchange')).toBeInViewport();
  await page.getByRole('button', { name: '复制本站资料' }).click();
  const copied = await page.locator('html').getAttribute('data-copied');
  expect(copied).toBe(await page.locator('#exchange pre').textContent());
  expect(copied).toContain('https://cybermot.bomber.asia/images/avatar.jpg');
  const nickname = page.getByRole('textbox', { name: '你的昵称' });
  const body = page.getByRole('textbox', { name: '留言内容' });
  const submit = page.getByRole('button', { name: '发表留言' });
  await nickname.fill('试运行');
  await page.getByRole('button', { name: '填入申请模板' }).click();
  await expect(body).toBeFocused();
  await expect(body).toHaveValue('名称：\n链接：\n头像：\n简介：');
  await expect(submit).toBeDisabled();
  const text = '名称：测试站\n链接：https://example.org/\n头像：https://example.org/a.png\n简介：测试简介';
  await body.fill(text);
  await page.getByRole('button', { name: '继续编辑' }).click();
  await expect(body).toHaveValue(text);
  await submit.click();
  await expect(body).toHaveValue('');
  expect(messages).toEqual([{ name: '试运行', body: text, seed: expect.any(Number), page: '/friends' }]);
  await expect(page.getByRole('listitem').filter({ hasText: '测试简介' })).toHaveCount(1);
  await page.reload();
  await expect(nickname).toHaveValue('试运行');
});

test('homepage and exchange board fit phone, tablet and desktop widths', async ({ page }) => {
  for (const route of ['/', '/friends']) {
    await page.goto(route);
    await expect(page.locator('.anime-backdrop')).toHaveAttribute('data-animation', 'running');
    for (const [width, height] of [[320, 640], [390, 844], [768, 1024], [1280, 720], [1440, 900], [2560, 1320]]) {
      await page.setViewportSize({ width, height });
      const brandSize = await page.locator('.cm-header small').evaluate(el => parseFloat(getComputedStyle(el).fontSize));
      expect(brandSize).toBeLessThanOrEqual(12);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow, `${route} at ${width}px`).toBeLessThanOrEqual(0);
      if (route === '/') {
        for (const selector of ['#hero-title', '.cp-word', '.identity-card']) {
          const bounds = (await page.locator(selector).boundingBox())!;
          expect(bounds.x, selector).toBeGreaterThanOrEqual(0);
          expect(bounds.x + bounds.width, selector).toBeLessThanOrEqual(width);
        }
      }
    }
  }
});
