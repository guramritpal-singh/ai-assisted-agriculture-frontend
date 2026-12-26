/** Line icons for the main links; shown only in the phone's left bar, above a small label. */
export type NavIconName = 'guide' | 'ask' | 'today' | 'weather' | 'farmers' | 'expert' | 'crops' | 'knowledge' | 'products' | 'admin'
  | 'water' | 'notice' | 'tips' | 'check' | 'report' | 'bulletin';

const paths: Record<NavIconName, string> = {
  // A sprout: the crop guide.
  guide: 'M12 21v-9 M12 12c0-4 3-6 7-6 0 4-3 6-7 6z M12 14c0-3-2.5-5-6-5 0 3 2.5 5 6 5z',
  // A sparkle: asking the AI.
  ask: 'M11 4l1.8 5.2L18 11l-5.2 1.8L11 18l-1.8-5.2L4 11l5.2-1.8z M19 3v4 M17 5h4 M18 17v4 M16 19h4',
  // A calendar with today marked.
  today: 'M4 6h16v14H4z M4 10h16 M8 3v4 M16 3v4 M11 14h2v2h-2z',
  // The sun behind a cloud.
  weather: 'M8 10.5a3.5 3.5 0 1 1 6-3 M9 2v1.5 M3 8h1.5 M4.8 3.8l1.1 1.1 M15.2 3.8l-1.1 1.1 M8 20h9.5a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.5-.5A3.8 3.8 0 0 0 8 20z',
  // Two people.
  farmers: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6 M16 5.5a3 3 0 0 1 0 5.5 M18 14.5c1.8.8 3 2.7 3 5.5',
  // A speech bubble: the expert desk.
  expert: 'M4 5h16v11H9l-5 4z M8 9h8 M8 12h5',
  // A leaf with a list: managing crops.
  crops: 'M5 19c0-8 5-13 14-14-1 9-6 14-14 14z M5 19l7-7',
  // An open book.
  knowledge: 'M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5z M12 6v14',
  // A spray bottle.
  products: 'M9 9h6v12H9z M10 9V6h4v3 M14 6h3l1 2 M12 13v4',
  // A drop of water: the irrigation rule.
  water: 'M12 3c3.5 4.5 6 8 6 11a6 6 0 0 1-12 0c0-3 2.5-6.5 6-11z M9.5 15a2.5 2.5 0 0 0 2.5 2.5',
  // A cloud with an exclamation mark: weather notices.
  notice: 'M7 18h10.5a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6-.6A3.8 3.8 0 0 0 7 18z M12 9.5v3 M12 15v.01',
  // A printed sheet with a headline: PAU's weekly bulletin.
  bulletin: 'M5 3h14v18H5z M8 7h8v3H8z M8 14h8 M8 17h5',
  // A flag: problems farmers reported.
  report: 'M6 21V4 M6 4h11l-2.5 4L17 12H6',
  // A light bulb: tips.
  tips: 'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',
  // A tick in a circle: the advice check.
  check: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M8 12.5l2.7 2.7L16 9.8',
  // A gear.
  admin: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M4.9 4.9l2.1 2.1 M17 17l2.1 2.1 M4.9 19.1L7 17 M17 7l2.1-2.1',
};

export function NavIcon({ name }: { name: NavIconName }) {
  return (
    <svg className="nav-icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor"
         strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={paths[name]} />
    </svg>
  );
}
