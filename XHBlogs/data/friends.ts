// 互链名单单独维护，灵感收藏不计入灵境的朋友数量。
export interface Friend { id: string; name: string; url: string; description: string; avatar: string; themeColor: string; }
export const friendsData: Friend[] = [];

export const inspirations = [
  {
    name: 'YHMX · 个人终端',
    url: 'https://yhmx6.github.io/YHMX/',
    cover: '/photos/daylight/7jx713.webp',
    description: '坐上海岸列车，在三维场景中翻看摄影与手记。',
  },
  {
    name: 'Emil Kowalski',
    url: 'https://emilkowal.ski/',
    cover: '/images/about-banner-poster.webp',
    description: '从一个按钮按下的手感，到整组界面如何登场。',
  },
];
