'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, MailPlus } from 'lucide-react';
import { friendsData, inspirations, type Friend } from '../../data/friends';
import commentsConfig from '../../data/comments.json';
import CommentSection from '../../components/CommentSection';
import { siteConfig } from '../../siteConfig';
import styles from './friends.module.css';

function FriendLink({ friend }: { friend: Friend }) {
  const [broken, setBroken] = useState(false);
  return (
    <a href={friend.url} target="_blank" rel="noopener noreferrer" className={styles.friend}>
      <span style={{ backgroundColor: friend.themeColor }}>
        {friend.avatar && !broken
          ? <Image src={friend.avatar} alt="" width={56} height={56} unoptimized onError={() => setBroken(true)} />
          : friend.name.charAt(0)}
      </span>
      <div><h3>{friend.name}</h3><p>{friend.description}</p></div>
      <ArrowUpRight size={19} />
    </a>
  );
}

function Postcard() {
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle');
  const text = useRef<HTMLPreElement>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(siteConfig.friendLinkApplyFormat);
      setStatus('copied');
      timer.current = window.setTimeout(() => setStatus('idle'), 2400);
    } catch {
      if (text.current) {
        const range = document.createRange();
        range.selectNodeContents(text.current);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      setStatus('manual');
    }
  }

  return (
    <article className={styles.card} aria-labelledby="contact-card">
      <div className={styles.cardTop}>
        <div><span>FROM · CYBERMOT</span><h3 id="contact-card">本站名片</h3></div>
        <div className={styles.stamp}>
          <Image src={siteConfig.avatarUrl} alt="" width={58} height={58} />
          <svg viewBox="0 0 76 36" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            {[0, 9, 18].map(y => <path key={y} transform={`translate(0 ${y})`} d="M0 11Q9 4 18 10T37 10T56 10T75 10" />)}
          </svg>
        </div>
      </div>
      <pre ref={text}>{siteConfig.friendLinkApplyFormat}</pre>
      <button onClick={copy} aria-label="复制本站资料">
        {status === 'copied' ? <Check size={16} /> : <Copy size={16} />}
        {status === 'copied' ? '已复制' : '复制本站资料'}
      </button>
      <span role="status">{status === 'manual' ? '请手动复制选中的资料。' : status === 'copied' ? '本站资料已复制。' : ''}</span>
    </article>
  );
}

export default function FriendsBoard() {
  return (
    <main className={styles.board}>
      <header className={styles.intro}>
        <div>
          <div className={styles.kicker}>FRIENDS <i /><span lang="ja">リンク集</span></div>
          <h1>友链</h1>
          <p>{friendsData.length ? '沿着这些链接，去朋友的站点走走。' : '这里收藏了我喜欢的网站，也欢迎来交换友链。'}</p>
        </div>
        <a className={styles.exchange} href="#exchange"><MailPlus size={17} strokeWidth={1.5} />交换友链</a>
      </header>

      {friendsData.length > 0 && <section aria-labelledby="friends-list">
        <h2 id="friends-list">朋友们的站点</h2>
        <div className={styles.friends}>{friendsData.map(friend => <FriendLink key={friend.id} friend={friend} />)}</div>
      </section>}

      <section aria-labelledby="inspiration">
        <h2 id="inspiration">灵感收藏</h2>
        <div className={styles.collection}>
          {inspirations.map(item => (
            <a key={item.url} href={item.url} target="_blank" rel="noopener noreferrer" className={styles.bookmark}>
              <Image src={item.cover} alt="" width={720} height={300} loading="eager" />
              <div>
                <h3>{item.name}<ArrowUpRight size={20} /></h3>
                <p>{item.description}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section id="exchange" aria-labelledby="exchange-title">
        <h2 id="exchange-title">交换友链</h2>
        <p>{commentsConfig.enabled
          ? '留下站名、网址、头像和一句简介，我会去拜访。留言公开可见，请别写私人联系方式。'
          : '留言板暂时关闭，仍可复制本站资料。'}</p>
        <div className={styles.exchangeGrid}>
          <Postcard />
          {commentsConfig.enabled && <div id="comments-container" className={styles.comments}>
            <CommentSection pageId="/friends" compact template={'名称：\n链接：\n头像：\n简介：'} />
          </div>}
        </div>
      </section>
    </main>
  );
}
