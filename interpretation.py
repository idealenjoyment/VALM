"""
Vedic Astrology Interpretation Engine
======================================
Rule-based interpretation derived from the Interpretations/ markdown files.
Generates plain-language readings for each planet, special yogas, and life areas.
"""

# ---------------------------------------------------------------------------
# Data tables from the interpretation documents
# ---------------------------------------------------------------------------

HOUSE_SIGNIFICATIONS = {
    1: "Self, body, personality, health, charisma, self-image",
    2: "Wealth, food, family, speech, face, nourishment",
    3: "Courage, self-effort, arts, siblings, communication, hands",
    4: "Home, mother, deep mind, real estate, contentment, vehicles",
    5: "Children, creativity, intellect, romance, higher mind, investments",
    6: "Service, daily routine, health, enemies, competition, duty",
    7: "Relationships, marriage, partnerships, the public, business",
    8: "Transformation, death, occult, chronic issues, hidden knowledge, sexuality",
    9: "Luck, religion, father, guru, long-distance travel, fortune, higher education",
    10: "Career, fame, public standing, profession, achievement",
    11: "Gains, friends, societies, easy money, wish-fulfillment, networking",
    12: "Loss, moksha, foreign travel, isolation, charity, bed pleasures, liberation",
}

HOUSE_GROUPS = {
    "Dharma": [1, 5, 9],
    "Artha": [2, 6, 10],
    "Kama": [3, 7, 11],
    "Moksha": [4, 8, 12],
}

HOUSE_GROUP_DESC = {
    "Dharma": "law, spirituality, politics, and personal evolution",
    "Artha": "security, wealth, career, and material possessions",
    "Kama": "desires, relationships, free enterprise, and social engagement",
    "Moksha": "psychology, transformation, seclusion, and spiritual liberation",
}

# Planet-in-house interpretations from astro.md, astro2.md
SUN_IN_HOUSE = {
    1: "Your soul purpose is leading by example, developing the body, and integrating knowledge into your self-image. You are meant to be highly visible and self-directed.",
    2: "Your soul purpose centers around nourishment — food, wealth accumulation, or powerful verbal expression and speech.",
    3: "Your soul purpose involves tremendous courage, pushing through obstacles, engagement with the arts, or an important relationship with siblings.",
    4: "Your soul purpose is tied to royal ancestry or deep karma. Self-inquiry, clearing ancestral patterns, or dealing with real estate and homeland matters drive you.",
    5: "Your soul purpose revolves around children, intense creativity, or acting as a priest, minister, or advisor. The 5th house Sun indicates a naturally brilliant and discriminating intellect.",
    6: "Your soul purpose is doing the unglamorous but essential work — nutrition, healing, service, daily routines, and being a servant to a greater cause.",
    7: "Your soul purpose revolves entirely around 'the other' — navigating significant relationships, partnerships, and learning through reflection from others.",
    8: "Your soul purpose is tied to depth — dealing with mortality, sexuality, suffering, or mastering occult sciences like quantum physics, astrology, or deep research.",
    9: "Your soul purpose centers on religion, the relationship with the father, long-distance travel, or finding and being a Guru. An inherently fortunate placement.",
    10: "Your soul purpose is making something of yourself in the public eye. Career dominance, professional status, and visible achievement define your life path.",
    11: "Your soul purpose is to generate abundance, build societies, engage in high-level entrepreneurship, and master the flow of renewable resources.",
    12: "Your soul purpose is Moksha — moving beyond the physical self, breaking personal boundaries, engaging with foreign cultures, and charity.",
}

