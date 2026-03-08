/* ==========================================================================
   Vedic Astrology Birth Chart – Frontend Logic
   ========================================================================== */

(() => {
    "use strict";

    // ---- Constants ---------------------------------------------------------

    const PLANET_COLORS = {
        Su: "#f5a623", Mo: "#c0d8e8", Ma: "#e74c3c", Me: "#2ecc71",
        Ju: "#f1c40f", Ve: "#e91e9c", Sa: "#6c7a89", Ra: "#8e44ad", Ke: "#e67e22",
    };

    const PLANET_FULL = {
        Su: "Sun", Mo: "Moon", Ma: "Mars", Me: "Mercury",
        Ju: "Jupiter", Ve: "Venus", Sa: "Saturn", Ra: "Rahu", Ke: "Ketu",
    };

    const SIGN_SYMBOLS = [
        "♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓",
    ];

    const SIGN_COLORS = [
        "#e74c3c", "#2ecc71", "#f1c40f", "#c0d8e8", "#f5a623", "#27ae60",
        "#e91e9c", "#8e44ad", "#e67e22", "#6c7a89", "#4e7fff", "#9d6dd8",
    ];

    /* South Indian chart: fixed sign positions in a 4×4 grid.
       The outer 12 cells map to signs 0–11 (Aries–Pisces).      */
    const SI_SIGN_CELLS = [
        { r: 0, c: 0, sign: 11 }, { r: 0, c: 1, sign: 0 }, { r: 0, c: 2, sign: 1 }, { r: 0, c: 3, sign: 2 },
        { r: 1, c: 0, sign: 10 }, { r: 1, c: 3, sign: 3 },
        { r: 2, c: 0, sign: 9 }, { r: 2, c: 3, sign: 4 },
        { r: 3, c: 0, sign: 8 }, { r: 3, c: 1, sign: 7 }, { r: 3, c: 2, sign: 6 }, { r: 3, c: 3, sign: 5 },
    ];

    /* North Indian chart: diamond layout. Houses 1-12 are mapped to
       triangular regions. House 1 starts at the top-center diamond. */
    const NI_HOUSE_PATHS = [
        // House 1 – top center diamond
        "M 240,0 L 480,240 L 240,240 L 0,240 Z",
        // House 2 – upper-left triangle
        "M 0,240 L 240,240 L 120,120 Z",
        // House 3 – left upper triangle
        "M 0,0 L 120,120 L 0,240 Z",
        // House 4 – left center diamond
        "M 0,0 L 240,240 L 0,480 Z",
        // House 5 – left lower triangle
        "M 0,480 L 0,240 L 120,360 Z",
        // House 6 – lower-left triangle
        "M 0,480 L 120,360 L 240,480 Z",
        // House 7 – bottom center diamond
        "M 0,480 L 240,480 L 480,480 L 240,240 Z",
        // House 8 – lower-right triangle
        "M 480,480 L 240,480 L 360,360 Z",
        // House 9 – right lower triangle
        "M 480,480 L 360,360 L 480,240 Z",
        // House 10 – right center diamond
        "M 480,480 L 240,240 L 480,0 Z",
        // House 11 – right upper triangle
        "M 480,0 L 480,240 L 360,120 Z",
        // House 12 – upper-right triangle
        "M 480,0 L 360,120 L 240,0 Z",
    ];

    // Centroids for planet labels in each house (North Indian)
    const NI_HOUSE_CENTERS = [
        { x: 240, y: 130 },   // House 1
        { x: 110, y: 195 },   // House 2
        { x: 38, y: 120 },   // House 3
        { x: 110, y: 240 },   // House 4
        { x: 38, y: 360 },   // House 5
        { x: 110, y: 420 },   // House 6
        { x: 240, y: 380 },   // House 7
        { x: 370, y: 420 },   // House 8
        { x: 442, y: 360 },   // House 9
        { x: 370, y: 240 },   // House 10
        { x: 442, y: 120 },   // House 11
        { x: 370, y: 60 },    // House 12
    ];

    // ---- DOM refs ----------------------------------------------------------

    const form = document.getElementById("chartForm");
    const submitBtn = document.getElementById("submitBtn");
    const errorBox = document.getElementById("errorBox");
    const resultsEl = document.getElementById("results");
    const metaBar = document.getElementById("metaBar");
    const siContainer = document.getElementById("siChartContainer");
    const niContainer = document.getElementById("niChartContainer");
    const wheelCont = document.getElementById("wheelContainer");
    const tableBody = document.getElementById("planetTableBody");
    const interpContainer = document.getElementById("interpretationContainer");
    const transitBar = document.getElementById("transitBar");
    const transitTable = document.getElementById("transitTableBody");
    const transitDate = document.getElementById("transitDateDisplay");

    // Transit controls
    const btnPlay = document.getElementById("btnPlay");
    const btnReset = document.getElementById("btnReset");
    const btnSubYear = document.getElementById("btnSubYear");
    const btnSubMonth = document.getElementById("btnSubMonth");
    const btnSubDay = document.getElementById("btnSubDay");
    const btnAddDay = document.getElementById("btnAddDay");
    const btnAddMonth = document.getElementById("btnAddMonth");
    const btnAddYear = document.getElementById("btnAddYear");
    const selSpeed = document.getElementById("transitSpeed");
    const selInterval = document.getElementById("transitInterval");

    // ---- State -------------------------------------------------------------

    let birthData = null;   // cached original chart API response
    let birthInput = null;   // { lat, lng, tz }
    let transitDt = null;   // current transit Date object
    let playTimer = null;   // autoplay interval id

    // ---- Form submit -------------------------------------------------------

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        hideError();

        const lat = parseFloat(document.getElementById("latitude").value);
        const lng = parseFloat(document.getElementById("longitude").value);
        const date = document.getElementById("birthDate").value;
        const time = document.getElementById("birthTime").value || "00:00:00";
        const tz = document.getElementById("timezone").value;

        if (isNaN(lat) || lat < -90 || lat > 90) return showError("Latitude must be between -90 and 90.");
        if (isNaN(lng) || lng < -180 || lng > 180) return showError("Longitude must be between -180 and 180.");
        if (!date) return showError("Please enter a date of birth.");

        const dt = `${date}T${time}${tz}`;

        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner"></span> Calculating…';

        try {
            const resp = await fetch("/api/chart", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ latitude: lat, longitude: lng, datetime: dt, interpret: true }),
            });
            const data = await resp.json();
            if (!resp.ok) throw new Error(data.error || "Server error");

            birthData = data;
            birthInput = { lat, lng, tz };
            transitDt = new Date(`${date}T${time}`);

            renderResults(data, { lat, lng, dt });
            initTransit();
        } catch (err) {
            showError(err.message);
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = "Generate Birth Chart";
        }
    });

    // ---- Error helpers -----------------------------------------------------

    function showError(msg) {
        errorBox.textContent = msg;
        errorBox.classList.add("visible");
    }
    function hideError() {
        errorBox.textContent = "";
        errorBox.classList.remove("visible");
    }

    // ---- Render results ----------------------------------------------------

    function renderResults(data, input) {
        renderMeta(data, input);
        renderSouthIndianChart(data);
        renderNorthIndianChart(data);
        renderEclipticWheel(data);
        renderPlanetTable(data);
        if (data.interpretation) renderInterpretation(data.interpretation);
        resultsEl.classList.add("visible");
        resultsEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    // ---- Meta bar ----------------------------------------------------------

    function renderMeta(data, input) {
        const asc = data.ascendant;
        metaBar.innerHTML = `
      <span class="meta-item"><strong>Ascendant (Lagna):</strong> ${asc.rashi.sign} ${asc.rashi.dms}</span>
      <span class="meta-item"><strong>Nakshatra:</strong> ${asc.nakshatra.name} (Pada ${asc.nakshatra.pada})</span>
      <span class="meta-item"><strong>Ayanamsa (Lahiri):</strong> ${data.ayanamsa}°</span>
      <span class="meta-item"><strong>Coords:</strong> ${input.lat.toFixed(4)}°, ${input.lng.toFixed(4)}°</span>
    `;
    }

    // ==========================================================================
    // South Indian Chart
    // ==========================================================================

    function renderSouthIndianChart(data) {
        const W = 480, H = 480;
        const cellW = W / 4, cellH = H / 4;
        const ns = "http://www.w3.org/2000/svg";

        const svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

        // Build sign → planets map
        const signPlanets = {};
        for (let i = 0; i < 12; i++) signPlanets[i] = [];

        const ascSignIdx = data.ascendant.rashi.signIndex;
        signPlanets[ascSignIdx].push({ abbr: "Asc", color: "#d4a843" });

        for (const [name, info] of Object.entries(data.planets)) {
            signPlanets[info.rashi.signIndex].push({
                abbr: info.abbreviation,
                color: PLANET_COLORS[info.abbreviation] || "#ccc",
                retro: info.retrograde,
            });
        }

        // Draw cells
        for (const cell of SI_SIGN_CELLS) {
            const x = cell.c * cellW, y = cell.r * cellH;
            const signIdx = cell.sign;
            const isAscSign = signIdx === ascSignIdx;

            const rect = document.createElementNS(ns, "rect");
            rect.setAttribute("x", x); rect.setAttribute("y", y);
            rect.setAttribute("width", cellW); rect.setAttribute("height", cellH);
            rect.setAttribute("fill", isAscSign ? "rgba(212,168,67,0.10)" : "rgba(255,255,255,0.02)");
            rect.setAttribute("stroke", "rgba(255,255,255,0.12)"); rect.setAttribute("stroke-width", "1");
            svg.appendChild(rect);

            // Sign label (top-left)
            const signLabel = document.createElementNS(ns, "text");
            signLabel.setAttribute("x", x + 6); signLabel.setAttribute("y", y + 16);
            signLabel.setAttribute("fill", isAscSign ? "#d4a843" : "rgba(255,255,255,0.35)");
            signLabel.setAttribute("font-size", "11"); signLabel.setAttribute("font-family", "Inter, sans-serif");
            signLabel.textContent = `${SIGN_SYMBOLS[signIdx]} ${data.rashiShort[signIdx]}`;
            svg.appendChild(signLabel);

            // Planets in cell
            const planets = signPlanets[signIdx];
            const startY = y + 38;
            planets.forEach((p, i) => {
                const col = i % 3, row = Math.floor(i / 3);
                const px = x + 12 + col * 38, py = startY + row * 24;
                const txt = document.createElementNS(ns, "text");
                txt.setAttribute("x", px); txt.setAttribute("y", py);
                txt.setAttribute("fill", p.color); txt.setAttribute("font-size", "14");
                txt.setAttribute("font-weight", "600"); txt.setAttribute("font-family", "Inter, sans-serif");
                txt.textContent = p.abbr + (p.retro ? "ᴿ" : "");
                svg.appendChild(txt);
            });
        }

        // Center label
        const cx = W / 2, cy = H / 2;
        const centerRect = document.createElementNS(ns, "rect");
        centerRect.setAttribute("x", cellW); centerRect.setAttribute("y", cellH);
        centerRect.setAttribute("width", cellW * 2); centerRect.setAttribute("height", cellH * 2);
        centerRect.setAttribute("fill", "rgba(10,10,26,0.8)");
        centerRect.setAttribute("stroke", "rgba(255,255,255,0.08)"); centerRect.setAttribute("stroke-width", "1");
        svg.appendChild(centerRect);

        svgText(svg, cx, cy - 10, "राशि चक्र", {
            anchor: "middle", fill: "#d4a843", size: "16", weight: "600",
            family: "'Noto Serif Devanagari', serif",
        });
        svgText(svg, cx, cy + 14, "Rashi Chart", {
            anchor: "middle", fill: "rgba(255,255,255,0.4)", size: "12",
        });

        siContainer.innerHTML = "";
        siContainer.appendChild(svg);
    }

    // ==========================================================================
    // North Indian Chart
    // ==========================================================================

    function renderNorthIndianChart(data) {
        const W = 480, H = 480;
        const ns = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

        const ascSignIdx = data.ascendant.rashi.signIndex;

        // Build house → planets map
        const housePlanets = {};
        for (let h = 1; h <= 12; h++) housePlanets[h] = [];
        housePlanets[1].push({ abbr: "Asc", color: "#d4a843" });

        for (const [name, info] of Object.entries(data.planets)) {
            housePlanets[info.house].push({
                abbr: info.abbreviation,
                color: PLANET_COLORS[info.abbreviation] || "#ccc",
                retro: info.retrograde,
            });
        }

        // Draw outer rectangle
        const outerRect = document.createElementNS(ns, "rect");
        outerRect.setAttribute("x", "0"); outerRect.setAttribute("y", "0");
        outerRect.setAttribute("width", W); outerRect.setAttribute("height", H);
        outerRect.setAttribute("fill", "rgba(255,255,255,0.02)");
        outerRect.setAttribute("stroke", "rgba(255,255,255,0.15)"); outerRect.setAttribute("stroke-width", "1.5");
        svg.appendChild(outerRect);

        // Draw diagonals
        const diags = [
            [0, 0, W, H], [W, 0, 0, H],
        ];
        for (const [x1, y1, x2, y2] of diags) {
            const line = document.createElementNS(ns, "line");
            line.setAttribute("x1", x1); line.setAttribute("y1", y1);
            line.setAttribute("x2", x2); line.setAttribute("y2", y2);
            line.setAttribute("stroke", "rgba(255,255,255,0.12)"); line.setAttribute("stroke-width", "1");
            svg.appendChild(line);
        }

        // Midpoint lines forming inner diamond
        const midLines = [
            [W / 2, 0, 0, H / 2], [0, H / 2, W / 2, H], [W / 2, H, W, H / 2], [W, H / 2, W / 2, 0],
        ];
        for (const [x1, y1, x2, y2] of midLines) {
            const line = document.createElementNS(ns, "line");
            line.setAttribute("x1", x1); line.setAttribute("y1", y1);
            line.setAttribute("x2", x2); line.setAttribute("y2", y2);
            line.setAttribute("stroke", "rgba(255,255,255,0.12)"); line.setAttribute("stroke-width", "1");
            svg.appendChild(line);
        }

        // Draw house regions and place labels
        for (let h = 0; h < 12; h++) {
            const houseNum = h + 1;
            const signIdx = (ascSignIdx + h) % 12;
            const isAsc = h === 0;
            const center = NI_HOUSE_CENTERS[h];

            // Sign label (small, dimmed)
            svgText(svg, center.x, center.y - 18, `${SIGN_SYMBOLS[signIdx]} ${data.rashiShort[signIdx]}`, {
                anchor: "middle", fill: isAsc ? "#d4a843" : "rgba(255,255,255,0.35)", size: "10",
            });

            // Planets
            const planets = housePlanets[houseNum];
            const maxCols = 3;
            const startX = center.x - ((Math.min(planets.length, maxCols) - 1) * 18);
            planets.forEach((p, i) => {
                const col = i % maxCols, row = Math.floor(i / maxCols);
                const px = startX + col * 36;
                const py = center.y + row * 18;
                svgText(svg, px, py, p.abbr + (p.retro ? "ᴿ" : ""), {
                    anchor: "middle", fill: p.color, size: "12", weight: "600",
                });
            });
        }

        // Center label
        svgText(svg, W / 2, H / 2 - 8, "कुण्डली", {
            anchor: "middle", fill: "#d4a843", size: "15", weight: "600",
            family: "'Noto Serif Devanagari', serif",
        });
        svgText(svg, W / 2, H / 2 + 12, "Kundli", {
            anchor: "middle", fill: "rgba(255,255,255,0.4)", size: "11",
        });

        niContainer.innerHTML = "";
        niContainer.appendChild(svg);
    }

    // ==========================================================================
    // Ecliptic Wheel
    // ==========================================================================

    function renderEclipticWheel(data) {
        const W = 480, H = 480;
        const cx = W / 2, cy = H / 2;
        const R_OUTER = 220, R_INNER = 140, R_SIGN = 180, R_PLANET = 105;
        const ns = "http://www.w3.org/2000/svg";

        const svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

        // Glow filter
        const defs = document.createElementNS(ns, "defs");
        const filter = document.createElementNS(ns, "filter");
        filter.setAttribute("id", "glow");
        const blur = document.createElementNS(ns, "feGaussianBlur");
        blur.setAttribute("stdDeviation", "3"); blur.setAttribute("result", "glow");
        filter.appendChild(blur);
        const merge = document.createElementNS(ns, "feMerge");
        const mn1 = document.createElementNS(ns, "feMergeNode"); mn1.setAttribute("in", "glow"); merge.appendChild(mn1);
        const mn2 = document.createElementNS(ns, "feMergeNode"); mn2.setAttribute("in", "SourceGraphic"); merge.appendChild(mn2);
        filter.appendChild(merge); defs.appendChild(filter); svg.appendChild(defs);

        // Rings
        circle(svg, cx, cy, R_OUTER, "none", "rgba(212,168,67,0.25)", 1.5);
        circle(svg, cx, cy, R_INNER, "rgba(10,10,26,0.5)", "rgba(255,255,255,0.1)", 1);

        const ascSignIdx = data.ascendant.rashi.signIndex;

        // Sign segments
        for (let i = 0; i < 12; i++) {
            const startAngle = (i * 30 - 90) * (Math.PI / 180);
            const midAngle = ((i + 0.5) * 30 - 90) * (Math.PI / 180);

            // Divider
            lineFromTo(svg, cx, cy, R_INNER, R_OUTER, startAngle, "rgba(255,255,255,0.08)", 1);

            const isAsc = i === ascSignIdx;
            const tx = cx + R_SIGN * Math.cos(midAngle), ty = cy + R_SIGN * Math.sin(midAngle);
            svgText(svg, tx, ty - 4, SIGN_SYMBOLS[i], {
                anchor: "middle", baseline: "middle",
                fill: isAsc ? "#d4a843" : "rgba(255,255,255,0.5)",
                size: isAsc ? "16" : "14",
            });
            svgText(svg, tx, ty + 12, data.rashiShort[i], {
                anchor: "middle", baseline: "middle",
                fill: isAsc ? "#d4a843" : "rgba(255,255,255,0.3)", size: "9",
            });
        }

        // Planets
        const allPlanets = [
            { abbr: "Asc", lon: data.ascendant.longitude, color: "#d4a843" },
        ];
        for (const [name, info] of Object.entries(data.planets)) {
            allPlanets.push({
                abbr: info.abbreviation, lon: info.longitude,
                color: PLANET_COLORS[info.abbreviation] || "#ccc", retro: info.retrograde,
            });
        }
        allPlanets.sort((a, b) => a.lon - b.lon);

        const plotted = [];
        for (const p of allPlanets) {
            const angle = (p.lon - 90) * (Math.PI / 180);
            let r = R_PLANET;
            for (const prev of plotted) {
                const dist = Math.abs(p.lon - prev.lon);
                if (dist < 8 || dist > 352) { r -= 22; break; }
            }
            const px = cx + r * Math.cos(angle), py = cy + r * Math.sin(angle);

            // Connecting line
            const lx = cx + R_INNER * Math.cos(angle), ly = cy + R_INNER * Math.sin(angle);
            const connLine = document.createElementNS(ns, "line");
            connLine.setAttribute("x1", lx); connLine.setAttribute("y1", ly);
            connLine.setAttribute("x2", px + 5 * Math.cos(angle)); connLine.setAttribute("y2", py + 5 * Math.sin(angle));
            connLine.setAttribute("stroke", p.color); connLine.setAttribute("stroke-width", "0.5");
            connLine.setAttribute("stroke-opacity", "0.4");
            svg.appendChild(connLine);

            circle(svg, px, py, 4, p.color, "none", 0, "url(#glow)");
            svgText(svg, px, py - 10, p.abbr + (p.retro ? "ᴿ" : ""), {
                anchor: "middle", fill: p.color, size: "11", weight: "600",
            });
            plotted.push(p);
        }

        // Center
        svgText(svg, cx, cy - 6, "ग्रह स्थिति", {
            anchor: "middle", fill: "#d4a843", size: "14", weight: "600",
            family: "'Noto Serif Devanagari', serif",
        });
        svgText(svg, cx, cy + 12, "Planet Positions", {
            anchor: "middle", fill: "rgba(255,255,255,0.35)", size: "10",
        });

        wheelCont.innerHTML = "";
        wheelCont.appendChild(svg);
    }

    // ==========================================================================
    // Planet Table
    // ==========================================================================

    function renderPlanetTable(data) {
        let html = "";
        const asc = data.ascendant;
        html += row("Ascendant", "#d4a843", asc.rashi.sign, asc.rashi.dms,
            asc.nakshatra.name, asc.nakshatra.pada, asc.nakshatra.lord, 1, null);

        const order = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
        for (const name of order) {
            const p = data.planets[name];
            if (!p) continue;
            const color = PLANET_COLORS[p.abbreviation];
            html += row(name, color, p.rashi.sign, p.rashi.dms,
                p.nakshatra.name, p.nakshatra.pada, p.nakshatra.lord, p.house, p.retrograde);
        }
        tableBody.innerHTML = html;
    }

    function row(name, color, sign, dms, nak, pada, lord, house, retro) {
        const status = retro === null ? "—" : retro ? '<span class="retro-badge">R</span>' : "Direct";
        return `<tr>
      <td><span class="planet-dot" style="color:${color}; background:${color};"></span>${name}</td>
      <td>${sign}</td><td>${dms}</td><td>${nak}</td><td>${pada}</td><td>${lord}</td><td>${house}</td><td>${status}</td>
    </tr>`;
    }

    // ==========================================================================
    // Interpretation Renderer
    // ==========================================================================

    function renderInterpretation(interp) {
        if (!interp || !interp.sections) return;
        let html = '';
        interp.sections.forEach((sec, idx) => {
            const itemsHtml = sec.items.map(item => {
                // Convert **text** to <strong>text</strong>
                const rendered = item.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
                return `<li class="interp-item">${rendered}</li>`;
            }).join('');

            html += `<div class="interp-section" style="animation-delay: ${idx * 0.06}s">
                <div class="interp-section-header" onclick="this.parentElement.classList.toggle('collapsed')">
                    <span class="interp-title">${sec.title}</span>
                    <span class="interp-subtitle">${sec.subtitle || ''}</span>
                    <span class="interp-toggle">▼</span>
                </div>
                <ul class="interp-items">${itemsHtml}</ul>
            </div>`;
        });
        interpContainer.innerHTML = html;
    }

    // ==========================================================================
    // Transit Timeline
    // ==========================================================================

    function initTransit() {
        stopPlay();
        if (!birthData || !birthInput || !transitDt) return;
        updateTransitDisplay();
        fetchAndRenderTransit();
    }

    function formatDate(d) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        const h = String(d.getHours()).padStart(2, "0");
        const min = String(d.getMinutes()).padStart(2, "0");
        return `${y}-${m}-${day}  ${h}:${min}`;
    }

    function updateTransitDisplay() {
        transitDate.textContent = formatDate(transitDt);
    }

    function transitDateISO() {
        const d = transitDt;
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        const h = String(d.getHours()).padStart(2, "0");
        const min = String(d.getMinutes()).padStart(2, "0");
        const sec = String(d.getSeconds()).padStart(2, "0");
        return `${y}-${m}-${day}T${h}:${min}:${sec}${birthInput.tz}`;
    }

    async function fetchAndRenderTransit() {
        try {
            const resp = await fetch("/api/chart", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    latitude: birthInput.lat,
                    longitude: birthInput.lng,
                    datetime: transitDateISO(),
                }),
            });
            const data = await resp.json();
            if (!resp.ok) return;
            renderTransitBar(data);
            renderTransitTable(data);
        } catch (e) {
            // silently fail during autoplay
        }
    }

    // ---- Transit Zodiac Bar ------------------------------------------------

    function renderTransitBar(data) {
        const bar = document.createElement("div");
        bar.className = "transit-zodiac-bar";

        // 12 sign segments
        for (let i = 0; i < 12; i++) {
            const seg = document.createElement("div");
            seg.className = "transit-zodiac-segment";
            seg.style.left = `${(i / 12) * 100}%`;
            seg.style.width = `${100 / 12}%`;
            seg.style.background = `${SIGN_COLORS[i]}11`;
            seg.innerHTML = `<span class="sign-sym">${SIGN_SYMBOLS[i]}</span><span>${data.rashiShort[i]}</span>`;
            bar.appendChild(seg);
        }

        // Planet markers
        const order = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
        for (const name of order) {
            const p = data.planets[name];
            if (!p) continue;
            const color = PLANET_COLORS[p.abbreviation];
            const pct = (p.longitude / 360) * 100;

            const marker = document.createElement("div");
            marker.className = "transit-planet-marker";
            marker.style.left = `${pct}%`;
            marker.style.color = color;
            marker.innerHTML = `<div class="dot" style="background:${color};color:${color};"></div>
                           <span class="label" style="color:${color};">${p.abbreviation}${p.retrograde ? "ᴿ" : ""}</span>`;
            bar.appendChild(marker);
        }

        transitBar.innerHTML = "";
        transitBar.appendChild(bar);
    }

    // ---- Transit Table -----------------------------------------------------

    function renderTransitTable(data) {
        let html = "";
        const order = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
        for (const name of order) {
            const p = data.planets[name];
            if (!p) continue;
            const color = PLANET_COLORS[p.abbreviation];
            const status = p.retrograde ? '<span class="retro-badge">R</span>' : "Direct";
            html += `<tr>
        <td><span class="planet-dot" style="color:${color}; background:${color};"></span>${name}</td>
        <td>${p.rashi.signShort}</td>
        <td>${p.rashi.dms}</td>
        <td>${p.nakshatra.name}</td>
        <td>${status}</td>
      </tr>`;
        }
        transitTable.innerHTML = html;
    }

    // ---- Transit Controls --------------------------------------------------

    function stepDate(years, months, days) {
        transitDt.setFullYear(transitDt.getFullYear() + years);
        transitDt.setMonth(transitDt.getMonth() + months);
        transitDt.setDate(transitDt.getDate() + days);
        updateTransitDisplay();
        fetchAndRenderTransit();
    }

    btnSubYear.addEventListener("click", () => { stopPlay(); stepDate(-1, 0, 0); });
    btnSubMonth.addEventListener("click", () => { stopPlay(); stepDate(0, -1, 0); });
    btnSubDay.addEventListener("click", () => { stopPlay(); stepDate(0, 0, -1); });
    btnAddDay.addEventListener("click", () => { stopPlay(); stepDate(0, 0, 1); });
    btnAddMonth.addEventListener("click", () => { stopPlay(); stepDate(0, 1, 0); });
    btnAddYear.addEventListener("click", () => { stopPlay(); stepDate(1, 0, 0); });

    btnReset.addEventListener("click", () => {
        stopPlay();
        if (!birthInput) return;
        const date = document.getElementById("birthDate").value;
        const time = document.getElementById("birthTime").value || "00:00:00";
        transitDt = new Date(`${date}T${time}`);
        updateTransitDisplay();
        fetchAndRenderTransit();
    });

    btnPlay.addEventListener("click", () => {
        if (playTimer) {
            stopPlay();
        } else {
            startPlay();
        }
    });

    function startPlay() {
        const interval = parseInt(selInterval.value, 10);
        btnPlay.textContent = "⏸";
        btnPlay.classList.add("playing");

        playTimer = setInterval(() => {
            const step = selSpeed.value;
            if (step === "day") stepDate(0, 0, 1);
            else if (step === "month") stepDate(0, 1, 0);
            else stepDate(1, 0, 0);
        }, interval);
    }

    function stopPlay() {
        if (playTimer) {
            clearInterval(playTimer);
            playTimer = null;
        }
        btnPlay.textContent = "▶";
        btnPlay.classList.remove("playing");
    }

    // ==========================================================================
    // SVG Helpers
    // ==========================================================================

    function svgText(svg, x, y, text, opts = {}) {
        const ns = "http://www.w3.org/2000/svg";
        const el = document.createElementNS(ns, "text");
        el.setAttribute("x", x); el.setAttribute("y", y);
        if (opts.anchor) el.setAttribute("text-anchor", opts.anchor);
        if (opts.baseline) el.setAttribute("dominant-baseline", opts.baseline);
        el.setAttribute("fill", opts.fill || "#fff");
        el.setAttribute("font-size", opts.size || "12");
        if (opts.weight) el.setAttribute("font-weight", opts.weight);
        el.setAttribute("font-family", opts.family || "Inter, sans-serif");
        el.textContent = text;
        svg.appendChild(el);
        return el;
    }

    function circle(svg, cx, cy, r, fill, stroke, sw, filter) {
        const ns = "http://www.w3.org/2000/svg";
        const el = document.createElementNS(ns, "circle");
        el.setAttribute("cx", cx); el.setAttribute("cy", cy); el.setAttribute("r", r);
        el.setAttribute("fill", fill || "none");
        if (stroke) { el.setAttribute("stroke", stroke); el.setAttribute("stroke-width", sw || 1); }
        if (filter) el.setAttribute("filter", filter);
        svg.appendChild(el);
        return el;
    }

    function lineFromTo(svg, cx, cy, r1, r2, angle, stroke, sw) {
        const ns = "http://www.w3.org/2000/svg";
        const el = document.createElementNS(ns, "line");
        el.setAttribute("x1", cx + r1 * Math.cos(angle));
        el.setAttribute("y1", cy + r1 * Math.sin(angle));
        el.setAttribute("x2", cx + r2 * Math.cos(angle));
        el.setAttribute("y2", cy + r2 * Math.sin(angle));
        el.setAttribute("stroke", stroke); el.setAttribute("stroke-width", sw || 1);
        svg.appendChild(el);
        return el;
    }

})();
