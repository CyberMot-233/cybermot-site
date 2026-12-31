'use client';
import Link from 'next/link';
import {useState} from 'react';
import {Sun,Moon,Sparkles,MoonStar,Wind,SlidersHorizontal,PenLine,ArrowUpRight,Check,Rss,Monitor,Volume2} from 'lucide-react';
import Navbar from './Navbar';
import {useTheme} from './ThemeProvider';
import {useSitePreferences} from './SitePreferencesProvider';
import {useMusic} from './MusicProvider';
import {siteConfig} from '../siteConfig';
export default function SettingsExperience(){
 const {isDark,toggleTheme}=useTheme(),{scene,setScene,motion,setMotion,limited,backgroundMode,setBackgroundMode,ready}=useSitePreferences(),music=useMusic();
 const[feedCopied,setFeedCopied]=useState(false);
 function legacyCopy(text:string){try{const el=document.createElement('textarea');el.value=text;el.style.position='fixed';el.style.opacity='0';el.style.pointerEvents='none';document.body.appendChild(el);el.select();const ok=document.execCommand('copy');document.body.removeChild(el);return ok;}catch{return false;}}
 async function copyFeed(){const url=new URL('/feed.xml',siteConfig.siteUrl).href;let ok=false;try{await navigator.clipboard.writeText(url);ok=true;}catch{ok=legacyCopy(url);}setFeedCopied(ok);if(ok){window.setTimeout(()=>setFeedCopied(false),2400);}}
 return <><Navbar/><main className="workspace-page settings-page"><div className="workspace-heading"><span className="workspace-kicker">MAKE YOURSELF AT HOME</span><h1>设置<span>把这里，调成喜欢的样子。</span></h1><p>你的偏好会保存在当前浏览器，切换页面后仍然生效。</p></div><div className="settings-grid">
 <section className="workspace-panel" aria-labelledby="appearance-title"><div className="panel-heading"><SlidersHorizontal size={22}/><h2 id="appearance-title">外观与氛围</h2><span>01</span></div><div className="settings-field"><h3>主题</h3><div className="settings-options"><button className="preference-button" aria-pressed={!isDark} onClick={()=>isDark&&toggleTheme()}><Sun size={17}/>浅色</button><button className="preference-button" aria-pressed={isDark} onClick={()=>!isDark&&toggleTheme()}><Moon size={17}/>深色</button></div></div>
 <div className="settings-field"><h3>动漫场景</h3><div className="settings-options"><button className="preference-button scene-preference" aria-pressed={scene===0} onClick={()=>setScene(0)}><img src={siteConfig.videoPosterUrl} alt=""/><span><Sparkles size={15}/>浮光</span></button><button className="preference-button scene-preference" aria-pressed={scene===1} onClick={()=>setScene(1)}><img src={siteConfig.alternateBackgroundImage} alt=""/><span><MoonStar size={15}/>星夜</span></button></div></div>
 <div className="settings-field settings-switch-row"><div><h3>动态特效</h3><p>名字逐字出场、头像卡片视差、花瓣与星屑，以及文章自动轮播。</p></div><button className={'preference-switch '+(motion?'is-on':'')} role="switch" aria-label="动态特效" aria-checked={motion} disabled={limited} onClick={()=>setMotion(!motion)}><i/></button></div>{limited&&<p className="settings-note">系统已启用减少动态效果或节省流量，特效保持静止。</p>}
 <div className="settings-field"><h3>背景模式</h3><div className="settings-options"><button className="preference-button" aria-pressed={backgroundMode==='effects'} onClick={()=>setBackgroundMode('effects')}><Wind size={17}/>动漫特效</button><button className="preference-button" disabled={!siteConfig.enableBackgroundVideo||!siteConfig.backgroundVideoUrl} aria-pressed={backgroundMode==='video'} onClick={()=>setBackgroundMode('video')}><Monitor size={17}/>循环视频</button></div>{!siteConfig.enableBackgroundVideo&&<p className="settings-note">站长配置自己的动画视频后，可以在这里切换。</p>}</div></section>
 <section className="workspace-panel" aria-labelledby="music-settings-title" data-music-preference>
   <div className="panel-heading"><Volume2 size={22}/><h2 id="music-settings-title">听见此刻</h2><span>02</span></div>
   <div className="settings-field settings-switch-row">
     <div><h3>进入网站自动播放</h3><p>让音乐从打开网站的那一刻开始。</p></div>
     <button className={'preference-switch '+(music.autoplay?'is-on':'')} role="switch" aria-label="进入网站自动播放"
       disabled={!ready} aria-checked={music.autoplay} onClick={()=>music.setAutoplay(!music.autoplay)}><i/></button>
   </div>
   <p className="settings-note">如果浏览器拦截有声播放，会在你首次点击或按键后继续尝试。主动暂停后不会自动恢复。</p>
   <div className="settings-field">
     <label htmlFor="settings-volume">音量 · {Math.round(music.volume*100)}%</label>
     <input id="settings-volume" className="settings-volume" aria-label="音乐音量" type="range" min="0" max="1" step="0.01"
       disabled={!ready} value={music.volume} onChange={e=>music.setVolume(Number(e.target.value))}/>
   </div>
   <button className="preference-button" disabled={!ready} onClick={music.status === 'error' ? music.retry : music.togglePlay}>
     {music.isPlaying?'暂停音乐':music.status === 'error' ? '重新连接' : '播放音乐'}
   </button>
   <Link className="workspace-text-link" href="/music">进入音乐馆<ArrowUpRight size={16}/></Link>
 </section>
 <section className="workspace-panel writing-settings" aria-labelledby="writing-settings-title">
   <div className="panel-heading"><PenLine size={22}/><h2 id="writing-settings-title">创作与内容</h2><span>03</span></div>
   <div className="settings-writing-links">
     <Link href="/drafts"><strong>草稿箱</strong><span>写作、预览、自动保存与 Markdown 导出</span><ArrowUpRight size={20}/></Link>
     <button type="button" onClick={copyFeed} title="复制订阅地址"><strong>RSS 订阅</strong><span>{feedCopied ? '订阅地址已复制，粘贴到阅读器即可' : '复制订阅地址，粘贴到任意 RSS 阅读器'}</span>{feedCopied ? <Check size={20}/> : <Rss size={20}/>}</button>
   </div>
   <p className="settings-note">草稿只保存在当前浏览器，不会公开发布。清理浏览器数据前，请先导出 Markdown 备份。</p>
 </section></div></main></>;
}