MOON_IN_HOUSE = {
    1: "Extremely attractive personality — people are naturally drawn to you. Your special talent lies in personal magnetism and emotional intelligence.",
    2: "Special talent for food, cooking, the spoken word, poetry, or managing wealth. The voice carries emotional power.",
    3: "Special talent in spontaneous arts, writing, or a deeply meaningful bond with siblings. The active mind is your gift.",
    4: "Immense emotional maturity and deep inner contentment (Sukha). A fundamental need to live near water and nurture the home.",
    5: "A natural romantic, highly creative, poetic, and drawn to play and recreation. Children bring great joy.",
    6: "Talent for timing, natural rhythms, establishing excellent routines, and dedicated healing or service to others.",
    7: "Special talent for relating to others — makes an excellent relationship counselor, mediator, or devoted partner.",
    8: "'Dark creativity' — a talent for deep research, dealing with hidden matters, taxes, or mastering classical oral and occult traditions.",
    9: "A love for overseas travel and higher knowledge. Often attracted to female gurus or worships a feminine divine form.",
    10: "Special talent for being conspicuous and famous. The public persona carries deep emotional resonance.",
    11: "Attracts highly special friends and societal groups. The social network is a source of emotional nourishment.",
    12: "Special talent for transcending the mundane — but must guard against escapism and substance dependency.",
}

MARS_IN_HOUSE = {
    1: "Energy directed to the body and self-image. Prone to head/face injuries or scars. Athletic, competitive, and action-oriented personality.",
    2: "Aggressive or forceful speech. Energy directed toward earning money. Possible scars on face or mouth area.",
    3: "Tremendous courage and energy in the hands — skilled at trades, martial arts, or physical arts. Strong connection to siblings.",
    4: "Fire in the home — passionate about homeland, property, or has a fiery relationship with the mother. Possible chest/heart area concerns.",
    5: "Energy directed toward children, creativity, or sharp intellect. Possible stomach issues (ulcers, surgical interventions).",
    6: "A natural fighter and competitor — boxers, athletes, warriors. Excellent for combating enemies and disease. Energy to the lower abdomen.",
    7: "Attracts aggressive or athletic partners. The relationship arena is a battleground of egos and passionate attraction.",
    8: "Intense energy toward hidden matters, research, or sexuality. Possible physical bleeding or genital area concerns. Deep transformative power.",
    9: "Energy directed toward religion, higher education, or long-distance travel. Action-oriented faith. Possible thigh injuries.",
    10: "Type-A career drive — dictatorial but effective management style. Knee-related issues. Tremendous ambition.",
    11: "Intense entrepreneurial energy. Energy directed toward play, competition, and building gains through force of will.",
    12: "Energy toward escapism, foreign lands, or spiritual liberation. Surgeons of the feet. May channel aggression into charitable work.",
}

MERCURY_IN_HOUSE = {
    1: "Loves to talk about personal experiences. Quick-witted, articulate, and identifies strongly with the intellect.",
    2: "Communicates about food, family, and finances. Speech is a primary tool for maintaining wealth and relationships.",
    3: "Communications and writing are gifts. The mind is razor-sharp and constantly active in creative self-expression.",
    4: "Talks about the mother, home, or real estate. The mind naturally gravitates toward emotional and domestic themes.",
    5: "Talks about lovers, flirtations, poetry, and creativity. A charming and intellectually playful communicator.",
    6: "Communicates about health, service, and daily routines. Analytical and detail-oriented in problem-solving.",
    7: "Constantly talks about relationships and the partner. Communication is the key to any partnership success.",
    8: "Uses words to explain death, sex, suffering, and profound experiences. A natural researcher and investigator.",
    9: "Talks about religion, God, philosophy, and travel. Communication is used to spread higher knowledge.",
    10: "Career revolves around communication, writing, or intellectual pursuits. Publicly recognized for the mind.",
    11: "Communicates within large networks and societies. Gains come through intellectual exchange and networking.",
    12: "Communication is turned inward — journal writing, internal dialogue, or communicating with foreign cultures.",
}

