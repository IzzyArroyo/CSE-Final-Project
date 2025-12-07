 const NPS_API_KEY = "Uw7z6t3lDqyysSC8K6JUhmdLJvsdmHT2vdscQCyq";

 async function fetchNPS(endpoint, params = {}) {
  const query = new URLSearchParams({
    api_key: NPS_API_KEY,
    ...params
  });

  const res = await fetch(`https://developer.nps.gov/api/v1/${endpoint}?${query}`);
  const data = await res.json();
  return data.data;
}

/* ============================
   GLOBAL NAVBAR HIGHLIGHT
   ============================ */

const currentPage = window.location.pathname.split("/").pop();
document.querySelectorAll(".navbar nav a").forEach(a => {
  if (a.getAttribute("href") === currentPage) {
    a.classList.add("active");
  }
});
/* ============================
   TRIP SUGGESTOR 
   ============================ */

const tripForm = document.getElementById("trip-form");
const resultsContainer = document.getElementById("results-container");

const tripDatabase = [
  // ——— NORTHEAST ———
  { park: "Acadia", region: "northeast", activity: "hiking", planning: "easy" },
  { park: "Acadia", region: "northeast", activity: "boating", planning: "medium" },
  { park: "Acadia", region: "northeast", activity: "skiing", planning: "medium" },
  { park: "Cuyahoga Valley", region: "midwest", activity: "hiking", planning: "easy" },

  // ——— SOUTHEAST ———
  { park: "Great Smoky Mountains", region: "southeast", activity: "hiking", planning: "easy" },
  { park: "Great Smoky Mountains", region: "southeast", activity: "whitewater", planning: "medium" },
  { park: "Congaree", region: "southeast", activity: "boating", planning: "medium" },
  { park: "Everglades", region: "southeast", activity: "boating", planning: "easy" },

  // ——— MIDWEST ———
  { park: "Voyageurs", region: "midwest", activity: "boating", planning: "medium" },
  { park: "Voyageurs", region: "midwest", activity: "skiing", planning: "hard" },
  { park: "Mammoth Cave", region: "south", activity: "hiking", planning: "easy" },  
  { park: "Isle Royale", region: "midwest", activity: "hiking", planning: "hard" },

  // ——— ROCKIES ———
  { park: "Rocky Mountain", region: "rockies", activity: "hiking", planning: "easy" },
  { park: "Rocky Mountain", region: "rockies", activity: "skiing", planning: "medium" },
  { park: "Grand Teton", region: "rockies", activity: "hiking", planning: "medium" },
  { park: "Yellowstone", region: "rockies", activity: "whitewater", planning: "hard" },
  { park: "Glacier", region: "northwest", activity: "hiking", planning: "hard" }, 
  { park: "Great Sand Dunes", region: "southwest", activity: "skiing", planning: "medium" },

  // ——— NORTHWEST ———
  { park: "North Cascades", region: "northwest", activity: "hiking", planning: "hard" },
  { park: "Olympic", region: "northwest", activity: "boating", planning: "medium" },
  { park: "Mount Rainier", region: "northwest", activity: "skiing", planning: "hard" },
  { park: "Crater Lake", region: "northwest", activity: "hiking", planning: "easy" },

  // ——— SOUTHWEST ———
  { park: "Zion", region: "southwest", activity: "hiking", planning: "medium" },
  { park: "Grand Canyon", region: "southwest", activity: "hiking", planning: "hard" },
  { park: "Big Bend", region: "southwest", activity: "boating", planning: "hard" },
  { park: "Petrified Forest", region: "southwest", activity: "hiking", planning: "easy" },
  { park: "Saguaro", region: "southwest", activity: "hiking", planning: "easy" },
  { park: "Joshua Tree", region: "southwest", activity: "hiking", planning: "easy" },
  { park: "Death Valley", region: "southwest", activity: "hiking", planning: "medium" },
  { park: "Bryce Canyon", region: "southwest", activity: "hiking", planning: "easy" },

  // ——— ALASKA ———
  { park: "Denali", region: "alaska", activity: "hiking", planning: "hard" },
  { park: "Wrangell–St. Elias", region: "alaska", activity: "skiing", planning: "hard" },
  { park: "Kenai Fjords", region: "alaska", activity: "boating", planning: "medium" },
  { park: "Gates of the Arctic", region: "alaska", activity: "hiking", planning: "hard" },

  // ——— PACIFIC ———
  { park: "Haleakalā", region: "pacific", activity: "hiking", planning: "medium" },
  { park: "Hawai‘i Volcanoes", region: "pacific", activity: "boating", planning: "medium" },
  { park: "American Samoa", region: "pacific", activity: "hiking", planning: "hard" },
  { park: "American Samoa", region: "pacific", activity: "boating", planning: "hard" }
];


