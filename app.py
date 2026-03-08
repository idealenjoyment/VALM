"""
Vedic Astrology Birth Chart API
================================
Flask backend using Swiss Ephemeris (pyswisseph) for accurate sidereal
planetary calculations with Lahiri ayanamsa.
"""

import math
from datetime import datetime, timezone, timedelta
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import swisseph as swe
from interpretation import generate_interpretation

app = Flask(__name__, static_folder="static", static_url_path="")
CORS(app)

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------

RASHI_NAMES = [
    "Mesha (Aries)", "Vrishabha (Taurus)", "Mithuna (Gemini)",
    "Karka (Cancer)", "Simha (Leo)", "Kanya (Virgo)",
    "Tula (Libra)", "Vrishchika (Scorpio)", "Dhanu (Sagittarius)",
    "Makara (Capricorn)", "Kumbha (Aquarius)", "Meena (Pisces)",
]

RASHI_SHORT = [
    "Ari", "Tau", "Gem", "Can", "Leo", "Vir",
    "Lib", "Sco", "Sag", "Cap", "Aqu", "Pis",
]

NAKSHATRA_NAMES = [
    "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira",
    "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha",
    "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra",
    "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula",
    "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta",
    "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati",
]

NAKSHATRA_LORDS = [
    "Ketu", "Venus", "Sun", "Moon", "Mars",
    "Rahu", "Jupiter", "Saturn", "Mercury", "Ketu",
    "Venus", "Sun", "Moon", "Mars", "Rahu",
    "Jupiter", "Saturn", "Mercury", "Ketu", "Venus",
    "Sun", "Moon", "Mars", "Rahu", "Jupiter",
    "Saturn", "Mercury",
]

# Planet IDs in Swiss Ephemeris
PLANETS = {
    "Sun":     swe.SUN,
    "Moon":    swe.MOON,
    "Mars":    swe.MARS,
    "Mercury": swe.MERCURY,
    "Jupiter": swe.JUPITER,
    "Venus":   swe.VENUS,
    "Saturn":  swe.SATURN,
}

PLANET_ABBREVIATIONS = {
    "Sun": "Su", "Moon": "Mo", "Mars": "Ma", "Mercury": "Me",
    "Jupiter": "Ju", "Venus": "Ve", "Saturn": "Sa",
    "Rahu": "Ra", "Ketu": "Ke",
}

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def parse_datetime(dt_string: str) -> datetime:
    """Parse an ISO-8601 datetime string into a timezone-aware datetime."""
    # Handle various ISO formats
    dt_string = dt_string.strip()
    try:
        dt = datetime.fromisoformat(dt_string)
    except ValueError:
        # Try manual parsing for broader compatibility
        raise ValueError(f"Invalid datetime format: {dt_string}. Use ISO 8601 (e.g. 2000-01-01T12:00:00+05:30)")

    if dt.tzinfo is None:
        raise ValueError("Datetime must include timezone offset (e.g. +05:30)")
    return dt


def datetime_to_jd(dt: datetime) -> float:
    """Convert a timezone-aware datetime to Julian Day Number (UT)."""
    dt_utc = dt.astimezone(timezone.utc)
    hour_decimal = dt_utc.hour + dt_utc.minute / 60.0 + dt_utc.second / 3600.0
    jd = swe.julday(dt_utc.year, dt_utc.month, dt_utc.day, hour_decimal)
    return jd


def longitude_to_rashi(longitude: float) -> dict:
    """Convert sidereal longitude to rashi (sign) info."""
    sign_index = int(longitude / 30) % 12
    degree_in_sign = longitude % 30
    degrees = int(degree_in_sign)
    minutes = int((degree_in_sign - degrees) * 60)
    seconds = int(((degree_in_sign - degrees) * 60 - minutes) * 60)
    return {
        "signIndex": sign_index,
        "sign": RASHI_NAMES[sign_index],
        "signShort": RASHI_SHORT[sign_index],
        "degree": round(degree_in_sign, 4),
        "dms": f"{degrees}°{minutes:02d}'{seconds:02d}\"",
    }


def longitude_to_nakshatra(longitude: float) -> dict:
    """Convert sidereal longitude to nakshatra info."""
    nak_index = int(longitude / (360 / 27)) % 27
    pada = int((longitude % (360 / 27)) / (360 / 108)) + 1
    return {
        "index": nak_index,
        "name": NAKSHATRA_NAMES[nak_index],
        "pada": pada,
        "lord": NAKSHATRA_LORDS[nak_index],
    }


def calc_house(planet_sign_index: int, asc_sign_index: int) -> int:
    """Calculate house number (1-12) using whole-sign system."""
    return ((planet_sign_index - asc_sign_index) % 12) + 1


# ---------------------------------------------------------------------------
# Core Calculation
# ---------------------------------------------------------------------------

