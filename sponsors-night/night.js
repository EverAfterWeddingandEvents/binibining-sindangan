/* =========================================================
   Binibining Sindangan 2026 — Sponsors' Night, with photographs from the Reveal
   Runs after ../script.js, which provides RSVP_ENDPOINT, reduceMotion
   and goldBurst, plus the curtain, music and scroll effects.
   ========================================================= */

const EVENTS = {
  night: {
    name: "Sponsors’ Appreciation Night",
    title: "Sponsors' Appreciation Night | Binibining Sindangan 2026",
    start: "2026-12-15T18:00:00+08:00", // 6:00 PM welcome reception, Philippine Time
    end: "2026-12-15T22:30:00+08:00",   // 10:30 PM recessional
    location: "3rd Floor, Municipal Building (beside the Mayor's Office), Sindangan, Zamboanga del Norte",
    description:
      "An Evening of Gratitude, Partnership and Celebration.\n" +
      "6:00 PM Welcome Reception and Fellowship. 7:00 PM Program Proper. 10:30 PM Recessional.\n" +
      "Dress code: Modern Cocktail Elegance (Burgundy, Champagne, Taupe, Navy, Emerald, Charcoal or Classic Black).\n" +
      "Contact: (0915) 227 6737 / (065) 917 8385",
  },
};

/* ---- Add to calendar ---- */
(function calendar() {
  const stamp = (iso) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc = (t) => t.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");

  document.querySelectorAll("[data-gcal]").forEach((link) => {
    const e = EVENTS[link.dataset.gcal];
    link.href =
      "https://calendar.google.com/calendar/render?" +
      new URLSearchParams({
        action: "TEMPLATE",
        text: e.title,
        dates: stamp(e.start) + "/" + stamp(e.end),
        details: e.description,
        location: e.location,
      });
  });

  document.querySelectorAll("[data-ics]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const key = btn.dataset.ics;
      const e = EVENTS[key];
      const ics = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Binibining Sindangan 2026//" + key + "//EN",
        "BEGIN:VEVENT",
        "UID:" + key + "-2026@binibining-sindangan",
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
      a.download = "binibining-sindangan-sponsors-night.ics";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    })
  );
})();

/* ---- Photographs from the Reveal: "View all" and the full-screen viewer ---- */
(function gallery() {
  const grid = document.getElementById("gallery");
  if (!grid) return;
  const shots = Array.from(grid.querySelectorAll(".shot"));

  // The set opens folded to its first nine photographs.
  const more = document.getElementById("galleryMore");
  if (more && grid.querySelector(".shot--more")) {
    more.hidden = false;
    more.querySelector("button").addEventListener("click", (event) => {
      grid.classList.add("is-open");
      event.currentTarget.setAttribute("aria-expanded", "true");
      more.hidden = true;
      const first = grid.querySelector(".shot--more");
      if (first) first.focus({ preventScroll: true });
    });
  }

  const box = document.getElementById("lightbox");
  if (!box || typeof box.showModal !== "function") return; // older browsers simply open the photograph itself

  const img = document.getElementById("lightboxImg");
  const count = document.getElementById("lightboxCount");
  const stage = box.querySelector(".lightbox__stage");
  const pad = (n) => String(n).padStart(2, "0");
  let index = 0;
  let ticket = 0;

  function show(i, dir) {
    index = (i + shots.length) % shots.length;
    const shot = shots[index];
    const mine = ++ticket;
    img.classList.remove("is-shown", "is-dragging");
    img.style.transform = "";
    img.style.setProperty("--from", (dir || 0) * 36 + "px");
    count.textContent = pad(index + 1) + " / " + pad(shots.length);

    const loader = new Image();
    loader.onload = loader.onerror = () => {
      if (mine !== ticket) return; // a newer photograph was asked for meanwhile
      img.src = shot.href;
      img.alt = shot.querySelector("img").alt;
      requestAnimationFrame(() => requestAnimationFrame(() => img.classList.add("is-shown")));
      // Have the neighbours ready for the next tap or swipe.
      [1, -1].forEach((step) => {
        new Image().src = shots[(index + step + shots.length) % shots.length].href;
      });
    };
    loader.src = shot.href;
  }

  function open(i) {
    show(i, 0);
    box.showModal();
    document.documentElement.classList.add("is-viewing");
    // The phone's Back button closes the viewer instead of leaving the invitation.
    history.pushState({ lightbox: true }, "");
  }

  shots.forEach((shot, i) =>
    shot.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button) return;
      event.preventDefault();
      open(i);
    })
  );

  box.querySelectorAll("[data-dir]").forEach((b) =>
    b.addEventListener("click", () => show(index + Number(b.dataset.dir), Number(b.dataset.dir)))
  );
  box.querySelector("[data-close]").addEventListener("click", () => box.close());
  stage.addEventListener("click", (event) => {
    if (event.target === stage) box.close();
  });
  box.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") show(index + 1, 1);
    else if (event.key === "ArrowLeft") show(index - 1, -1);
  });

  box.addEventListener("close", () => {
    document.documentElement.classList.remove("is-viewing");
    ticket++;
    if (history.state && history.state.lightbox) history.back();
    // Return to the photograph that was last on screen, opening the folded set if it lives there.
    const shot = shots[index];
    if (shot.classList.contains("shot--more")) {
      grid.classList.add("is-open");
      if (more) more.hidden = true;
    }
    shot.focus({ preventScroll: true });
    shot.scrollIntoView({ block: "nearest" });
  });
  window.addEventListener("popstate", () => {
    if (box.open) box.close();
  });

  // Swipe left or right; the photograph follows the finger.
  let startX = 0;
  let startY = 0;
  let dragging = false;
  stage.addEventListener(
    "touchstart",
    (event) => {
      dragging = event.touches.length === 1;
      startX = event.touches[0].clientX;
      startY = event.touches[0].clientY;
    },
    { passive: true }
  );
  stage.addEventListener(
    "touchmove",
    (event) => {
      if (!dragging) return;
      if (event.touches.length > 1) {
        dragging = false; // a pinch, not a swipe
        img.classList.remove("is-dragging");
        img.style.transform = "";
        return;
      }
      const dx = event.touches[0].clientX - startX;
      const dy = event.touches[0].clientY - startY;
      if (Math.abs(dx) < Math.abs(dy)) return;
      img.classList.add("is-dragging");
      img.style.transform = "translateX(" + dx * 0.6 + "px)";
    },
    { passive: true }
  );
  stage.addEventListener("touchend", (event) => {
    if (!dragging) return;
    dragging = false;
    const dx = event.changedTouches[0].clientX - startX;
    const dy = event.changedTouches[0].clientY - startY;
    img.classList.remove("is-dragging");
    img.style.transform = "";
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) show(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
})();

