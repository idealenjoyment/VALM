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

    /* South Indian chart: fixed sign positions in a 4×4 grid.
       The outer 12 cells map to signs 0–11 (Aries–Pisces) in a specific order.
       Grid cells (row, col) → sign index:                                      */
    const SI_SIGN_CELLS = [
    /* row 0 */ { r: 0, c: 0, sign: 11 }, { r: 0, c: 1, sign: 0 }, { r: 0, c: 2, sign: 1 }, { r: 0, c: 3, sign: 2 },
    /* row 1 */ { r: 1, c: 0, sign: 10 }, { r: 1, c: 3, sign: 3 },
    /* row 2 */ { r: 2, c: 0, sign: 9 }, { r: 2, c: 3, sign: 4 },
    /* row 3 */ { r: 3, c: 0, sign: 8 }, { r: 3, c: 1, sign: 7 }, { r: 3, c: 2, sign: 6 }, { r: 3, c: 3, sign: 5 },
    ];

    // ---- DOM refs ----------------------------------------------------------

    const form = document.getElementById("chartForm");
    const submitBtn = document.getElementById("submitBtn");
    const errorBox = document.getElementById("errorBox");
    const resultsEl = document.getElementById("results");
    const metaBar = document.getElementById("metaBar");
    const siContainer = document.getElementById("siChartContainer");
    const wheelCont = document.getElementById("wheelContainer");
    const tableBody = document.getElementById("planetTableBody");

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
                body: JSON.stringify({ latitude: lat, longitude: lng, datetime: dt }),
            });
            const data = await resp.json();
            if (!resp.ok) throw new Error(data.error || "Server error");
            renderResults(data, { lat, lng, dt });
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
        renderEclipticWheel(data);
        renderPlanetTable(data);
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

    // ---- South Indian Chart ------------------------------------------------

    function renderSouthIndianChart(data) {
        const W = 480, H = 480;
        const cellW = W / 4, cellH = H / 4;
        const ns = "http://www.w3.org/2000/svg";

        const svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
        svg.setAttribute("xmlns", ns);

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

            // Cell background
            const rect = document.createElementNS(ns, "rect");
            rect.setAttribute("x", x);
            rect.setAttribute("y", y);
            rect.setAttribute("width", cellW);
            rect.setAttribute("height", cellH);
            rect.setAttribute("fill", isAscSign ? "rgba(212,168,67,0.10)" : "rgba(255,255,255,0.02)");
            rect.setAttribute("stroke", "rgba(255,255,255,0.12)");
            rect.setAttribute("stroke-width", "1");
            svg.appendChild(rect);

            // Sign label (top-left)
            const signLabel = document.createElementNS(ns, "text");
            signLabel.setAttribute("x", x + 6);
            signLabel.setAttribute("y", y + 16);
            signLabel.setAttribute("fill", isAscSign ? "#d4a843" : "rgba(255,255,255,0.35)");
            signLabel.setAttribute("font-size", "11");
            signLabel.setAttribute("font-family", "Inter, sans-serif");
            signLabel.textContent = `${SIGN_SYMBOLS[signIdx]} ${data.rashiShort[signIdx]}`;
            svg.appendChild(signLabel);

            // Planets in cell
            const planets = signPlanets[signIdx];
            const startY = y + 38;
            const maxCols = 3;
            planets.forEach((p, i) => {
                const col = i % maxCols;
                const row = Math.floor(i / maxCols);
                const px = x + 12 + col * 38;
                const py = startY + row * 24;

                const txt = document.createElementNS(ns, "text");
                txt.setAttribute("x", px);
                txt.setAttribute("y", py);
                txt.setAttribute("fill", p.color);
                txt.setAttribute("font-size", "14");
                txt.setAttribute("font-weight", "600");
                txt.setAttribute("font-family", "Inter, sans-serif");
                txt.textContent = p.abbr + (p.retro ? "ᴿ" : "");
                svg.appendChild(txt);
            });
        }

        // Center label
        const cx = W / 2, cy = H / 2;
        const centerRect = document.createElementNS(ns, "rect");
        centerRect.setAttribute("x", cellW);
        centerRect.setAttribute("y", cellH);
        centerRect.setAttribute("width", cellW * 2);
        centerRect.setAttribute("height", cellH * 2);
        centerRect.setAttribute("fill", "rgba(10,10,26,0.8)");
        centerRect.setAttribute("stroke", "rgba(255,255,255,0.08)");
        centerRect.setAttribute("stroke-width", "1");
        svg.appendChild(centerRect);

        const centerText = document.createElementNS(ns, "text");
        centerText.setAttribute("x", cx);
        centerText.setAttribute("y", cy - 10);
        centerText.setAttribute("text-anchor", "middle");
        centerText.setAttribute("fill", "#d4a843");
        centerText.setAttribute("font-size", "16");
        centerText.setAttribute("font-weight", "600");
        centerText.setAttribute("font-family", "'Noto Serif Devanagari', serif");
        centerText.textContent = "राशि चक्र";
        svg.appendChild(centerText);

        const centerSub = document.createElementNS(ns, "text");
        centerSub.setAttribute("x", cx);
        centerSub.setAttribute("y", cy + 14);
        centerSub.setAttribute("text-anchor", "middle");
        centerSub.setAttribute("fill", "rgba(255,255,255,0.4)");
        centerSub.setAttribute("font-size", "12");
        centerSub.setAttribute("font-family", "Inter, sans-serif");
        centerSub.textContent = "Rashi Chart";
        svg.appendChild(centerSub);

        siContainer.innerHTML = "";
        siContainer.appendChild(svg);
    }

    // ---- Ecliptic Wheel ----------------------------------------------------

    function renderEclipticWheel(data) {
        const W = 480, H = 480;
        const cx = W / 2, cy = H / 2;
        const R_OUTER = 220, R_INNER = 140, R_SIGN = 180, R_PLANET = 105;
        const ns = "http://www.w3.org/2000/svg";

        const svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
        svg.setAttribute("xmlns", ns);

        // Defs for glow filter
        const defs = document.createElementNS(ns, "defs");
        const filter = document.createElementNS(ns, "filter");
        filter.setAttribute("id", "glow");
        const blur = document.createElementNS(ns, "feGaussianBlur");
        blur.setAttribute("stdDeviation", "3");
        blur.setAttribute("result", "glow");
        filter.appendChild(blur);
        const merge = document.createElementNS(ns, "feMerge");
        const mn1 = document.createElementNS(ns, "feMergeNode");
        mn1.setAttribute("in", "glow");
        merge.appendChild(mn1);
        const mn2 = document.createElementNS(ns, "feMergeNode");
        mn2.setAttribute("in", "SourceGraphic");
        merge.appendChild(mn2);
        filter.appendChild(merge);
        defs.appendChild(filter);
        svg.appendChild(defs);

        // Outer ring
        const outerCircle = document.createElementNS(ns, "circle");
        outerCircle.setAttribute("cx", cx);
        outerCircle.setAttribute("cy", cy);
        outerCircle.setAttribute("r", R_OUTER);
        outerCircle.setAttribute("fill", "none");
        outerCircle.setAttribute("stroke", "rgba(212,168,67,0.25)");
        outerCircle.setAttribute("stroke-width", "1.5");
        svg.appendChild(outerCircle);

        // Inner ring
        const innerCircle = document.createElementNS(ns, "circle");
        innerCircle.setAttribute("cx", cx);
        innerCircle.setAttribute("cy", cy);
        innerCircle.setAttribute("r", R_INNER);
        innerCircle.setAttribute("fill", "rgba(10,10,26,0.5)");
        innerCircle.setAttribute("stroke", "rgba(255,255,255,0.1)");
        innerCircle.setAttribute("stroke-width", "1");
        svg.appendChild(innerCircle);

        // Sign segments
        const ascSignIdx = data.ascendant.rashi.signIndex;
        for (let i = 0; i < 12; i++) {
            const startAngle = (i * 30 - 90) * (Math.PI / 180);
            const endAngle = ((i + 1) * 30 - 90) * (Math.PI / 180);
            const midAngle = ((i + 0.5) * 30 - 90) * (Math.PI / 180);

            // Divider line
            const lx1 = cx + R_INNER * Math.cos(startAngle);
            const ly1 = cy + R_INNER * Math.sin(startAngle);
            const lx2 = cx + R_OUTER * Math.cos(startAngle);
            const ly2 = cy + R_OUTER * Math.sin(startAngle);
            const line = document.createElementNS(ns, "line");
            line.setAttribute("x1", lx1);
            line.setAttribute("y1", ly1);
            line.setAttribute("x2", lx2);
            line.setAttribute("y2", ly2);
            line.setAttribute("stroke", "rgba(255,255,255,0.08)");
            line.setAttribute("stroke-width", "1");
            svg.appendChild(line);

            // Sign symbol + abbreviation
            const tx = cx + R_SIGN * Math.cos(midAngle);
            const ty = cy + R_SIGN * Math.sin(midAngle);
            const isAscSign = i === ascSignIdx;

            const signText = document.createElementNS(ns, "text");
            signText.setAttribute("x", tx);
            signText.setAttribute("y", ty - 4);
            signText.setAttribute("text-anchor", "middle");
            signText.setAttribute("dominant-baseline", "middle");
            signText.setAttribute("fill", isAscSign ? "#d4a843" : "rgba(255,255,255,0.5)");
            signText.setAttribute("font-size", isAscSign ? "16" : "14");
            signText.setAttribute("font-family", "Inter, sans-serif");
            signText.textContent = SIGN_SYMBOLS[i];
            svg.appendChild(signText);

            const abbrText = document.createElementNS(ns, "text");
            abbrText.setAttribute("x", tx);
            abbrText.setAttribute("y", ty + 12);
            abbrText.setAttribute("text-anchor", "middle");
            abbrText.setAttribute("dominant-baseline", "middle");
            abbrText.setAttribute("fill", isAscSign ? "#d4a843" : "rgba(255,255,255,0.3)");
            abbrText.setAttribute("font-size", "9");
            abbrText.setAttribute("font-family", "Inter, sans-serif");
            abbrText.textContent = data.rashiShort[i];
            svg.appendChild(abbrText);
        }

        // Planets
        const plotted = [];
        const allPlanets = [
            { abbr: "Asc", lon: data.ascendant.longitude, color: "#d4a843" },
        ];
        for (const [name, info] of Object.entries(data.planets)) {
            allPlanets.push({
                abbr: info.abbreviation,
                lon: info.longitude,
                color: PLANET_COLORS[info.abbreviation] || "#ccc",
                retro: info.retrograde,
            });
        }

        // Sort by longitude to handle overlap
        allPlanets.sort((a, b) => a.lon - b.lon);

        for (const p of allPlanets) {
            const angle = (p.lon - 90) * (Math.PI / 180);
            let r = R_PLANET;

            // Nudge if too close to another planet
            for (const prev of plotted) {
                const dist = Math.abs(p.lon - prev.lon);
                if (dist < 8 || dist > 352) {
                    r -= 22;
                    break;
                }
            }

            const px = cx + r * Math.cos(angle);
            const py = cy + r * Math.sin(angle);

            // Planet dot
            const dot = document.createElementNS(ns, "circle");
            dot.setAttribute("cx", px);
            dot.setAttribute("cy", py);
            dot.setAttribute("r", "4");
            dot.setAttribute("fill", p.color);
            dot.setAttribute("filter", "url(#glow)");
            svg.appendChild(dot);

            // Planet label
            const label = document.createElementNS(ns, "text");
            label.setAttribute("x", px);
            label.setAttribute("y", py - 10);
            label.setAttribute("text-anchor", "middle");
            label.setAttribute("fill", p.color);
            label.setAttribute("font-size", "11");
            label.setAttribute("font-weight", "600");
            label.setAttribute("font-family", "Inter, sans-serif");
            label.textContent = p.abbr + (p.retro ? "ᴿ" : "");
            svg.appendChild(label);

            // Connecting line to ring
            const lx = cx + R_INNER * Math.cos(angle);
            const ly = cy + R_INNER * Math.sin(angle);
            const connLine = document.createElementNS(ns, "line");
            connLine.setAttribute("x1", lx);
            connLine.setAttribute("y1", ly);
            connLine.setAttribute("x2", px + 5 * Math.cos(angle));
            connLine.setAttribute("y2", py + 5 * Math.sin(angle));
            connLine.setAttribute("stroke", p.color);
            connLine.setAttribute("stroke-width", "0.5");
            connLine.setAttribute("stroke-opacity", "0.4");
            svg.appendChild(connLine);

            plotted.push(p);
        }

        // Center
        const centerText = document.createElementNS(ns, "text");
        centerText.setAttribute("x", cx);
        centerText.setAttribute("y", cy - 6);
        centerText.setAttribute("text-anchor", "middle");
        centerText.setAttribute("fill", "#d4a843");
        centerText.setAttribute("font-size", "14");
        centerText.setAttribute("font-weight", "600");
        centerText.setAttribute("font-family", "'Noto Serif Devanagari', serif");
        centerText.textContent = "ग्रह स्थिति";
        svg.appendChild(centerText);

        const centerSub = document.createElementNS(ns, "text");
        centerSub.setAttribute("x", cx);
        centerSub.setAttribute("y", cy + 12);
        centerSub.setAttribute("text-anchor", "middle");
        centerSub.setAttribute("fill", "rgba(255,255,255,0.35)");
        centerSub.setAttribute("font-size", "10");
        centerSub.setAttribute("font-family", "Inter, sans-serif");
        centerSub.textContent = "Planet Positions";
        svg.appendChild(centerSub);

        wheelCont.innerHTML = "";
        wheelCont.appendChild(svg);
    }

    // ---- Planet Table -------------------------------------------------------

    function renderPlanetTable(data) {
        let html = "";

        // Ascendant row
        const asc = data.ascendant;
        html += `<tr>
      <td><span class="planet-dot" style="color:#d4a843; background:#d4a843;"></span>Ascendant</td>
      <td>${asc.rashi.sign}</td>
      <td>${asc.rashi.dms}</td>
      <td>${asc.nakshatra.name}</td>
      <td>${asc.nakshatra.pada}</td>
      <td>${asc.nakshatra.lord}</td>
      <td>1</td>
      <td>—</td>
    </tr>`;

        // Planet order
        const order = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
        for (const name of order) {
            const p = data.planets[name];
            if (!p) continue;
            const color = PLANET_COLORS[p.abbreviation];
            html += `<tr>
        <td><span class="planet-dot" style="color:${color}; background:${color};"></span>${name}</td>
        <td>${p.rashi.sign}</td>
        <td>${p.rashi.dms}</td>
        <td>${p.nakshatra.name}</td>
        <td>${p.nakshatra.pada}</td>
        <td>${p.nakshatra.lord}</td>
        <td>${p.house}</td>
        <td>${p.retrograde ? '<span class="retro-badge">R</span>' : "Direct"}</td>
      </tr>`;
        }

        tableBody.innerHTML = html;
    }

})();
