'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  Archive, ChevronDown, Disc3, Feather, Menu, MessagesSquare, Moon, Newspaper,
  NotebookPen, Orbit, Search, Settings, Sun, X,
} from 'lucide-react';
import { useTheme } from './ThemeProvider';
import { siteConfig } from '../siteConfig';
import styles from './Navbar.module.css';

const primary = [
  ['首页', '/'], ['文章', '/blog'], ['项目', '/projects'], ['工具', '/toolbox'],
  ['照片墙', '/photowall'], ['友链', '/friends'], ['关于', '/about'],
] as const;
const more = [
  ['新闻', '/news', Newspaper], ['归档', '/timeline', Archive],
  ['音乐', '/music', Disc3], ['说说', '/moments', Feather],
  ['杂谈', '/chatter', MessagesSquare], ['灵境', '/tree', Orbit],
  ['草稿箱', '/drafts', NotebookPen], ['设置', '/settings', Settings],
] as const;

export default function Navbar() {
  const pathname = usePathname();
  const { isDark, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  const extra = useRef<HTMLDetailsElement>(null);
  const current = (href: string) => pathname === href ||
    (href === '/blog' && pathname.startsWith('/posts/')) ||
    (href === '/drafts' && pathname === '/editor') ||
    (href === '/chatter' && pathname.startsWith('/chatter/')) ||
    (href === '/toolbox' && pathname.startsWith('/toolbox/'));

  function close() {
    setOpen(false);
    if (extra.current) extra.current.open = false;
  }
  useEffect(() => {
    const outside = (event: Event) => {
      if (!(event.target instanceof Node)) return;
      if (!header.current?.contains(event.target)) close();
      else if (extra.current && !extra.current.contains(event.target)) extra.current.open = false;
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (extra.current?.open) extra.current.querySelector('summary')?.focus();
      else if (open) menu.current?.focus();
      close();
    };
    const breakpoint = matchMedia('(max-width: 960px)');
    breakpoint.addEventListener('change', close);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    return () => {
      breakpoint.removeEventListener('change', close);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  return (
    <header className={`cm-header ${styles.header}`} ref={header}>
      <div className={styles.bar}>
        <Link className={styles.brand} href="/" aria-label="CyberMot 赛博刹那 首页" onClick={close}>
          <span className="cm-mark" aria-hidden="true"><i /></span>
          <span>{siteConfig.englishName}<small lang="ja">刹那の記録</small></span>
        </Link>
        <div className={styles.tools}>
          <Link href="/search" aria-label="搜索文章（Ctrl K）" title="搜索文章 · Ctrl K" onClick={close}><Search /></Link>
          <button onClick={toggleTheme} aria-label={isDark ? '切换浅色主题' : '切换深色主题'}>{isDark ? <Sun /> : <Moon />}</button>
          <button className={styles.trigger} ref={menu} onClick={() => setOpen(value => !value)}
            aria-expanded={open} aria-controls="site-navigation" aria-label={open ? '关闭导航菜单' : '打开导航菜单'}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
        <nav id="site-navigation" className={styles.links} data-open={open} aria-label="主导航">
          {primary.map(([name, href]) => (
            <Link key={href} href={href} onClick={close} aria-current={current(href) ? 'page' : undefined}>{name}</Link>
          ))}
          <details ref={extra} className={styles.more}>
            <summary data-active={more.some(([, href]) => current(href))}>更多 <ChevronDown size={15} /></summary>
            <div className={styles.popup}>
              {more.map(([name, href, Icon]) => (
                <Link key={href} href={href} onClick={close} aria-current={current(href) ? 'page' : undefined}>
                  <Icon size={17} />{name}
                </Link>
              ))}
            </div>
          </details>
          {more.map(([name, href]) => (
            <Link key={href} className={styles.mobile} href={href} onClick={close} aria-current={current(href) ? 'page' : undefined}>{name}</Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
