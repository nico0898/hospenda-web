(() => {
  const site = document.getElementById("hospenda-web");
  const menuButton = site.querySelector(".menu-button");
  const navigation = site.querySelector(".navigation");
  const narrowLayout = window.matchMedia("(max-width: 760px)");
  const embedded = site.hasAttribute("data-embedded");

  function setMenu(open) {
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    navigation.classList.toggle("is-open", open);
  }

  menuButton.addEventListener("click", () => {
    setMenu(menuButton.getAttribute("aria-expanded") === "false");
  });
  narrowLayout.addEventListener("change", () => setMenu(false));
  navigation.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => setMenu(false));
  });
  if (embedded) {
    site.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener("click", event => {
        event.preventDefault();
        site.querySelector(link.getAttribute("href")).scrollIntoView();
      });
    });
  }

  const steps = [...site.querySelectorAll("[data-step]")];
  const screens = [...site.querySelectorAll("[data-screen]")];
  const previewLabel = site.querySelector("[data-preview-label]");

  function selectStep(step) {
    steps.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.step === step)));
    screens.forEach(screen => { screen.hidden = screen.dataset.screen !== step; });
    previewLabel.textContent = step === "link" ? "Vista del huésped" : "Panel del propietario";
  }

  steps.forEach(button => button.addEventListener("click", () => selectStep(button.dataset.step)));
  site.querySelectorAll("[data-next-step]").forEach(button => {
    button.addEventListener("click", () => {
      const step = button.dataset.nextStep;
      selectStep(step);
      const activeScreen = screens.find(screen => screen.dataset.screen === step);
      const nextControl = activeScreen.querySelector("button") || steps.find(choice => choice.dataset.step === step);
      nextControl.focus({ preventScroll: true });
    });
  });

  site.querySelectorAll("[data-open]").forEach(button => {
    button.addEventListener("click", () => {
      const dialog = site.querySelector("#" + button.dataset.open);
      dialog.showModal();
      if (embedded) {
        const anchor = button.getBoundingClientRect();
        const desiredTop = anchor.top + window.scrollY + (anchor.height - dialog.offsetHeight) / 2;
        const lastTop = document.documentElement.scrollHeight - dialog.offsetHeight - 12;
        dialog.style.top = Math.max(12, Math.min(desiredTop, lastTop)) + "px";
        dialog.scrollIntoView({ block: "nearest" });
      }
    });
  });

  site.querySelectorAll("dialog").forEach(dialog => {
    dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      const clickedOutside = event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom;
      if (clickedOutside) dialog.close();
    });
  });

  const demoForm = site.querySelector(".demo-form");
  const demoResult = site.querySelector(".demo-result");

  function simulateDemo() {
    if (!demoForm.reportValidity()) return;
    demoForm.reset();
    demoResult.textContent = "Solicitud simulada. Los datos se descartaron al terminar la prueba.";
  }

  demoForm.querySelector("[data-simulate]").addEventListener("click", simulateDemo);
  demoForm.addEventListener("submit", event => event.preventDefault());
  demoForm.addEventListener("keydown", event => {
    if (event.key === "Enter" && event.target.tagName === "INPUT") {
      event.preventDefault();
      simulateDemo();
    }
  });
  demoForm.addEventListener("input", () => { demoResult.textContent = ""; });

  const palettes = [...site.querySelectorAll("[data-choice]")];
  palettes.forEach(button => {
    button.addEventListener("click", () => {
      site.dataset.palette = button.dataset.choice;
      palettes.forEach(option => option.setAttribute("aria-pressed", String(option === button)));
    });
  });
})();
