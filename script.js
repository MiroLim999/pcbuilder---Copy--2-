/* ============================================================
   SCRIPT.JS – PC Builder Interactivity
   ============================================================ */

// -------------------------------------------------------
// SVG CONNECTOR LINES
// -------------------------------------------------------
function drawConnectors() {
  const svg = document.getElementById("connector-svg");
  const wrapper = document.getElementById("diagram-wrapper");
  if (!svg || !wrapper) return;

  // Clear previous lines
  svg.innerHTML = "";

  const pcImg = document.getElementById("pc-image");
  if (!pcImg) return;

  const wrapRect = wrapper.getBoundingClientRect();
  const pcRect = pcImg.getBoundingClientRect();

  // Center of the PC image (relative to diagram-wrapper)
  const cx = pcRect.left + pcRect.width / 2 - wrapRect.left;
  const cy = pcRect.top + pcRect.height / 2 - wrapRect.top;

  // All card IDs
  const cardIds = [
    "card-cpu",
    "card-cooler",
    "card-mobo",
    "card-ram",
    "card-gpu",
    "card-ssd",
    "card-psu",
    "card-case",
  ];

  cardIds.forEach((id) => {
    const card = document.getElementById(id);
    if (!card) return;

    const cardRect = card.getBoundingClientRect();
    const dot = card.dataset.dot; // "left" or "right"

    let x1, y1;
    if (dot === "right") {
      // Dot on the right side of card
      x1 = cardRect.right - wrapRect.left;
      y1 = cardRect.top + cardRect.height / 2 - wrapRect.top;
    } else {
      // Dot on the left side of card
      x1 = cardRect.left - wrapRect.left;
      y1 = cardRect.top + cardRect.height / 2 - wrapRect.top;
    }

    // Draw a smooth cubic bezier
    const dx = cx - x1;
    const cp1x = x1 + dx * 0.45;
    const cp2x = cx - dx * 0.45;
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute(
      "d",
      `M ${x1} ${y1} C ${cp1x} ${y1} ${cp2x} ${cy} ${cx} ${cy}`,
    );
    path.setAttribute("class", "connector-line");
    // Offset each line's animation slightly
    path.style.animationDelay = `${Math.random() * 1.2}s`;
    svg.appendChild(path);
  });
}

// Run on load and resize
window.addEventListener("load", () => {
  drawConnectors();
});

window.addEventListener("resize", () => {
  clearTimeout(window._resizeTimer);
  window._resizeTimer = setTimeout(drawConnectors, 120);
});

//test_miro

// -------------------------------------------------------
// CARD HOVER → highlight line
// -------------------------------------------------------
function setupCardHighlight() {
  const cardIds = [
    "card-cpu",
    "card-cooler",
    "card-mobo",
    "card-ram",
    "card-gpu",
    "card-ssd",
    "card-psu",
    "card-case",
  ];

  cardIds.forEach((id, i) => {
    const card = document.getElementById(id);
    if (!card) return;

    card.addEventListener("mouseenter", () => {
      const lines = document.querySelectorAll(".connector-line");
      lines.forEach((ln, j) => {
        if (j === i) {
          ln.style.opacity = "1";
          ln.style.strokeWidth = "2.5";
          ln.style.filter = "drop-shadow(0 0 4px rgba(108,71,255,0.7))";
        } else {
          ln.style.opacity = "0.15";
        }
      });
    });

    card.addEventListener("mouseleave", () => {
      const lines = document.querySelectorAll(".connector-line");
      lines.forEach((ln) => {
        ln.style.opacity = "0.45";
        ln.style.strokeWidth = "1.5";
        ln.style.filter = "";
      });
    });
  });
}

window.addEventListener("load", setupCardHighlight);

// -------------------------------------------------------
// MODAL
// -------------------------------------------------------
const overlay = document.getElementById("modal-overlay");
const btnCTA = document.getElementById("btn-build-cta");
const btnHdrBld = document.getElementById("btn-header-build");
const btnClose = document.getElementById("modal-close");
const btnCont = document.getElementById("btn-continue");
const btnChkout = document.getElementById("btn-checkout");