VENUS_IN_HOUSE = {
    1: "Physical beauty and attractive bodily proportions. Charm and aesthetic grace define the personality.",
    2: "Beautiful face. Loves sumptuous foods. Constant, aesthetically pleasing flow of money in the bank.",
    3: "Talent in classical arts — sculpture, painting, acting, dance, music. Beautiful hands and creative outputs.",
    4: "A beautiful home and a beautiful relationship with the mother. Aesthetic harmony in the domestic sphere.",
    5: "A beautiful and romantic mind. Beautiful children. Creativity flows through love and aesthetics.",
    6: "Beautiful daily routines. A great nutritionist. Makes few enemies and creates harmony in the workplace.",
    7: "Deep love for partnership. Attracts beautiful, charming partners. The ideal placement for harmonious marriage.",
    8: "Finding beauty in the profound and dark — ecstatic poetry, transformative art, or comfort in deep mystery.",
    9: "A beautiful father figure or female guru. Worships beauty in religion and higher knowledge. Loves sacred travel.",
    10: "Career in fashion, design, entertainment, advertising, or any field where beauty meets public visibility.",
    11: "Beautiful friends and social circles. Loves to spend money freely. Aesthetic taste attracts abundance.",
    12: "Beautiful bedroom and love of bed pleasures. Finds beauty in solitude, retreat, and transcendence.",
}

JUPITER_IN_HOUSE = {
    1: "Expands the physical body (tendency to heaviness). Jolly outlook, acts as a natural teacher, generous and protective. Strong Dig Bala here.",
    2: "Expands the face and bank account. Love for rich foods. Financial wisdom and family expansion.",
    3: "Expands courage, classical arts, or grants a wise, Guru-like sibling. Confident self-expression.",
    4: "A highly happy home. Excellent relationship with mother. Strong ancestral roots and inner contentment. Receives Jupiter's Dig Bala (directional strength).",
    5: "Highly discriminative (Sattvic) mind. Brilliant intellect and advisor. Note: Can sometimes delay children.",
    6: "Expands food intake and body fat. Benevolent even with enemies. Service becomes a path of growth.",
    7: "Expands relationship opportunities. Generous and philosophical approach to partnerships.",
    8: "Expands desire for profound experiences — sexuality, occult knowledge, and research into hidden causes.",
    9: "The best placement — expands religion, fortune, travel, and higher knowledge. Maximum luck and grace.",
    10: "Prominent career expansion. Public recognition. Wise and ethical leadership.",
    11: "Expands gains, societal networks, and easy money. Wishes are more easily fulfilled.",
    12: "Expands the drive for Moksha, foreign travel, and spiritual liberation. Generous in charity.",
}

SATURN_IN_HOUSE = {
    1: "Introverted, serious demeanor. Matures late in life (often post-40). Achieves great dignity through sustained personal development.",
    2: "Money comes slowly but steadily. Obstacles in family relations. Conservative financial approach — patience is the key to wealth.",
    3: "Serious, cautious mind. Slow to develop artistic spontaneity. Reserved courage that deepens over time.",
    4: "Heavy heart in early life. Difficult relationship with mother. Born into a legacy that requires hard labor to transform.",
    5: "Delays in having children. A highly serious, scientific, and structured mind. Creativity is methodical.",
    6: "Chronic duty and hard work. Excellent for mastering routines. May face prolonged health challenges requiring patience.",
    7: "Marries a mature, older, or foreign partner. Relationships require patience but become rock-solid over time.",
    8: "Deep involvement with mortality, tradition, and transformation. Chronic issues build profound wisdom and compassion.",
    9: "Highly traditional and conservative in religion. Cold or distant relationship with father. Hard-earned luck.",
    10: "The 'Iron Fist.' Climbs the corporate ladder slowly but relentlessly. Can become a powerful authority figure. Saturn delays but never denies here.",
    11: "Delays in easy gains and inheritance. Cold in making friends initially. Masters delayed gratification for long-term yields.",
    12: "Constant traveler, affinity for dark or foreign places. Strong desire for spiritual liberation. Works tirelessly in isolation.",
}

