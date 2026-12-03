// Hero playback: the terminal prints each "ready" line and the matching frame sharpens,
// the way photos arrive after `fotoree push`. Without JS, or with reduced motion, the
// finished state is shown as-is.
(function playSheet() {
  const sheet = document.querySelector(".sheet");
  if (!sheet || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const lines = [...sheet.querySelectorAll(".terminal .line")];
  const frames = new Map([...sheet.querySelectorAll(".frame")].map((f) => [f.dataset.frame, f]));
  sheet.classList.add("is-playing");

  let i = 0;
  const step = () => {
    const line = lines[i++];
    if (!line) return;
    line.classList.add("is-shown");
    frames.get(line.dataset.frame)?.classList.add("is-ready");
    setTimeout(step, line.dataset.frame === "8" ? 500 : 330);
  };
  setTimeout(step, 700);
})();

// Where the visitor came from: the utm_source on links from the README, setup.sh, the
// Cloud Shell guide and the "Made with fotoree" footer. Saved as the contact's Loops
// "source", so sign-ups can be counted by where they came from.
const source = (() => {
  const tag = new URLSearchParams(location.search).get("utm_source") || "";
  return /^[a-z0-9_-]{1,40}$/i.test(tag) ? tag.toLowerCase() : "fotoree.com";
})();

// Waitlist forms post to Loops (https://loops.so). Set data-loops-form-id on each form
// to the form ID from Loops: Forms → your form → "Form endpoint".
//
// The optional questions (data-survey) are saved as Loops contact properties, named by
// each field's data-loops-prop. Those properties must exist in Loops first (Settings →
// API → contact properties, type string). Unanswered questions aren't sent, so skipping
// them signs up exactly as before. A form can only set them on a new contact: someone
// already on the list keeps their earlier answers.
document.querySelectorAll("form.waitlist").forEach((form) => {
  const status = form.querySelector("[data-status]");
  const button = form.querySelector("button");
  const input = form.querySelector('input[type="email"]');
  const initialNote = status.textContent;
  const survey = form.querySelector("[data-survey]");

  // The questions stay out of the way until someone starts typing an email.
  if (survey) {
    survey.hidden = true;
    const reveal = () => { if (input.value.trim()) survey.hidden = false; };
    input.addEventListener("input", reveal);
    reveal();
  }

  const answers = () => {
    const out = {};
    form.querySelectorAll("[data-loops-prop]").forEach((field) => {
      const value = field.type === "checkbox" ? (field.checked ? field.value : "") : field.value;
      if (value) out[field.dataset.loopsProp] = value;
    });
    return out;
  };

  const show = (text, state) => {
    status.textContent = text;
    if (state) status.dataset.state = state;
    else delete status.dataset.state;
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (form.elements.website.value) return; // honeypot: bots fill hidden fields

    const email = input.value.trim();
    if (!input.checkValidity() || !email) {
      show("Enter an email address like you@example.com.", "error");
      input.focus();
      return;
    }

    const formId = form.dataset.loopsFormId;
    if (!formId || formId.startsWith("YOUR_")) {
      show("The waitlist isn't connected yet: set data-loops-form-id in index.html.", "error");
      return;
    }

    button.disabled = true;
    show("Joining…");
    try {
      const res = await fetch(`https://app.loops.so/api/newsletter-form/${encodeURIComponent(formId)}`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ email, source, ...answers() }).toString(),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success !== false) {
        form.reset();
        if (survey) survey.hidden = true;
        show("You're on the list. We'll email you when fotoree launches.", "ok");
      } else if (res.status === 429) {
        show("Too many tries from this connection. Wait a minute, then join again.", "error");
      } else {
        show(`That didn't go through${data.message ? `: ${data.message}` : ""}. Check the address and try again.`, "error");
      }
    } catch {
      show("Couldn't reach the waitlist. Check your connection and try again.", "error");
    } finally {
      button.disabled = false;
    }
  });

  input.addEventListener("input", () => {
    if (status.dataset.state === "error") show(initialNote);
  });
});