function openModal() {
  overlay.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  overlay.classList.remove("open");
  document.body.style.overflow = "";
}

btnCTA?.addEventListener("click", openModal);
btnHdrBld?.addEventListener("click", openModal);
btnClose?.addEventListener("click", closeModal);
btnCont?.addEventListener("click", closeModal);
overlay?.addEventListener("click", (e) => {
  if (e.target === overlay) closeModal();
});

btnChkout?.addEventListener("click", () => {
  closeModal();
  showToast("🎉 Order placed! Redirecting...");
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

// -------------------------------------------------------
// SAVE BUILD TOAST
// -------------------------------------------------------
const btnSave = document.getElementById("btn-save");
btnSave?.addEventListener("click", () => {
  btnSave.textContent = "♥ Build Saved!";
  btnSave.style.color = "#6C47FF";
  btnSave.style.borderColor = "#6C47FF";
  showToast("♡ Build saved to your list!");
  setTimeout(() => {
    btnSave.textContent = "♡ Save Build";
    btnSave.style.color = "";
    btnSave.style.borderColor = "";
  }, 2500);
});

function showToast(msg) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2800);
}

// -------------------------------------------------------
// INTERSECTION OBSERVER – entrance animations
// -------------------------------------------------------
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.animationPlayState = "running";
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 },
);

document
  .querySelectorAll(".component-card, .performance-panel, .center-pc-wrap")
  .forEach((el) => {
    el.style.animationPlayState = "paused";
    observer.observe(el);
  });