def compute_chart(latitude: float, longitude: float, dt: datetime) -> dict:
    """Compute the full Vedic birth chart."""
    jd = datetime_to_jd(dt)

    # Set sidereal mode to Lahiri
    swe.set_sid_mode(swe.SIDM_LAHIRI)
    ayanamsa = swe.get_ayanamsa_ut(jd)

    # Calculate ascendant (Lagna)
    # swe_houses_ex returns (cusps_tuple, ascmc_tuple)
    cusps, ascmc = swe.houses_ex(jd, latitude, longitude, b'W')  # 'W' = Whole Sign
    asc_tropical = ascmc[0]
    asc_sidereal = (asc_tropical - ayanamsa) % 360

    asc_rashi = longitude_to_rashi(asc_sidereal)
    asc_nakshatra = longitude_to_nakshatra(asc_sidereal)

    ascendant = {
        "longitude": round(asc_sidereal, 4),
        "rashi": asc_rashi,
        "nakshatra": asc_nakshatra,
        "house": 1,
    }

    asc_sign_index = asc_rashi["signIndex"]

    # Calculate planets
    planets = {}
    for name, planet_id in PLANETS.items():
        # swe_calc_ut with SEFLG_SIDEREAL for sidereal positions
        flags = swe.FLG_SWIEPH | swe.FLG_SIDEREAL | swe.FLG_SPEED
        result, ret_flags = swe.calc_ut(jd, planet_id, flags)
        sid_lon = result[0] % 360
        speed = result[3]

        rashi = longitude_to_rashi(sid_lon)
        nakshatra = longitude_to_nakshatra(sid_lon)
        house = calc_house(rashi["signIndex"], asc_sign_index)

        planets[name] = {
            "longitude": round(sid_lon, 4),
            "rashi": rashi,
            "nakshatra": nakshatra,
            "house": house,
            "retrograde": speed < 0,
            "abbreviation": PLANET_ABBREVIATIONS[name],
        }

    # Rahu (Mean North Node) and Ketu
    flags = swe.FLG_SWIEPH | swe.FLG_SIDEREAL | swe.FLG_SPEED
    result, ret_flags = swe.calc_ut(jd, swe.MEAN_NODE, flags)
    rahu_lon = result[0] % 360
    ketu_lon = (rahu_lon + 180) % 360

    rahu_rashi = longitude_to_rashi(rahu_lon)
    ketu_rashi = longitude_to_rashi(ketu_lon)

    planets["Rahu"] = {
        "longitude": round(rahu_lon, 4),
        "rashi": rahu_rashi,
        "nakshatra": longitude_to_nakshatra(rahu_lon),
        "house": calc_house(rahu_rashi["signIndex"], asc_sign_index),
        "retrograde": True,  # Rahu is always retrograde
        "abbreviation": "Ra",
    }

    planets["Ketu"] = {
        "longitude": round(ketu_lon, 4),
        "rashi": ketu_rashi,
        "nakshatra": longitude_to_nakshatra(ketu_lon),
        "house": calc_house(ketu_rashi["signIndex"], asc_sign_index),
        "retrograde": True,  # Ketu is always retrograde
        "abbreviation": "Ke",
    }

    # Build house-to-planets mapping and house-to-sign mapping
    houses = {}
    for h in range(1, 13):
        sign_index = (asc_sign_index + h - 1) % 12
        houses[str(h)] = {
            "signIndex": sign_index,
            "sign": RASHI_NAMES[sign_index],
            "signShort": RASHI_SHORT[sign_index],
            "planets": [],
        }

    for name, data in planets.items():
        h = str(data["house"])
        houses[h]["planets"].append(data["abbreviation"])

    return {
        "ascendant": ascendant,
        "planets": planets,
        "houses": houses,
        "ayanamsa": round(ayanamsa, 4),
        "julianDay": round(jd, 6),
        "rashiNames": RASHI_NAMES,
        "rashiShort": RASHI_SHORT,
    }


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.route("/")
def index():
    return send_from_directory("static", "index.html")


@app.route("/api/chart", methods=["POST"])
def chart():
    data = request.get_json()
    if not data:
        return jsonify({"error": "Request body must be JSON"}), 400

    try:
        lat = float(data["latitude"])
        lng = float(data["longitude"])
        dt_str = data["datetime"]
    except (KeyError, ValueError, TypeError) as e:
        return jsonify({"error": f"Missing or invalid field: {e}"}), 400

    if not (-90 <= lat <= 90):
        return jsonify({"error": "Latitude must be between -90 and 90"}), 400
    if not (-180 <= lng <= 180):
        return jsonify({"error": "Longitude must be between -180 and 180"}), 400

    try:
        dt = parse_datetime(dt_str)
    except ValueError as e:
        return jsonify({"error": str(e)}), 400

    try:
        result = compute_chart(lat, lng, dt)
    except Exception as e:
        return jsonify({"error": f"Calculation error: {e}"}), 500

    # Include interpretation only when requested (birth chart, not transit)
    if data.get("interpret"):
        try:
            result["interpretation"] = generate_interpretation(result)
        except Exception as e:
            result["interpretation"] = {"sections": [{"title": "Error", "subtitle": "", "items": [str(e)]}]}

    return jsonify(result)


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
