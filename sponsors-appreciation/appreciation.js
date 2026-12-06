/* =========================================================
   Binibining Sindangan 2026 — Sponsors' Appreciation Night
   The shared ../script.js runs the curtain, music and scroll effects;
   this file adds the timeline animation, the live marker and the calendar buttons.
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
      "Dress code: Modern Cocktail Elegance (Burgundy, Champagne, Taupe, Navy, Emerald, Charcoal or Classic Black).\n" +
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

/* ---- Timeline: light each moment as it scrolls into view ---- */
(function timeline() {
  let waiting = [...document.querySelectorAll(".guide__item, li.guide__act")];
  let queued = false;
  // Light every row whose top has come above the lower part of the screen,
  // including rows passed in one jump (a link, or a fast flick down the page).
  function check() {
    queued = false;
    const line = window.innerHeight * 0.86;
    let n = 0;
    waiting = waiting.filter((el) => {
      const top = el.getBoundingClientRect().top;
      if (top > line) return true;
      const delay = top < 0 ? 0 : n++ * 110;
      setTimeout(() => el.classList.add("is-lit"), delay);
      return false;
    });
    if (!waiting.length) {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    }
  }
  function onScroll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(check);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  check();
})();

/* ---- Live on December 15: mark what is happening now ----
   To preview, add ?preview=20:05 (Philippine time, 24-hour) to the address. */
(function live() {
  const DAY = "2026-12-15";
  const END = new Date(DAY + "T22:45:00+08:00").getTime(); // a little after the recessional
  const items = [...document.querySelectorAll(".guide__item[data-start]")].map((el) => ({
    el,
    at: new Date(DAY + "T" + el.dataset.start + ":00+08:00").getTime(),
  }));
  const banner = document.getElementById("guideLive");
  const preview = /^\d{1,2}:\d{2}$/.test(new URLSearchParams(location.search).get("preview") || "")
    ? new Date(DAY + "T" + new URLSearchParams(location.search).get("preview").padStart(5, "0") + ":00+08:00").getTime()
    : null;
  let current = null;

  function tick() {
    const now = preview || Date.now();
    const on = now >= items[0].at && now < END;
    const next = on ? items.filter((i) => i.at <= now).pop() : null;
    if ((next && next.el) === current) return;
    current = next && next.el;
    document.querySelectorAll(".guide__now").forEach((b) => b.remove());
    items.forEach((i) => {
      i.el.classList.toggle("is-now", i.el === current);
      i.el.classList.toggle("is-past", !!next && i.at < next.at);
    });
    banner.hidden = !current;
    if (!current) return;
    const title = current.querySelector("h3");
    const badge = document.createElement("p");
    badge.className = "guide__now";
    badge.innerHTML = '<i aria-hidden="true"></i>Happening now';
    title.before(badge);
    banner.querySelector("b").textContent = title.textContent;
  }

  banner.addEventListener("click", (e) => {
    e.preventDefault();
    if (current) current.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  tick();
  if (!preview) setInterval(tick, 30000);
})();
