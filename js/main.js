// Germoglio — JavaScript minimo. Il sito funziona anche senza.
// La classe .js viene aggiunta da js-attivo.js, caricato nel <head>.

document.addEventListener("DOMContentLoaded", () => {
  // Menu su schermi stretti
  const bottone = document.querySelector(".testata__menu");
  const nav = document.getElementById("navigazione");
  if (bottone && nav) {
    const chiudi = () => {
      bottone.setAttribute("aria-expanded", "false");
      nav.classList.remove("aperta");
    };
    bottone.addEventListener("click", () => {
      const aperto = bottone.getAttribute("aria-expanded") === "true";
      bottone.setAttribute("aria-expanded", String(!aperto));
      nav.classList.toggle("aperta", !aperto);
      if (!aperto) nav.querySelector("a")?.focus();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("aperta")) {
        chiudi();
        bottone.focus();
      }
    });
  }
});

// Modulo di richiesta: validazione accessibile e modalità dimostrativa.
// In modalità "demo" (src/_data/site.json → form.mode) nessun dato lascia il browser.
document.addEventListener("DOMContentLoaded", () => {
  const modulo = document.querySelector("form.modulo");
  if (!modulo) return;
  modulo.noValidate = true;

  const campo = (id) => document.getElementById(id);
  const recapito = campo("recapito");
  const etichettaRecapito = campo("recapito-etichetta");
  const riepilogo = campo("riepilogo-errori");
  // Pagina di conferma, relativa a questa pagina: funziona anche con un prefisso (es. /germoglio/).
  const grazie = new URL("grazie/", location.href.split(/[?#]/)[0]).href;

  // Specialità preimpostata da ?specialita=…
  const richiesta = new URLSearchParams(location.search).get("specialita");
  if (richiesta && modulo.specialita.querySelector(`option[value="${CSS.escape(richiesta)}"]`)) {
    modulo.specialita.value = richiesta;
  }

  // Il campo recapito cambia in base al canale scelto
  const aggiornaCanale = () => {
    const email = modulo.canale.value === "email";
    recapito.type = email ? "email" : "tel";
    recapito.autocomplete = email ? "email" : "tel";
    recapito.inputMode = email ? "email" : "tel";
    etichettaRecapito.textContent = email ? "Indirizzo email" : "Numero di telefono";
  };
  modulo.querySelectorAll('input[name="canale"]').forEach((r) => r.addEventListener("change", aggiornaCanale));
  aggiornaCanale();

  const regole = [
    ["nome", () => modulo.nome.value.trim().length >= 2, "Scrivi il tuo nome e cognome."],
    ["eta", () => {
      const v = modulo.eta.value.trim();
      const n = Number(v);
      const max = modulo.eta_unita.value === "mesi" ? 24 : 18;
      return v !== "" && Number.isInteger(n) && n >= 0 && n <= max;
    }, "Indica l’età del bambino: un numero intero, fino a 18 anni o 24 mesi."],
    ["specialita", () => modulo.specialita.value !== "", "Scegli una specialità, oppure “Non so”."],
    ["recapito", () => {
      const v = recapito.value.trim();
      return modulo.canale.value === "email"
        ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
        : /^\+?[\d\s.\-()]{6,20}$/.test(v);
    }, () => modulo.canale.value === "email" ? "Scrivi un indirizzo email valido." : "Scrivi un numero di telefono valido."],
    ["consenso", () => modulo.consenso.checked, "Per inviare la richiesta serve il consenso al trattamento dei dati."],
  ];

  const segna = (id, messaggio) => {
    const input = campo(id);
    const errore = campo(id + "-errore");
    if (messaggio) {
      errore.textContent = messaggio;
      errore.hidden = false;
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", errore.id);
    } else {
      errore.hidden = true;
      input.removeAttribute("aria-invalid");
      input.removeAttribute("aria-describedby");
    }
  };

  modulo.addEventListener("submit", (evento) => {
    const errori = [];
    for (const [id, verifica, testo] of regole) {
      const ok = verifica();
      const messaggio = ok ? null : typeof testo === "function" ? testo() : testo;
      segna(id, messaggio);
      if (!ok) errori.push([id, messaggio]);
    }

    if (errori.length) {
      evento.preventDefault();
      const elenco = riepilogo.querySelector("ul");
      elenco.innerHTML = "";
      for (const [id, messaggio] of errori) {
        const voce = document.createElement("li");
        const link = document.createElement("a");
        link.href = "#" + id;
        link.textContent = messaggio;
        link.addEventListener("click", (e) => { e.preventDefault(); campo(id).focus(); });
        voce.append(link);
        elenco.append(voce);
      }
      riepilogo.hidden = false;
      riepilogo.focus();
      return;
    }
    riepilogo.hidden = true;

    // Campo esca compilato: probabilmente un bot. Non inviamo nulla.
    if (modulo.sito_web.value) {
      evento.preventDefault();
      location.href = grazie;
      return;
    }

    if (modulo.dataset.modalita === "demo") {
      evento.preventDefault();
      location.href = grazie;
    }
    // Altrimenti il modulo viene inviato normalmente all'endpoint indicato in action.
  });
});
