import { test, expect } from './fixtures';
import fs from 'node:fs/promises';
test('fixed anime illustration, effect switch, chapter, paging and single-post filter', async ({ page }) => {
  await page.goto('/');
  const backdrop = page.locator('.anime-backdrop');
  await expect(backdrop).toHaveAttribute('data-animation', 'running');
  const canvas = page.locator('canvas.anime-atmosphere');
  await expect.poll(async () => Number(await canvas.getAttribute('data-frame'))).toBeGreaterThan(1);
  const artwork = page.locator('.anime-still-image').first();
  expect(await artwork.evaluate(node => {
    const transform = getComputedStyle(node).transform;
    return transform === 'none' || new DOMMatrix(transform).isIdentity;
  })).toBe(true);
  const before = await artwork.boundingBox();
  await page.mouse.move(100, 100);
  expect(await artwork.boundingBox()).toEqual(before);
  await expect(page.locator('video.anime-background-video')).toHaveCount(0);
  await page.getByRole('button', { name: '关闭空间动效' }).click();
  await expect(backdrop).toHaveAttribute('data-animation', 'paused');
  await page.getByRole('button', { name: '开始探索' }).click();
  await expect(page.locator('#journal')).toBeInViewport();
  const rail = page.getByRole('region', { name: /最新文章/ });
  await page.getByRole('button', { name: '下一篇文章' }).click();
  await expect.poll(() => rail.evaluate(e => e.scrollLeft)).toBeGreaterThan(100);
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.getByRole('button', { name: '开源', exact: true }).click();
  await expect(page.locator('.journal-card')).toHaveCount(1);
  await expect(page.locator('.journal-card')).toBeVisible();
  await page.locator('.post-content h3 a').click();
  await expect(page).toHaveURL(/\/posts\/ze-practice/);
});

