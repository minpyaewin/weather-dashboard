const CONDITIONS = {
    clear_day: { sky: ["#5BA3D9", "#8FC1E3", "#FFD89B"], text: "#1A2B3C", sub: "#3A5468", glass: "rgba(255,255,255,0.35)", border: "rgba(255,255,255,0.5)" },
    clear_night: { sky: ["#0B1340", "#1B2358", "#2D1B4E"], text: "#F4F1EA", sub: "#B9BEDB", glass: "rgba(20,20,50,0.35)", border: "rgba(255,255,255,0.15)" },
    cloudy: { sky: ["#7C8FA3", "#9FAFBE", "#C5D2DD"], text: "#1F2937", sub: "#46566A", glass: "rgba(255,255,255,0.3)", border: "rgba(255,255,255,0.4)" },
    rain: { sky: ["#2D3741", "#3B4A58", "#4A5568"], text: "#F1F3F5", sub: "#C2CBD4", glass: "rgba(255,255,255,0.12)", border: "rgba(255,255,255,0.2)" },
    storm: { sky: ["#14161F", "#21232F", "#2D3142"], text: "#F1F3F5", sub: "#AAB0C2", glass: "rgba(255,255,255,0.08)", border: "rgba(255,255,255,0.15)" },
    snow: { sky: ["#9FB4CC", "#C7D5E5", "#EAF1F8"], text: "#1E293B", sub: "#475569", glass: "rgba(255,255,255,0.45)", border: "rgba(255,255,255,0.6)" }
};

document.addEventListener("DOMContentLoaded", () => {
    const condition = document.body.dataset.condition || "clear_day";
    const theme = CONDITIONS[condition];

    applyTheme(theme);
    spawnSky(condition);
    fillIcons();
});

function applyTheme(theme) {
    document.body.style.background = `linear-gradient(180deg, ${theme.sky[0]} 0%, ${theme.sky[1]} 50%, ${theme.sky[2]} 100%)`;
    document.body.style.color = theme.text;

    document.querySelectorAll(".search-bar, .main-panel, .forecast-card").forEach(el => {
        el.style.background = theme.glass;
        el.style.border = `1px solid ${theme.border}`;
    });

    document.querySelectorAll(".search-bar button").forEach(btn => {
        btn.style.background = theme.text;
        btn.style.color = theme.sky[0];
    });

    document.querySelectorAll(".stats-row, .forecast-lo").forEach(el => el.style.color = theme.sub);
}

function spawnSky(condition) {
    const layer = document.getElementById("sky-layer");
    const isNight = condition === "clear_night";
    const isCloudyish = ["cloudy", "rain", "storm", "snow"].includes(condition);
    const dark = condition === "storm" || condition === "rain";

    if (isNight) spawnStars(layer);
    if (condition === "clear_day") spawnGlow(layer, "sun");
    if (isNight) spawnGlow(layer, "moon");
    if (isCloudyish) spawnClouds(layer, condition === "storm" ? 5 : 3, condition === "storm" ? 35 : 70, dark);
    if (condition === "rain") spawnRain(layer, 55);
    if (condition === "storm") { spawnRain(layer, 90); spawnLightning(layer); }
    if (condition === "snow") spawnSnow(layer, 40);
}

function spawnStars(layer) {
    for (let i = 0; i < 40; i++) {
        const s = document.createElement("div");
        const size = Math.random() * 2 + 1;
        Object.assign(s.style, {
            position: "absolute",
            top: `${Math.random() * 60}%`,
            left: `${Math.random() * 100}%`,
            width: `${size}px`,
            height: `${size}px`,
            borderRadius: "50%",
            background: "white",
            opacity: "0.8",
            animation: `twinkle 3s ease-in-out ${Math.random() * 4}s infinite`
        });
        layer.appendChild(s);
    }
}

function spawnGlow(layer, type) {
    const el = document.createElement("div");
    if (type === "sun") {
        Object.assign(el.style, {
            position: "absolute", top: "8%", right: "12%", width: "140px", height: "140px",
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(255,236,180,0.9) 0%, rgba(255,236,180,0) 70%)",
            animation: "pulse 4s ease-in-out infinite"
        });
    } else {
        Object.assign(el.style, {
            position: "absolute", top: "10%", right: "14%", width: "70px", height: "70px",
            borderRadius: "50%",
            background: "radial-gradient(circle at 35% 35%, #F4F1EA, #C9CEDB 70%)",
            boxShadow: "0 0 50px 10px rgba(244,241,234,0.3)"
        });
    }
    layer.appendChild(el);
}

