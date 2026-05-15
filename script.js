const apiKey = "3eb59ff8040b19cf679b3b8dd9e58f58";

// GET WEATHER
async function getWeather(cityInput){

  const city = cityInput || document.getElementById("city").value;
  if(!city) return;

  document.getElementById("loader").style.display = "block";
  document.getElementById("weather").style.display = "none";

  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
  );

  const data = await res.json();

  if(data.cod !== 200){
    alert("City not found");
    return;
  }

  showWeather(data);
  saveHistory(city);
  getForecast(city);
}

// SHOW CURRENT WEATHER
function showWeather(data){

  document.getElementById("cityName").innerText = data.name;
  document.getElementById("temp").innerText = Math.round(data.main.temp) + "°C";
  document.getElementById("status").innerText = data.weather[0].description;

  document.getElementById("humidity").innerText = data.main.humidity + "%";
  document.getElementById("wind").innerText = data.wind.speed + " m/s";
  document.getElementById("feels").innerText = Math.round(data.main.feels_like) + "°C";
  document.getElementById("clouds").innerText = data.clouds.all + "%";
  document.getElementById("pressure").innerText = data.main.pressure + " hPa";
  document.getElementById("visibility").innerText = data.visibility + " m";

  document.getElementById("icon").src =
    `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;

  document.getElementById("loader").style.display = "none";
  document.getElementById("weather").style.display = "block";
}

// 7 DAY FORECAST (USING LAT/LON)
async function getForecast(city){

  const geo = await fetch(
    `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${apiKey}`
  );

  const geoData = await geo.json();
  if(!geoData.length) return;

  const { lat, lon } = geoData[0];

  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
  );

  const data = await res.json();

  let forecastHTML = "";

  // pick every 8th item (~daily)
  data.list.filter((_,i)=> i%8===0).slice(0,7).forEach(day=>{
    forecastHTML += `
      <div class="forecast-card">
        <div>${new Date(day.dt_txt).toDateString().slice(0,10)}</div>
        <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png"/>
        <div>${Math.round(day.main.temp)}°C</div>
      </div>
    `;
  });

  document.getElementById("forecast").innerHTML = forecastHTML;
}

// SAVE SEARCH HISTORY
function saveHistory(city){

  let history = JSON.parse(localStorage.getItem("history")) || [];

  if(!history.includes(city)){
    history.unshift(city);
  }

  history = history.slice(0,5);

  localStorage.setItem("history", JSON.stringify(history));

  renderHistory();
}

// SHOW HISTORY
function renderHistory(){

  const history = JSON.parse(localStorage.getItem("history")) || [];

  document.getElementById("history").innerHTML =
    history.map(c=> `<span onclick="getWeather('${c}')">${c}</span>`).join("");
}

renderHistory();

// ENTER KEY
document.getElementById("city").addEventListener("keypress",(e)=>{
  if(e.key==="Enter") getWeather();
});