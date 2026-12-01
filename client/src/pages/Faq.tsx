import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, CircleHelp, MessageCircle, ShieldCheck } from "lucide-react";
import { useSeo } from "@/hooks/useSeo";
import "./service-pages.css";

type FaqItem = { question: string; answer: string };
type FaqGroup = { id: string; number: string; title: string; intro: string; items: FaqItem[] };

export const faqGroups: FaqGroup[] = [
  {
    id: "ablauf", number: "01", title: "Anfrage & Ablauf", intro: "Was dich vom ersten Kontakt bis zur Unterstützung erwartet.",
    items: [
      { question: "Wie starte ich eine Anfrage?", answer: "Nutze das Kontaktformular auf der Startseite und beschreibe kurz, was du beobachtest oder wobei du Hilfe suchst. Du musst die Ursache nicht selbst herausfinden. Nenne gern dein Gerät und – falls sichtbar – die genaue Fehlermeldung." },
      { question: "Muss ich mein Problem schon genau kennen?", answer: "Nein. Eine grobe Beschreibung reicht für den Anfang. Gemeinsam können wir die Situation einordnen und klären, welche Informationen oder nächsten Schritte hilfreich sind." },
      { question: "Wie läuft die Unterstützung ab?", answer: "Zuerst klären wir dein Anliegen und die Rahmenbedingungen. Danach besprechen wir, welcher Weg sinnvoll sein könnte, etwa eine gemeinsame Prüfung per Fernwartung oder Unterstützung vor Ort. Was genau möglich ist, hängt vom Anliegen ab." },
      { question: "Was sollte ich vorab bereithalten?", answer: "Hilfreich sind Gerätetyp, Betriebssystem, eine Beschreibung der letzten Schritte und gegebenenfalls die Fehlermeldung. Sende keine Passwörter, Zugangscodes oder vertraulichen Daten per normaler E-Mail." },
    ],
  },
  {
    id: "fernwartung", number: "02", title: "Fernwartung & Datenschutz", intro: "Kontrolle und Vorsicht bei digitaler Unterstützung.",
    items: [
      { question: "Was bedeutet Fernwartung?", answer: "Bei einer Fernwartung wird nach vorheriger Absprache eine Verbindung zu deinem Gerät hergestellt, damit ein Problem gemeinsam am Bildschirm nachvollzogen werden kann. Sie ist nicht für jedes Anliegen geeignet." },
      { question: "Kann ich eine Fernwartung beenden?", answer: "Ja. Starte eine Fernwartung nur, wenn du die Unterstützung erwartet hast und den Ablauf verstanden hast. Du kannst die Verbindung jederzeit schließen. Gib Zugangscodes niemals an unerwartete Anrufer oder Nachrichten weiter." },
      { question: "Muss ich mein Passwort weitergeben?", answer: "Teile dein Passwort nicht in einer Nachricht und gib es nicht unaufgefordert weiter. Falls für einen konkreten Einrichtungsschritt eine Anmeldung nötig ist, besprechen wir vorher, wie du sie selbst sicher durchführen kannst." },
      { question: "Was ist, wenn ich einen verdächtigen Link geöffnet habe?", answer: "Gib keine weiteren Daten ein und übermittle keine Bestätigungscodes. Wenn du Anmeldedaten eingegeben hast, ändere sie möglichst über die offizielle Website oder App des betreffenden Dienstes und kontaktiere bei möglichem Zahlungsrisiko deine Bank. Beschreibe uns die Situation, ohne sensible Daten zu senden." },
    ],
  },
  {
    id: "geraete", number: "03", title: "Geräte & Einrichtung", intro: "Praktische Fragen rund um Computer, WLAN und neue Geräte.",
    items: [
      { question: "Welche Geräte könnt ihr unterstützen?", answer: "Die passende Unterstützung hängt vom Gerät, Betriebssystem und Anliegen ab. Beschreibe in deiner Anfrage möglichst genau, welches Gerät betroffen ist. Dann lässt sich besser einschätzen, wie wir weiterhelfen können." },
      { question: "Mein WLAN ist langsam oder instabil – was hilft?", answer: "Die Ursache kann am Endgerät, Router, Standort, Funkumgebung oder Anschluss liegen. Notiere, welche Geräte betroffen sind, wo das Problem auftritt und ob es zu bestimmten Zeiten passiert. Die tatsächliche WLAN-Abdeckung lässt sich oft erst in der Umgebung zuverlässig beurteilen." },
      { question: "Könnt ihr Daten auf ein neues Gerät übertragen?", answer: "Bei einer Geräteeinrichtung können wir zunächst klären, welche Daten du übernehmen möchtest und welche Möglichkeiten deine bisherigen und neuen Geräte bieten. Vor einer Übertragung sollte klar sein, welche Inhalte betroffen sind und ob eine aktuelle Sicherung vorhanden ist." },
      { question: "Was kann ich tun, wenn mein Computer sehr langsam ist?", answer: "Starte, wenn möglich, neu und notiere, ob das Problem dauerhaft oder nur bei bestimmten Programmen auftritt. Lösche nicht auf Verdacht Dateien oder installiere mehrere Optimierungstools. Eine Beschreibung des Verhaltens hilft bei der Fehlersuche." },
    ],
  },
  {
    id: "sicherheit", number: "04", title: "Sicherheit & Daten", intro: "Allgemeine Orientierung für einen umsichtigeren digitalen Alltag.",
    items: [
      { question: "Wie kann ich meine Konten besser schützen?", answer: "Verwende für jedes wichtige Konto ein eigenes, schwer zu erratendes Passwort und aktiviere – sofern verfügbar – eine zusätzliche Anmeldebestätigung. Ein Passwortmanager kann dabei helfen. Bewahre Wiederherstellungscodes sicher auf und teile sie nicht." },
      { question: "Brauche ich ein Backup?", answer: "Eine Sicherung hilft, wichtige Dateien nach Geräteausfall, Verlust oder versehentlichem Löschen wiederherzustellen. Überlege, welche Daten unverzichtbar sind, wo sie gesichert werden und wie du gelegentlich prüfst, ob sie wiederherstellbar sind. Synchronisierung allein ist nicht immer dasselbe wie ein unabhängiges Backup." },
      { question: "Wie erkenne ich Phishing?", answer: "Achte auf unerwartete Dringlichkeit, ungewöhnliche Absenderadressen, Links oder Anfragen nach Passwörtern und Codes. Öffne bei Unsicherheit die bekannte App oder tippe die offizielle Adresse selbst ein, statt einen Link aus der Nachricht zu nutzen." },
      { question: "Könnt ihr vollständige Sicherheit garantieren?", answer: "Nein – vollständige Sicherheit lässt sich nicht garantieren. Geräte, Software und Online-Dienste verändern sich laufend. Sinnvolle Einstellungen und Gewohnheiten können Risiken reduzieren, aber nicht jedes Risiko ausschließen." },
    ],
  },
  {
    id: "betreuung", number: "05", title: "IT-Betreuung für kleine Unternehmen", intro: "Fragen zur Unterstützung im Arbeitsalltag.",
    items: [
      { question: "Ist IT-Betreuung auch für Selbstständige und kleine Betriebe gedacht?", answer: "Die Leistungsübersicht richtet sich auch an Selbstständige und kleine Unternehmen. Ob und in welchem Umfang ein konkreter Bedarf unterstützt werden kann, klären wir anhand deiner Situation und der eingesetzten Systeme." },
      { question: "Gibt es feste Betreuungspakete oder Reaktionszeiten?", answer: "Auf dieser Seite werden keine festen Pakete oder Reaktionszeiten zugesagt. Wenn du regelmäßige Unterstützung suchst, beschreibe Umfang und Erwartungen in deiner Anfrage; mögliche Rahmenbedingungen müssen individuell geklärt werden." },
      { question: "Wir haben bereits eine IT-Ansprechperson – kann ich trotzdem fragen?", answer: "Ja, aber Änderungen an verwalteten Geräten, Konten oder Netzwerken solltest du zuerst mit der zuständigen IT-Ansprechperson abstimmen. So werden bestehende Sicherheits- und Supportabläufe berücksichtigt." },
    ],
  },
];

