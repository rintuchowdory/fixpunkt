import { ArrowLeft, ArrowRight, ArrowUpRight, Check, CircleHelp, ShieldCheck, Sparkles } from "lucide-react";
import { useSeo } from "@/hooks/useSeo";
import "./service-pages.css";

export const serviceSlugs = [
  "computerhilfe",
  "fernwartung",
  "netzwerk-wlan",
  "geraeteeinrichtung",
  "digitale-sicherheit",
  "it-betreuung",
] as const;

export type ServiceSlug = (typeof serviceSlugs)[number];

type ServiceContent = {
  number: string;
  title: string;
  kicker: string;
  intro: string;
  context: string;
  topics: { title: string; text: string }[];
  steps: { title: string; text: string }[];
  note: string;
};

export const serviceContent: Record<ServiceSlug, ServiceContent> = {
  computerhilfe: {
    number: "01",
    title: "Computerhilfe",
    kicker: "Wenn Technik nicht mitspielt",
    intro: "Ein Programm startet nicht, der Rechner ist langsam oder eine Fehlermeldung lässt dich nicht weiter? Wir schauen gemeinsam hin und erklären verständlich, was sich tun lässt.",
    context: "Ob Windows-PC, Mac oder ein anderes Gerät: Am Anfang steht immer das konkrete Problem. Wir grenzen die Ursache ein, besprechen mögliche nächste Schritte und gehen nur so weit, wie es für dich nachvollziehbar ist.",
    topics: [
      { title: "Probleme eingrenzen", text: "Wir sammeln, was passiert ist, seit wann das Problem besteht und welche Meldungen erscheinen. So lässt sich gezielter nach einer Lösung suchen." },
      { title: "Alltagstauglich lösen", text: "Von Software, Updates und Druckern bis zu Fragen rund um Dateien und Einstellungen – wir helfen bei typischen Hürden im digitalen Alltag." },
      { title: "Zusammen verstehen", text: "Du bekommst eine Erklärung in normaler Sprache und kannst bei jedem Schritt nachfragen. Es geht nicht darum, dich mit Fachbegriffen allein zu lassen." },
    ],
    steps: [
      { title: "Du beschreibst, was los ist", text: "Eine kurze Schilderung reicht für den Anfang. Nenne gern Gerät, Betriebssystem und die genaue Fehlermeldung, falls du sie zur Hand hast." },
      { title: "Wir klären den passenden Weg", text: "Gemeinsam entscheiden wir, ob eine Unterstützung vor Ort, per Fernwartung oder zunächst eine kurze Einschätzung sinnvoll ist." },
      { title: "Wir arbeiten Schritt für Schritt", text: "Wir prüfen die Ursache und besprechen Änderungen, bevor wir sie vornehmen. Wenn etwas unklar bleibt, erklären wir es." },
    ],
    note: "Wenn du unsicher bist, ob dein Anliegen hier passt, beschreib es einfach in deiner Anfrage – wir können gemeinsam einordnen, was hilfreich wäre.",
  },
  fernwartung: {
    number: "02",
    title: "Fernwartung",
    kicker: "Hilfe direkt am Bildschirm",
    intro: "Manche Fragen lassen sich am einfachsten lösen, wenn wir gemeinsam auf den Bildschirm schauen. Bei einer Fernwartung verbindest du dich bewusst mit einer Support-Sitzung und behältst den Überblick.",
    context: "Eine Fernverbindung ist nicht für jedes Anliegen die richtige Lösung. Wir erklären vorab, wie die Verbindung zustande kommt und was währenddessen passiert. Du startest die Sitzung selbst und kannst sie jederzeit beenden.",
    topics: [
      { title: "Gemeinsam ansehen", text: "Wir können Einstellungen, Fehlermeldungen oder den Ablauf eines Problems direkt nachvollziehen, statt uns allein auf eine Beschreibung zu verlassen." },
      { title: "Du behältst die Kontrolle", text: "Eine Verbindung wird nur nach Absprache eingerichtet. Teile Zugangscodes niemals unaufgefordert und beende die Sitzung, wenn du dich dabei nicht wohlfühlst." },
      { title: "Nicht immer die passende Wahl", text: "Bei Hardwaredefekten, fehlender Internetverbindung oder sensiblen Vorgängen kann ein anderer Weg besser geeignet sein. Das klären wir zuerst." },
    ],
    steps: [
      { title: "Anliegen kurz schildern", text: "Nenne uns, was du am Bildschirm klären möchtest und welches Gerät du verwendest." },
      { title: "Verbindung gemeinsam vorbereiten", text: "Wenn Fernwartung passt, erklären wir die nächsten Schritte und wie du die Verbindung wieder schließt." },
      { title: "Problem zusammen lösen", text: "Du kannst den Bildschirm mitverfolgen und Fragen stellen. Änderungen besprechen wir verständlich." },
    ],
    note: "Gib Fernzugriff nur Personen, mit denen du die Unterstützung vorher vereinbart hast. Fixpunkt IT fragt dich nicht überraschend nach Fernzugriff oder Passwörtern.",
  },
  "netzwerk-wlan": {
    number: "03",
    title: "Netzwerk & WLAN",
    kicker: "Verbindungen, die zusammenarbeiten",
    intro: "WLAN-Lücken, Geräte ohne Verbindung oder ein Netzwerk, das sich unzuverlässig anfühlt: Wir helfen dabei, die Situation zu verstehen und die Einrichtung passend zu deinem Zuhause oder Arbeitsumfeld zu prüfen.",
    context: "Funknetze werden von vielen Faktoren beeinflusst – etwa Bauweise, Standort und gleichzeitig genutzten Geräten. Darum beginnen wir nicht mit einem pauschalen Versprechen, sondern mit Fragen zu deiner konkreten Umgebung.",
    topics: [
      { title: "WLAN-Abdeckung prüfen", text: "Wir schauen auf Router-Standort, Funkbereiche und typische Funkhindernisse und besprechen, welche Anpassungen infrage kommen." },
      { title: "Geräte verbinden", text: "Computer, Drucker, Fernseher oder Mobilgeräte lassen sich nicht immer gleich einrichten. Wir gehen die nötigen Schritte mit dir durch." },
      { title: "Fehlerquellen finden", text: "Wenn die Verbindung abbricht oder langsam wirkt, grenzen wir mögliche Ursachen ein – vom Endgerät bis zur Netzwerkkonfiguration." },
    ],
    steps: [
      { title: "Umgebung beschreiben", text: "Welche Geräte sind betroffen? Wo tritt das Problem auf und was hast du bereits ausprobiert?" },
      { title: "Möglichkeiten abwägen", text: "Wir ordnen die Hinweise ein und besprechen, ob eine Anpassung am Router, am Gerät oder am Aufstellort sinnvoll erscheint." },
      { title: "Änderungen nachvollziehbar umsetzen", text: "Wir erklären die Schritte und prüfen gemeinsam, ob sich das Verhalten im Alltag verbessert." },
    ],
    note: "Die tatsächliche Funkabdeckung hängt von den Bedingungen vor Ort ab. Eine Ferneinschätzung kann deshalb eine Prüfung in den Räumen nicht immer ersetzen.",
  },
  geraeteeinrichtung: {
    number: "04",
    title: "Geräteeinrichtung",
    kicker: "Gut starten statt lange suchen",
    intro: "Ein neues Gerät soll startklar werden, aber Konten, Updates und Einstellungen kosten Zeit? Wir begleiten die Einrichtung und helfen, die wichtigsten Funktionen in Ruhe kennenzulernen.",
    context: "Die passende Einrichtung hängt davon ab, wie du dein Gerät nutzen möchtest und welche Daten oder Konten bereits vorhanden sind. Wir klären diese Punkte vorher, damit nichts ungeplant übertragen oder verändert wird.",
    topics: [
      { title: "Ersteinrichtung", text: "Wir gehen durch die grundlegenden Einstellungen, verbinden benötigte Geräte und helfen bei Konten und Systemupdates." },
      { title: "Daten und Programme", text: "Wenn du Dateien oder Anwendungen übernehmen möchtest, besprechen wir vorher, was übertragen werden soll und welche Möglichkeiten es gibt." },
      { title: "Sicher und verständlich", text: "Du lernst die wichtigsten Funktionen kennen und erfährst, wo du Einstellungen später selbst wiederfindest." },
    ],
    steps: [
      { title: "Wunsch und Ausgangslage klären", text: "Erzähl uns, welches Gerät du einrichten möchtest und ob Inhalte aus einem bisherigen Gerät übernommen werden sollen." },
      { title: "Einrichtung abstimmen", text: "Wir legen gemeinsam fest, welche Konten, Programme und Einstellungen gebraucht werden." },
      { title: "In Ruhe ausprobieren", text: "Nach den nötigen Schritten gehen wir die wichtigsten Funktionen durch und beantworten offene Fragen." },
    ],
    note: "Halte, falls nötig, Kaufbeleg, Zugangsdaten oder Informationen zu deinem bisherigen Gerät bereit. Passwörter solltest du nicht in eine normale Nachricht schreiben.",
  },
  "digitale-sicherheit": {
    number: "05",
    title: "Digitale Sicherheit",
    kicker: "Mit mehr Überblick online",
    intro: "Verdächtige Nachricht, unklare Sicherheitseinstellung oder Fragen zu Backups und Konten? Wir helfen dir, Risiken besser einzuordnen und sinnvolle Schutzmaßnahmen für deinen Alltag zu prüfen.",
    context: "Keine einzelne Einstellung macht ein Gerät oder Konto vollständig sicher. Gute digitale Sicherheit besteht aus mehreren Gewohnheiten und passenden Vorkehrungen. Wir erklären Optionen, ohne absolute Sicherheit zu versprechen.",
    topics: [
      { title: "Verdächtiges einschätzen", text: "Wir besprechen, woran du Phishing und auffällige Nachrichten erkennen kannst und was du tun solltest, wenn du bereits reagiert hast." },
      { title: "Konten besser schützen", text: "Passwortmanager, einzigartige Passwörter und zusätzliche Anmeldebestätigung können helfen. Welche Möglichkeiten verfügbar sind, hängt vom jeweiligen Dienst ab." },
      { title: "Daten im Blick behalten", text: "Wir besprechen Backup-Grundlagen, Updates und Geräteeinstellungen, damit wichtige Daten nicht nur an einem Ort liegen." },
    ],
    steps: [
      { title: "Frage oder Sorge schildern", text: "Teile keine Passwörter oder vertraulichen Codes. Eine allgemeine Beschreibung reicht zunächst." },
      { title: "Risiko einordnen", text: "Wir klären, was bekannt ist und welche Schritte jetzt sinnvoll sein könnten. Bei konkretem Verdacht auf Missbrauch handeln wir zuerst vorsichtig." },
      { title: "Schutzmaßnahmen besprechen", text: "Du erhältst nachvollziehbare Hinweise, die zu deinen Geräten und deiner Situation passen." },
    ],
    note: "Bei unmittelbarem finanziellen Schaden oder Identitätsmissbrauch wende dich zusätzlich an deine Bank, den betroffenen Dienst und gegebenenfalls die zuständigen Stellen.",
  },
  "it-betreuung": {
    number: "06",
    title: "IT-Betreuung",
    kicker: "Technik im Arbeitsalltag im Blick",
    intro: "Wenn mehrere Geräte, Konten und Abläufe zusammenspielen müssen, ist eine klare Ansprechbarkeit hilfreich. Wir unterstützen Selbstständige und kleine Unternehmen dabei, ihre IT verständlich zu ordnen.",
    context: "Welche Form der Unterstützung passt, hängt von Umfang, Systemen und konkretem Bedarf ab. Wir besprechen erst die Ausgangslage und den gewünschten Rahmen – ohne pauschale Paketzusagen oder feste Reaktionsversprechen.",
    topics: [
      { title: "Bestand verstehen", text: "Wir verschaffen uns einen Überblick über Geräte, Software und Abläufe und halten offene Fragen nachvollziehbar fest." },
      { title: "Alltagsfragen klären", text: "Bei typischen Nutzungs- oder Einrichtungsfragen helfen wir, Optionen zu verstehen und nächste Schritte zu sortieren." },
      { title: "Veränderungen planen", text: "Bei neuen Geräten, geänderten Arbeitsabläufen oder dem Wunsch nach mehr Übersicht besprechen wir mögliche Vorgehensweisen." },
    ],
    steps: [
      { title: "Bedarf beschreiben", text: "Was soll einfacher werden? Ein grober Überblick über Geräte und Arbeitsweise genügt für ein erstes Gespräch." },
      { title: "Rahmen gemeinsam klären", text: "Wir besprechen, welche Unterstützung sinnvoll sein könnte und welche Punkte noch geprüft werden müssen." },
      { title: "Nächste Schritte abstimmen", text: "Du erhältst eine verständliche Einordnung. Umfang und mögliche Umsetzung klären wir konkret, bevor etwas beginnt." },
    ],
    note: "Bei bestehenden IT-Verträgen oder verwalteten Firmengeräten sollten Änderungen mit der zuständigen IT-Ansprechperson abgestimmt werden.",
  },
};

