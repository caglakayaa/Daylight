import './style.css'

const API_KEY = import.meta.env.VITE_WEATHER_API_KEY
const API_URL = "https://api.openweathermap.org/data/2.5/weather"

const currentDateEl = document.getElementById("current-date")
const searchForm = document.getElementById("search-form")
const searchInput = document.getElementById("search-input")
const cityNameEl = document.getElementById("city-name")
const countryNameEl = document.getElementById("country-name")
const temperatureEl = document.getElementById("temperature")
const weatherConditionEl = document.getElementById("weather-condition")
const weatherSubtitleEl = document.getElementById("weather-subtitle")
const minTempEl = document.getElementById("min-temp")
const maxTempEl = document.getElementById("max-temp")
const weatherIconContainer = document.getElementById("weather-icon")
const weatherDetailsContainer = document.getElementById("weather-details")
const statusContainer = document.getElementById("status-container")
const statusMessageEl = document.getElementById("status-message")

if (currentDateEl) {
  currentDateEl.textContent = new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date())
}

function showWeatherDetails() {
  statusContainer.classList.add("hidden")
  weatherDetailsContainer.classList.remove("hidden")
  weatherDetailsContainer.classList.add("flex")
}

function showStatusMessage(message) {
  weatherDetailsContainer.classList.add("hidden")
  weatherDetailsContainer.classList.remove("flex")
  statusContainer.classList.remove("hidden")
  statusMessageEl.textContent = message
}

function renderWeatherIcon(iconCode, description) {
  weatherIconContainer.innerHTML = iconCode
    ? `<img 
        src="https://openweathermap.org/img/wn/${iconCode}@4x.png" 
        class="h-full w-full object-contain drop-shadow-[0_18px_18px_rgba(0,0,0,0.2)]" 
        alt="${description}"
      >`
    : ""
}

function updateWeatherUI(data) {
  const condition = data.weather[0].main
  const description = data.weather[0].description
  const iconCode = data.weather[0].icon

  cityNameEl.textContent = data.name
  if (countryNameEl) countryNameEl.textContent = data.sys?.country || ""
  temperatureEl.textContent = Math.round(data.main.temp)
  weatherConditionEl.textContent = condition
  if (weatherSubtitleEl) {
    weatherSubtitleEl.textContent = `Feels like ${Math.round(data.main.feels_like)}°C`
  }
  minTempEl.textContent = `${Math.floor(data.main.temp_min)}°C`
  maxTempEl.textContent = `${Math.ceil(data.main.temp_max)}°C`

  renderWeatherIcon(iconCode, description)
  showWeatherDetails()
}

async function fetchWeatherByCity(city) {
  if (!API_KEY) {
    showStatusMessage("Missing API key. Add VITE_WEATHER_API_KEY to .env and restart Vite.")
    return
  }

  const endpoint = `${API_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
  showStatusMessage("Loading forecast...")

  try {
    const response = await fetch(endpoint)
    const weatherData = await response.json()

    if (!response.ok) {
      throw new Error(weatherData.message || "City not found")
    }

    updateWeatherUI(weatherData)
  } catch (error) {
    showStatusMessage(
      error.message === "city not found"
        ? "We couldn't find that place. Try another city."
        : `Error: ${error.message}`
    )
  }
}

if (searchForm) {
  searchForm.addEventListener("submit", (event) => {
    event.preventDefault()
    const city = searchInput.value.trim()
    searchInput.value = ""

    if (city) {
      fetchWeatherByCity(city)
    }
  })
}

fetchWeatherByCity("Turkey")