// -------------------------------------------------------
// PRICE COUNTER ANIMATION
// -------------------------------------------------------
function animatePrice(el, target, duration = 1200) {
  let start = null;
  const step = (ts) => {
    if (!start) start = ts;
    const progress = Math.min((ts - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = "$" + Math.round(eased * target).toLocaleString() + " ";
    const usdSpan = document.createElement("span");
    usdSpan.className = "usd";
    usdSpan.textContent = "USD";
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

window.addEventListener("load", () => {
  const priceEl = document.querySelector(".summary-price");
  if (priceEl) {
    setTimeout(() => animatePrice(priceEl, 899), 600);
  }
});

// -------------------------------------------------------
// RE-DRAW LINES after fonts/images load
// -------------------------------------------------------
document.fonts.ready.then(drawConnectors);
window.addEventListener("load", () => setTimeout(drawConnectors, 300));

// -------------------------------------------------------
// DRAG AND DROP – hold-to-drag (180ms hold OR 6px move)
// -------------------------------------------------------
function initDragAndDrop() {
  const cards = document.querySelectorAll(".component-card");
  let activeCard = null; // card being dragged
  let pendingCard = null; // card where mousedown happened (not yet dragging)
  let holdTimer = null;
  let startX = 0,
    startY = 0;
  let mouseDownX = 0,
    mouseDownY = 0;
  let isDragging = false;

  const HOLD_DELAY = 180; // ms before drag activates on hold
  const MOVE_THRESHOLD = 6; // px movement to also trigger drag

  cards.forEach((card) => {
    card.removeAttribute("draggable");
    card._tx = 0;
    card._ty = 0;

    card.addEventListener("mousedown", (e) => {
      if (e.target.closest("button") || e.target.closest("a")) return;
      e.preventDefault();

      pendingCard = card;
      mouseDownX = e.clientX;
      mouseDownY = e.clientY;
      isDragging = false;

      card.classList.add("hold-pending");

      holdTimer = setTimeout(() => {
        activateDrag(card, e.clientX, e.clientY);
      }, HOLD_DELAY);
    });
  });

  function activateDrag(card, clientX, clientY) {
    activeCard = card;
    isDragging = true;
    startX = clientX - activeCard._tx;
    startY = clientY - activeCard._ty;

    card.classList.remove("hold-pending");
    card.classList.add("dragging");
    card.style.transition = "none";
    card.style.animation = "none";
    document.body.style.userSelect = "none";
    document.body.style.cursor = "grabbing";
  }

  window.addEventListener("mousemove", (e) => {
    // Check movement threshold to auto-activate drag
    if (pendingCard && !isDragging) {
      const dx = e.clientX - mouseDownX;
      const dy = e.clientY - mouseDownY;
      if (Math.sqrt(dx * dx + dy * dy) >= MOVE_THRESHOLD) {
        clearTimeout(holdTimer);
        activateDrag(pendingCard, mouseDownX, mouseDownY);
      }
    }

    if (!activeCard || !isDragging) return;

    activeCard._tx = e.clientX - startX;
    activeCard._ty = e.clientY - startY;
    activeCard.style.setProperty("--tx", `${activeCard._tx}px`);
    activeCard.style.setProperty("--ty", `${activeCard._ty}px`);

    // Flip dot side based on position relative to the PC image
    const pcImg = document.getElementById("pc-image");
    if (pcImg) {
      const rect = activeCard.getBoundingClientRect();
      const pcRect = pcImg.getBoundingClientRect();
      activeCard.setAttribute(
        "data-dot",
        rect.left + rect.width / 2 < pcRect.left + pcRect.width / 2
          ? "right"
          : "left",
      );
    }

    drawConnectors();
  });

  window.addEventListener("mouseup", () => {
    clearTimeout(holdTimer);

    const wasClick = !!pendingCard && !isDragging;
    const clickTarget = pendingCard;

    if (pendingCard) {
      pendingCard.classList.remove("hold-pending");
      pendingCard = null;
    }

    if (activeCard) {
      activeCard.style.transition = "";
      activeCard.classList.remove("dragging");
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
      activeCard = null;
      isDragging = false;
      drawConnectors();
    }

    if (wasClick && clickTarget) openComponentModal(clickTarget);
  });
}

window.addEventListener("load", initDragAndDrop);

// -------------------------------------------------------
// COMPONENT CATALOG
// -------------------------------------------------------
const CATALOG = {
  "card-cpu": {
    label: "PROCESSOR",
    title: "Choose a Processor",
    icon: `<svg viewBox="0 0 20 20" fill="none"><rect x="5" y="5" width="10" height="10" rx="2" stroke="currentColor" stroke-width="1.5"/><path d="M8 2v3M12 2v3M8 15v3M12 15v3M2 8h3M2 12h3M15 8h3M15 12h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    options: [
      {
        id: "ryzen-5-5500",
        name: "AMD Ryzen 5 5500",
        specs: ["6C / 12T", "4.2 GHz Boost", "AM4"],
        price: 149,
        image: "assets/cpu_ryzen.png",
      },
      {
        id: "ryzen-5-5600x",
        name: "AMD Ryzen 5 5600X",
        specs: ["6C / 12T", "4.6 GHz Boost", "AM4"],
        price: 199,
        image: "assets/cpu_ryzen.png",
      },
      {
        id: "ryzen-7-5800x",
        name: "AMD Ryzen 7 5800X",
        specs: ["8C / 16T", "4.7 GHz Boost", "AM4"],
        price: 279,
        image: "assets/cpu_ryzen.png",
      },
      {
        id: "i5-12400f",
        name: "Intel Core i5-12400F",
        specs: ["6C / 12T", "4.4 GHz Boost", "LGA1700"],
        price: 169,
        image: "assets/cpu_ryzen.png",
      },
      {
        id: "i7-12700k",
        name: "Intel Core i7-12700K",
        specs: ["12C / 20T", "5.0 GHz Boost", "LGA1700"],
        price: 349,
        image: "assets/cpu_ryzen.png",
      },
    ],
  },
  "card-cooler": {
    label: "CPU COOLER",
    title: "Choose a CPU Cooler",
    icon: `<svg viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="1.5"/><path d="M10 6v4l3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    options: [
      {
        id: "wraith-stealth",
        name: "AMD Wraith Stealth",
        specs: ["Stock Cooler", "Quiet & Efficient", "65W TDP"],
        price: 0,
        image: "assets/cpu_cooler.png",
      },
      {
        id: "hyper-212",
        name: "Cooler Master Hyper 212",
        specs: ["120mm Fan", "150W TDP", "Direct Contact"],
        price: 35,
        image: "assets/cpu_cooler.png",
      },
      {
        id: "nh-d15",
        name: "Noctua NH-D15",
        specs: ["Dual Tower", "250W TDP", "Ultra Silent"],
        price: 99,
        image: "assets/cpu_cooler.png",
      },
      {
        id: "arctic-f34",
        name: "ARCTIC Freezer 34",
        specs: ["120mm Fan", "200W TDP", "Push-Pull"],
        price: 40,
        image: "assets/cpu_cooler.png",
      },
      {
        id: "dark-rock-4",
        name: "be quiet! Dark Rock 4",
        specs: ["135mm Fan", "200W TDP", "Silent Wings 3"],
        price: 74,
        image: "assets/cpu_cooler.png",
      },
    ],
  },
  "card-mobo": {
    label: "MOTHERBOARD",
    title: "Choose a Motherboard",
    icon: `<svg viewBox="0 0 20 20" fill="none"><rect x="3" y="3" width="14" height="14" rx="2" stroke="currentColor" stroke-width="1.5"/><rect x="7" y="7" width="6" height="6" rx="1" stroke="currentColor" stroke-width="1.3"/></svg>`,
    options: [
      {
        id: "am4-matx",
        name: "AM4 Micro-ATX Generic",
        specs: ["AM4", "mATX", "DDR4"],
        price: 89,
        image: "assets/motherboard.png",
      },
      {
        id: "asus-b550m",
        name: "ASUS PRIME B550M-A",
        specs: ["AM4", "mATX", "PCIe 4.0"],
        price: 109,
        image: "assets/motherboard.png",
      },
      {
        id: "msi-b550",
        name: "MSI MAG B550 TOMAHAWK",
        specs: ["AM4", "ATX", "PCIe 4.0 M.2"],
        price: 159,
        image: "assets/motherboard.png",
      },
      {
        id: "gigabyte-b550",
        name: "GIGABYTE B550 AORUS Pro",
        specs: ["AM4", "ATX", "2.5G LAN"],
        price: 179,
        image: "assets/motherboard.png",
      },
      {
        id: "asrock-b450",
        name: "ASRock B450M PRO4",
        specs: ["AM4", "mATX", "DDR4"],
        price: 79,
        image: "assets/motherboard.png",
      },
    ],
  },
  "card-ram": {
    label: "MEMORY",
    title: "Choose Memory (RAM)",
    icon: `<svg viewBox="0 0 20 20" fill="none"><rect x="3" y="7" width="14" height="6" rx="1.5" stroke="currentColor" stroke-width="1.5"/><path d="M7 7V5M10 7V5M13 7V5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    options: [
      {
        id: "tforce-16gb",
        name: "TEAMGROUP T-FORCE 16GB",
        specs: ["DDR4 3200MHz", "2×8GB", "XMP 2.0"],
        price: 55,
        image: "assets/ram_memory.png",
      },
      {
        id: "corsair-16gb",
        name: "Corsair Vengeance LPX 16GB",
        specs: ["DDR4 3200MHz", "2×8GB", "Low Profile"],
        price: 65,
        image: "assets/ram_memory.png",
      },
      {
        id: "gskill-16gb",
        name: "G.Skill Trident Z Neo 16GB",
        specs: ["DDR4 3600MHz", "2×8GB", "RGB"],
        price: 89,
        image: "assets/ram_memory.png",
      },
      {
        id: "kingston-32gb",
        name: "Kingston Fury Beast 32GB",
        specs: ["DDR4 3200MHz", "2×16GB", "XMP 3.0"],
        price: 110,
        image: "assets/ram_memory.png",
      },
      {
        id: "crucial-16gb",
        name: "Crucial Ballistix 16GB",
        specs: ["DDR4 3600MHz", "2×8GB", "Aluminium"],
        price: 70,
        image: "assets/ram_memory.png",
      },
    ],
  },
  "card-gpu": {
    label: "GRAPHICS CARD",
    title: "Choose a Graphics Card",
    icon: `<svg viewBox="0 0 20 20" fill="none"><rect x="2" y="6" width="16" height="8" rx="1.5" stroke="currentColor" stroke-width="1.5"/><circle cx="13" cy="10" r="2" stroke="currentColor" stroke-width="1.3"/><circle cx="8" cy="10" r="2" stroke="currentColor" stroke-width="1.3"/></svg>`,
    options: [
      {
        id: "rtx-3060-12gb",
        name: "GIGABYTE RTX 3060 12GB",
        specs: ["12GB GDDR6", "DLSS / Ray Tracing", "192-bit"],
        price: 329,
        image: "assets/gpu_rtx3060.png",
      },
      {
        id: "rtx-3060ti",
        name: "GeForce RTX 3060 Ti",
        specs: ["8GB GDDR6", "DLSS / Ray Tracing", "256-bit"],
        price: 399,
        image: "assets/gpu_rtx3060.png",
      },
      {
        id: "rx-6700xt",
        name: "AMD Radeon RX 6700 XT",
        specs: ["12GB GDDR6", "FSR / Ray Tracing", "192-bit"],
        price: 369,
        image: "assets/gpu_rtx3060.png",
      },
      {
        id: "rtx-3070",
        name: "GeForce RTX 3070",
        specs: ["8GB GDDR6", "DLSS 2 / Ray Tracing", "256-bit"],
        price: 499,
        image: "assets/gpu_rtx3060.png",
      },
      {
        id: "rx-6600",
        name: "AMD Radeon RX 6600",
        specs: ["8GB GDDR6", "FSR", "128-bit"],
        price: 249,
        image: "assets/gpu_rtx3060.png",
      },
    ],
  },
  "card-ssd": {
    label: "STORAGE",
    title: "Choose a Storage Drive",
    icon: `<svg viewBox="0 0 20 20" fill="none"><rect x="3" y="6" width="14" height="8" rx="1.5" stroke="currentColor" stroke-width="1.5"/><path d="M7 10h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    options: [
      {
        id: "nvme-500gb",
        name: "NVMe SSD 500GB",
        specs: ["M.2 NVMe", "High Speed", "3500 MB/s"],
        price: 65,
        image: "assets/nvme_ssd.png",
      },
      {
        id: "samsung-1tb",
        name: "Samsung 870 EVO 1TB",
        specs: ["SATA SSD", "560 MB/s", '2.5" Form'],
        price: 89,
        image: "assets/nvme_ssd.png",
      },
      {
        id: "wd-sn850-1tb",
        name: "WD Black SN850 1TB",
        specs: ["M.2 NVMe PCIe 4", "7000 MB/s", "RGB"],
        price: 149,
        image: "assets/nvme_ssd.png",
      },
      {
        id: "crucial-1tb",
        name: "Crucial P3 1TB NVMe",
        specs: ["M.2 NVMe PCIe 3", "3500 MB/s", "DRAM-less"],
        price: 75,
        image: "assets/nvme_ssd.png",
      },
      {
        id: "seagate-2tb",
        name: "Seagate Barracuda 2TB HDD",
        specs: ["SATA HDD", "7200 RPM", '3.5" Form'],
        price: 55,
        image: "assets/nvme_ssd.png",
      },
    ],
  },
  "card-psu": {
    label: "POWER SUPPLY",
    title: "Choose a Power Supply",
    icon: `<svg viewBox="0 0 20 20" fill="none"><path d="M10 3L5 10h5l-1 7 6-8h-5l1-6z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
    options: [
      {
        id: "psu-650-bronze",
        name: "650W 80+ Bronze",
        specs: ["Reliable Power", "80+ Bronze", "ATX"],
        price: 79,
        image: "assets/psu_650w.png",
      },
      {
        id: "evga-650-gold",
        name: "EVGA SuperNOVA 650 G5",
        specs: ["Full Modular", "80+ Gold", "650W"],
        price: 109,
        image: "assets/psu_650w.png",
      },
      {
        id: "corsair-750",
        name: "Corsair RM750x",
        specs: ["Full Modular", "80+ Gold", "750W"],
        price: 129,
        image: "assets/psu_650w.png",
      },
      {
        id: "seasonic-750",
        name: "SeaSonic Focus GX-750",
        specs: ["Full Modular", "80+ Gold", "750W"],
        price: 139,
        image: "assets/psu_650w.png",
      },
      {
        id: "thermo-550",
        name: "Thermaltake Toughpower 550W",
        specs: ["Semi Modular", "80+ Gold", "550W"],
        price: 89,
        image: "assets/psu_650w.png",
      },
    ],
  },
  "card-case": {
    label: "CASE",
    title: "Choose a Case",
    icon: `<svg viewBox="0 0 20 20" fill="none"><rect x="5" y="2" width="10" height="16" rx="2" stroke="currentColor" stroke-width="1.5"/><circle cx="10" cy="13" r="1.5" stroke="currentColor" stroke-width="1.2"/><path d="M8 6h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    options: [
      {
        id: "white-matx",
        name: "White mATX Case",
        specs: ["Mesh Front", "Good Airflow", "mATX"],
        price: 69,
        image: "assets/pc_case_white.png",
      },
      {
        id: "nzxt-h510",
        name: "NZXT H510",
        specs: ["Tempered Glass", "ATX", "Cable Mgmt"],
        price: 79,
        image: "assets/pc_case_white.png",
      },
      {
        id: "fractal-pop",
        name: "Fractal Design Pop Air",
        specs: ["Mesh Front", "ATX", "Excellent Airflow"],
        price: 84,
        image: "assets/pc_case_white.png",
      },
      {
        id: "lancool-205m",
        name: "Lian Li LANCOOL 205M",
        specs: ["Mesh Panels", "mATX", "Dual Chamber"],
        price: 89,
        image: "assets/pc_case_white.png",
      },
      {
        id: "corsair-4000d",
        name: "Corsair 4000D Airflow",
        specs: ["Mesh Front", "ATX", "High Airflow"],
        price: 104,
        image: "assets/pc_case_white.png",
      },
    ],
  },
};

// Default selections (matches initial card content)
const selections = {
  "card-cpu": "ryzen-5-5500",
  "card-cooler": "wraith-stealth",
  "card-mobo": "am4-matx",
  "card-ram": "tforce-16gb",
  "card-gpu": "rtx-3060-12gb",
  "card-ssd": "nvme-500gb",
  "card-psu": "psu-650-bronze",
  "card-case": "white-matx",
};

// -------------------------------------------------------
// COMPONENT SELECTOR MODAL LOGIC
// -------------------------------------------------------
let activeCardId = null;
let currentSort = "default";
let currentSearch = "";

const compOverlay = document.getElementById("comp-overlay");
const compCloseBtn = document.getElementById("comp-close-btn");
const compSearchIn = document.getElementById("comp-search-input");
const compGrid = document.getElementById("comp-options-grid");

function openComponentModal(card) {
  const cardId = card.id;
  const cat = CATALOG[cardId];
  if (!cat) return;

  activeCardId = cardId;
  currentSort = "default";
  currentSearch = "";

  document.getElementById("comp-cat-label").textContent = cat.label;
  document.getElementById("comp-panel-title").textContent = cat.title;
  document.getElementById("comp-cat-badge").innerHTML = cat.icon;
  if (compSearchIn) compSearchIn.value = "";

  // Reset sort buttons
  document
    .querySelectorAll(".sort-btn")
    .forEach((b) => b.classList.remove("active"));
  document.getElementById("sort-default").classList.add("active");

  renderOptions();
  compOverlay.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeComponentModal() {
  compOverlay.classList.remove("open");
  document.body.style.overflow = "";
  activeCardId = null;
}

function renderOptions() {
  if (!activeCardId) return;
  const cat = CATALOG[activeCardId];
  let opts = [...cat.options];

  // Filter
  if (currentSearch) {
    const q = currentSearch.toLowerCase();
    opts = opts.filter(
      (o) =>
        o.name.toLowerCase().includes(q) ||
        o.specs.some((s) => s.toLowerCase().includes(q)),
    );
  }

  // Sort
  if (currentSort === "asc") opts.sort((a, b) => a.price - b.price);
  if (currentSort === "desc") opts.sort((a, b) => b.price - a.price);

  const selected = selections[activeCardId];

  compGrid.innerHTML = opts.length
    ? opts
        .map(
          (opt) => `
    <div class="comp-option-card ${opt.id === selected ? "selected" : ""}"
         data-option-id="${opt.id}" role="button" tabindex="0">
      <img src="${opt.image}" alt="${opt.name}" class="comp-option-img" />
      <div class="comp-option-info">
        <p class="comp-option-name">${opt.name}</p>
        <ul class="comp-option-specs">${opt.specs.map((s) => `<li>${s}</li>`).join("")}</ul>
      </div>
      <span class="comp-option-price ${opt.price === 0 ? "free" : ""}">
        ${opt.price === 0 ? "FREE" : "$" + opt.price}
      </span>
    </div>
  `,
        )
        .join("")
    : '<p class="comp-no-results">No components found. Try a different search.</p>';

  // Attach click listeners
  compGrid.querySelectorAll(".comp-option-card").forEach((el) => {
    el.addEventListener("click", () => selectOption(el.dataset.optionId));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") selectOption(el.dataset.optionId);
    });
  });
}