export type FaqProps = { initiallyOpen?: string };

export default function Faq({ initiallyOpen }: FaqProps = {}) {
  useSeo({
    title: "FAQ & Wissen – Fixpunkt IT",
    description: "Antworten zu Ablauf, Fernwartung, Datenschutz und Kosten der IT-Hilfe von Fixpunkt IT.",
    path: "/faq",
  });
  return (
    <main className="faq-page">
      <div className="sp-topline"><a href="/" className="sp-back"><ArrowLeft size={15} /> Zur Startseite</a><span>FIXPUNKT IT <i /> WISSEN &amp; ANTWORTEN</span></div>
      <header className="faq-hero"><div className="faq-hero-copy"><p className="sp-eyebrow"><span /> GUT ZU WISSEN</p><h1>Gute Fragen.<br /><em>Klare Antworten.</em></h1><p>Hier findest du Orientierung zu Anfragen, Fernwartung, Geräten und digitaler Sicherheit. Wenn deine Frage offen bleibt, erzähl uns einfach, worum es geht.</p><div className="sp-actions"><a className="sp-button sp-button-lime" href="/#kontakt">Frage stellen <ArrowUpRight size={17} /></a><a className="sp-textlink" href="/">Leistungen ansehen <ArrowRight size={15} /></a></div></div><aside className="faq-hero-card"><CircleHelp size={26} strokeWidth={1.5} /><span>ORIENTIERUNG STATT FACHCHINESISCH</span><p>Antworten, die dir helfen, den nächsten Schritt besser einzuschätzen.</p></aside></header>
      <div className="faq-index" aria-label="Themenübersicht"><span>THEMEN</span>{faqGroups.map((group) => <a key={group.id} href={`#${group.id}`}>{group.number} <span>{group.title}</span><ArrowUpRight size={13} /></a>)}</div>
      <div className="faq-groups">{faqGroups.map((group) => <section className="faq-group" id={group.id} key={group.id}><div className="faq-group-intro"><span className="faq-group-number">{group.number} / 05</span><h2>{group.title}</h2><p>{group.intro}</p></div><div className="faq-questions">{group.items.map((item, index) => <details className="faq-item" key={item.question} open={initiallyOpen === `${group.id}-${index}`}><summary><span>{item.question}</span><ChevronDown size={18} aria-hidden="true" /></summary><div className="faq-answer"><p>{item.answer}</p></div></details>)}</div></section>)}</div>
      <aside className="faq-safety"><span><ShieldCheck size={20} /></span><div><strong>Bitte keine Zugangsdaten senden.</strong><p>Passwörter, Bestätigungscodes und Wiederherstellungsschlüssel gehören nicht in ein Kontaktformular oder eine normale E-Mail.</p></div></aside>
      <section className="sp-bottom-cta faq-cta"><div><p className="sp-eyebrow"><span /> DEINE FRAGE IST NICHT DABEI?</p><h2>Frag uns <em>direkt.</em></h2><p>Eine kurze Beschreibung reicht. Gemeinsam können wir herausfinden, was der passende nächste Schritt ist.</p></div><div className="sp-bottom-actions"><a className="sp-button sp-button-lime" href="/#kontakt"><MessageCircle size={16} /> Kontakt aufnehmen <ArrowUpRight size={16} /></a><a className="sp-button sp-button-outline" href="/">Zur Startseite <ArrowRight size={16} /></a></div></section>
    </main>
  );
}