RAHU_KETU = {
    1: {"blind_spot": "Obsessed with self-image — huge ego inflation, oblivious to the true self.", "antidote": "Focus on relationships (7th house); use the partner as an objective mirror."},
    2: {"blind_spot": "Blurting out inappropriate speech, strange relationship with money and food.", "antidote": "Dive into the occult (8th house); understand mortality and deep traditions."},
    3: {"blind_spot": "Bipolar courage — brave one day, timid the next. Explosive but unstable arts.", "antidote": "Find a Guru (9th house); study religion and travel overseas."},
    4: {"blind_spot": "Constant dissatisfaction with home, mother, or property. Over-attached to land.", "antidote": "Build a professional career (10th house); find identity through achievement."},
    5: {"blind_spot": "Over-attachment to children or creativity. Wildly impaired judgment.", "antidote": "Engage with friends, societies, and social clubs (11th house)."},
    6: {"blind_spot": "Workaholism, martyrdom to duty, unconsciously creating enemies at work.", "antidote": "Spiritual retreat and escapism on your own terms (12th house)."},
    7: {"blind_spot": "Attracted to domineering, rebellious, or unpredictable partners.", "antidote": "Build your own self-identity (1st house); know who you are first."},
    8: {"blind_spot": "Oblivious to mortality, extreme risk-taking, weird sexual or occult obsessions.", "antidote": "Focus on grounding — family, money, simple nourishment (2nd house)."},
    9: {"blind_spot": "Overzealous spirituality, extreme highs/lows with the father or travel.", "antidote": "Grounding through the active mind — hobbies, creativity, siblings (3rd house)."},
    10: {"blind_spot": "Blind obsession with career and public status, neglecting the personal.", "antidote": "Develop a stable home life (4th house); connect with mother and ancestry."},
    11: {"blind_spot": "Obsession with easy gains, partying, and surface-level social connections.", "antidote": "Have children or develop higher discrimination (Buddhi) through the 5th house."},
    12: {"blind_spot": "Extreme escapism, living in the 'ether,' lack of time and physical boundaries.", "antidote": "Establish a rigorous daily routine (6th house); embrace duty and service."},
}

# Exaltation / Debilitation (sign index 0-11)
EXALTATION = {"Sun": 0, "Moon": 1, "Mars": 9, "Mercury": 5, "Jupiter": 3, "Venus": 11, "Saturn": 6}
DEBILITATION = {"Sun": 6, "Moon": 7, "Mars": 3, "Mercury": 11, "Jupiter": 9, "Venus": 5, "Saturn": 0}

SIGN_RULERS = {
    0: "Mars", 1: "Venus", 2: "Mercury", 3: "Moon", 4: "Sun", 5: "Mercury",
    6: "Venus", 7: "Mars", 8: "Jupiter", 9: "Saturn", 10: "Saturn", 11: "Jupiter",
}

# Dig Bala
DIG_BALA = {"Jupiter": 1, "Mercury": 1, "Sun": 10, "Mars": 10, "Saturn": 7, "Moon": 4, "Venus": 4}

