'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowUpRight, Pause, Play, Sparkles } from 'lucide-react';
import { siteConfig } from '../siteConfig';
import { useSitePreferences } from './SitePreferencesProvider';
import './home-hero.css';

function IntroNames() {
  const english = siteConfig.englishName.toUpperCase();
  const letters = (word: string) => Array.from(word, (letter, index) => (
    <span className="cp-char" key={index}>{letter}</span>
  ));
  return (
    <>
      <h1 id="hero-title" aria-label={siteConfig.authorName} data-text={siteConfig.authorName} data-glitch>
        {letters(siteConfig.authorName)}<i aria-hidden="true">✦</i>
      </h1>
      <div className="hero-english" lang="en">
        <span className="cp-word" data-text={english} data-glitch>{letters(english)}</span>
        <span className="hero-english-note">THE MOMENT IS INFINITE.</span>
      </div>
    </>
  );
}

function IdentityCard() {
  return (
    <div className="hero-art">
      <div className="orbit-system" aria-hidden="true">
        <div className="orbit-ring ring-one" /><div className="orbit-ring ring-two" /><div className="orbit-ring ring-three" />
        <span className="orbit-cross cross-one">+</span><span className="orbit-cross cross-two">+</span>
        <span className="orbit-label">KEEP EXPLORING<br />STAY CURIOUS.</span>
      </div>
      <div className="floating-shard shard-one" aria-hidden="true" />
      <div className="floating-shard shard-two" aria-hidden="true" />
      <Link href="/about" className="identity-card" aria-label="赛博刹那的个人空间卡片">
        <div className="identity-card-top"><span>PERSONAL FILE</span><span>NO. 001 ↗</span></div>
        <div className="identity-image">
          <Image src={siteConfig.avatarUrl} alt="赛博刹那的蓝发动漫头像" width={1080} height={1080} loading="eager" fetchPriority="high" />
          <span className="identity-sticker">THIS IS ME.</span>
        </div>
        <div className="identity-bottom">
          <div>
            <span>独立于世界，也连接着世界。</span>
            <h2>{siteConfig.englishName}<small>{siteConfig.authorName}</small></h2>
          </div>
          <ArrowUpRight size={25} />
        </div>
        <div className="identity-card-bottom">
          <span>CREATOR / DREAMER</span><span className="barcode" aria-hidden="true">▌▎▎▌▌▎▌▎▎▌▌</span>
        </div>
      </Link>
      <div className="floating-note"><span className="live-dot" /> 捕获一段灵感 <Sparkles size={13} /></div>
    </div>
  );
}

// The original title settles at 1.7s. Only start the intermittent signal after that.
function connectSignal(section: HTMLElement) {
  const targets = section.querySelectorAll<HTMLElement>('[data-glitch]');
  const timers = new Set<number>();
  function delay(action: () => void, ms: number) {
    const timer = window.setTimeout(() => { timers.delete(timer); action(); }, ms);
    timers.add(timer);
  }
  function show(on: boolean) {
    targets.forEach(target => target.classList.toggle('is-glitching', on));
  }
  function flick() {
    targets.forEach(target => {
      for (const channel of ['g', 'g2']) {
        const top = 4 + Math.random() * 68;
        target.style.setProperty(`--${channel}-top`, `${top.toFixed(1)}%`);
        target.style.setProperty(`--${channel}-bottom`, `${(95 - top - Math.random() * 13).toFixed(1)}%`);
        target.style.setProperty(`--${channel}-x`, `${(Math.random() * 22 - 11).toFixed(1)}px`);
      }
    });
    show(true);
    delay(() => {
      show(false);
      if (Math.random() > .55) delay(() => { show(true); delay(() => show(false), 60); }, 70);
    }, 80 + Math.random() * 70);
    delay(flick, 480 + Math.random() * 620);
  }
  let visible = false;
  function stop() {
    timers.forEach(timer => window.clearTimeout(timer));
    timers.clear();
    show(false);
  }
  function sync() {
    stop();
    section.toggleAttribute('data-at-rest', !visible || document.hidden);
    if (visible && !document.hidden) delay(flick, 1900);
  }
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
  observer.observe(section);
  document.addEventListener('visibilitychange', sync);
  return () => {
    observer.disconnect();
    document.removeEventListener('visibilitychange', sync);
    stop();
  };
}