if (tripForm) {
  document.getElementById("suggest-btn").addEventListener("click", () => {
    const activity = document.getElementById("activity").value;
    const region = document.getElementById("region").value;
    const planning = document.getElementById("planning").value;

    if (!activity || !region || !planning) {
      resultsContainer.innerHTML = `<p class="error">Please fill out all fields.</p>`;
      return;
    }

    
    // match for trip
function findBestPark(activity, region) {
  // Strong match (both activity + region)
  let strong = tripDatabase.filter(
    p => p.activity === activity && p.region === region
  );
  if (strong.length > 0) {
    return { match: strong[0], fallback: false };
  }

  // Region-only match
  let regionOnly = tripDatabase.filter(p => p.region === region);
  if (regionOnly.length > 0) {
    return { match: regionOnly[0], fallback: true };
  }

  // Activity-only match
  let activityOnly = tripDatabase.filter(p => p.activity === activity);
  if (activityOnly.length > 0) {
    return { match: activityOnly[0], fallback: true };
  }

  // Final fallback — literally just give a park
  return { match: tripDatabase[0], fallback: true };
}

const choice = findBestPark(activity, region);


    resultsContainer.innerHTML = `
      <div class="result-card">
        <h3>Your Suggested Trip</h3>
        <p><strong>Park:</strong> ${choice.match.park}</p>
        <p><strong>Activity:</strong> ${activity}</p>
        <p><strong>Region:</strong> ${region}</p>
        <p><strong>Planning Level:</strong> ${planning}</p>
        ${choice.fallback
          ? "<p class='note'>No perfect match — here is the closest alternative!</p>"
          : ""}
          
        <button id="load-details-btn" data-park="${choice.match.park}">
          Load Full Park Details
        </button>

        <div id="trip-details"></div>
        <button id="save-trip-btn" 
        data-park="${choice.match.park}"
        data-activity="${activity}"
        data-planning="${planning}"
        data-region="${region}">
  Save Trip
</button>     
      </div>
    `;
  });
}
document.addEventListener("click", async (e) => {
  // Save trip with full details
  if (e.target.id === "save-trip-btn") {
    const park = e.target.dataset.park;
    const activity = e.target.dataset.activity;
    const planning = e.target.dataset.planning;
    const region = e.target.dataset.region;

    // load all NPS details
    const details = await loadFullParkDetails(park);

    const saved = JSON.parse(localStorage.getItem("savedTrips") || "[]");

    const trip = {
      id: Date.now(),
      park,
      activity,
      planning,
      region,
      details 
    };

    saved.push(trip);
    localStorage.setItem("savedTrips", JSON.stringify(saved));

    alert("Trip saved with full details!");
  }
});

/* ============================
   SAVE TRIP 
   ============================ */

function saveTrip(parkName, activity, difficulty, region) {
  const saved = JSON.parse(localStorage.getItem("savedTrips") || "[]");

  // Build trip object
  const trip = {
    id: Date.now(),        // unique identifier
    parkName,
    activity,
    difficulty,
    region
  };

  saved.push(trip);
  localStorage.setItem("savedTrips", JSON.stringify(saved));

  alert("Trip saved!");
}
/* ============================
   LOAD SAVED TRIPS
   ============================ */