# Conjunctions (planets in same house)
CONJUNCTION_INTERP = {
    frozenset(["Saturn", "Moon"]): "Saturn + Moon: The mind is gripped by coldness — emotional reserve, pessimism, a guarded heart. In the 10th house, this becomes an incredibly efficient 'iron fist in a velvet glove.'",
    frozenset(["Sun", "Moon"]): "Sun + Moon (New Moon energy): Fascination with the hidden underbelly of life, seeking the dark truths of why things happen. Kali/Lilith energy.",
    frozenset(["Rahu", "Moon"]): "Rahu + Moon: Highly psychic and deeply perceptive, but vulnerable to severe mental and emotional fluctuations. A permeable astral field.",
    frozenset(["Rahu", "Venus"]): "Rahu + Venus: Massive expansion of the arts. Tremendous success potential in entertainment, music, dance, or the beauty industries.",
    frozenset(["Saturn", "Sun"]): "Saturn + Sun: Father issues; conflict with authority figures. Performing tasks out of a strict sense of forced duty rather than joy.",
    frozenset(["Saturn", "Jupiter"]): "Saturn + Jupiter (The Philosopher): A balance of optimism and practicality — able business thinkers, philosophical lawyers, constructive politicians.",
    frozenset(["Saturn", "Venus"]): "Saturn + Venus: Forced modesty — the urge to control or veil beauty. Constructively yields artisans who trap beauty in physical form (sculptors, jewelers).",
    frozenset(["Saturn", "Mercury"]): "Saturn + Mercury: Exceptional business combination — practical, constructive, patient planners with a talent for structured commerce.",
    frozenset(["Saturn", "Mars"]): "Saturn + Mars (Brakes and Gas): Tremendous internal friction but massive output. Engineers, athletes, martial artists. Controlled power dealing with metal and fire.",
    frozenset(["Sun", "Mercury"]): "Sun + Mercury (Budhaditya Yoga): High intellect and IQ. Gravitates toward classical professions and higher degrees. Especially powerful in houses 1, 5, 7, or 11.",
    frozenset(["Sun", "Mars"]): "Sun + Mars: Extreme Pitta — fire and ambition. In the 10th house, yields ruthless but tremendous career ambition.",
    frozenset(["Moon", "Jupiter"]): "Moon + Jupiter (Gaja Kesari Yoga): The Elephant-Lion combination — excellent for public speaking, politics, communication, travel, and spiritual seeking.",
    frozenset(["Jupiter", "Venus"]): "Jupiter + Venus: Actors, counselors, teachers. Highly optimistic — a 'saved by grace' mentality that attracts abundance.",
    frozenset(["Rahu", "Mercury"]): "Rahu + Mercury: Deep unconventional insights but an overstimulated nervous system. Innovation in technology and graphic arts.",
    frozenset(["Mars", "Mercury"]): "Mars + Mercury: Skin inflammation or Pitta on the nervous system. Quick, sharp mind with aggressive communication style.",
    frozenset(["Moon", "Mars"]): "Moon + Mars (Chandra Mangala Yoga): Wealth potential through women, property, or partnerships. Emotional energy channeled into action.",
}

# Career combinations from astro7.md
CAREER_COMBOS = [
    (frozenset(["Sun", "Mars", "Jupiter"]), "Politics & Government (higher echelons)"),
    (frozenset(["Sun", "Mars", "Saturn"]), "Medicine (Science + Vitality + Surgery)"),
    (frozenset(["Mars", "Saturn", "Mercury"]), "Engineering (machines, metal, structure, logic)"),
    (frozenset(["Mercury", "Jupiter", "Venus"]), "Education (teaching, academia, advisory)"),
    (frozenset(["Moon", "Venus", "Saturn"]), "Entertainment Business (professional artists, divas)"),
    (frozenset(["Saturn", "Mars", "Moon"]), "Sports Business (athletes, commentators)"),
    (frozenset(["Jupiter", "Saturn", "Rahu"]), "Occult Sciences & Hidden Research"),
    (frozenset(["Sun", "Jupiter"]), "Healing, Religion, Spiritual teaching"),
    (frozenset(["Moon", "Jupiter"]), "Networking, Public Relations, Advertising, Travel"),
    (frozenset(["Moon", "Mercury"]), "Writing & Communication"),
    (frozenset(["Moon", "Venus"]), "Food & Beverage, Arts, Beauty, Entertainment"),
    (frozenset(["Mars", "Jupiter"]), "Law, Politics, Debate"),
    (frozenset(["Mars", "Venus"]), "Primal Charisma, Acting, Modeling"),
    (frozenset(["Mercury", "Jupiter"]), "Finance, Financial Writing"),
    (frozenset(["Mercury", "Saturn"]), "Business (structured commerce)"),
    (frozenset(["Rahu", "Mercury"]), "Innovative Technology, Internet, Photography"),
]


# ---------------------------------------------------------------------------
# Interpretation builder
# ---------------------------------------------------------------------------

