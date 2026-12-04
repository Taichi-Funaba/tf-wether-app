
const cityInput = document.getElementById("cityInput");
const searchButton = document.getElementById("searchButton");
const weather = document.getElementById("weather");

// 天気コードを日本語に変換
function getWeatherText(code) {
    if (code === 0) return "快晴 ☀️";
    if (code <= 2) return "晴れ時々\nくもり 🌤️";
    if (code === 3) return "くもり ☁️";
    if (code <= 48) return "霧 🌫️";
    if (code <= 57) return "霧雨 🌂";
    if (code <= 67) return "雨 🌧️";
    if (code <= 77) return "雪 ❄️";
    if (code <= 82) return "にわか雨 🌧️";
    if (code <= 86) return "にわか雪 ❄️";
    if (code <= 99) return "雷雨 ⛈️";
    return "天気不明";
}

// 天気を取得する関数
async function getWeather(city) {

    weather.innerHTML = "<p>天気を取得しています...</p>";

    try {


        
// ① 都市名から位置情報を取得

// 日本語の都市名を英語の正式名称に変換
const cityAliases = {
    "東京": "Tokyo",
    "東京都": "Tokyo",
    "大阪": "Osaka",
    "大阪市": "Osaka",
    "札幌": "Sapporo",
    "札幌市": "Sapporo",
    "仙台": "Sendai",
    "仙台市": "Sendai",
    "名古屋": "Nagoya",
    "名古屋市": "Nagoya",
    "横浜": "Yokohama",
    "横浜市": "Yokohama",
    "神戸": "Kobe",
    "神戸市": "Kobe",
    "京都": "Kyoto",
    "京都市": "Kyoto",
    "福岡": "Fukuoka",
    "福岡市": "Fukuoka",
    "広島": "Hiroshima",
    "広島市": "Hiroshima"
};

// 入力された都市名を確認
const inputCity = city.trim();

// 日本語なら英語に変換
const searchCity = cityAliases[inputCity] || inputCity;

// APIの検索URLを作成
const geoURL =
`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchCity)}&count=1&language=ja&format=json&countryCode=JP`;



        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("場所の検索に失敗しました");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            weather.innerHTML =
            "<p>都市が見つかりませんでした。</p>";
            return;
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // ② 位置情報から天気を取得
        const weatherURL =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("天気情報の取得に失敗しました");
        }

        const data = await weatherResponse.json();

        const current = data.current;
        const daily = data.daily;

        // ③ 5日間の天気予報を作成
        const forecastHTML = daily.time.map((date, index) => {

            const day = new Date(date + "T00:00:00");

            const dayName = day.toLocaleDateString("ja-JP", {
                weekday: "short"
            });

            return `
                <div class="forecast-item">
                    <p>${dayName}</p>
                    <p>${getWeatherText(daily.weather_code[index])}</p>
                    <p>最高 ${daily.temperature_2m_max[index]}°C</p>
                    <p>最低 ${daily.temperature_2m_min[index]}°C</p>
                </div>
            `;

        }).join("");

        // ④ 画面に天気を表示
        weather.innerHTML = `
            <h2>${location.name}</h2>

            <h1 class="temperature">
                ${current.temperature_2m}°C
            </h1>

            <h3>${getWeatherText(current.weather_code)}</h3>

            <div class="weather-info">
                <p>💧 湿度：${current.relative_humidity_2m}%</p>
                <p>🍃 風速：${current.wind_speed_10m} km/h</p>
            </div>

            <h3>🗓️ 5日間の天気予報</h3>

            <div class="forecast">
                ${forecastHTML}
            </div>
        `;

    } catch (error) {

        console.error(error);

        weather.innerHTML = `
            <p>天気情報を取得できませんでした。</p>
            <p>通信環境を確認して、もう一度お試しください。</p>
        `;
    }
}

// ボタンを押したとき
searchButton.addEventListener("click", function() {
    const city = cityInput.value.trim();

    if (city) {
        getWeather(city);
    } else {
        alert("都市名を入力してください！");
    }
});

// Enterキーでも検索
cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        searchButton.click();
    }
});
