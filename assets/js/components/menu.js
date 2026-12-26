import { mountNavMenu } from './nav-menu.js';

const SECTIONS = [
  ['Play', [
    { id: 'home', icon: 'games', label: 'Games', hint: 'Every game in the Arcade', path: '' },
    { id: 'guides', icon: 'guide', label: 'How to play', hint: 'Rules, controls and tips', path: 'guides/' }
  ]],
  ['You', [
    { id: 'profile', icon: 'profile', label: 'Profile', hint: 'Name, photo and privacy', path: 'profile/' },
    { id: 'settings', icon: 'settings', label: 'Settings', hint: 'Blur effects and game settings', path: 'settings/' }
  ]],
  ['About', [
    { icon: 'news', label: 'What\u2019s new', hint: 'Arcade releases', href: 'https://github.com/gabriellongshaw/Arcade/releases' },
    { icon: 'code', label: 'Source code', hint: 'The Arcade on GitHub', href: 'https://github.com/gabriellongshaw/Arcade' },
    { icon: 'website', label: 'Gabriel Longshaw', hint: 'Made these games. Visit the website', href: 'https://www.gabriellongshaw.co.uk', name: true }
  ]]
];

export function mountMenu(button, { root = '' } = {}) {
  const sections = SECTIONS.map(([heading, items]) => [
    heading,
    items.map(item => (item.href ? { ...item, external: true } : { ...item, href: `${root}${item.path}` || './' }))
  ]);
  mountNavMenu(button, sections, { current: document.body.dataset.page || 'home' });
}
