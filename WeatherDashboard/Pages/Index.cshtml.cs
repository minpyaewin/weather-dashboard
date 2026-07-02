using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using System.Text.Json;
using WeatherDashboard.Models;

namespace WeatherDashboard.Pages
{
    public class IndexModel : PageModel
    {
        private readonly IHttpClientFactory _httpClientFactory;

        public IndexModel(IHttpClientFactory httpClientFactory)
        {
            _httpClientFactory = httpClientFactory;
        }

        [BindProperty]
        public string? CityInput { get; set; }

        public string? CityName { get; set; }
        public string? CountryName { get; set; }
        public CurrentWeather? CurrentWeather { get; set; }
        public List<HourlyForecastItem> HourlyForecast { get; set; } = new();
        public List<DailyForecastItem> Forecast { get; set; } = new();
        public string? ErrorMessage { get; set; }

        // Drives the background sky + animation on the page.
        // One of: clear_day, clear_night, cloudy, rain, storm, snow
        public string ConditionClass { get; set; } = "clear_day";

        public void OnGet()
        {
        }

        public async Task OnPostAsync()
        {
            if (string.IsNullOrWhiteSpace(CityInput))
            {
                ErrorMessage = "Please enter a city name.";
                return;
            }

            var client = _httpClientFactory.CreateClient();

            try
            {
                string geoUrl = $"https://geocoding-api.open-meteo.com/v1/search?name={Uri.EscapeDataString(CityInput)}&count=1";
                var geoJson = await client.GetStringAsync(geoUrl);
                var geoData = JsonSerializer.Deserialize<GeocodingResponse>(geoJson);

                if (geoData?.Results == null || geoData.Results.Count == 0)
                {
                    ErrorMessage = $"Could not find a city named \"{CityInput}\". Try a different spelling.";
                    return;
                }

                var place = geoData.Results[0];
                CityName = place.Name;
                CountryName = place.Country;

                string weatherUrl = $"https://api.open-meteo.com/v1/forecast?latitude={place.Latitude}&longitude={place.Longitude}" +
                    "&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,is_day" +
                    "&hourly=temperature_2m,weather_code,is_day" +
                    "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
                    "&forecast_days=5&timezone=auto";

                var weatherJson = await client.GetStringAsync(weatherUrl);
                var weatherData = JsonSerializer.Deserialize<ForecastResponse>(weatherJson);

                if (weatherData?.Current == null)
                {
                    ErrorMessage = "Current weather data is unavailable. Please try again.";
                    return;
                }

                if (weatherData.Daily == null)
                {
                    ErrorMessage = "Daily forecast data is unavailable. Please try again.";
                    return;
                }

                bool hasHourly = weatherData.Hourly != null && weatherData.Hourly.Time.Count > 0;

                CurrentWeather = weatherData.Current;
                ConditionClass = GetConditionClass(weatherData.Current.WeatherCode, weatherData.Current.IsDay == 1);

                // ---- Build next-6-hours forecast ----
                if (hasHourly)
                {
                    DateTime cityNow = DateTime.Parse(weatherData.Current.Time);
                    int hourlyStart = weatherData.Hourly!.Time.FindIndex(t => DateTime.Parse(t) > cityNow);
                    if (hourlyStart == -1) hourlyStart = 0;

                    int hourlyCount = Math.Min(6, weatherData.Hourly.Time.Count - hourlyStart);
                    for (int i = hourlyStart; i < hourlyStart + hourlyCount; i++)
                    {
                        DateTime hourTime = DateTime.Parse(weatherData.Hourly.Time[i]);
                        HourlyForecast.Add(new HourlyForecastItem
                        {
                            Hour = hourTime.ToString("h tt"),
                            Temperature = weatherData.Hourly.Temperature[i],
                            WeatherCode = weatherData.Hourly.WeatherCode[i],
                            IsDay = weatherData.Hourly.IsDay[i]
                        });
                    }
                }

                // ---- Build 5-day forecast ----
                for (int i = 0; i < weatherData.Daily.Time.Count; i++)
                {
                    DateTime date = DateTime.Parse(weatherData.Daily.Time[i]);
                    Forecast.Add(new DailyForecastItem
                    {
                        Day = date.ToString("ddd, MMM d"),
                        TempMax = weatherData.Daily.TempMax[i],
                        TempMin = weatherData.Daily.TempMin[i],
                        Description = GetWeatherDescription(weatherData.Daily.WeatherCode[i]),
                        WeatherCode = weatherData.Daily.WeatherCode[i]
                    });
                }
            }
            catch (HttpRequestException)
            {
                ErrorMessage = "Could not reach the weather service. Check your internet connection and try again.";
            }
            catch (Exception)
            {
                ErrorMessage = "Something went wrong. Please try again.";
            }
        }

        private static string GetWeatherDescription(int code)
        {
            return code switch
            {
                0 => "Clear sky",
                1 or 2 or 3 => "Partly cloudy",
                45 or 48 => "Foggy",
                51 or 53 or 55 => "Drizzle",
                61 or 63 or 65 => "Rain",
                71 or 73 or 75 => "Snow",
                80 or 81 or 82 => "Rain showers",
                95 or 96 or 99 => "Thunderstorm",
                _ => "Unknown"
            };
        }

        private static string GetConditionClass(int code, bool isDay)
        {
            return code switch
            {
                0 or 1 => isDay ? "clear_day" : "clear_night",
                2 or 3 or 45 or 48 => "cloudy",
                51 or 53 or 55 or 61 or 63 or 65 or 80 or 81 or 82 => "rain",
                71 or 73 or 75 => "snow",
                95 or 96 or 99 => "storm",
                _ => isDay ? "clear_day" : "clear_night"
            };
        }
    }
}