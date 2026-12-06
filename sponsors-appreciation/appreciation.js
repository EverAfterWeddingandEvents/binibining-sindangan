/* =========================================================
   Binibining Sindangan 2026 — Sponsors' Appreciation Night
   The shared ../script.js runs the curtain, music and scroll effects;
   this file only adds the two calendar buttons.
   ========================================================= */

(function calendar() {
  const e = {
    title: "Sponsors' Appreciation Night | Binibining Sindangan 2026",
    start: "2026-12-15T18:00:00+08:00", // 6:00 PM welcome reception, Philippine Time
    end: "2026-12-15T22:30:00+08:00",   // 10:30 PM recessional
    location: "3rd Floor, Municipal Building (beside the Mayor's Office), Sindangan, Zamboanga del Norte",
    description:
      "An Evening of Gratitude, Partnership and Celebration.\n" +
      "6:00 PM Welcome Reception and Fellowship. 7:00 PM Program Proper. 10:30 PM Recessional.\n" +
      "Dress code: Modern Cocktail Elegance (Burgundy, Champagne, Taupe, Navy, Charcoal or Classic Black).\n" +
      "Contact: (0915) 227 6737 / (065) 917 8385",
  };
  const stamp = (iso) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc = (t) => t.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");

  document.getElementById("gcalLink").href =
    "https://calendar.google.com/calendar/render?" +
    new URLSearchParams({
      action: "TEMPLATE",
      text: e.title,
      dates: stamp(e.start) + "/" + stamp(e.end),
      details: e.description,
      location: e.location,
    });

  document.getElementById("icsButton").addEventListener("click", () => {
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Binibining Sindangan 2026//appreciation//EN",
      "BEGIN:VEVENT",
      "UID:appreciation-2026@binibining-sindangan",
      "DTSTAMP:" + stamp(new Date().toISOString()),
      "DTSTART:" + stamp(e.start),
      "DTEND:" + stamp(e.end),
      "SUMMARY:" + esc(e.title),
      "DESCRIPTION:" + esc(e.description),
      "LOCATION:" + esc(e.location),
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "binibining-sindangan-sponsors-appreciation-night.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  });
})();
