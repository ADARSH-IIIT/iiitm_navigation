let selectedMode = null;
let pendingCard = null;
let currentLocation = null;

// DOM Elements
const modeButtons = document.querySelectorAll(".mode-selector button");
const modalButtons = document.querySelectorAll(".modal-buttons button");
const modal = document.getElementById("modeModal");
const modalPlace = document.getElementById("modalPlace");
const cards = document.querySelectorAll(".card");
const searchInput = document.getElementById("searchInput");
const loader = document.getElementById("loaderOverlay"); // 🔹 New loader element

// 🌍 Try to get location once when page loads (cache it)
function initLocation() {
  if (navigator.geolocation) {
    showLoader("Accessing your location...");
    navigator.geolocation.getCurrentPosition(
      pos => {
        currentLocation = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        };
        console.log("✅ Location cached:", currentLocation);
        hideLoader();
      },
      err => {
        console.warn("⚠️ Initial location fetch failed:", err);
        hideLoader();
      },
      { enableHighAccuracy: false, timeout: 5000, maximumAge: 300000 }
    );
  }
}

// 🚀 Navigate via Google Maps using cached or fresh location
function navigateTo(card) {
  const destLat = card.dataset.lat;
  const destLng = card.dataset.lng;

  const openMaps = (startLat, startLng) => {
    const mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${startLat},${startLng}&destination=${destLat},${destLng}&travelmode=${selectedMode}`;
    window.open(mapsUrl, "_blank");
  };

  if (currentLocation) {
    // ✅ Use cached instantly
    openMaps(currentLocation.lat, currentLocation.lng);
  } else {
    showLoader("Getting your current position...");
    navigator.geolocation.getCurrentPosition(
      pos => {
        currentLocation = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        };
        hideLoader();
        openMaps(currentLocation.lat, currentLocation.lng);
      },
      () => {
        hideLoader();
        alert("Unable to fetch your location. Please enable location access.");
      },
      { enableHighAccuracy: false, timeout: 5000 }
    );
  }
}

// 🧭 Show/hide loader
function showLoader(message = "Loading...") {
  loader.querySelector("p").textContent = message;
  loader.style.display = "flex";
}
function hideLoader() {
  loader.style.display = "none";
}

// 🎛 Header mode buttons
modeButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    modeButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    selectedMode = btn.dataset.mode;
  });
});

// 🃏 Card click handler
cards.forEach(card => {
  card.addEventListener("click", () => {
    if (!selectedMode) {
      pendingCard = card;
      modalPlace.textContent = card.dataset.name;
      modal.style.display = "flex";
      document.body.classList.add("modal-open");
      return;
    }
    navigateTo(card);
  });
});

// 💬 Modal mode selection
modalButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    selectedMode = btn.dataset.mode;
    modeButtons.forEach(b => b.classList.remove("active"));
    const headerButton = document.querySelector(`.mode-selector button[data-mode='${selectedMode}']`);
    if (headerButton) headerButton.classList.add("active");

    modal.style.display = "none";
    document.body.classList.remove("modal-open");
    if (pendingCard) navigateTo(pendingCard);
  });
});

// 🖱 Close modal if clicking outside
modal.addEventListener("click", e => {
  if (e.target === modal) {
    modal.style.display = "none";
    document.body.classList.remove("modal-open");
  }
});



// 🔍 Search filter
searchInput.addEventListener("input", () => {
  const query = searchInput.value.toLowerCase();
  cards.forEach(card => {
    const name = card.dataset.name.toLowerCase();
    card.style.display = name.includes(query) ? "block" : "none";
  });
});

// ✅ Initialize location early (preload cache)
window.addEventListener("load", initLocation);
