import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';

type Service = { name: string; group: string; price: number; mins: number; wiki: string };

// Replace with the salon's real details
const NAME = 'Glow Salon';
const PHONE = '256700000000';
const ADDRESS = 'Your salon address';
const HOURS = 'Your opening hours';
const wa = (t: string) => `https://wa.me/${PHONE}?text=${encodeURIComponent(t)}`;
const ugx = (n: number) => `UGX ${n.toLocaleString('en-UG')}`;

// name | group | sample price | minutes | photo subject (Wikipedia page)
const SERVICES: Service[] = `Box braids|Braids|60000|240|Box_braids
Cornrows|Braids|25000|90|Cornrows
Crochet braids|Braids|50000|150|Crochet_braids
Dreadlock retwist|Hair|40000|120|Dreadlocks
Afro shaping|Hair|20000|45|Afro
Wig fitting and styling|Hair|45000|60|Wig
Hair colouring|Hair|70000|120|Hair_coloring
Men's haircut|Barber|10000|30|Barber
Buzz cut|Barber|8000|20|Buzz_cut
Beard shave and shape|Barber|7000|20|Shaving
Manicure|Nails|20000|45|Manicure
Pedicure|Nails|25000|60|Pedicure
Nail art|Nails|30000|60|Nail_art
Facial|Beauty|40000|60|Facial
Makeup|Beauty|60000|60|Cosmetics
Eyelash extensions|Beauty|50000|90|Eyelash_extensions
Massage|Beauty|50000|60|Massage`.split('\n').map((l) => {
  const [name, group, price, mins, wiki] = l.split('|');
  return { name, group, price: +price, mins: +mins, wiki };
});

