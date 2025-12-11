import React, { useState } from 'react';
import { Page, 
  Block, 
  List, 
  ListInput, 
  Button } 
  from 'framework7-react';

const HomePage = () => {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);

  const apiKey = import.meta.env.VITE_WEATHER_API_KEY;

  const getWeather = async () => {
    if (!city) {
      alert("Please enter a city");
      return;
    }

    try {
      // Fetch current weather
      const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`;
      const currentResponse = await fetch(currentUrl);

      if (!currentResponse.ok) {
        alert("City not found");
        return;
      }

      const currentData = await currentResponse.json();
      setWeather(currentData);

      //  5-day forecast
      const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}`;
      const forecastResponse = await fetch(forecastUrl);
      const forecastData = await forecastResponse.json();

      // 3-hour intervals
      const daily = {};

      forecastData.list.forEach((item) => {
        const date = item.dt_txt.split(" ")[0];

        if (!daily[date]) {
          daily[date] = {
            temps: [],
            humidities: [],
            winds: [],
            descriptions: [],
          };
        }

        daily[date].temps.push(item.main.temp);
        daily[date].humidities.push(item.main.humidity);
        daily[date].winds.push(item.wind.speed);
        daily[date].descriptions.push(item.weather[0].description);
      });

      // Convert to array 
      const formatted = Object.entries(daily).map(([date, d]) => ({
        date,
        temp_min: Math.min(...d.temps),
        temp_max: Math.max(...d.temps),
        humidity_avg: Math.round(d.humidities.reduce((a, b) => a + b) / d.humidities.length),
        wind_avg: Math.round(d.winds.reduce((a, b) => a + b) / d.winds.length),
        description: d.descriptions[0],
      }));

      setForecast(formatted);

    } catch (error) {
      console.error("Error fetching weather:", error);
      alert("Error fetching weather data");
    }
  };

  return (
    <Page name="home">
      <Block>
        <p>Type a city name and click the button:</p>
      </Block>

      <List>
        <ListInput
          label="City"
          type="text"
          placeholder="Enter city"
          value={city}
          onInput={(e) => setCity(e.target.value)}
        />
      </List>

      <Block>
        <Button fill onClick={getWeather}>Get Weather</Button>
      </Block>

      {/* Display current weather */}
      {weather && (
        <Block>
          <h3>Current Weather</h3>
          <p><strong>{weather.name}</strong></p>
          <p>Temperature: {weather.main.temp} °C</p>
          <p>Humidity: {weather.main.humidity}%</p>
          <p>Wind: {weather.wind.speed} m/s</p>
          <p>Condition: {weather.weather[0].description}</p>
        </Block>
      )}

      {/* Display 5-day forecast */}
      {forecast.length > 0 && (
        <Block>
          <h3>5-Day Forecast</h3>
          {forecast.map((day) => (
            <div key={day.date} style={{ marginBottom: "12px" }}>
              <p><strong>{day.date}</strong></p>
              <p>High: {day.temp_max} °C</p>
              <p>Low: {day.temp_min} °C</p>
              <p>Humidity: {day.humidity_avg}%</p>
              <p>Wind: {day.wind_avg} m/s</p>
              <p>Condition: {day.description}</p>
            </div>
          ))}
        </Block>
      )}
    </Page>
  );
};

export default HomePage;