def generate_interpretation(chart_data: dict) -> dict:
    """Generate a comprehensive interpretation from a chart data dict."""
    planets = chart_data["planets"]
    ascendant = chart_data["ascendant"]
    asc_sign = ascendant["rashi"]["signIndex"]

    sections = []

    # ------------------------------------------------------------------
    # 1. Ascendant overview
    # ------------------------------------------------------------------
    asc_ruler = SIGN_RULERS[asc_sign]
    ruler_data = planets.get(asc_ruler)
    ruler_house = ruler_data["house"] if ruler_data else "?"
    asc_section = {
        "title": "🏛 Ascendant (Lagna)",
        "subtitle": ascendant["rashi"]["sign"],
        "items": [
            f"Your rising sign is **{ascendant['rashi']['sign']}** at {ascendant['rashi']['dms']}.",
            f"Nakshatra: **{ascendant['nakshatra']['name']}** (Pada {ascendant['nakshatra']['pada']}), ruled by **{ascendant['nakshatra']['lord']}**.",
            f"The lord of your ascendant is **{asc_ruler}**, placed in the **{_ordinal(ruler_house)} house**. {_ruler_context(asc_ruler, ruler_house)}",
        ],
    }
    sections.append(asc_section)

    # ------------------------------------------------------------------
    # 2. Planet-by-planet reading
    # ------------------------------------------------------------------
    planet_order = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"]
    planet_titles = {
        "Sun": ("☀️ Sun (Surya)", "Soul Purpose"),
        "Moon": ("🌙 Moon (Chandra)", "Special Talent & Emotional Mind"),
        "Mars": ("🔴 Mars (Mangal)", "Energy & Action"),
        "Mercury": ("🟢 Mercury (Budha)", "Communication & Intellect"),
        "Jupiter": ("🟡 Jupiter (Guru)", "Expansion & Wisdom"),
        "Venus": ("💗 Venus (Shukra)", "Beauty & Aesthetics"),
        "Saturn": ("⚫ Saturn (Shani)", "Obstacles, Delays & Mastery"),
        "Rahu": ("🟣 Rahu", "Blind Spots & Obsessions"),
        "Ketu": ("🟠 Ketu", "Detachment & Past-Life Gifts"),
    }

    house_interp_maps = {
        "Sun": SUN_IN_HOUSE, "Moon": MOON_IN_HOUSE, "Mars": MARS_IN_HOUSE,
        "Mercury": MERCURY_IN_HOUSE, "Venus": VENUS_IN_HOUSE,
        "Jupiter": JUPITER_IN_HOUSE, "Saturn": SATURN_IN_HOUSE,
    }

    for name in planet_order:
        p = planets.get(name)
        if not p:
            continue

        title_info = planet_titles.get(name, (name, ""))
        items = []

        # Basic placement
        items.append(
            f"**{name}** is in **{p['rashi']['sign']}** at {p['rashi']['dms']} "
            f"in the **{_ordinal(p['house'])} house**."
        )

        # Nakshatra
        items.append(
            f"Nakshatra: **{p['nakshatra']['name']}** (Pada {p['nakshatra']['pada']}), "
            f"ruled by **{p['nakshatra']['lord']}**."
        )

        # House interpretation
        interp_map = house_interp_maps.get(name)
        if interp_map and p["house"] in interp_map:
            items.append(interp_map[p["house"]])

        # Rahu / Ketu axis
        if name == "Rahu" and p["house"] in RAHU_KETU:
            rk = RAHU_KETU[p["house"]]
            items.append(f"**Blind Spot:** {rk['blind_spot']}")
            items.append(f"**Antidote (Ketu axis):** {rk['antidote']}")
        elif name == "Ketu":
            rahu = planets.get("Rahu")
            if rahu and rahu["house"] in RAHU_KETU:
                items.append(f"Ketu in the {_ordinal(p['house'])} house grants detachment and past-life mastery in the domain of {HOUSE_SIGNIFICATIONS.get(p['house'], '')}.")

        # Exaltation / Debilitation
        if name in EXALTATION and p["rashi"]["signIndex"] == EXALTATION[name]:
            items.append(f"⬆️ **Exalted**: {name} is in its sign of exaltation — maximum strength and potency to deliver positive results.")
        elif name in DEBILITATION and p["rashi"]["signIndex"] == DEBILITATION[name]:
            items.append(f"⬇️ **Debilitated**: {name} is in its sign of weakness — results come with difficulty, delays, or require extra effort.")

        # Own sign
        if name in SIGN_RULERS.values():
            owned_signs = [si for si, ruler in SIGN_RULERS.items() if ruler == name]
            if p["rashi"]["signIndex"] in owned_signs:
                items.append(f"🏠 **Own Sign**: {name} is in its own sign — comfortable, strong, and naturally productive.")

        # Dig Bala
        if name in DIG_BALA and p["house"] == DIG_BALA[name]:
            items.append(f"💪 **Dig Bala (Directional Strength)**: {name} gains exceptional power in the {_ordinal(p['house'])} house.")

        # Retrograde
        if p.get("retrograde") and name not in ("Rahu", "Ketu"):
            items.append(
                f"🔄 **Retrograde**: {name} is retrograde — indicating immense strength (planet closest to Earth, appearing brightest). "
                f"Karmically, this suggests unsettled past-life karma being balanced in the area of {HOUSE_SIGNIFICATIONS.get(p['house'], 'this house')}."
            )

        sections.append({
            "title": title_info[0],
            "subtitle": title_info[1],
            "items": items,
        })

    # ------------------------------------------------------------------
    # 3. Conjunctions (planets sharing a house)
    # ------------------------------------------------------------------
    house_occupants = {}
    for name, p in planets.items():
        house_occupants.setdefault(p["house"], []).append(name)

    conj_items = []
    seen_combos = set()
    for house, occupants in house_occupants.items():
        if len(occupants) < 2:
            continue
        for i in range(len(occupants)):
            for j in range(i + 1, len(occupants)):
                pair = frozenset([occupants[i], occupants[j]])
                if pair in seen_combos:
                    continue
                seen_combos.add(pair)
                if pair in CONJUNCTION_INTERP:
                    conj_items.append(
                        f"**House {house}**: {CONJUNCTION_INTERP[pair]}"
                    )

    if conj_items:
        sections.append({
            "title": "🤝 Planetary Conjunctions",
            "subtitle": "Special Combinations (Yogas)",
            "items": conj_items,
        })

    # ------------------------------------------------------------------
    # 4. Career indicators
    # ------------------------------------------------------------------
    kendra_houses = {1, 4, 7, 10}
    kendra_planets = []
    for name, p in planets.items():
        if p["house"] in kendra_houses:
            kendra_planets.append(name)

    career_items = []
    if len(kendra_planets) >= 3:
        career_items.append(f"**Heavy Kendra**: {', '.join(kendra_planets)} occupy the angular houses. This indicates multiple career changes and highly varied professional interests throughout life.")
    elif len(kendra_planets) == 0:
        career_items.append("**Empty Kendra**: No planets in the angular houses (1, 4, 7, 10). You thrive in isolated, protected, or retreat-like environments rather than the standard corporate world.")

    # Check career combos involving Kendra planets
    kendra_set = set(kendra_planets)
    matched_careers = []
    for combo, career in CAREER_COMBOS:
        if combo.issubset(kendra_set):
            matched_careers.append((combo, career))

    # Prefer the most complex (most planets) match
    if matched_careers:
        matched_careers.sort(key=lambda x: len(x[0]), reverse=True)
        best = matched_careers[0]
        career_items.append(f"**Career Indicator ({' + '.join(sorted(best[0]))} in Kendra)**: {best[1]}.")
        if len(matched_careers) > 1:
            others = [f"{' + '.join(sorted(c))} → {desc}" for c, desc in matched_careers[1:3]]
            career_items.append(f"Supporting career themes: " + "; ".join(others) + ".")

    # 10th house planet
    tenth_planets = house_occupants.get(10, [])
    if tenth_planets:
        for tp in tenth_planets:
            career_items.append(f"**{tp} in the 10th house** directly stamps the career with the energy of {tp.lower()} — {_planet_career_note(tp)}.")

    if career_items:
        sections.append({
            "title": "💼 Career & Profession",
            "subtitle": "Kendra Analysis & Career Indicators",
            "items": career_items,
        })

    # ------------------------------------------------------------------
    # 5. Wealth logic
    # ------------------------------------------------------------------
    wealth_items = []
    benefics = {"Jupiter", "Venus"}
    malefics_money = {"Saturn", "Mars"}
    for h in [2, 11]:
        for name in house_occupants.get(h, []):
            if name in benefics:
                wealth_items.append(f"**{name} in the {_ordinal(h)} house**: Benefic presence expands wealth and financial ease. A beautiful, constant flow of resources.")
            elif name in malefics_money:
                if name == "Saturn":
                    wealth_items.append(f"**Saturn in the {_ordinal(h)} house**: Money comes slowly. Someone else may need to manage your finances due to constriction. Patience yields eventual stability.")
                else:
                    wealth_items.append(f"**Mars in the {_ordinal(h)} house**: Aggressive cash burn or highly combative entrepreneurial wealth. Money flows fast both in and out.")

    if wealth_items:
        sections.append({
            "title": "💰 Wealth & Finances",
            "subtitle": "2nd & 11th House Analysis",
            "items": wealth_items,
        })

    # ------------------------------------------------------------------
    # 6. Life focus (house clustering)
    # ------------------------------------------------------------------
    group_counts = {}
    for gname, houses in HOUSE_GROUPS.items():
        count = sum(len(house_occupants.get(h, [])) for h in houses)
        group_counts[gname] = count

    dominant = max(group_counts, key=group_counts.get)
    if group_counts[dominant] >= 3:
        sections.append({
            "title": "🎯 Life Focus",
            "subtitle": f"{dominant} Houses Dominant",
            "items": [
                f"The majority of your planets cluster in the **{dominant} houses** ({', '.join(str(h) for h in HOUSE_GROUPS[dominant])}), indicating a life focus on **{HOUSE_GROUP_DESC[dominant]}**.",
            ],
        })

    return {"sections": sections}


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _ordinal(n) -> str:
    n = int(n)
    s = {1: "1st", 2: "2nd", 3: "3rd"}.get(n)
    if s:
        return s
    return f"{n}th"


