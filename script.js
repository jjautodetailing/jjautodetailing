const cursor = document.getElementById("cursor");
const cursorRing = document.getElementById("cursorRing");
const strip = document.getElementById("strip");
const referenceRow = document.querySelector(".reference-row");
const serviceCards = [...document.querySelectorAll(".svc-card")];
const addonChips = [...document.querySelectorAll(".addon-chip")];
const total = document.getElementById("total");
const totalNote = document.getElementById("total-note");
const priceBreakdown = document.getElementById("priceBreakdown");
const submitBooking = document.getElementById("submitBooking");
const modal = document.getElementById("modal");
const closeModal = document.getElementById("closeModal");
const confNum = document.getElementById("conf-num");
const year = document.getElementById("year");
const dateInput = document.getElementById("date");
const suvToggle = document.getElementById("suvToggle");
const truckToggle = document.getElementById("truckToggle");
const calendlySingleServiceUrl = "https://calendly.com/jjautodetailing-co/1-hour-detail";
const calendlyComboServiceUrl = "https://calendly.com/jjautodetailing-co/30min";

const stripItems = [
  "Hand Wash & Dry",
  "Interior Detail",
  "Exterior Detail",
  "Protector Wax",
  "Clay Bar",
  "Seat Extraction",
  "Pet Hair Removal",
  "Headlight Restoration",
  "Heavily Soiled",
  "Gloss Finish",
  "Luxury Service",
];

let addonTotal = 0;
let suvSelected = false;
let truckSelected = false;

if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  document.body.classList.add("cursor-enabled");

  window.addEventListener("mousemove", (event) => {
    const { clientX, clientY } = event;
    cursor.style.left = `${clientX}px`;
    cursor.style.top = `${clientY}px`;
    cursorRing.style.left = `${clientX}px`;
    cursorRing.style.top = `${clientY}px`;
  });
}

if (strip) {
  const content = stripItems
    .map((item) => `<div class="strip-item"><div class="strip-dot"></div>${item}</div>`)
    .join("");
  strip.innerHTML = content + content;
}

if (year) {
  year.textContent = new Date().getFullYear();
}

if (dateInput) {
  dateInput.min = new Date().toISOString().split("T")[0];
}

if (referenceRow && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          referenceRow.classList.add("is-visible");
          observer.disconnect();
        }
      });
    },
    { threshold: 0.2 }
  );

  observer.observe(referenceRow);
} else if (referenceRow) {
  referenceRow.classList.add("is-visible");
}

function getSelectedServices() {
  return serviceCards.filter((card) => card.classList.contains("selected"));
}

function getServiceTotal() {
  const selectedServices = getSelectedServices();
  const selectedKeys = selectedServices.map((card) => card.dataset.service);
  const hasExterior = selectedKeys.includes("exterior");
  const hasInterior = selectedKeys.includes("interior");
  const hasWax = selectedKeys.includes("wax");

  let amount = 0;

  if (hasExterior && hasInterior) {
    amount += 85;
  } else {
    if (hasExterior) {
      amount += 40;
    }

    if (hasInterior) {
      amount += 50;
    }
  }

  if (hasWax) {
    amount += 10;
  }

  if (suvSelected) {
    if (hasExterior) {
      amount += 5;
    }

    if (hasInterior) {
      amount += 10;
    }
  }

  if (truckSelected) {
    if (hasExterior) {
      amount += 15;
    }

    if (hasInterior) {
      amount += 20;
    }
  }

  return amount;
}

function getBreakdownItems() {
  const selectedServices = getSelectedServices();
  const selectedKeys = selectedServices.map((card) => card.dataset.service);
  const hasExterior = selectedKeys.includes("exterior");
  const hasInterior = selectedKeys.includes("interior");
  const hasWax = selectedKeys.includes("wax");
  const items = [];

  if (hasExterior && hasInterior) {
    items.push({ label: "Exterior + Interior Combo", amount: 85 });
  } else {
    if (hasExterior) {
      items.push({ label: "Exterior", amount: 40 });
    }

    if (hasInterior) {
      items.push({ label: "Interior", amount: 50 });
    }
  }

  if (hasWax) {
    items.push({ label: "Protector Wax", amount: 10 });
  }

  if (suvSelected && hasExterior) {
    items.push({ label: "SUV Exterior Add-On", amount: 5 });
  }

  if (suvSelected && hasInterior) {
    items.push({ label: "SUV Interior Add-On", amount: 10 });
  }

  if (truckSelected && hasExterior) {
    items.push({ label: "Truck Exterior Add-On", amount: 15 });
  }

  if (truckSelected && hasInterior) {
    items.push({ label: "Truck Interior Add-On", amount: 20 });
  }

  addonChips.forEach((chip) => {
    if (chip.classList.contains("active")) {
      items.push({
        label: chip.childNodes[0].textContent.trim(),
        amount: Number(chip.dataset.price || 0),
      });
    }
  });

  return items;
}

