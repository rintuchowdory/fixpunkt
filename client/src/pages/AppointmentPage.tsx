import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Check, Clock3 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useSeo } from "@/hooks/useSeo";
import "./service-pages.css";
import "./portal.css";

export default function AppointmentPage() {
  useSeo({
    title: "Unverbindlicher Terminwunsch – Fixpunkt IT",
    description: "Wunschtermin für IT-Hilfe anfragen. Der Termin wird nach unserer Rückmeldung bestätigt.",
    path: "/termin",
  });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const appointment = trpc.support.requestAppointment.useMutation({
    onSuccess: () => { setSent(true); setError(""); },
    onError: error => setError(error.data?.code === "BAD_REQUEST" ? error.message : "Der Terminwunsch konnte gerade nicht gespeichert werden. Bitte versuche es erneut."),
  });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSent(false);
    setError("");
    appointment.mutate({
      name: String(form.get("name") || ""),
      email: String(form.get("email") || ""),
      phone: String(form.get("phone") || "") || undefined,
      subject: String(form.get("subject") || ""),
      preferredDate: String(form.get("preferredDate") || ""),
      message: String(form.get("message") || ""),
      // Honeypot: filled only by bots, the server drops those submissions.
      website: String(form.get("website") || ""),
    });
  };
  return <main className="appointment-page">
    <header className="portal-header"><a href="/" className="portal-back"><ArrowLeft size={16}/> Zur Startseite</a><span>FIXPUNKT IT <i/> TERMINWUNSCH</span></header>
    <section className="appointment-layout">
      <div className="appointment-intro"><p className="sp-eyebrow"><span/> TERMINWUNSCH</p><h1>Wann passt es<br/><em>dir am besten?</em></h1><p>Schick uns deinen Wunschtermin. Wir prüfen die Verfügbarkeit und melden uns zur manuellen Bestätigung. Deine Anfrage ist noch keine feste Buchung.</p><div className="appointment-note"><CalendarDays size={19}/><div><strong>Unverbindlich anfragen</strong><span>Erst nach unserer Rückmeldung ist ein Termin bestätigt.</span></div></div><div className="appointment-note"><Clock3 size={19}/><div><strong>Asynchroner Support</strong><span>Wir antworten persönlich, aber nicht als garantierter 24/7-Live-Support.</span></div></div></div>
      <form className="appointment-form" onSubmit={submit}>
        <p className="portal-kicker">DEIN WUNSCHTERMIN</p><h2>Erzähl uns kurz davon.</h2>
        <label htmlFor="appointment-name">Dein Name</label><input id="appointment-name" name="name" autoComplete="name" maxLength={160} required/>
        <label htmlFor="appointment-email">E-Mail-Adresse</label><input id="appointment-email" name="email" type="email" autoComplete="email" maxLength={320} required/>
        <label htmlFor="appointment-phone">Telefon (optional)</label><input id="appointment-phone" name="phone" type="tel" autoComplete="tel" maxLength={40}/>
        <label htmlFor="appointment-subject">Thema</label><select id="appointment-subject" name="subject" defaultValue="" required><option value="" disabled>Bitte auswählen</option><option>Computerhilfe</option><option>Fernwartung</option><option>Netzwerk &amp; WLAN</option><option>Geräteeinrichtung</option><option>Digitale Sicherheit</option><option>IT-Betreuung</option><option>Sonstiges</option></select>
        <label htmlFor="appointment-date">Wunschtermin oder Zeitraum</label><input id="appointment-date" name="preferredDate" type="datetime-local" required/>
        <label htmlFor="appointment-message">Wobei brauchst du Hilfe?</label><textarea id="appointment-message" name="message" rows={4} maxLength={10000} required placeholder="Eine kurze Beschreibung reicht …"/><p className="portal-hint">Bitte übermittle keine Passwörter oder Bestätigungscodes.</p><div className="form-trap" aria-hidden="true"><label htmlFor="appointment-website">Website</label><input id="appointment-website" name="website" type="text" tabIndex={-1} autoComplete="off" /></div>
        {error && <p role="alert" className="portal-error">{error}</p>}
        {sent && <p role="status" className="appointment-success"><Check size={16}/> Terminwunsch gespeichert. Wir melden uns, um den Termin manuell zu bestätigen.</p>}
        <button className="sp-button sp-button-lime" type="submit" disabled={appointment.isPending}>{appointment.isPending ? "Wird gespeichert …" : "Unverbindlich anfragen"}<ArrowRight size={17}/></button>
        <p className="appointment-footnote">Deine Anfrage wird auf dem Server gespeichert. Es wird keine automatische Kunden-E-Mail versendet.</p>
      </form>
    </section>
  </main>;
}