def _ruler_context(ruler: str, house: int) -> str:
    hints = {
        1: "This gives you a self-directed personality — the ruler of your chart governs your own house.",
        2: "Your personality is strongly tied to wealth, family, and speech.",
        3: "Your life is driven by courage, arts, and sibling relationships.",
        4: "Your life is driven by home, mother, and the deep mind.",
        5: "Your personality is deeply tied to creativity, children, and the higher intellect.",
        6: "Service, health, and routines are central to your identity.",
        7: "Relationships and partnerships fundamentally shape who you are.",
        8: "Transformation, hidden knowledge, and deep experiences define you.",
        9: "Luck, the Guru, and higher knowledge are central to your identity.",
        10: "Your career and public standing are the primary expression of your personality.",
        11: "Social networks, gains, and wish-fulfillment shape your life trajectory.",
        12: "Solitude, spirituality, and foreign connections shape your identity.",
    }
    return hints.get(int(house), "")


def _planet_career_note(planet: str) -> str:
    notes = {
        "Sun": "administration, organizational management, and leadership",
        "Moon": "public relations, advertising, and emotional engagement",
        "Mars": "ambition, surgery, athletics, or military discipline",
        "Mercury": "communication, writing, technology, and commerce",
        "Jupiter": "teaching, counseling, religion, and expansive wisdom",
        "Venus": "fashion, design, entertainment, beauty, and the arts",
        "Saturn": "discipline, structure, authority, and traditional corporate leadership",
        "Rahu": "working with foreigners, innovative fields, or unconventional methods",
        "Ketu": "spiritual pursuits, research, or detached mastery",
    }
    return notes.get(planet, "its unique qualities")