const savedContainer = document.getElementById("saved-container");

if (savedContainer) {
  loadSavedTrips();
}

function loadSavedTrips() {
  const saved = JSON.parse(localStorage.getItem("savedTrips") || "[]");

  if (saved.length === 0) {
    savedContainer.innerHTML = `<p style="text-align:center;">No saved trips yet.</p>`;
    return;
  }

  savedContainer.innerHTML = saved
  .map(
    trip => `
      <div class="saved-card">
        <div>
          <h3>${trip.park}</h3>
          <p><strong>Activity:</strong> ${trip.activity}</p>
          <p><strong>Region:</strong> ${trip.region}</p>
          <p><strong>Planning Difficulty:</strong> ${trip.planning}</p>
        </div>

        <button class="view-saved-details" data-id="${trip.id}">
          View Details
        </button>

        <button onclick="removeTrip(${trip.id})">Delete</button>
      </div>

      <div id="saved-details-${trip.id}" class="saved-details"></div>
    `
  )
  .join("");

}
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("view-saved-details")) {
    const id = parseInt(e.target.dataset.id);
    showSavedTripDetails(id);
  }
});
function showSavedTripDetails(id) {
  const saved = JSON.parse(localStorage.getItem("savedTrips") || "[]");
  const trip = saved.find(t => t.id === id);
  if (!trip || !trip.details) return;

  const container = document.getElementById(`saved-details-${id}`);
  const d = trip.details;

  container.innerHTML = `
    <h3>${d.park.fullName}</h3>
    <p>${d.park.description}</p>

    <h4>Entrance Fees</h4>
    <ul>
      ${d.fees.length ?
        d.fees.map(f => `<li>${f.title}: $${f.cost}</li>`).join("") :
        "<li>No fees listed.</li>"
      }
    </ul>

    <h4>Hours</h4>
    ${d.hours.length ?
      d.hours.map(h => `<p>${h.description}</p>`).join("") :
      "<p>No hours listed.</p>"
    }

    <h4>Activities</h4>
    <ul>
      ${d.park.activities.length ?
        d.park.activities.map(a => `<li>${a.name}</li>`).join("") :
        "<li>No activities listed.</li>"
      }
    </ul>

    <h4>Campgrounds</h4>
    <ul>
      ${d.camp.length ?
        d.camp.map(c => `<li>${c.name}</li>`).join("") :
        "<li>No campgrounds listed.</li>"
      }
    </ul>

    <h4>Trailheads & Places</h4>
    <ul>
      ${d.places.length ?
        d.places.map(p => `<li>${p.title}</li>`).join("") :
        "<li>No trailheads listed.</li>"
      }
    </ul>

    <h4>Visitor Centers</h4>
    <ul>
      ${d.visitorCenters.length ?
        d.visitorCenters.map(v => `<li>${v.name}</li>`).join("") :
        "<li>No visitor centers listed.</li>"
      }
    </ul>

    <h4>Images</h4>
    ${d.images.slice(0,3).map(img =>
      `<img src="${img.url}" style="width:100%;border-radius:10px;margin-top:10px;">`
    ).join("")}
  `;
}
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("view-saved-details")) {
    const id = parseInt(e.target.dataset.id);
    toggleSavedTripDetails(id, e.target);
  }
});
function toggleSavedTripDetails(id, btn) {
  const container = document.getElementById(`saved-details-${id}`);


  if (container.style.display === "block") {
    container.style.display = "none";
    btn.textContent = "View Details";
    return;
  }


  showSavedTripDetails(id);
  container.style.display = "block";
  btn.textContent = "Hide Details";
}

