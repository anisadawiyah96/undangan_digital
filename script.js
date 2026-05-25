const weddingDate = new Date("2026-12-12T08:00:00+07:00");
const root = document.documentElement;
const music = document.getElementById("bgMusic");
const themes = [
  ["#050713", "#11173a", "#5c4dff", "#ff7ab6"],
  ["#08091a", "#1b1842", "#7b5cff", "#ff8bbf"],
  ["#111028", "#34194b", "#b85cff", "#ff9b76"],
  ["#190d27", "#502153", "#ff64a8", "#ffb15f"],
  ["#251124", "#6b234e", "#ff7ab6", "#ffc46e"],
  ["#2f1522", "#713343", "#ff8d6b", "#f7d67a"],
  ["#35191c", "#83443a", "#ffb15f", "#ffe59a"],
  ["#251d19", "#755637", "#f7d67a", "#fff2bf"],
  ["#171513", "#695323", "#f7d67a", "#ffffff"],
  ["#0a0908", "#a47a2a", "#f7d67a", "#ffffff"]
];

function setTheme(index) {
  const theme = themes[index] || themes[0];
  root.style.setProperty("--bg-a", theme[0]);
  root.style.setProperty("--bg-b", theme[1]);
  root.style.setProperty("--accent", theme[2]);
  root.style.setProperty("--accent-2", theme[3]);
}

function updateCountdown() {
  const distance = Math.max(0, weddingDate - new Date());
  const seconds = Math.floor(distance / 1000);
  const values = {
    days: Math.floor(seconds / 86400),
    hours: Math.floor((seconds % 86400) / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
    seconds: seconds % 60
  };

  Object.entries(values).forEach(([key, value]) => {
    const el = document.getElementById(key);
    const next = key === "days" ? String(value).padStart(3, "0") : String(value).padStart(2, "0");
    if (el.textContent !== next) {
      el.textContent = next;
      el.classList.remove("tick");
      void el.offsetWidth;
      el.classList.add("tick");
    }
  });
}

function updateTimeline() {
  const section = document.querySelector(".timeline-section");
  const rect = section.getBoundingClientRect();
  const start = window.innerHeight * 0.55;
  const total = rect.height - window.innerHeight * 0.35;
  const progress = Math.min(1, Math.max(0, (start - rect.top) / total));
  root.style.setProperty("--line-progress", `${progress * 100}%`);
  root.style.setProperty("--glow-y", `${Math.min(88, Math.max(14, progress * 88))}vh`);
}

function observeReveals() {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("in-view");
    });
  }, { threshold: 0.16 });

  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  const panelObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      setTheme(Number(entry.target.dataset.theme || 0));
      document.querySelectorAll(".moment").forEach((item) => item.classList.remove("active"));
      if (entry.target.classList.contains("moment")) entry.target.classList.add("active");
    });
  }, { threshold: 0.45 });

  document.querySelectorAll("[data-theme], .moment").forEach((el) => panelObserver.observe(el));
}

document.getElementById("startJourney").addEventListener("click", async () => {
  try {
    await music.play();
  } catch (error) {
    console.info("Music playback waits for another user gesture.", error);
  }
  document.getElementById("countdown").scrollIntoView({ behavior: "smooth" });
});

document.addEventListener("pointermove", (event) => {
  root.style.setProperty("--mouse-x", `${event.clientX}px`);
  root.style.setProperty("--mouse-y", `${event.clientY}px`);
});

document.addEventListener("scroll", updateTimeline, { passive: true });

document.getElementById("rsvpForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const name = String(form.get("name")).trim();
  const guests = Number(form.get("guests"));
  const status = String(form.get("status"));
  if (!name) return;

  const li = document.createElement("li");
  li.innerHTML = `<strong>${escapeHtml(name)}</strong> - ${escapeHtml(status)} (${guests} orang)`;
  document.getElementById("guestList").prepend(li);
  event.currentTarget.reset();
  event.currentTarget.querySelector("[name='guests']").value = 1;
});

document.querySelectorAll(".copy-button").forEach((button) => {
  button.addEventListener("click", async () => {
    const text = button.dataset.copy;
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      const input = document.createElement("input");
      input.value = text;
      document.body.append(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
    showCopied(button);
  });
});

function showCopied(button) {
  const toast = document.getElementById("copyToast");
  const original = button.textContent;
  button.textContent = "Copied!";
  toast.classList.add("show");
  window.setTimeout(() => {
    button.textContent = original;
    toast.classList.remove("show");
  }, 1400);
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[char]));
}

updateCountdown();
updateTimeline();
observeReveals();
setInterval(updateCountdown, 1000);