test('primary and secondary navigation, pages, errors and public feeds', async ({ page, request }) => {
  test.setTimeout(150_000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  const links = [
    ['首页', '/'], ['文章', '/blog'], ['项目', '/projects'], ['工具', '/toolbox'],
    ['归档', '/timeline'], ['照片墙', '/photowall'], ['音乐', '/music'], ['说说', '/moments'],
    ['杂谈', '/chatter'], ['灵境', '/tree'], ['草稿箱', '/drafts'], ['友链', '/friends'],
    ['关于', '/about'], ['设置', '/settings'], ['新闻', '/news'],
  ];
  const nav = page.getByRole('navigation', { name: '主导航' });
  await nav.getByText('更多', { exact: true }).click();
  for (const [name, href] of links) {
    await expect(nav.getByRole('link', { name, exact: true })).toHaveAttribute('href', href);
  }
  await page.keyboard.press('Escape');
  await expect(nav.getByRole('link', { name: '新闻' })).toBeHidden();
  for (const [, href] of links) {
    expect((await page.goto(href, { waitUntil: 'domcontentloaded' }))?.status(), href).toBe(200);
    await expect(page.locator('.cm-header')).toBeVisible();
    await expect(page.locator('[data-music-status]')).not.toHaveAttribute('data-music-status', 'loading');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), href).toBe(true);
    expect((await page.title()).match(/CyberMot/g)?.length, href).toBe(1);
  }
  expect(errors).toEqual([]);
  expect((await request.get('/posts/does-not-exist')).status()).toBe(404);
  expect((await request.get('/sitemap.xml')).status()).toBe(200);
  expect(await (await request.get('/feed.xml')).text()).toContain('https://cybermot.bomber.asia/');
});
test('draft writing persists, previews safely, exports and imports',async({page})=>{await page.goto('/drafts');await page.getByRole('button',{name:'新建草稿',exact:true}).click();await page.getByRole('textbox',{name:'草稿标题'}).fill('草稿验收');await page.getByRole('textbox',{name:'草稿标签'}).fill('随笔, 测试');await page.getByRole('textbox',{name:'Markdown 正文'}).fill('## 测试标题\n\n**已保存**\n\n<script>window.draftUnsafe=true</script>');await page.getByRole('button',{name:'保存草稿',exact:true}).click();await expect(page.locator('.draft-preview h2')).toHaveText('测试标题');expect(await page.evaluate(()=>(window as unknown as {draftUnsafe?:boolean}).draftUnsafe)).toBeUndefined();await page.reload();await expect(page.getByRole('textbox',{name:'草稿标题'})).toHaveValue('草稿验收');await expect(page.getByRole('textbox',{name:'Markdown 正文'})).toHaveValue(/已保存/);const event=page.waitForEvent('download');await page.getByRole('button',{name:'导出 Markdown',exact:true}).click();const download=await event;const file=await download.path();const content=await fs.readFile(file!,'utf8');expect(content).toContain('draft: true');expect(content).toContain('title: "草稿验收"');await page.getByLabel('导入草稿文件').setInputFiles({name:'import.md',mimeType:'text/markdown',buffer:Buffer.from('---\ntitle: "导入成功"\ntags: ["导入"]\n---\n\n## 导入正文')});await expect(page.getByRole('textbox',{name:'草稿标题'})).toHaveValue('导入成功');await expect(page.getByRole('textbox',{name:'草稿标签'})).toHaveValue('导入');await page.getByRole('button',{name:'删除当前草稿'}).click();await page.getByRole('button',{name:'确认删除',exact:true}).click();await expect(page.getByRole('textbox',{name:'草稿标题'})).toHaveValue('草稿验收');});
test('settings persist theme, scene, motion and autoplay',async({page})=>{await page.goto('/settings');await page.getByRole('button',{name:'深色',exact:true}).click();await page.getByRole('button',{name:'星夜',exact:true}).click();await page.getByRole('switch',{name:'动态特效',exact:true}).click();await page.getByRole('switch',{name:'进入网站自动播放'}).click();await page.reload();await expect(page.locator('html')).toHaveClass(/dark/);await expect(page.locator('.anime-backdrop')).toHaveAttribute('data-scene','night');await expect(page.getByRole('switch',{name:'动态特效',exact:true})).toHaveAttribute('aria-checked','false');await expect(page.getByRole('switch',{name:'进入网站自动播放'})).toHaveAttribute('aria-checked','false');});
test('search finds articles and handles empty results', async ({ page }) => {
  await page.goto('/search');
  const input = page.getByRole('textbox', { name: '搜索文章、内容或标签' });
  const results = page.locator('.search-result');
  await expect(results.first()).toBeVisible();
  const count = await results.count();
  await input.fill('Blender');
  await expect(results.filter({ hasText: 'Blender' }).first()).toBeVisible();
  await input.fill('no-such-article-xyz');
  await expect(results).toHaveCount(0);
  await page.getByRole('button', { name: '清空搜索' }).click();
  await expect(results).toHaveCount(count);
});
test('mobile navigation, layouts and reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('button', { name: '系统已限制空间动效' })).toBeDisabled();
  await expect(page.locator('.anime-backdrop')).toHaveAttribute('data-animation', 'paused');
  await expect(page.locator('video')).toHaveCount(0);
  await page.getByRole('button', { name: '打开导航菜单' }).click();
  const menu = page.getByRole('navigation', { name: '主导航' });
  await expect(menu.getByRole('link')).toHaveCount(15);
  await menu.getByRole('link', { name: '草稿箱', exact: true }).click();
  await expect(page).toHaveURL(/\/drafts/);
  await page.getByRole('button', { name: '新建草稿', exact: true }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.goto('/settings');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test('global audio is mounted without opening a panel and survives client navigation',async({page})=>{await page.goto('/');const audio=page.locator('audio');await expect(audio).toHaveCount(1);await page.evaluate(()=>{(document.querySelector('audio') as HTMLAudioElement & {testIdentity?:string}).testIdentity='same-player';});await page.getByRole('navigation',{name:'主导航'}).getByRole('link',{name:'关于',exact:true}).click();await expect(page).toHaveURL(/\/about/);expect(await page.locator('audio').evaluate(e=>(e as HTMLAudioElement & {testIdentity?:string}).testIdentity)).toBe('same-player');await expect(page.locator('iframe[src*="music.163.com/outchain"]')).toHaveCount(0);});

