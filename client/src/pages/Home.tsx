import { useState, type FormEvent } from "react";
import { trpc } from "@/lib/trpc";
import { useSeo } from "@/hooks/useSeo";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock3,
  Headphones,
  Laptop,
  Menu,
  MonitorCog,
  Network,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";

const services = [
  {
    number: "01",
    slug: "computerhilfe",
    icon: Laptop,
    title: "Computerhilfe",
    description: "Wenn der Rechner streikt, Updates Fragen aufwerfen oder Daten plötzlich verschwunden scheinen.",
    detail: "PC · Mac · Fehlerbehebung",
  },
  {
    number: "02",
    slug: "fernwartung",
    icon: Headphones,
    title: "Fernwartung",
    description: "Gemeinsam auf den Bildschirm schauen und Probleme lösen – ohne lange Wege.",
    detail: "Direkte Hilfe · Einfach erklärt",
  },
  {
    number: "03",
    slug: "netzwerk-wlan",
    icon: Network,
    title: "Netzwerk & WLAN",
    description: "Stabiles Internet im ganzen Zuhause oder ein zuverlässiges Netzwerk fürs kleine Büro.",
    detail: "WLAN · Router · Drucker",
  },
  {
    number: "04",
    slug: "geraeteeinrichtung",
    icon: MonitorCog,
    title: "Einrichtung",
    description: "Neue Geräte startklar machen, Daten übertragen und die wichtigsten Einstellungen setzen.",
    detail: "Laptop · Smartphone · Software",
  },
  {
    number: "05",
    slug: "digitale-sicherheit",
    icon: ShieldCheck,
    title: "Digitale Sicherheit",
    description: "Sinnvolle Grundlagen für sichere Konten, Updates und den Schutz deiner Geräte.",
    detail: "Sicherheits-Check · Beratung",
  },
  {
    number: "06",
    slug: "it-betreuung",
    icon: Wrench,
    title: "IT-Betreuung",
    description: "Eine verlässliche Anlaufstelle für die kleinen und großen Technikfragen im Alltag.",
    detail: "Für Zuhause · Fürs Business",
  },
];

const steps = [
  { n: "01", title: "Du erzählst", text: "Was funktioniert nicht? Eine kurze Nachricht oder ein Anruf reicht für den Anfang." },
  { n: "02", title: "Wir sortieren", text: "Wir klären, was du brauchst und welcher Weg für dich am besten passt." },
  { n: "03", title: "Wir lösen", text: "Remote, vor Ort oder Schritt für Schritt gemeinsam am Telefon." },
];

