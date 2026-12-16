import { useEffect } from 'react';
import { ContentProvider, useContent } from './lib/content';
import { demo } from './lib/engine';
import { usePath } from './lib/router';
import { menu } from './lib/store';
import { Admin } from './site/Admin';
import { CartPage } from './site/Cart';
import { Checkout } from './site/Checkout';
import { Bakehouse } from './site/Bakehouse';
import { Day } from './site/Day';
import { Layout } from './site/Layout';
import { OrderPlaced, Track } from './site/Track';
import { MenuLink } from './site/ui';
import { Visit } from './site/Visit';

const TITLES: Record<string, string> = { '/': '', '/our-day': 'Our bakers’ day', '/visit': 'Visit', '/cart': 'Your order', '/checkout': 'Checkout', '/order-placed': 'Order placed', '/track': 'Track your order', '/admin': 'Dashboard' };

function Title({ path }: { path: string }) {
  const name = useContent().text('brand.name');
  useEffect(() => {
    const t = TITLES[path];
    if (t === '') return; // the home page keeps index.html's title (the defaults carry the SEO)
    document.title = `${t ?? 'Not found'} · ${name}`;
  }, [path, name]);
  return null;
}

export function App() {
  const path = usePath().replace(/\/+$/, '') || '/';
  // The menu and ordering status stay fresh: on every page change and, in the demo, whenever the dashboard edits them.
  useEffect(() => { void menu.load(); }, [path]);
  useEffect(() => demo?.subscribe(() => void menu.load()), []);
  if (path === '/admin') return <Admin />;
  const page = (() => {
    switch (path) {
      case '/': return <Bakehouse />;
      case '/our-day': return <Day />;
      case '/visit': return <Visit />;
      case '/cart': return <div className="page-col"><CartPage /></div>;
      case '/checkout': return <div className="page-col"><Checkout /></div>;
      case '/order-placed': return <div className="page-col"><OrderPlaced /></div>;
      case '/track': return <div className="page-col"><Track /></div>;
      default: return (
        <div className="page-col not-found">
          <h1 className="page-title">Nothing on this shelf.</h1>
          <p className="lede">This page does not exist. This morning’s bakes are on the home page.</p>
          <p style={{ marginTop: 28 }}><MenuLink className="btn btn-primary">See the shelf</MenuLink></p>
        </div>
      );
    }
  })();
  return <ContentProvider><Title path={path} /><Layout>{page}</Layout></ContentProvider>;
}