/* ---- RSVP ---- */
(function rsvp() {
  const form = document.getElementById("eventsForm");
  const status = document.getElementById("formStatus");
  const submitBtn = document.getElementById("submitBtn");
  const thanks = document.getElementById("thanks");

  const clamp = (input) => {
    const n = Math.min(10, Math.max(1, parseInt(input.value, 10) || 1));
    input.value = n;
    return n;
  };

  // The yes/no answer shows or hides the seat stepper.
  const blocks = {};
  form.querySelectorAll(".rsvp-event").forEach((block) => {
    const key = block.dataset.event;
    const seatsField = block.querySelector("[data-seats]");
    const seats = seatsField.querySelector("input");
    blocks[key] = { seats };
    block.querySelectorAll("[data-step]").forEach((b) =>
      b.addEventListener("click", () => {
        seats.value = (parseInt(seats.value, 10) || 1) + Number(b.dataset.step);
        clamp(seats);
      })
    );
    seats.addEventListener("change", () => clamp(seats));
    block.querySelectorAll('input[type="radio"]').forEach((r) =>
      r.addEventListener("change", () => {
        seatsField.hidden = form[key].value !== "Yes";
      })
    );
  });

  function setError(input, message) {
    const field = input.closest(".field");
    let note = field.querySelector(".field__error");
    field.classList.toggle("has-error", Boolean(message));
    input.setAttribute("aria-invalid", message ? "true" : "false");
    if (!message) {
      if (note) note.remove();
      return;
    }
    if (!note) {
      note = document.createElement("p");
      note.className = "field__error";
      field.appendChild(note);
    }
    note.textContent = message;
  }

  function validate() {
    const checks = [
      [form.name, (v) => (v ? "" : "Please enter your name.")],
      [form.company, (v) => (v ? "" : "Please enter your company or organization.")],
      [form.phone, (v) => (v.replace(/\D/g, "").length >= 7 ? "" : "Please enter a contact number we can reach.")],
      [form.email, (v) => (!v || /^\S+@\S+\.\S+$/.test(v) ? "" : "That email address doesn't look right.")],
    ];
    let firstBad = null;
    checks.forEach(([input, rule]) => {
      const message = rule(input.value.trim());
      setError(input, message);
      if (message && !firstBad) firstBad = input;
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }

  form.querySelectorAll("input, textarea").forEach((el) =>
    el.addEventListener("input", () => {
      if (el.closest(".field")?.classList.contains("has-error")) setError(el, "");
    })
  );

  function showThanks(data) {
    const going = data.night === "Yes";
    document.getElementById("thanksTitle").textContent = going ? "See you there!" : "Thank you!";
    document.getElementById("thanksText").textContent = going
      ? "Your RSVP has been received. We look forward to seeing you at the Sponsors’ Appreciation Night on December 15."
      : "Thank you for letting us know. We hope to see you at Binibining Sindangan 2026.";
    form.hidden = true;
    thanks.hidden = false;
    thanks.focus({ preventScroll: true });
    thanks.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    if (going && window.goldBurst) setTimeout(() => window.goldBurst(innerWidth / 2, innerHeight / 2, 120), 500);
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.className = "form__status";
    status.textContent = "";
    if (!validate()) return;
    if (form.website.value) return; // spam trap filled: silently drop

    const data = {
      form: "events",
      name: form.name.value.trim(),
      company: form.company.value.trim(),
      phone: form.phone.value.trim(),
      email: form.email.value.trim(),
      message: form.message.value.trim(),
      // The December 1 Reveal has passed and is no longer asked about. The RSVP sheet still has its
      // two columns and counts a missing answer as "Yes", so this keeps them at No / 0.
      reveal: "No",
      revealSeats: "0",
    };
    Object.keys(blocks).forEach((key) => {
      data[key] = form[key].value;
      data[key + "Seats"] = data[key] === "Yes" ? String(clamp(blocks[key].seats)) : "0";
    });

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";
    try {
      const res = await fetch(RSVP_ENDPOINT, { method: "POST", body: new URLSearchParams(data) });
      const out = await res.json();
      // An Apps Script that has not been updated yet would file this under the old gathering; treat that as a failure.
      if (!out.ok || out.form !== "events") throw new Error(out.error || "Not saved");
      showThanks(data);
    } catch (err) {
      console.error("RSVP failed:", err);
      status.classList.add("is-error");
      status.innerHTML =
        'We couldn’t send your RSVP. Please try again, or call <a href="tel:+639152276737">(0915) 227 6737</a>.';
      submitBtn.disabled = false;
      submitBtn.textContent = "Send RSVP";
    }
  });
})();