export default function Home() {
  useSeo({
    title: "Fixpunkt IT – Schnelle Hilfe. Klare Lösungen.",
    description: "IT-Hilfe für Zuhause und kleine Unternehmen: Computerhilfe, Fernwartung, Netzwerk und sichere Geräteeinrichtung in und um Aachen.",
    path: "/",
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const inquiry = trpc.support.submitInquiry.useMutation({
    onSuccess: () => { setSent(true); setSubmitError(""); },
    onError: error => setSubmitError(error.data?.code === "BAD_REQUEST" ? error.message : "Deine Anfrage konnte gerade nicht gespeichert werden. Bitte versuche es erneut."),
  });
  const submitRequest = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSent(false);
    setSubmitError("");
    inquiry.mutate({
      name: String(form.get("name") || ""),
      email: String(form.get("email") || ""),
      subject: String(form.get("topic") || "Allgemeine Anfrage"),
      message: String(form.get("message") || ""),
      // Honeypot: filled only by bots, the server drops those submissions.
      website: String(form.get("website") || ""),
    });
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="site-shell">
      <div className="announcement">
        <span className="announcement-dot" /> IT-Hilfe für Zuhause und kleine Unternehmen
        <a href="#leistungen">Lösungen entdecken <ArrowUpRight size={13} /></a>
      </div>

      <header className="site-header">
        <a className="brand" href="#start" aria-label="Fixpunkt IT – zur Startseite" onClick={closeMenu}>
          <span className="brand-symbol"><span /><span /><span /><span /></span>
          <span className="brand-name">fixpunkt<span>IT</span></span>
        </a>
        <nav className={menuOpen ? "nav-links is-open" : "nav-links"} aria-label="Hauptnavigation">
          <a href="#leistungen" onClick={closeMenu}>Leistungen</a>
          <a href="#so-gehts" onClick={closeMenu}>So geht’s</a>
          <a href="#ueber-uns" onClick={closeMenu}>Für wen?</a>
          <a href="/faq" onClick={closeMenu}>FAQ</a>
          <a href="/termin" onClick={closeMenu}>Terminwunsch</a>
          <a href="/portal" onClick={closeMenu}>Kundenportal</a>
          <a className="nav-mobile-cta" href="#kontakt" onClick={closeMenu}>Hilfe anfragen <ArrowUpRight size={15} /></a>
        </nav>
        <a className="button button-dark header-cta" href="#kontakt">Hilfe anfragen <ArrowUpRight size={15} /></a>
        <button className="menu-toggle" type="button" aria-label={menuOpen ? "Menü schließen" : "Menü öffnen"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </header>

      <main>
        <section className="hero section-wrap" id="start">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> IT-Support, der dich weiterbringt</div>
            <h1>Technik, die<br />einfach <span className="headline-mark">läuft.</span></h1>
            <p className="hero-lede">Computer macht Probleme? WLAN hakt? Wir bringen deine Technik wieder auf Kurs – unkompliziert, verständlich und persönlich.</p>
            <div className="hero-actions">
              <a className="button button-lime" href="#kontakt">Problem schildern <ArrowRight size={17} /></a>
              <a className="text-link" href="#leistungen">Was wir für dich tun <ArrowDown size={15} /></a>
            </div>
            <div className="hero-note">
              <div className="avatar-stack" aria-hidden="true"><span>F</span><span>IT</span></div>
              <div><strong>Ein echter Mensch hilft weiter.</strong><span>Persönlicher Support statt Technik-Kauderwelsch.</span></div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-grid" aria-hidden="true" />
            <div className="hero-photo-frame">
              <img src="/manus-storage/public/async-images/xDHZXd5oastzbSXk04sDwX/image-1.webp" alt="IT-Fachkraft unterstützt bei der Einrichtung eines Laptops" />
              <div className="photo-label"><span className="photo-label-icon"><Sparkles size={17} /></span><span><strong>Hilfe, die ankommt.</strong><small>Remote · Vor Ort · Auf Augenhöhe</small></span></div>
            </div>
            <div className="floating-card floating-card-top"><span className="status-pulse" /><span><strong>Problem?</strong><small>Wir finden einen Weg.</small></span><ArrowUpRight size={17} /></div>
            <div className="hero-index"><span>DEIN IT-SERVICE</span><span>001 — 006</span></div>
          </div>
          <div className="hero-bottomline"><span>IT-HILFE, WIE SIE SEIN SOLLTE</span><span className="scroll-cue">SCROLLEN, UM MEHR ZU SEHEN <ChevronDown size={14} /></span><span>FÜR MENSCHEN &amp; MACHER</span></div>
        </section>

        <section className="services-section" id="leistungen">
          <div className="section-wrap services-inner">
            <div className="section-heading services-heading">
              <div><div className="eyebrow eyebrow-light"><span className="eyebrow-line" /> Was wir für dich tun</div><h2>Wenn Technik<br />hakt, <span>packen wir’s an.</span></h2></div>
              <p>Von der schnellen Frage bis zur gründlichen Einrichtung – wir machen IT-Probleme verständlich und kümmern uns um die Lösung.</p>
            </div>
            <div className="service-grid">
              {services.map((service) => {
                const Icon = service.icon;
                return <a className="service-card" href={`/leistungen/${service.slug}`} key={service.number}>
                  <div className="service-top"><span className="service-icon"><Icon size={20} strokeWidth={1.65} /></span><span className="service-number">{service.number}</span></div>
                  <h3>{service.title}</h3><p>{service.description}</p>
                  <div className="service-foot"><span>{service.detail}</span><span className="service-arrow"><ArrowUpRight size={17} /></span></div>
                </a>;
              })}
            </div>
            <div className="services-callout"><span className="callout-mark">+</span><span>Du bist nicht sicher, was du brauchst? Erzähl uns einfach, was los ist.</span><a href="#kontakt">Wir hören zu <ArrowRight size={15} /></a></div>
          </div>
        </section>

        <section className="audience-section section-wrap" id="ueber-uns">
          <div className="audience-kicker"><span className="eyebrow-line" /> GUTE TECHNIKHILFE IST FÜR ALLE DA</div>
          <div className="audience-main">
            <h2>Du musst kein<br />IT-Profi sein. <span>Wir auch<br className="desktop-only" /> nicht mit dir.</span></h2>
            <div className="audience-aside"><p>Du bekommst Antworten, die du verstehst – und Unterstützung, die zu deinem Alltag passt. Ohne unnötiges Fachchinesisch.</p><a className="button button-dark" href="#kontakt">Lass uns sprechen <ArrowUpRight size={16} /></a></div>
          </div>
          <div className="audience-tags"><span><span className="tag-dot" /> Privatpersonen &amp; Familien</span><span><span className="tag-dot" /> Selbstständige &amp; Gründer:innen</span><span><span className="tag-dot" /> Kleine Unternehmen</span></div>
        </section>

        <section className="process-section" id="so-gehts">
          <div className="section-wrap process-inner">
            <div className="process-intro"><div className="eyebrow"><span className="eyebrow-line" /> So einfach geht’s</div><h2>Von „Oh nein“<br />zu <span>„Läuft wieder.“</span></h2><p>Kein kompliziertes Ticketsystem. Wir fangen mit einem Gespräch an und kümmern uns um den Rest.</p><a href="#kontakt" className="text-link">Anfrage starten <ArrowRight size={15} /></a></div>
            <div className="steps-list">{steps.map((step) => <div className="step-row" key={step.n}><span className="step-number">{step.n}</span><div className="step-copy"><h3>{step.title}</h3><p>{step.text}</p></div><Check className="step-check" size={19} /></div>)}</div>
          </div>
        </section>

        <section className="contact-section" id="kontakt">
          <div className="section-wrap contact-layout">
            <div className="contact-copy"><div className="eyebrow eyebrow-light"><span className="eyebrow-line" /> Der erste Schritt</div><h2>Erzähl uns,<br />was <span>los ist.</span></h2><p>Eine kurze Nachricht genügt. Wir melden uns, um gemeinsam herauszufinden, was dir weiterhilft.</p>
              <div className="contact-direct"><span className="contact-icon"><Headphones size={18} /></span><span><small>LIEBER DIREKT SPRECHEN?</small><strong>Wir sind für dich da.</strong></span></div>
              <div className="contact-aside-note"><Clock3 size={15} /> Schreib uns, wann es dir passt – wir melden uns zurück.</div>
            </div>
            <form className="contact-form" onSubmit={submitRequest}>
              <div className="form-top"><span>DEINE ANFRAGE</span><span>01 / 01</span></div>
              <label htmlFor="name">Dein Name</label><input id="name" name="name" type="text" placeholder="Wie dürfen wir dich nennen?" autoComplete="name" maxLength={160} required />
              <label htmlFor="email">E-Mail-Adresse</label><input id="email" name="email" type="email" placeholder="du@beispiel.de" autoComplete="email" maxLength={320} required />
              <label htmlFor="topic">Wobei können wir helfen?</label><select id="topic" name="topic" defaultValue="" required><option value="" disabled>Bitte Thema auswählen</option><option>Computerhilfe</option><option>Fernwartung</option><option>Netzwerk &amp; WLAN</option><option>Einrichtung</option><option>Digitale Sicherheit</option><option>IT-Betreuung</option><option>Ich bin mir noch nicht sicher</option></select>
              <label htmlFor="message">Was ist los? <span className="optional-label">KURZ REICHT</span></label><textarea id="message" name="message" rows={3} maxLength={10000} placeholder="Beschreib kurz, wobei du Unterstützung brauchst …" required /><div className="form-trap" aria-hidden="true"><label htmlFor="website">Website</label><input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" /></div>
              <button className="button button-lime form-submit" type="submit" disabled={inquiry.isPending}>{inquiry.isPending ? "Wird gespeichert …" : "Anfrage senden"} <ArrowRight size={17} /></button>
              <div className="form-privacy"><Check size={14} /> Deine Anfrage wird sicher auf dem Server gespeichert. Eine automatische E-Mail-Bestätigung ist derzeit nicht eingerichtet.</div>
              {sent && <p className="form-success" role="status">Danke! Deine Anfrage wurde gespeichert. Wir melden uns persönlich bei dir.</p>}
              {submitError && <p className="form-error" role="alert">{submitError}</p>}
            </form>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand footer-brand" href="#start"><span className="brand-symbol"><span /><span /><span /><span /></span><span className="brand-name">fixpunkt<span>IT</span></span></a>
        <p>Gute IT-Hilfe. Ganz ohne großes Drama.</p>
        <div className="footer-links"><a href="#leistungen">Leistungen</a><a href="/faq">FAQ &amp; Wissen</a><a href="/termin">Terminwunsch</a><a href="/portal">Kundenportal</a><a href="#kontakt">Kontakt</a><a href="mailto:hallo@fixpunkt-it.de">E-Mail</a></div>
        <span className="copyright">© {new Date().getFullYear()} Fixpunkt IT</span>
      </footer>
    </div>
  );
}
