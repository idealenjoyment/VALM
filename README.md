# VALM (Vedic Astrology Life Map)

VALM is a full-stack web application for generating and interpreting Vedic (Sidereal) astrology birth charts. It calculates precise planetary positions using the robust Swiss Ephemeris library and visualizes them through interactive charts and timelines. 

It provides users with deep insights based on classical Vedic astrological rules, covering combinations (yogas), life focus, career indicators, and planetary strength, all presented through a modern, beautiful UI.

## Features

- **Accurate Calculations**: Uses `pyswisseph` (Swiss Ephemeris) for precise sidereal planetary calculations with the Lahiri ayanamsa.
- **Dual Chart Aesthetics**: Visualizes both South Indian (fixed sign, moving houses) and North Indian (diamond-style, fixed ascendant) birth charts.
- **Ecliptic Wheel**: A beautiful 360-degree circular representation of planetary positions within the zodiac.
- **Planetary Transit Timeline**: An interactive timeline with a zodiac bar that allows users to step forward or backward in time (by day, month, or year) or autoplay planetary transits over their birth chart.
- **Comprehensive Interpretation Engine**: A built-in rule engine that interprets the chart planet-by-planet, offering readings for:
  - Soul purpose and emotional mind.
  - Ascendant, Nakshatras, and planetary rulers.
  - Blind spots and past-life karma (Rahu/Ketu axis).
  - Special conditions like Exaltation, Debilitation, Own Sign, Dig Bala (Directional Strength), and Retrograde state.
  - Planetary conjunctions and yogas (e.g., Budhaditya Yoga, Gaja Kesari).
  - Dominant life focus (Dharma, Artha, Kama, Moksha).
  - Career and wealth indicators.

## Tech Stack

- **Backend**: Python 3, Flask, `pyswisseph`
- **Frontend**: Vanilla HTML5, CSS3, JavaScript (no external UI frameworks)
- **Visuals**: SVG manipulation via DOM for rendering charts and timelines

## How to Run Locally

### Prerequisites

Ensure you have Python 3 installed on your system. 

### Instructions

1. **Clone the repository** (if you haven't already):
   ```bash
   git clone <repository-url>
   cd astrai_ag
   ```

2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```
   *(The primary dependency is `pyswisseph` and `flask` as defined in `requirements.txt`)*

3. **Run the Flask application**:
   ```bash
   python app.py
   ```

4. **Access the application**:
   Open your web browser and navigate to:
   [http://localhost:5000](http://localhost:5000)

## Usage

1. **Enter Birth Details**: Input your latitude, longitude, date of birth, time of birth, and time zone.
2. **Generate Chart**: Click the "Generate Birth Chart" button.
3. **Explore**:
   - Scroll down to view the **South/North Indian charts** and the **Ecliptic Wheel**.
   - Review the detailed **Planetary Positions** table.
   - Read your personalized **Birth Chart Interpretation** by expanding the collapsible sections.
   - Play around with the **Planetary Transit Timeline** to see how the planets are moving right now compared to your birth positions.
