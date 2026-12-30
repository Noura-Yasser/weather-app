//تطبيق الطقس - Fetch API + localStorage

//عناصر  DOM
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const errorMsg = document.getElementById("errorMsg");
const loading = document.getElementById("loading");
const weatherResult = document.getElementById("weatherResult");
const cityName = document.getElementById("cityName");
const weatherIcon = document.getElementById("weatherIcon");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const historyList = document.getElementById("historyList");
const GEO_API = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_API = "https://api.open-meteo.com/v1/forecast";

//إظهار رسالة الخطأ
function showError(message) {
    errorMsg.textContent = message;
    errorMsg.classList.add("show");
    weatherResult.classList.add("hidden");
}

//إخفاء رسالة الخطأ
function hideError() {
    errorMsg.classList.remove("show");
}

//إظهار التحميل
function showLoading() {
    loading.classList.remove("hidden");
    weatherResult.classList.add("hidden");
}

//إخفاء التحميل
function hideLoading() {
    loading.classList.add("hidden");
}

//جلب بيانات الطقس
async function getWeather(city) {
    try {
        hideError();
        showLoading();
        // 1. الحصول على إحداثيات المدينة عبر Geocoding API
        const geoUrl = `${GEO_API}?name=${encodeURIComponent(city)}&count=1&language=ar&format=json`;
        const geoResponse = await fetch(geoUrl);

        if (!geoResponse.ok) {
            throw new Error("فشل الاتصال بخدمة تحديد الموقع");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("المدينة غير موجودة. تأكد من كتابة الاسم بشكل صحيح.");
        }

        const { latitude, longitude, name, country } = geoData.results[0];


            // 2. الحصول على بيانات الطقس
            const weatherUrl = `${WEATHER_API}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`;
            const weatherResponse = await fetch(weatherUrl);
    
    
            if (!weatherResponse.ok) {
                throw new Error("فشل جلب بيانات الطقس");
            }

            const weatherData = await weatherResponse.json();
            const current = weatherData.current;

            // 3. عرض النتائج
            displayWeather({
                city: name,
                country: country,
                temperature: Math.round(current.temperature_2m),
                feelsLike: Math.round(current.apparent_temperature),
                humidity: current.relative_humidity_2m,
                windSpeed: current.wind_speed_10m,
                weatherCode: current.weather_code
            });

            // 4. حفظ في سجل البحث
            saveSearchHistory(name);

        } catch (error) {
            showError(error.message);
        } finally {
            hideLoading();
        }
    }

//عرض بيانات الطقس في الصفحة
function displayWeather(data) {

    // تحويل رمز الطقس إلى وصف وأيقونة
    const weatherInfo = getWeatherInfo(data.weatherCode);
    description.textContent = weatherInfo.description;
    weatherIcon.src = weatherInfo.icon;
    weatherIcon.alt = weatherInfo.description;

    weatherResult.classList.remove("hidden");
}

//إلى وصف وأيقونة (WMO Code) تحويل رمز الطقس  
function getWeatherInfo(code) {
    const weatherCodes = {
        0: { description: "سماء صافية", icon: "☀️" },
        1: { description: "صافٍ غالبًا", icon: "🌤️" },
        2: { description: "غائم جزئيًا", icon: "⛅" },
        3: { description: "غائم", icon: "☁️" },
        45: { description: "ضباب", icon: "🌫️" },
        48: { description: "ضباب متجمد", icon: "🌫️" },
        51: { description: "رذاذ خفيف", icon: "🌦️" },
        53: { description: "رذاذ متوسط", icon: "🌦️" },
        55: { description: "رذاذ كثيف", icon: "🌧️" },
        61: { description: "مطر خفيف", icon: "🌧️" },
        63: { description: "مطر متوسط", icon: "🌧️" },
        65: { description: "مطر غزير", icon: "🌧️" },
        71: { description: "ثلج خفيف", icon: "🌨️" },
        73: { description: "ثلج متوسط", icon: "🌨️" },
        75: { description: "ثلج غزير", icon: "❄️" },
        80: { description: "زخات مطر خفيفة", icon: "🌦️" },
        81: { description: "زخات مطر متوسطة", icon: "🌧️" },
        82: { description: "زخات مطر غزيرة", icon: "⛈️" },
        95: { description: "عاصفة رعدية", icon: "⛈️" },
        96: { description: "عاصفة رعدية مع برد", icon: "⛈️" },
        99: { description: "عاصفة رعدية شديدة", icon: "⛈️" }
    };

    return weatherCodes[code] || { description: "غير معروف", icon: "❓" };
}
        
// إدارة سجل البحث (localStorage)
function saveSearchHistory(city) {
    // قراءة السجل الحالي أو مصفوفة فارغة
    let history = JSON.parse(localStorage.getItem("searchHistory")) || [];

    // إزالة التكرار (غير حساس لحالة الأحرف)
    history = history.filter(h => h.toLowerCase() !== city.toLowerCase());

    // إضافة المدينة في البداية
    history.unshift(city);

    // الاحتفاظ بآخر 10 عمليات بحث فقط
    history = history.slice(0, 10);

    // حفظ في localStorage
    localStorage.setItem("searchHistory", JSON.stringify(history));

    // تحديث العرض
    displaySearchHistory();
}

// عرض سجل البحث
function displaySearchHistory() {
    const history = JSON.parse(localStorage.getItem("searchHistory")) || [];
    historyList.innerHTML = "";

    history.forEach(city => {
        const btn = document.createElement("button");
        btn.className = "history-item";
        btn.textContent = city;
        btn.addEventListener("click", () => {
            cityInput.value = city;
            getWeather(city);
        });
        historyList.appendChild(btn);
    });
}

//ربط الأحداث
// زر البحث
searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (city === "") {
        showError("الرجاء إدخال اسم المدينة");
        return;
    }
    getWeather(city);
});

// الضغط على Enter في حقل الإدخال
cityInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        searchBtn.click();
    }
});

// تحميل سجل البحث عند فتح الصفحة
displaySearchHistory();