function selectOption(optionId) {
  if (!activeCardId) return;
  const cat = CATALOG[activeCardId];
  const opt = cat.options.find((o) => o.id === optionId);
  if (!opt) return;

  selections[activeCardId] = optionId;

  // Update the card in the diagram
  const card = document.getElementById(activeCardId);
  if (card) {
    const img = card.querySelector(".card-img");
    const name = card.querySelector(".card-name");
    const specs = card.querySelector(".card-specs");
    if (img) {
      img.src = opt.image;
      img.alt = opt.name;
    }
    if (name) name.innerHTML = opt.name;
    if (specs) specs.innerHTML = opt.specs.map((s) => `<li>${s}</li>`).join("");
  }

  // Update total price
  updateTotalPrice();

  // Close after selection with a brief delay for the checkmark to show
  renderOptions();
  setTimeout(closeComponentModal, 320);
}

function updateTotalPrice() {
  let total = 0;
  Object.entries(selections).forEach(([cardId, optId]) => {
    const opt = CATALOG[cardId]?.options.find((o) => o.id === optId);
    if (opt) total += opt.price;
  });
  const priceEl = document.querySelector(".summary-price");
  if (priceEl) animatePrice(priceEl, total);
}

// Sort buttons
document.querySelectorAll(".sort-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document
      .querySelectorAll(".sort-btn")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentSort = btn.dataset.sort;
    renderOptions();
  });
});

// Search input
compSearchIn?.addEventListener("input", (e) => {
  currentSearch = e.target.value;
  renderOptions();
});

// Close handlers
compCloseBtn?.addEventListener("click", closeComponentModal);
compOverlay?.addEventListener("click", (e) => {
  if (e.target === compOverlay) closeComponentModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && activeCardId) closeComponentModal();
});