function getServiceLabel() {
  const selectedServices = getSelectedServices();
  if (!selectedServices.length) {
    return "Select a service";
  }

  const selectedKeys = selectedServices.map((card) => card.dataset.service);
  const hasExterior = selectedKeys.includes("exterior");
  const hasInterior = selectedKeys.includes("interior");
  const hasWax = selectedKeys.includes("wax");
  const labels = [];

  if (hasExterior && hasInterior) {
    labels.push("Exterior + Interior");
  } else {
    if (hasExterior) {
      labels.push("Exterior");
    }
    if (hasInterior) {
      labels.push("Interior");
    }
  }

  if (hasWax) {
    labels.push("Protector Wax");
  }

  if (suvSelected && (hasExterior || hasInterior)) {
    labels.push("SUV");
  }

  if (truckSelected && (hasExterior || hasInterior)) {
    labels.push("Truck");
  }

  return labels.join(" + ");
}

function updateTotal() {
  const breakdownItems = getBreakdownItems();
  const amount = getServiceTotal() + addonTotal;
  total.textContent = `$${amount}`;
  totalNote.textContent = getServiceLabel() + (addonTotal ? " + add-ons" : "");

  if (priceBreakdown) {
    priceBreakdown.innerHTML = breakdownItems.length
      ? breakdownItems
          .map(
            (item) =>
              `<div class="price-breakdown-item"><span>${item.label}</span><strong>$${item.amount}</strong></div>`
          )
          .join("")
      : `<div class="price-breakdown-item"><span>Select a service to build your estimate</span><strong>$0</strong></div>`;
  }
}

serviceCards.forEach((card) => {
  card.addEventListener("click", () => {
    card.classList.toggle("selected");
    updateTotal();
  });
});

addonChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chip.classList.toggle("active");
    const price = Number(chip.dataset.price || 0);
    addonTotal += chip.classList.contains("active") ? price : -price;
    updateTotal();
  });
});

suvToggle?.addEventListener("click", () => {
  suvSelected = !suvSelected;
  suvToggle.classList.toggle("active", suvSelected);
  suvToggle.setAttribute("aria-pressed", String(suvSelected));
  updateTotal();
});

truckToggle?.addEventListener("click", () => {
  truckSelected = !truckSelected;
  truckToggle.classList.toggle("active", truckSelected);
  truckToggle.setAttribute("aria-pressed", String(truckSelected));
  updateTotal();
});

function validateForm() {
  const requiredIds = ["fname", "lname", "email", "vehicle", "date"];
  let valid = true;

  requiredIds.forEach((id) => {
    const field = document.getElementById(id);
    if (!field) {
      return;
    }

    if (!field.value.trim()) {
      field.style.borderBottomColor = "#e45c5c";
      valid = false;
    } else {
      field.style.borderBottomColor = "";
    }
  });

  const selectedDate = document.getElementById("date");
  if (selectedDate?.value) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const bookedDate = new Date(`${selectedDate.value}T00:00:00`);

    if (bookedDate < today) {
      selectedDate.style.borderBottomColor = "#e45c5c";
      valid = false;
    }
  }

  return valid;
}

submitBooking?.addEventListener("click", () => {
  if (!validateForm()) {
    return;
  }

  const selectedServices = getSelectedServices();
  const selectedKeys = selectedServices.map((card) => card.dataset.service);
  const hasExterior = selectedKeys.includes("exterior");
  const hasInterior = selectedKeys.includes("interior");
  const firstName = document.getElementById("fname")?.value.trim() || "";
  const lastName = document.getElementById("lname")?.value.trim() || "";
  const email = document.getElementById("email")?.value.trim() || "";
  const name = [firstName, lastName].filter(Boolean).join(" ");
  const calendlyUrl =
    hasExterior && hasInterior ? calendlyComboServiceUrl : calendlySingleServiceUrl;
  const redirectUrl = new URL(calendlyUrl);

  if (name) {
    redirectUrl.searchParams.set("name", name);
  }

  if (email) {
    redirectUrl.searchParams.set("email", email);
  }

  confNum.textContent = `JJ-${Math.floor(100000 + Math.random() * 900000)}`;
  modal.classList.add("show");
  modal.setAttribute("aria-hidden", "false");

  window.setTimeout(() => {
    window.location.href = redirectUrl.toString();
  }, 900);
});

closeModal?.addEventListener("click", () => {
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
});

modal?.addEventListener("click", (event) => {
  if (event.target === modal) {
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
  }
});

updateTotal();
