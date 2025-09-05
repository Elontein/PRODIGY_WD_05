const apiKey = "bec23c1a1399fc72d6aa18da396412c9"; // 🔑 Replace with your OpenWeatherMap API key

const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const weatherCard = document.getElementById("weatherCard");
const forecastSection = document.getElementById("forecast");
const forecastGrid = document.getElementById("forecastGrid");
const errorMsg = document.getElementById("errorMsg");

const cityNameEl = document.getElementById("cityName");
const descriptionEl = document.getElementById("description");
const temperatureEl = document.getElementById("temperature");
const iconEl = document.getElementById("icon");

// Event listeners
searchBtn.addEventListener("click", () => getWeatherByCity(cityInput.value));
cityInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") getWeatherByCity(cityInput.value);
});

// Get weather by city name
async function getWeatherByCity(city) {
  const cityTrimmed = city.trim();
  if (cityTrimmed === "") {
    showError("Please enter a city name.");
    return;
  }

  const currentWeatherURL = `https://api.openweathermap.org/data/2.5/weather?q=${cityTrimmed}&appid=${apiKey}&units=metric`;
  const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?q=${cityTrimmed}&appid=${apiKey}&units=metric`;

  fetchWeather(currentWeatherURL, forecastURL);
}

// Get weather by coordinates
async function getWeatherByCoords(lat, lon) {
  const currentWeatherURL = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
  const forecastURL = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

  fetchWeather(currentWeatherURL, forecastURL);
}

// Fetch and display weather
async function fetchWeather(currentWeatherURL, forecastURL) {
  try {
    errorMsg.textContent = "";
    const [currentRes, forecastRes] = await Promise.all([
      fetch(currentWeatherURL),
      fetch(forecastURL)
    ]);

    if (!currentRes.ok || !forecastRes.ok) {
      throw new Error("City not found. Try again.");
    }

    const currentData = await currentRes.json();
    const forecastData = await forecastRes.json();

    displayCurrentWeather(currentData);
    displayForecast(forecastData);
  } catch (error) {
    showError(error.message);
  }
}

function displayCurrentWeather(data) {
  cityNameEl.textContent = `${data.name}, ${data.sys.country}`;
  descriptionEl.textContent = data.weather[0].description;
  temperatureEl.textContent = `${data.main.temp}°C`;
  iconEl.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  weatherCard.classList.remove("hidden");

  // 🌍 Dynamic background
  setBackground(data.weather[0].main);
}

function displayForecast(data) {
  forecastGrid.innerHTML = "";

  // Group forecasts by date
  const dailyData = {};

  data.list.forEach(item => {
    const date = item.dt_txt.split(" ")[0];
    if (!dailyData[date]) {
      dailyData[date] = [];
    }
    dailyData[date].push(item);
  });

  // Process each day
  Object.keys(dailyData).slice(0, 5).forEach(date => {
    const dayData = dailyData[date];

    const temps = dayData.map(d => d.main.temp);
    const maxTemp = Math.max(...temps);
    const minTemp = Math.min(...temps);

    // Pick midday forecast for icon/description
    const midday = dayData.find(d => d.dt_txt.includes("12:00:00")) || dayData[0];

    const dayName = new Date(date).toLocaleDateString(undefined, {
      weekday: "short", day: "numeric", month: "short"
    });

    const card = `
      <div class="forecast-day">
        <h4>${dayName}</h4>
        <img src="https://openweathermap.org/img/wn/${midday.weather[0].icon}@2x.png" alt="Weather icon">
        <div class="temp-range">
          <span class="temp-max">${maxTemp.toFixed(1)}°C</span> /
          <span class="temp-min">${minTemp.toFixed(1)}°C</span>
        </div>
        <small>${midday.weather[0].description}</small>
      </div>
    `;
    forecastGrid.insertAdjacentHTML("beforeend", card);
  });

  forecastSection.classList.remove("hidden");
}

function showError(message) {
  errorMsg.textContent = message;
  weatherCard.classList.add("hidden");
  forecastSection.classList.add("hidden");

  // fallback background
  setBackground("default");
}

// 🌍 Set background depending on weather condition
function setBackground(condition) {
  const body = document.body;
  body.className = "default"; // reset
  switch (condition.toLowerCase()) {
    case "clear":
      body.classList.add("clear");
      break;
    case "clouds":
      body.classList.add("clouds");
      break;
    case "rain":
      body.classList.add("rain");
      break;
    case "thunderstorm":
      body.classList.add("thunderstorm");
      break;
    case "snow":
      body.classList.add("snow");
      break;
    case "mist":
    case "fog":
    case "haze":
      body.classList.add("mist");
      break;
    default:
      body.classList.add("default");
  }
}

// 🌍 Auto-detect location on load
window.addEventListener("load", () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        getWeatherByCoords(latitude, longitude);
      },
      () => {
        showError("Location access denied. Please search manually.");
      }
    );
  } else {
    showError("Geolocation not supported in this browser.");
  }
});