function spawnClouds(layer, count, speedBase, dark) {
    for (let i = 0; i < count; i++) {
        const scale = 0.7 + Math.random() * 0.9;
        const duration = speedBase + Math.random() * 30;
        const delay = -Math.random() * speedBase;
        const top = 6 + i * 13 + Math.random() * 6;
        const lit = dark ? "#5A6478" : "#FFFFFF";
        const mid = dark ? "#3C4456" : "#E4EAF0";
        const shade = dark ? "#262C3A" : "#C3CCD6";
        const gradId = `cloudGrad-${i}-${Math.random().toString(36).slice(2, 7)}`;

        const wrap = document.createElement("div");
        Object.assign(wrap.style, {
            position: "absolute",
            top: `${top}%`,
            left: "-30%",
            width: `${200 * scale}px`,
            height: `${80 * scale}px`,
            opacity: String(0.75 + Math.random() * 0.2),
            filter: `drop-shadow(0 ${12 * scale}px ${18 * scale}px rgba(0,0,0,${dark ? 0.35 : 0.18}))`,
            animation: `drift ${duration}s linear ${delay}s infinite`
        });

        wrap.innerHTML = `
            <svg viewBox="0 0 220 100" width="100%" height="100%">
                <defs>
                    <radialGradient id="${gradId}" cx="40%" cy="30%" r="75%">
                        <stop offset="0%" stop-color="${lit}" />
                        <stop offset="55%" stop-color="${mid}" />
                        <stop offset="100%" stop-color="${shade}" />
                    </radialGradient>
                </defs>
                <ellipse cx="70" cy="62" rx="60" ry="30" fill="url(#${gradId})" />
                <ellipse cx="120" cy="46" rx="50" ry="36" fill="url(#${gradId})" />
                <ellipse cx="160" cy="60" rx="42" ry="26" fill="url(#${gradId})" />
                <ellipse cx="95" cy="40" rx="34" ry="24" fill="${lit}" opacity="0.55" />
            </svg>`;
        layer.appendChild(wrap);
    }
}

function spawnRain(layer, count) {
    for (let i = 0; i < count; i++) {
        const d = document.createElement("div");
        Object.assign(d.style, {
            position: "absolute", top: "-5%",
            left: `${Math.random() * 100}%`,
            width: "1.5px", height: `${14 + Math.random() * 12}px`,
            background: "rgba(200,220,255,0.5)",
            animation: `fall ${0.5 + Math.random() * 0.5}s linear ${Math.random() * 2}s infinite`
        });
        layer.appendChild(d);
    }
}

function spawnSnow(layer, count) {
    for (let i = 0; i < count; i++) {
        const size = 2 + Math.random() * 3;
        const f = document.createElement("div");
        Object.assign(f.style, {
            position: "absolute", top: "-5%",
            left: `${Math.random() * 100}%`,
            width: `${size}px`, height: `${size}px`,
            borderRadius: "50%", background: "white", opacity: "0.85",
            animation: `snowfall ${5 + Math.random() * 6}s linear ${Math.random() * 5}s infinite`
        });
        layer.appendChild(f);
    }
}

function spawnLightning(layer) {
    const flash = document.createElement("div");
    Object.assign(flash.style, {
        position: "absolute", inset: "0", background: "white",
        opacity: "0", transition: "opacity 0.1s", pointerEvents: "none"
    });
    layer.appendChild(flash);

    setInterval(() => {
        flash.style.opacity = "0.5";
        setTimeout(() => flash.style.opacity = "0", 120);
    }, 3500 + Math.random() * 3000);
}

/* ---------- Weather icons ---------- */
function fillIcons() {
    document.querySelectorAll(".wx-icon").forEach(el => {
        const code = parseInt(el.dataset.code, 10);
        const isDay = el.dataset.isday !== "0";
        el.innerHTML = getIconSvg(code, isDay);
    });
}

function getIconSvg(code, isDay) {
    if (code === 0 || code === 1) {
        return isDay
            ? `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="14" fill="#FFD166"/></svg>`
            : `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="14" fill="#E6E9F4"/></svg>`;
    }
    if (code === 2 || code === 3 || code === 45 || code === 48) {
        return `<svg viewBox="0 0 64 64"><ellipse cx="32" cy="38" rx="22" ry="14" fill="#E7EEF5"/><ellipse cx="24" cy="30" rx="12" ry="10" fill="#FFFFFF"/></svg>`;
    }
    if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) {
        return `<svg viewBox="0 0 64 64"><ellipse cx="32" cy="26" rx="20" ry="12" fill="#C5D2DD"/><line x1="22" y1="40" x2="18" y2="52" stroke="#5B8FB9" stroke-width="3" stroke-linecap="round"/><line x1="34" y1="40" x2="30" y2="52" stroke="#5B8FB9" stroke-width="3" stroke-linecap="round"/><line x1="46" y1="40" x2="42" y2="52" stroke="#5B8FB9" stroke-width="3" stroke-linecap="round"/></svg>`;
    }
    if (code === 71 || code === 73 || code === 75) {
        return `<svg viewBox="0 0 64 64"><ellipse cx="32" cy="26" rx="20" ry="12" fill="#C5D2DD"/><circle cx="22" cy="46" r="2.5" fill="white"/><circle cx="32" cy="50" r="2.5" fill="white"/><circle cx="42" cy="46" r="2.5" fill="white"/></svg>`;
    }
    if (code === 95 || code === 96 || code === 99) {
        return `<svg viewBox="0 0 64 64"><ellipse cx="32" cy="24" rx="20" ry="12" fill="#7B8499"/><polygon points="30,36 22,52 30,52 26,62 42,42 33,42 38,36" fill="#FFD166"/></svg>`;
    }
    return `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="14" fill="#FFD166"/></svg>`;
}