const GROUPS = ['Braids', 'Hair', 'Barber', 'Nails', 'Beauty'];
const PAGES = ['home', 'services', 'gallery', 'team', 'about', 'contact', 'book'];
const readPage = () => PAGES.find((p) => window.location.hash === `#/${p}`) || 'home';
const STEPS = [['Choose', 'Pick one or more services and see the total.'], ['Book', 'Send your date and time on WhatsApp.'], ['Relax', 'Arrive a few minutes early and enjoy your visit.']];
const TEAM = [['Braiding stylists', 'Braids, cornrows and protective styles.'], ['Hair stylists', 'Cuts, colour, wigs and locs.'], ['Barbers', 'Haircuts, shaves and beard shaping.'], ['Nail and beauty artists', 'Nails, facials, lashes and makeup.']];
const FAQ = [['Do I need to book?', 'Booking is the best way to get the time you want.'], ['Do I bring my own braiding hair?', 'Ask us when you book.'], ['How can I pay?', 'Ask us which payment methods we accept.'], ['Can you do bridal styling?', 'Send us your date and ideas on WhatsApp.']];

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Outfit:wght@400;600&display=swap');
:root { --plum: #3d1038; --rose: #c2366b; --gold: #f2b84b; --bg: #fbf3f6; }
* { box-sizing: border-box; }
#root { width: 100%; max-width: none; margin: 0; padding: 0; text-align: left; }
body { display: block; margin: 0; background: var(--bg); color: #24141f; font: 16px/1.6 Outfit, sans-serif; }
h1, h2, h3 { font-family: 'Playfair Display', serif; line-height: 1.15; margin: 0 0 12px; }
h1 { font-size: clamp(2.6rem, 7vw, 5.5rem); }
h2 { font-size: clamp(1.8rem, 4vw, 3rem); color: var(--plum); }
a { color: inherit; text-decoration: none; }
#top { overflow-x: clip; }
nav { display: flex; flex-wrap: wrap; align-items: center; gap: 20px; padding: 16px 5vw; background: var(--plum); color: #fff; text-transform: capitalize; }
nav b { margin-right: auto; font: 700 1.5rem 'Playfair Display', serif; }
nav a[aria-current], nav a:hover { color: var(--gold); }
.hero { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; align-items: center; padding: 64px 5vw; background: linear-gradient(120deg, var(--plum), var(--rose)); color: #fff; }
.hero .photo { height: 380px; border-radius: 200px 200px 0 0; border-bottom: 8px solid var(--gold); }
.section { padding: 64px 5vw; }
.dark { background: var(--plum); color: #fff; }
.dark h2 { color: var(--gold); }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 18px; }
.card { display: block; overflow: hidden; border: 0; padding: 0 0 14px; background: #fff; color: #24141f; font: inherit; text-align: left; cursor: pointer; border-radius: 16px; }
.card > b, .card > span, .card > h3, .card > p { display: block; margin: 0; padding: 4px 16px; }
.card > h3, .card > p:first-child { padding-top: 16px; }
.card[aria-pressed='true'] { outline: 4px solid var(--rose); }
.photo { display: grid; place-items: center; width: 100%; height: 200px; object-fit: cover; background: #e9c9d6; color: var(--plum); }
.card .photo { transition: transform .4s; }
.card:hover .photo { transform: scale(1.1); }
.btn { display: inline-block; padding: 12px 24px; border: 2px solid var(--gold); border-radius: 99px; background: var(--gold); color: var(--plum); font: 600 1rem Outfit, sans-serif; cursor: pointer; }
.btn.ghost { background: none; color: inherit; }
.btn, .card, details { transition: translate .7s, opacity .7s, scale .25s, box-shadow .25s; }
.btn:hover, .card:hover { scale: 1.04; box-shadow: 0 14px 30px #0003; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; }
.chips .btn { padding: 6px 16px; }
details { background: #fff; color: #24141f; padding: 14px 18px; margin-bottom: 8px; border-radius: 10px; }
form { display: grid; gap: 14px; max-width: 520px; }
input { display: block; width: 100%; padding: 12px; font: inherit; }
.slide { opacity: 0; translate: -80px 0; }
.slide.right { translate: 80px 0; }
.slide.in { opacity: 1; translate: 0 0; }
footer { padding: 32px 5vw; background: var(--plum); color: #fff; }
@media (max-width: 760px) { .hero { grid-template-columns: 1fr; } }
`;

function usePhotos() {
  const [photos, setPhotos] = useState<Record<string, string>>({});
  useEffect(() => {
    [...SERVICES.map((s) => s.wiki), 'Beauty_salon'].forEach((w) => {
      fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${w}`)
        .then((r) => r.json())
        .then((d) => d.thumbnail && setPhotos((p) => ({ ...p, [w]: d.thumbnail.source.replace(/\/\d+px-/, '/500px-') })))
        .catch(() => {});
    });
  }, []);
  return photos;
}

export default function App() {
  const [page, setPage] = useState(readPage);
  const [group, setGroup] = useState('All');
  const [chosen, setChosen] = useState<string[]>([]);
  const photos = usePhotos();

  useEffect(() => {
    const change = () => { setPage(readPage()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const watcher = new IntersectionObserver((list) => list.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); watcher.unobserve(e.target); }
    }), { threshold: 0.15 });
    document.querySelectorAll('.grid > *, details').forEach((el, i) => {
      if (el.classList.contains('in')) return;
      el.classList.add('slide');
      if (i % 2) el.classList.add('right');
      watcher.observe(el);
    });
    return () => watcher.disconnect();
  });

  const picked = SERVICES.filter((s) => chosen.includes(s.name));
  const total = picked.reduce((sum, s) => sum + s.price, 0);
  const toggle = (n: string) => setChosen((c) => c.includes(n) ? c.filter((x) => x !== n) : [...c, n]);
  const photo = (w: string, label: string) => photos[w]
    ? <img className="photo" src={photos[w]} alt={label} />
    : <div className="photo">{label}</div>;

  // className stays fixed so the slide-in classes are kept; selection uses aria-pressed
  const services = (list: Service[]) => (
    <div className="grid">
      {list.map((s) => (
        <button key={s.name} className="card" aria-pressed={chosen.includes(s.name)} onClick={() => toggle(s.name)}>
          {photo(s.wiki, s.name)}
          <b>{s.name}</b>
          <span>{ugx(s.price)}, about {s.mins} min</span>
          <span>{chosen.includes(s.name) ? '✓ Added to booking' : 'Tap to add'}</span>
        </button>
      ))}
    </div>
  );
  const cards = (items: string[][]) => <div className="grid">{items.map(([t, d]) => <div className="card" key={t}><h3>{t}</h3><p>{d}</p></div>)}</div>;
  const faq = <section className="section"><h2>Common questions</h2>{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>;
  const banner = (title: string, text: string) => <section className="section dark"><h1>{title}</h1><p>{text}</p></section>;

  const book = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    window.open(wa(`Booking for ${f.get('name')}\nServices: ${chosen.join(', ') || 'to be discussed'}\nDate: ${f.get('date')} at ${f.get('time')}\nEstimate: ${ugx(total)}`), '_blank');
  };

  return (
    <div id="top">
      <style>{CSS}</style>
      <nav>
        <b>{NAME}</b>
        {PAGES.map((p) => <a key={p} href={`#/${p}`} aria-current={page === p ? 'page' : undefined}>{p === 'book' ? `Book (${chosen.length})` : p}</a>)}
      </nav>

      {page === 'home' && (
        <>
          <section className="hero">
            <div>
              <h1>Look good, feel confident</h1>
              <p>Braids, barbering, nails and beauty under one roof.</p>
              <a className="btn" href="#/book">Book a visit</a> <a className="btn ghost" href="#/services">See prices</a>
            </div>
            {photo('Beauty_salon', NAME)}
          </section>
          <section className="section"><h2>Popular services</h2>{services(SERVICES.filter((_, i) => [0, 7, 10, 13].includes(i)))}</section>
          <section className="section dark"><h2>Your visit in three steps</h2>{cards(STEPS)}</section>
          <section className="section"><h2>Meet the team</h2>{cards(TEAM)}</section>
          {faq}
        </>
      )}

      {page === 'services' && (
        <>
          {banner('Services and prices', 'Tap a service to add it to your booking.')}
          <section className="section">
            <div className="chips">{['All', ...GROUPS].map((g) => <button key={g} className={g === group ? 'btn' : 'btn ghost'} onClick={() => setGroup(g)}>{g}</button>)}</div>
            {services(SERVICES.filter((s) => group === 'All' || s.group === group))}
          </section>
        </>
      )}

      {page === 'gallery' && (
        <>
          {banner('Style gallery', 'Find a look, then add it to your booking.')}
          {GROUPS.map((g) => <section className="section" key={g}><h2>{g}</h2>{services(SERVICES.filter((s) => s.group === g))}</section>)}
        </>
      )}

      {page === 'team' && <>{banner('Our team', 'Specialists for every service.')}<section className="section">{cards(TEAM)}</section></>}

      {page === 'about' && (
        <>
          {banner(`About ${NAME}`, 'Tell clients your story, when you opened and what makes you different.')}
          <section className="section"><h2>How a visit works</h2>{cards(STEPS)}</section>
          {faq}
        </>
      )}

      {page === 'contact' && (
        <>
          {banner('Contact us', `${ADDRESS}. ${HOURS}.`)}
          <section className="section">
            <p><a className="btn" href={wa(`Hello ${NAME}`)} target="_blank" rel="noreferrer">Chat on WhatsApp</a> <a className="btn ghost" href={`tel:+${PHONE}`}>Call +{PHONE}</a></p>
            <iframe title="Map" width="100%" height="340" style={{ border: 0 }} src={`https://www.google.com/maps?q=${encodeURIComponent(ADDRESS + ', Uganda')}&output=embed`} />
          </section>
        </>
      )}

      {page === 'book' && (
        <>
          {banner('Book a visit', `${picked.length} services chosen. Estimate: ${ugx(total)}.`)}
          <section className="section">
            {picked.map((s) => <p key={s.name}>{s.name}, {ugx(s.price)} <button className="btn ghost" onClick={() => toggle(s.name)}>Remove</button></p>)}
            {!picked.length && <p><a className="btn" href="#/services">Choose services</a></p>}
            <form onSubmit={book}>
              <label>Your name<input name="name" required /></label>
              <label>Date<input name="date" type="date" required /></label>
              <label>Time<input name="time" type="time" required /></label>
              <button className="btn">Send on WhatsApp</button>
            </form>
          </section>
        </>
      )}

      <footer>© {new Date().getFullYear()} {NAME}. {ADDRESS}.</footer>
    </div>
  );
}
