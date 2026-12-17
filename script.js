
// 台灣縣市中文名稱
const cityNames = {
    "TW-NWT": "新北市",
    "TW-HUA": "花蓮縣",
    "TW-PEN": "澎湖縣",
    "TW-LIE": "連江縣",
    "TW-KIN": "金門縣",
    "TW-KEE": "基隆市",
    "TW-TPE": "台北市",
    "TW-TAO": "桃園市",
    "TW-HSZ": "新竹市",
    "TW-HSQ": "新竹縣",
    "TW-MIA": "苗栗縣",
    "TW-ILA": "宜蘭縣",
    "TW-TXG": "台中市",
    "TW-CHA": "彰化縣",
    "TW-YUN": "雲林縣",
    "TW-CYI": "嘉義市",
    "TW-CYQ": "嘉義縣",
    "TW-TNN": "台南市",
    "TW-PIF": "屏東縣",
    "TW-KHH": "高雄市",
    "TW-TTT": "台東縣",
    "TW-NAN": "南投縣"
};

// 取得台灣 SVG 地圖
const svg = document.querySelector("#taiwan-map-container svg");

// 將嘉義市區域移到地圖最上層，避免被嘉義縣覆蓋
const chiayiCityArea = svg?.querySelector("#TW-CYI");

if (chiayiCityArea) {
    svg.appendChild(chiayiCityArea);
}

// 建立縣市彈出視窗
function createCityPopup() {
    const overlay = document.createElement("div");
    overlay.id = "city-popup";

    overlay.style.cssText = `
        display: none;
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.5);
        z-index: 9999;
        justify-content: center;
        align-items: center;
        padding: 20px;
    `;

    overlay.innerHTML = `
        <div style="
            background: white;
            width: 100%;
            max-width: 380px;
            padding: 28px;
            border-radius: 16px;
            text-align: center;
            position: relative;
            box-shadow: 0 5px 25px rgba(0,0,0,0.2);
        ">
            <button id="close-popup" style="
                position: absolute;
                right: 15px;
                top: 12px;
                border: none;
                background: none;
                font-size: 25px;
                cursor: pointer;
            ">×</button>

            <h2 id="popup-city-name" style="color: #245b83; margin-top: 5px;"></h2>
            <p>請選擇想探索的內容</p>
            <button class="popup-option" data-type="attractions">景點介紹</button>
            <button class="popup-option" data-type="issues">城市議題</button>
        </div>
    `;

    document.body.appendChild(overlay);

    const buttons = overlay.querySelectorAll(".popup-option");

    buttons.forEach(button => {
        button.style.cssText = `
            display: block;
            width: 100%;
            padding: 15px;
            margin-top: 15px;
            border: none;
            border-radius: 8px;
            background: #245b83;
            color: white;
            font-size: 17px;
            cursor: pointer;
        `;

        button.addEventListener("click", function () {
            const type = this.dataset.type;
            const city = document.getElementById("popup-city-name").textContent;

            if (type === "attractions") {
                window.location.href =
                    "attractions.html?city=" + encodeURIComponent(city);
            } else if (type === "issues") {
                window.location.href =
                    "issues.html?city=" + encodeURIComponent(city);
            }
        });
    });

    document.getElementById("close-popup").addEventListener("click", function () {
        overlay.style.display = "none";
    });

    overlay.addEventListener("click", function (event) {
        if (event.target === overlay) {
            overlay.style.display = "none";
        }
    });

    return overlay;
}

const popup = createCityPopup();

// 顯示縣市彈出視窗
function showCityPopup(cityName) {
    document.getElementById("popup-city-name").textContent = cityName;
    popup.style.display = "flex";
}

// 設定地圖縣市標籤與點擊功能
if (svg) {

    const offsets = {
        "TW-TPE": { x: -12, y: 0 },
        "TW-KEE": { x: 18, y: -8 },
        "TW-CYI": { x: -12, y: -10 },
        "TW-CYQ": { x: 12, y: 12 },
        "TW-TTT": { x: -35, y: -10 },
        "TW-PIF": { x: -15, y: -12 }
    };

    // 建立縣市放大與外框樣式
    const mapStyle = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "style"
    );

    mapStyle.textContent = `
        path[id^="TW-"] {
            cursor: pointer;
            transition: transform 0.3s ease;
            transform-box: fill-box;
            transform-origin: center;
        }

        path[id^="TW-"].selected {
            transform: scale(1.2);
            stroke: #245b83;
            stroke-width: 2;
            stroke-linejoin: round;
            stroke-linecap: round;
        }
    `;

    svg.appendChild(mapStyle);

    // 建立縣市名稱及點擊事件
    for (const id in cityNames) {

        const area = svg.querySelector(`#${id}`);

        if (!area) {
            console.log("找不到縣市區域：" + id);
            continue;
        }

        // 計算縣市名稱位置
        const bounds = area.getBBox();

        let x = bounds.x + bounds.width / 2;
        let y = bounds.y + bounds.height / 2;

        if (offsets[id]) {
            x += offsets[id].x;
            y += offsets[id].y;
        }

        // 建立縣市名稱標籤
        const label = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "text"
        );

        label.setAttribute("x", x);
        label.setAttribute("y", y);
        label.setAttribute("text-anchor", "middle");
        label.setAttribute("dominant-baseline", "middle");
        label.setAttribute("font-size", "13");
        label.setAttribute("font-weight", "bold");
        label.setAttribute("fill", "#245b83");
        label.setAttribute("stroke", "white");
        label.setAttribute("stroke-width", "2");
        label.setAttribute("paint-order", "stroke");
        label.setAttribute("pointer-events", "none");

        label.textContent = cityNames[id];

        svg.appendChild(label);

        area.style.cursor = "pointer";

        // 縣市點擊功能
        area.addEventListener("click", function (event) {

            event.stopPropagation();

            // 再次點擊目前放大的縣市：開啟選單
            if (this.classList.contains("selected")) {
                showCityPopup(cityNames[id]);
                return;
            }

            // 取消其他縣市的放大狀態
            svg.querySelectorAll('path[id^="TW-"].selected').forEach(city => {
                city.classList.remove("selected");
            });

            // 只放大目前點擊的縣市
            this.classList.add("selected");

        });
    }

} else {
    console.error("找不到台灣 SVG 地圖，請檢查 taiwan-map.js");
}
