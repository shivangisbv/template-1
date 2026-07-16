// ---------- mobile nav toggle ----------
(function () {
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (!toggle || !links) return;
  toggle.addEventListener("click", () => {
    links.classList.toggle("open");
  });
  links.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => links.classList.remove("open"))
  );
})();

// ---------- mark current nav link active ----------
(function () {
  const current = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((a) => {
    const href = a.getAttribute("href");
    if (href === current) a.classList.add("active");
  });
})();

// ---------- scroll-triggered reveal ----------
(function () {
  const targets = document.querySelectorAll(".observe");
  if (!targets.length) return;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  targets.forEach((t) => io.observe(t));
})();

// ---------- hero SVG "draws itself" using real path length ----------
(function () {
  document.querySelectorAll(".draft-line").forEach((path) => {
    if (typeof path.getTotalLength !== "function") return;
    const len = path.getTotalLength();
    path.style.strokeDasharray = len;
    path.style.strokeDashoffset = len;
    // restart the CSS animation now that dasharray matches the real path
    path.style.animation = "none";
    path.getBoundingClientRect();
    path.style.animation = "";
  });
})();

// ---------- contact form ----------
(function () {
  const form = document.getElementById("enquiry-form");
  if (!form) return;

  const statusBox = document.getElementById("form-status");
  const submitBtn = form.querySelector(".btn-submit");

  function clearErrors() {
    form.querySelectorAll(".field").forEach((f) => {
      f.classList.remove("has-error");
      const err = f.querySelector(".error");
      if (err) err.textContent = "";
    });
    statusBox.className = "form-status";
    statusBox.textContent = "";
  }

  function showFieldError(name, msg) {
    const field = form.querySelector(`[data-field="${name}"]`);
    if (!field) return;
    field.classList.add("has-error");
    const err = field.querySelector(".error");
    if (err) err.textContent = msg;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearErrors();

    const data = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      service: form.service.value,
      message: form.message.value.trim(),
    };

    // quick client-side check so users aren't waiting on a round trip for the basics
    let hasError = false;
    if (!data.name) { showFieldError("name", "Enter your name."); hasError = true; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) { showFieldError("email", "Enter a valid email address."); hasError = true; }
    if (!data.message) { showFieldError("message", "Tell us a bit about the project."); hasError = true; }
    if (hasError) return;

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";

    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();

      if (!res.ok) {
        if (result.errors) {
          Object.entries(result.errors).forEach(([field, msg]) => showFieldError(field, msg));
        }
        statusBox.className = "form-status err";
        statusBox.textContent = "Please fix the highlighted fields and try again.";
        return;
      }

      statusBox.className = "form-status ok";
      statusBox.textContent = result.message;
      form.reset();
    } catch (err) {
      statusBox.className = "form-status err";
      statusBox.textContent = "Something went wrong sending this — check your connection and try again.";
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Send enquiry";
    }
  });
})();