function visitJournal() {
  document.getElementById('journal')?.scrollIntoView({ block: 'start' });
}

export default function HomeHero() {
  const { motion, setMotion, scene, setScene, limited } = useSitePreferences();
  const hero = useRef<HTMLElement>(null);
  useEffect(() => {
    const section = hero.current;
    if (!section || !motion) return;
    const disconnect = connectSignal(section);
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    let frame = 0;
    function reset() {
      cancelAnimationFrame(frame);
      for (const property of ['--mx', '--my', '--spot-x', '--spot-y']) section?.style.removeProperty(property);
    }
    const move = (event: PointerEvent) => {
      if (!fine.matches || event.pointerType === 'touch') return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = section.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        section.style.setProperty('--mx', (x * 2 - 1).toFixed(3));
        section.style.setProperty('--my', (y * 2 - 1).toFixed(3));
        section.style.setProperty('--spot-x', `${100 * x}%`);
        section.style.setProperty('--spot-y', `${100 * y}%`);
      });
    };
    section.addEventListener('pointermove', move, { passive: true });
    section.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);
    return () => {
      disconnect();
      section.removeEventListener('pointermove', move);
      section.removeEventListener('pointerleave', reset);
      window.removeEventListener('blur', reset);
      reset();
    };
  }, [motion]);

  return (
    <section className="hero-scene" id="home" aria-labelledby="hero-title" ref={hero}>
      <div className="scene-coordinate" aria-hidden="true"><span>CM / PERSONAL UNIVERSE</span><span>EST. 2026 — ∞</span></div>
      <div className="hero-spotlight" aria-hidden="true" />
      <div className="hero-inner">
        <div className="hero-copy">
          <div className="hero-eyebrow"><span className="live-dot" /> HELLO, WORLD. <span className="eyebrow-line" /> 很高兴在这里遇见你</div>
          <IntroNames />
          <p className="hero-description">
            一位酷爱逆向解包游戏资源的动画人，<br className="desktop-break" />
            也是<span className="specialty">CS2zeMapper</span>，擅长制作皮肤模型等，<span className="closing-phrase">爱好二次元。</span>
          </p>
          <div className="hero-actions">
            <button className="primary-action" onClick={visitJournal}>开始探索 <ArrowDown size={17} /></button>
            <Link className="secondary-action" href="/about">关于我 <ArrowUpRight size={17} /></Link>
          </div>
          <div className="hero-signature"><span>创作</span><i /><span>记录</span><i /><span>一点点天马行空</span></div>
        </div>
        <IdentityCard />
      </div>
      <div className="hero-bottom">
        <button className="scroll-cue" onClick={visitJournal} aria-label="向下探索">
          <span className="mouse-outline"><i /></span><span>向下滚动<small>THERE IS MORE BELOW</small></span>
        </button>
        <div className="scene-switch" role="group" aria-label="切换背景场景">
          <span>SCENE</span>
          <button onClick={() => setScene(0)} aria-pressed={scene === 0}><small aria-hidden="true">01</small>浮光</button>
          <i />
          <button onClick={() => setScene(1)} aria-pressed={scene === 1}><small aria-hidden="true">02</small>星夜</button>
        </div>
        <button className="motion-toggle" disabled={limited} onClick={() => setMotion(!motion)}
          aria-label={limited ? '系统已限制空间动效' : motion ? '关闭空间动效' : '开启空间动效'} aria-pressed={motion}>
          {motion ? <Pause size={12} /> : <Play size={12} />}空间动效 {motion ? 'ON' : 'OFF'}
        </button>
      </div>
    </section>
  );
}