function viewTripDetails(id) {
  const saved = JSON.parse(localStorage.getItem("savedTrips") || "[]");
  const trip = saved.find(t => t.id === id);

  if (!trip.details) {
    alert("No full details were saved for this trip.");
    return;
  }


  console.log(trip.details);
}

function removeTrip(id) {
  let saved = JSON.parse(localStorage.getItem("savedTrips") || "[]");
  saved = saved.filter(t => t.id !== id);
  localStorage.setItem("savedTrips", JSON.stringify(saved));
  loadSavedTrips();
}


/* ============================
   WEATHER / MAP 
   ============================ */

if (document.getElementById("map")) {
  console.log("✔ Weather map/script active");

  /* -------------------------------------
     1) INITIALIZE MAP
  -------------------------------------- */
  const map = L.map("map").setView([39.5, -98.35], 4);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors"
  }).addTo(map);

  /* -------------------------------------
     FULL PARK LIST (63)
  -------------------------------------- */
  const parks = [
    { name: "Acadia", lat: 44.35, lon: -68.21 },
    { name: "American Samoa", lat: -14.25, lon: -170.68 },
    { name: "Arches", lat: 38.68, lon: -109.57 },
    { name: "Badlands", lat: 43.75, lon: -102.5 },
    { name: "Big Bend", lat: 29.25, lon: -103.25 },
    { name: "Biscayne", lat: 25.65, lon: -80.08 },
    { name: "Black Canyon of the Gunnison", lat: 38.57, lon: -107.72 },
    { name: "Bryce Canyon", lat: 37.57, lon: -112.18 },
    { name: "Canyonlands", lat: 38.2, lon: -109.93 },
    { name: "Capitol Reef", lat: 38.2, lon: -111.17 },
    { name: "Carlsbad Caverns", lat: 32.17, lon: -104.44 },
    { name: "Channel Islands", lat: 34.01, lon: -119.42 },
    { name: "Congaree", lat: 33.78, lon: -80.78 },
    { name: "Crater Lake", lat: 42.94, lon: -122.1 },
    { name: "Cuyahoga Valley", lat: 41.24, lon: -81.55 },
    { name: "Death Valley", lat: 36.24, lon: -116.82 },
    { name: "Denali", lat: 63.33, lon: -150.5 },
    { name: "Dry Tortugas", lat: 24.63, lon: -82.87 },
    { name: "Everglades", lat: 25.32, lon: -80.93 },
    { name: "Gates of the Arctic", lat: 67.78, lon: -153.3 },
    { name: "Glacier", lat: 48.8, lon: -114.0 },
    { name: "Glacier Bay", lat: 58.5, lon: -137.0 },
    { name: "Grand Canyon", lat: 36.06, lon: -112.14 },
    { name: "Grand Teton", lat: 43.73, lon: -110.8 },
    { name: "Great Basin", lat: 38.98, lon: -114.3 },
    { name: "Great Sand Dunes", lat: 37.73, lon: -105.51 },
    { name: "Great Smoky Mountains", lat: 35.68, lon: -83.53 },
    { name: "Guadalupe Mountains", lat: 31.92, lon: -104.87 },
    { name: "Haleakalā", lat: 20.72, lon: -156.17 },
    { name: "Hawai‘i Volcanoes", lat: 19.38, lon: -155.2 },
    { name: "Hot Springs", lat: 34.51, lon: -93.05 },
    { name: "Indiana Dunes", lat: 41.65, lon: -87.0 },
    { name: "Isle Royale", lat: 48.1, lon: -88.55 },
    { name: "Joshua Tree", lat: 33.79, lon: -115.9 },
    { name: "Katmai", lat: 58.5, lon: -155.0 },
    { name: "Kenai Fjords", lat: 59.92, lon: -149.65 },
    { name: "Kings Canyon", lat: 36.8, lon: -118.55 },
    { name: "Kobuk Valley", lat: 67.55, lon: -159.28 },
    { name: "Lake Clark", lat: 60.97, lon: -153.42 },
    { name: "Lassen Volcanic", lat: 40.49, lon: -121.5 },
    { name: "Mammoth Cave", lat: 37.18, lon: -86.1 },
    { name: "Mesa Verde", lat: 37.18, lon: -108.49 },
    { name: "Mount Rainier", lat: 46.85, lon: -121.75 },
    { name: "New River Gorge", lat: 37.88, lon: -81.08 },
    { name: "North Cascades", lat: 48.7, lon: -121.2 },
    { name: "Olympic", lat: 47.97, lon: -123.5 },
    { name: "Petrified Forest", lat: 35.07, lon: -109.78 },
    { name: "Pinnacles", lat: 36.48, lon: -121.16 },
    { name: "Redwood", lat: 41.3, lon: -124.0 },
    { name: "Rocky Mountain", lat: 40.4, lon: -105.58 },
    { name: "Saguaro", lat: 32.25, lon: -110.5 },
    { name: "Sequoia", lat: 36.43, lon: -118.68 },
    { name: "Shenandoah", lat: 38.53, lon: -78.35 },
    { name: "Theodore Roosevelt", lat: 46.97, lon: -103.45 },
    { name: "Virgin Islands", lat: 18.33, lon: -64.73 },
    { name: "Voyageurs", lat: 48.5, lon: -92.88 },
    { name: "White Sands", lat: 32.78, lon: -106.17 },
    { name: "Wind Cave", lat: 43.57, lon: -103.48 },
    { name: "Wrangell–St. Elias", lat: 61.0, lon: -142.0 },
    { name: "Yellowstone", lat: 44.6, lon: -110.5 },
    { name: "Yosemite", lat: 37.83, lon: -119.5 },
    { name: "Zion", lat: 37.3, lon: -113.05 }
  ];

  /* -------------------------------------
     references & state
  -------------------------------------- */
  const dropdown = document.getElementById("park-select");
  const parkTitle = document.getElementById("park-title");
  const weatherSummary = document.getElementById("weather-summary");
  const tempDisplay = document.getElementById("temp-display");
  const toggleUnitBtn = document.getElementById("toggle-unit");
  const loadForecastBtn = document.getElementById("load-forecast");
  const forecastDiv = document.getElementById("forecast");

  let tempC = null;
  let showingCelsius = true;
  let markers = {};
  let selectedMarker = null;

  /* -------------------------------------
    ICON SIZING + ICON FACTORIES
  -------------------------------------- */
  let baseSize = 34;
  let activeSize = 48;

  function makeEmojiIcon(emoji, size = baseSize, className = "emoji-marker") {
    return L.divIcon({
      html: `<div class="emoji">${emoji}</div>`,
      iconSize: [size, size],
      iconAnchor: [size/2, size/2],
      className
    });
  }

  function defaultIconForEmoji(emoji) {
    return makeEmojiIcon(emoji, Math.round(baseSize), "emoji-marker");
  }

  function activeIconForEmoji(emoji) {
    return makeEmojiIcon(emoji, Math.round(activeSize), "emoji-marker-active");
  }

  /* -------------------------------------
     WEATHER HELPERS
  -------------------------------------- */
  function weathercodeToEmoji(code) {
    if (code === 0) return "☀️";
    if ([1,2].includes(code)) return "🌤️";
    if (code === 3) return "☁️";
    if ([45,48].includes(code)) return "🌫️";
    if ([51,53,55].includes(code)) return "🌦️";
    if ([61,63,65].includes(code)) return "🌧️";
    if ([66,67].includes(code)) return "🌨️";
    if ([71,73,75,77].includes(code)) return "❄️";
    if ([80,81,82].includes(code)) return "🌧️";
    if ([95,96,99].includes(code)) return "⛈️";
    return "🌡️";
  }

  async function fetchCurrent(lat, lon) {
    try {
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
      const data = await res.json();
      return data.current_weather;
    } catch (e) {
      console.error("weather fetch error", e);
      return null;
    }
  }

  async function fetchDaily(lat, lon) {
    try {
      const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,weathercode,windspeed_10m_max&timezone=auto`);
      const data = await res.json();
      return data.daily;
    } catch (e) {
      console.error("forecast fetch error", e);
      return null;
    }
  }

  /* -------------------------------------
     BUILD MARKERS + DROPDOWN
  -------------------------------------- */
  (async function buildMarkers() {
    if (dropdown) {
      const first = dropdown.querySelector("option");
      dropdown.innerHTML = "";
      if (first) dropdown.appendChild(first);
    }

    for (let i = 0; i < parks.length; i++) {
      const park = parks[i];

      const placeholderIcon = makeEmojiIcon("📍", Math.round(baseSize), "emoji-marker");
      const marker = L.marker([park.lat, park.lon], { icon: placeholderIcon }).addTo(map);

      marker.parkIndex = i;
      markers[park.name] = marker;
      park.marker = marker;

      // populate dropdown (value is park name)
      if (dropdown) {
        const opt = document.createElement("option");
        opt.value = park.name;
        opt.textContent = park.name;
        dropdown.appendChild(opt);
      }

      // fetch weather to set proper emoji icon (do not block loop)
      fetchCurrent(park.lat, park.lon).then(w => {
        const emoji = w ? weathercodeToEmoji(w.weathercode) : "⚠️";
        marker.setIcon(defaultIconForEmoji(emoji));
        marker.emoji = emoji; // save for later
      }).catch(() => {
        marker.setIcon(defaultIconForEmoji("📍"));
        marker.emoji = "📍";
      });

      marker.on("click", async (ev) => {
        if (selectedMarker && selectedMarker !== marker) {
          const prevEmoji = selectedMarker.emoji || "📍";
          selectedMarker.setIcon(defaultIconForEmoji(prevEmoji));
        }

        selectedMarker = marker;

        const emoji = marker.emoji || "📍";
        marker.setIcon(activeIconForEmoji(emoji));

        // center/zoom
        map.flyTo([park.lat, park.lon], 6, { duration: 0.8 });

        // update side panel with current weather
        parkTitle.textContent = park.name;
        const current = await fetchCurrent(park.lat, park.lon);
        if (current) {
          tempC = current.temperature;
          showingCelsius = true;
          tempDisplay.textContent = `${weathercodeToEmoji(current.weathercode)} ${tempC.toFixed(1)}°C`;
          weatherSummary.textContent = `Wind: ${current.windspeed} km/h`;
        } else {
          tempC = null;
          tempDisplay.textContent = "Weather unavailable";
          weatherSummary.textContent = "";
        }

        // sync dropdown
        if (dropdown) dropdown.value = park.name;

        // ensure forecast area collapsed initially
        if (forecastDiv) forecastDiv.innerHTML = "";
        if (loadForecastBtn) loadForecastBtn.textContent = "7-Day Forecast";
      });
      // Load NPS basics
      const info = await loadParkBasics(park.name);

      // Activities
      const actList = document.getElementById("park-activities");
      actList.innerHTML = info.activities.length
      ? info.activities.map(a => `<li>${a.name}</li>`).join("")
      : "<li>No activity info.</li>";

      // Campgrounds
      const cgList = document.getElementById("park-campgrounds");
      cgList.innerHTML = info.camp.length
      ? info.camp.map(c => `<li>${c.name}</li>`).join("")
      : "<li>No campgrounds listed.</li>";

    } 
  })();

  async function loadParkBasics(parkName) {
  const result = await fetchNPS("parks", { q: parkName, limit: 1 });
  const park = result[0];

  const alerts = await fetchNPS("alerts", { parkCode: park?.parkCode || "" });
  const camp = await fetchNPS("campgrounds", { parkCode: park?.parkCode || "" });
  const activities = park?.activities || [];

  return { alerts, camp, activities };
}


  /* -------------------------------------
     DROPDOWN CHANGE 
  -------------------------------------- */
  if (dropdown) {
    dropdown.addEventListener("change", async (e) => {
      const name = e.target.value;
      if (!name) return;
      const park = parks.find(p => p.name === name);
      if (!park) return;

      // trigger same behavior as click
      const marker = park.marker;
      if (marker) {
        marker.fire("click");
      }
    });
  }

  /* -------------------------------------
     CLICK OFF MAP -> deselect
  -------------------------------------- */
  map.on("click", (e) => {
    if (e.originalEvent && e.originalEvent.target && e.originalEvent.target.closest && e.originalEvent.target.closest(".leaflet-marker-icon")) {
      return;
    }
    if (selectedMarker) {
      const prevEmoji = selectedMarker.emoji || "📍";
      selectedMarker.setIcon(defaultIconForEmoji(prevEmoji));
      selectedMarker = null;
    }
    map.setView([39.5, -98.35], 4);
    if (dropdown) dropdown.value = "";
    if (parkTitle) parkTitle.textContent = "Select a Park";
    if (tempDisplay) tempDisplay.textContent = "";
    if (weatherSummary) weatherSummary.textContent = "";
    if (forecastDiv) forecastDiv.innerHTML = "";
    if (loadForecastBtn) loadForecastBtn.textContent = "7-Day Forecast";
  });

  /* -------------------------------------
     ZOOM RESPONSIVE ICON SIZES
  -------------------------------------- */
  map.on("zoomend", () => {
    const zoom = map.getZoom();
    baseSize = 20 + zoom * 3;   
    activeSize = Math.round(baseSize * 1.4);

    // update icons
    Object.values(markers).forEach(m => {
      const emoji = m.emoji || "📍";
      if (m === selectedMarker) {
        m.setIcon(activeIconForEmoji(emoji));
      } else {
        m.setIcon(defaultIconForEmoji(emoji));
      }
    });
  });

  /* -------------------------------------
      °C / °F toggle
  -------------------------------------- */
  if (toggleUnitBtn) {
    toggleUnitBtn.addEventListener("click", () => {
      if (tempC === null) return;
      showingCelsius = !showingCelsius;
      if (showingCelsius) {
        tempDisplay.textContent = `${tempC.toFixed(1)}°C`;
        toggleUnitBtn.textContent = "°F";
      } else {
        const f = (tempC * 9/5) + 32;
        tempDisplay.textContent = `${f.toFixed(1)}°F`;
        toggleUnitBtn.textContent = "°C";
      }
    });
  }

  /* -------------------------------------
     7-DAY FORECAST button
  -------------------------------------- */
  if (loadForecastBtn) {
    loadForecastBtn.addEventListener("click", async () => {
      const sel = dropdown ? dropdown.value : null;
      if (!sel) {
        loadForecastBtn.textContent = "Select a park first";
        setTimeout(()=> loadForecastBtn.textContent = "7-Day Forecast", 1200);
        return;
      }
      const park = parks.find(p => p.name === sel);
      if (!park) return;

      const daily = await fetchDaily(park.lat, park.lon);
      if (!daily) {
        forecastDiv.innerHTML = "<p>Forecast unavailable</p>";
        return;
      }

      const html = daily.time.map((date, i) => {
        const emoji = weathercodeToEmoji(daily.weathercode[i]);
        const day = new Date(date).toLocaleDateString(undefined, { weekday: "short" });
        const max = daily.temperature_2m_max[i];
        const min = daily.temperature_2m_min[i];
        const wind = daily.windspeed_10m_max[i];
        return `
          <div class="forecast-day">
            <div class="fd-day">${day}</div>
            <div class="fd-icon">${emoji}</div>
            <div class="fd-temp">${max}° / ${min}°C</div>
            <div class="fd-wind">${wind} km/h</div>
          </div>
        `;
      }).join("");

      forecastDiv.innerHTML = `<div class="forecast-grid">${html}</div>`;
      loadForecastBtn.textContent = "Hide Forecast";
      loadForecastBtn.onclick = () => {
        if (forecastDiv.innerHTML.trim() === "") {
          loadForecastBtn.textContent = "7-Day Forecast";
        } else {
          forecastDiv.innerHTML = "";
          loadForecastBtn.textContent = "7-Day Forecast";
        }
      };
    });
  }

  /* -------------------------------------
  
  -------------------------------------- */
  (function injectSmallForecastStyles(){
    const css = `
      .forecast-grid { display:flex; gap:10px; flex-wrap:wrap; margin-top:10px; }
      .forecast-day { background: white; padding:8px; border-radius:8px; box-shadow: 0 6px 18px rgba(0,0,0,0.06); width:110px; text-align:center; font-size:13px; }
      .fd-day { font-weight:700; margin-bottom:6px; }
      .fd-icon { font-size:20px; margin-bottom:6px; }
      .fd-temp { color:#333; margin-bottom:4px; }
      .fd-wind { color:#666; font-size:12px; }
      .emoji-marker .emoji{ font-size:18px; transform:translateY(-2px); }
      .emoji-marker-active .emoji{ font-size:22px; transform:translateY(-4px); filter: drop-shadow(0 0 6px rgba(46,125,50,0.6)); }
    `;
    const s = document.createElement("style");
    s.innerHTML = css;
    document.head.appendChild(s);
  })();

} // end if map exists
async function loadFullParkDetails(parkName) {
  const result = await fetchNPS("parks", { q: parkName, limit: 1 });
  const park = result[0];
  const parkCode = park?.parkCode || "";

  const camp = await fetchNPS("campgrounds", { parkCode });
  const places = await fetchNPS("places", { parkCode });
  const visitorCenters = await fetchNPS("visitorcenters", { parkCode });
  const hours = park?.operatingHours || [];
  const fees = park?.entranceFees || [];
  const images = park?.images || [];

  return { park, camp, places, visitorCenters, hours, fees, images };
}
document.addEventListener("click", async (e) => {
  if (e.target.id === "load-details-btn") {
    const parkName = e.target.dataset.park;
    const details = await loadFullParkDetails(parkName);

    document.getElementById("trip-details").innerHTML = `
      <h3>${details.park.fullName}</h3>
      <p>${details.park.description}</p>

      <h4>Entrance Fees</h4>
      <ul>
      ${details.fees.length ? 
        details.fees.map(f => `<li>${f.title}: $${f.cost}</li>`).join("") :
        "<li>No fees listed.</li>"}
      </ul>

      <h4>Hours</h4>
      ${details.hours.length ? 
        details.hours.map(h => `<p>${h.description}</p>`).join("") :
        "<p>No hours listed.</p>"}

      <h4>Activities</h4>
      <ul>
      ${details.park.activities.length ?
        details.park.activities.map(a => `<li>${a.name}</li>`).join("") :
        "<li>No activities listed.</li>"}
      </ul>

      <h4>Campgrounds</h4>
      <ul>
      ${details.camp.length ?
        details.camp.map(c => `<li>${c.name}</li>`).join("") :
        "<li>No campgrounds listed.</li>"}
      </ul>

      <h4>Trailheads & Places</h4>
      <ul>
      ${details.places.length ?
        details.places.map(p => `<li>${p.title}</li>`).join("") :
        "<li>No trailheads listed.</li>"}
      </ul>

      <h4>Visitor Centers</h4>
      <ul>
      ${details.visitorCenters.length ?
        details.visitorCenters.map(v => `<li>${v.name}</li>`).join("") :
        "<li>No visitor centers listed.</li>"}
      </ul>

      <h4>Images</h4>
      ${details.images.slice(0,3).map(img =>
        `<img src="${img.url}" style="width:100%;border-radius:10px;margin-top:10px;">`
      ).join("")}
    `;
  }
});

