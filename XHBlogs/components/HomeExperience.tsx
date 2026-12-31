'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import {
  ArrowUpRight, ChevronRight, Compass, Headphones, MoveUpRight, Orbit, Play, Rss,
} from 'lucide-react';
import Navbar from './Navbar';
import BilibiliSection from './BilibiliSection';
import SteamSection from './SteamSection';
import Journal from './Journal';
import HomeHero from './HomeHero';
import { openMusicPlayer } from './NeteasePlayer';
import { siteConfig } from '../siteConfig';
import bilibili from '../data/bilibili.json';
import steam from '../data/steam.json';
import type { PostSummary } from '../lib/posts';
import styles from './HomeExperience.module.css';

const chapters = [
  ['home', '序章'], ['journal', '记录'], ['universe', '回响'],
  ...(bilibili.url ? [['bilibili', '频道']] : []), ...(steam.url ? [['steam', '游戏']] : []),
];
const destinations = [
  { title: '灵感工坊', subtitle: '作品集', href: '/projects', art: '/photos/glow/vp23lp.webp' },
  { title: '瞬间收藏', subtitle: '日々の記録', href: '/moments', art: '/photos/glow/rqe67w.webp' },
  { title: '光影相册', subtitle: '風景写真', href: '/photowall', art: '/photos/daylight/mlo5d8.webp' },
  { title: '灵境漫游', subtitle: '星の旅', href: '/tree', art: '/photos/night/qrpxzd.webp' },
];

function visit(id: string) {
  document.getElementById(id)?.scrollIntoView({ block: 'start' });
}

function ChapterNav() {
  const [active, setActive] = useState('home');
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      const inside = entries.find(entry => entry.isIntersecting);
      if (inside) setActive(inside.target.id);
    }, { rootMargin: '-30% 0px -60% 0px' });
    for (const [id] of chapters) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);
  return (
    <nav className={styles.chapters} aria-label="页面章节">
      {chapters.map(([id, name], i) => (
        <button key={id} onClick={() => visit(id)} aria-label={`跳转到${name}`} title={name}
          aria-current={active === id ? 'location' : undefined}>
          <span>0{i + 1}</span><i /><b>{name}</b>
        </button>
      ))}
    </nav>
  );
}

function SocialLinks() {
  return (
    <div className={styles.socials}>
      <a href={siteConfig.social.github} target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 .8a11.5 11.5 0 0 0-3.64 22.4c.57.1.78-.25.78-.55v-2.16c-3.2.69-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.09 1.76 1.2 1.76 1.2 1.02 1.76 2.68 1.25 3.34.96.1-.75.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.16 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .3.2.65.79.55A11.5 11.5 0 0 0 12 .8Z" />
        </svg>GitHub
      </a>
      {bilibili.url && <a href={bilibili.url} target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" fill="none" aria-hidden="true">
          <rect x="1.8" y="6.8" width="20.4" height="14.4" rx="4" /><path d="m6 2 4 4m8-4-4 4m-6 6v3m8-3v3" />
        </svg>哔哩哔哩
      </a>}
      {steam.url && <a href={steam.url} target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M.4 10.7a11.7 11.7 0 1 1 .1 3.2l4.7 2a3.3 3.3 0 0 0 6.4-.2l4.3-3.1a4.5 4.5 0 1 0-4.6-4.5l-3 4.4a3 3 0 0 0-1.9.6Z" />
          <circle cx="15.9" cy="8.1" r="3.2"/><circle cx="15.9" cy="8.1" r="2.2" fill="var(--cm-panel)" />
          <path d="M6.4 16.3a2.3 2.3 0 1 0 1.3-3l1.5.6a1.7 1.7 0 1 1-1.3 3.1Z" />
        </svg>Steam
      </a>}
    </div>
  );
}

function Universe() {
  return (
    <section className="universe-section cm-section" id="universe" aria-labelledby="universe-title">
      <div className="section-topline"><span>CHAPTER 03 / UNIVERSE</span><span>MORE THAN JUST WORDS.</span></div>
      <div className="section-heading">
        <div><span className="section-kicker">在这里，还可以找到…</span><h2 id="universe-title">我的小小<span>宇宙</span><Orbit size={36} /></h2></div>
        <span className="universe-note">自由生长，持续更新。</span>
      </div>
      <div className="universe-grid">
        <div className="destination-grid">{destinations.map((item, index) => (
          <Link key={item.href} className="destination-card" href={item.href}>
            <Image src={item.art} alt="" width={480} height={320} />
            <span aria-hidden="true">0{index + 1} <i /> <span lang="ja">{item.subtitle}</span></span>
            <h3>{item.title}<ArrowUpRight size={18} /></h3>
          </Link>
        ))}</div>
        <button className="music-feature" onClick={openMusicPlayer}>
          <div className="music-feature-top"><Headphones size={18} /><span>SOUNDTRACK OF MY LIFE</span><ArrowUpRight size={20} /></div>
          <div className="vinyl"><div><Image src={siteConfig.avatarUrl} alt="" width={200} height={200} loading="eager" /><i /></div></div>
          <div className="music-feature-text"><span>网易云音乐 / MY PLAYLIST</span><h3>听见，<br />另一个世界。</h3>
            <p>给生活一点背景音乐。</p><span className="listen-button"><Play size={13} fill="currentColor" /> 打开我的歌单</span>
          </div>
        </button>
      </div>
      <div className="connection-strip">
        <div><Compass size={23} strokeWidth={1.3} /><p>相遇本身，就是一件很浪漫的事。<span>让我们在互联网的某个角落，交换彼此的宇宙。</span></p></div>
        <Link href="/friends">友链与灵感收藏 <ArrowUpRight size={18} /></Link>
      </div>
      <div className="more-links"><Link href="/chatter">碎碎念 <ChevronRight size={13} /></Link><Link href="/timeline">时间轴 <ChevronRight size={13} /></Link><Link href="/music">音乐馆 <ChevronRight size={13} /></Link><a href="/feed.xml">RSS 订阅 <Rss size={13} /></a></div>
    </section>
  );
}

export default function HomeExperience({ posts }: { posts: PostSummary[] }) {
  return (
    <div className={`cm-experience ${styles.home}`}>
      <Navbar />
      <ChapterNav />
      <main>
        <HomeHero />
        <Journal posts={posts} />
        <Universe />
        <BilibiliSection />
        <SteamSection />
      </main>
      <footer className="cm-footer">
        <div className="footer-brand"><span className="cm-mark" aria-hidden="true"><i /></span><b>CyberMot<span>记录刹那，连接无限。</span></b></div>
        <div><span>© 2026 CyberMot · 赛博刹那</span><span>基于 <a href="https://github.com/heiehiehi/XinghuisamaBlogs" target="_blank" rel="noopener noreferrer">XHBlogs</a> · CC BY-NC 4.0</span></div>
        <SocialLinks />
        <button onClick={() => visit('home')}>BACK TO TOP <MoveUpRight size={15} /></button>
      </footer>
    </div>
  );
}
