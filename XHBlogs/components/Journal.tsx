'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Layers3 } from 'lucide-react';
import { CoverFxLayer, coverFxFor } from './CoverFxLayer';
import { useSitePreferences } from './SitePreferencesProvider';
import type { PostSummary } from '../lib/posts';
import styles from './Journal.module.css';

function shift(rail: HTMLElement, direction: number, animate: boolean) {
  const card = rail.querySelector('article');
  if (!card) return;
  const width = card.offsetWidth + parseFloat(getComputedStyle(rail).columnGap);
  const end = rail.scrollWidth - rail.clientWidth;
  let target = rail.scrollLeft + width * direction;
  if (direction > 0 && rail.scrollLeft >= end - 2) target = 0;
  if (direction < 0 && rail.scrollLeft < 2) target = end;
  rail.scrollTo({ left: target, behavior: animate ? 'smooth' : 'instant' });
}

export default function Journal({ posts }: { posts: PostSummary[] }) {
  const [category, setCategory] = useState('全部');
  const railRef = useRef<HTMLDivElement>(null);
  const { motion } = useSitePreferences();
  const tags = ['全部', ...new Set(posts.flatMap(post => post.tags.filter(tag => tag !== '示例')))];
  const visible = category === '全部' ? posts : posts.filter(post => post.tags.includes(category));

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollLeft = 0;
    // Native scrolling handles touch, trackpads and keyboard focus. Only mouse needs drag.
    let drag: { id: number; start: number; offset: number } | null = null;
    let dragged = false;
    const down = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      dragged = false;
      drag = { id: event.pointerId, start: event.clientX, offset: rail.scrollLeft };
    };
    const move = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      const delta = event.clientX - drag.start;
      if (Math.abs(delta) < 6 && !dragged) return;
      if (!dragged) {
        dragged = true;
        rail.setPointerCapture(drag.id);
        rail.classList.add(styles.dragging);
      }
      rail.scrollLeft = drag.offset - delta;
    };
    const up = () => {
      drag = null;
      rail.classList.remove(styles.dragging);
    };
    const click = (event: MouseEvent) => {
      if (dragged && event.detail) { event.preventDefault(); event.stopPropagation(); }
      dragged = false;
    };
    rail.addEventListener('pointerdown', down);
    rail.addEventListener('pointermove', move);
    rail.addEventListener('click', click, true);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    window.addEventListener('blur', up);
    return () => {
      up();
      rail.removeEventListener('pointerdown', down);
      rail.removeEventListener('pointermove', move);
      rail.removeEventListener('click', click, true);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      window.removeEventListener('blur', up);
    };
  }, [category]);

  useEffect(() => {
    const rail = railRef.current;
    if (!motion || !rail || visible.length < 4 || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let timer = 0;
    const observer = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (!entry.isIntersecting) return;
      timer = window.setInterval(() => {
        if (document.hidden || rail.matches(':hover, :focus-within') || rail.closest('section')?.matches(':focus-within')) return;
        shift(rail, 1, true);
      }, 8000);
    }, { threshold: .25 });
    observer.observe(rail);
    return () => { observer.disconnect(); window.clearInterval(timer); };
  }, [motion, visible.length]);

  return (
    <section className={`journal-section cm-section ${styles.section}`} id="journal" aria-labelledby="journal-title">
      <div className="section-topline"><span>CHAPTER 02 / JOURNAL</span><span>WORDS ARE LITTLE WORLDS.</span></div>
      <div className="section-heading">
        <div><span className="section-kicker">留下一点，存在过的痕迹。</span>
          <h2 id="journal-title">文章与<span>项目</span><sup>({String(visible.length).padStart(2, '0')})</sup></h2>
        </div>
        <Link className="text-link" href="/blog">进入博客 <ArrowUpRight size={17} /></Link>
      </div>
      <div className="journal-toolbar">
        <div className="category-tabs" role="group" aria-label="按标签筛选文章">{tags.map(tag => (
          <button key={tag} aria-pressed={category === tag} className={category === tag ? 'selected' : ''} onClick={() => setCategory(tag)}>{tag}</button>
        ))}</div>
        <Link href="/timeline" className="archive-link">按时间归档 <Layers3 size={15} /></Link>
      </div>
      <div className={styles.rail} ref={railRef} role="region" aria-label="最新文章，可拖动或滑动浏览" tabIndex={0}
        onDragStart={event => event.preventDefault()}>
        {visible.map((post, index) => {
          const fx = coverFxFor(post);
          const url = `/posts/${post.slug}`;
          return (
            <article className={`journal-card sig-${fx}`} key={post.slug}>
              <Link className="post-cover" href={url} aria-label={`打开《${post.title}》`} tabIndex={-1}>
                <Image src={post.cover} alt="" width={560} height={320} />
                <CoverFxLayer variant={fx} />
                <span className="post-number">{String(index + 1).padStart(2, '0')}</span>
                <span className="post-open"><ArrowUpRight size={20} /></span>
              </Link>
              <div className="post-content">
                <div className="post-meta">
                  <span>{post.tags[0] || '随笔'}</span>
                  <time dateTime={post.date}>{post.date.slice(0, 10).replaceAll('-', '.')}</time>
                  {post.sample && <em>示例文章</em>}
                </div>
                <h3><Link href={url}><span className="title-text">{post.title}</span></Link></h3>
                <p>{post.description}</p>
                <div className="post-bottom">
                  <span>{post.readingMinutes} 分钟阅读</span>
                  <Link href={url} aria-label={'阅读' + post.title}>阅读全文 <ArrowRight size={14} /></Link>
                </div>
              </div>
            </article>
          );
        })}
        {!visible.length && <p className="empty-message">这个分类还没有文章，新的故事正在路上。</p>}
      </div>
      {visible.length > 1 && (
        <div className={styles.paging} data-count={visible.length}>
          <button aria-label="上一篇文章" onClick={event => shift(railRef.current!, -1, motion && !!event.detail)}><ArrowLeft size={18} /></button>
          <button aria-label="下一篇文章" onClick={event => shift(railRef.current!, 1, motion && !!event.detail)}><ArrowRight size={18} /></button>
        </div>
      )}
    </section>
  );
}
