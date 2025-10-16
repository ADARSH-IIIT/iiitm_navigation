let selectedMode = null;
let pendingCard = null;
let currentLocation = null; // 🔹 Cache user's location

const modeButtons = document.querySelectorAll(".mode-selector button");
const modalButtons = document.querySelectorAll(".modal-buttons button");
const modal = document.getElementById("modeModal");
const modalPlace = document.getElementById("modalPlace");
const cards = document.querySelectorAll(".card");

// 🌍 Try to get location once when page loads (cache it)
function initLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      pos => {
        currentLocation = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        };
        console.log("✅ Location cached:", currentLocation);
      },
      err => {
        console.warn("⚠️ Initial location fetch failed:", err);
      },
      { enableHighAccuracy: true, timeout: 8000 }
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
    // 🕒 Fetch fresh if not available yet
    navigator.geolocation.getCurrentPosition(
      pos => {
        currentLocation = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        };
        openMaps(currentLocation.lat, currentLocation.lng);
      },
      () => alert("Unable to fetch your location. Please enable location access.")
    );
  }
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
const searchInput = document.getElementById("searchInput");
searchInput.addEventListener("input", () => {
  const query = searchInput.value.toLowerCase();
  cards.forEach(card => {
    const name = card.dataset.name.toLowerCase();
    card.style.display = name.includes(query) ? "block" : "none";
  });
});

// ✅ Initialize location early (preload cache)
window.addEventListener("load", initLocation);

// 🔄 Optional: refresh location every 5 min for accuracy
// setInterval(initLocation, 300000);