export type ServicePageProps = { slug: ServiceSlug };

export default function ServicePage({ slug }: ServicePageProps) {
  const service = serviceContent[slug];
  useSeo({
    title: service ? `${service.title} – Fixpunkt IT` : "Leistung nicht gefunden – Fixpunkt IT",
    description: service?.intro,
    path: `/leistungen/${slug}`,
    noindex: !service,
  });
  if (!service) return <main className="sp-not-found"><h1>Leistung nicht gefunden</h1><a href="/">Zur Startseite <ArrowRight size={16} /></a></main>;

  return (
    <main className="service-page">
      <div className="sp-topline"><a href="/" className="sp-back"><ArrowLeft size={15} /> Zur Startseite</a><span>FIXPUNKT IT <i /> LEISTUNG {service.number}</span></div>
      <section className="sp-hero">
        <div className="sp-hero-copy">
          <p className="sp-eyebrow"><span /> {service.kicker}</p>
          <h1>{service.title}<span className="sp-period">.</span></h1>
          <p className="sp-lede">{service.intro}</p>
          <div className="sp-actions"><a className="sp-button sp-button-lime" href="/#kontakt">Unverbindlich anfragen <ArrowUpRight size={17} /></a><a className="sp-textlink" href="/faq">Häufige Fragen <ArrowRight size={15} /></a></div>
        </div>
        <aside className="sp-hero-aside" aria-label="Unser Ansatz"><span className="sp-aside-mark"><Sparkles size={22} strokeWidth={1.5} /></span><span className="sp-aside-index">{service.number} / 06</span><strong>Erst verstehen.<br />Dann gemeinsam lösen.</strong><p>Verständliche Unterstützung, abgestimmt auf dein Anliegen.</p></aside>
      </section>
      <nav className="sp-service-nav" aria-label="Weitere Leistungen">
        {serviceSlugs.map((key) => <a key={key} href={`/leistungen/${key}`} aria-current={key === slug ? "page" : undefined}>{serviceContent[key].title}<ArrowUpRight size={13} /></a>)}
      </nav>
      <section className="sp-overview"><div className="sp-section-label"><span>01</span><span>WORUM ES GEHT</span></div><div className="sp-overview-copy"><h2>Hilfe, die bei<br /><em>deiner Situation</em> anfängt.</h2><p>{service.context}</p><p>Du entscheidest mit, welche Schritte sinnvoll sind. Wir erklären Möglichkeiten und Grenzen, bevor Änderungen vorgenommen werden.</p></div></section>
      <section className="sp-topics"><div className="sp-section-heading"><div><p className="sp-eyebrow"><span /> MÖGLICHE THEMEN</p><h2>Wobei wir helfen können</h2></div><p>Jede Situation ist anders. Diese Beispiele geben eine Orientierung – gemeinsam finden wir heraus, was für dich passt.</p></div><div className="sp-topic-grid">{service.topics.map((topic, i) => <article className="sp-topic" key={topic.title}><span className="sp-topic-number">0{i + 1}</span><h3>{topic.title}</h3><p>{topic.text}</p></article>)}</div></section>
      <section className="sp-process"><div className="sp-process-intro"><p className="sp-eyebrow"><span /> SO GEHT ES WEITER</p><h2>Ein guter Anfang<br />ist ein <em>Gespräch.</em></h2><p>Du brauchst nicht schon zu wissen, was die Lösung ist. Beschreibe einfach, was du beobachtest oder erreichen möchtest.</p><a className="sp-textlink" href="/#kontakt">Anfrage vorbereiten <ArrowRight size={15} /></a></div><div className="sp-steps">{service.steps.map((step, i) => <article className="sp-step" key={step.title}><span>{`0${i + 1}`}</span><div><h3>{step.title}</h3><p>{step.text}</p></div><Check size={17} aria-hidden="true" /></article>)}</div></section>
      <aside className="sp-note"><ShieldCheck size={21} /><p>{service.note}</p></aside>
      <section className="sp-bottom-cta"><div><p className="sp-eyebrow"><span /> NOCH EINE FRAGE?</p><h2>Wir hören <em>zu.</em></h2><p>Schau in die FAQ oder erzähl uns kurz, wobei du Unterstützung suchst.</p></div><div className="sp-bottom-actions"><a className="sp-button sp-button-lime" href="/#kontakt">Kontakt aufnehmen <ArrowUpRight size={17} /></a><a className="sp-button sp-button-outline" href="/faq"><CircleHelp size={16} /> Zur FAQ</a></div></section>
    </main>
  );
}
