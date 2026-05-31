import math
import datetime

# Tithis: 1-15 Shukla (Waxing), 16-30 Krishna (Waning)
TITHI_NAMES = {
    1: "Shukla Prathamai", 2: "Shukla Dwitiyai", 3: "Shukla Tritiyai", 4: "Shukla Chaturthi", 5: "Shukla Panchami",
    6: "Shukla Shasti", 7: "Shukla Saptami", 8: "Shukla Ashtami", 9: "Shukla Navami", 10: "Shukla Dasami",
    11: "Shukla Ekadasi", 12: "Shukla Dwadasi", 13: "Shukla Trayodasi (Pradosham)", 14: "Shukla Chaturdasi",
    15: "Pournami (Full Moon)",
    16: "Krishna Prathamai", 17: "Krishna Dwitiyai", 18: "Krishna Tritiyai", 19: "Sankatahara Chaturthi",
    20: "Krishna Panchami", 21: "Krishna Shasti", 22: "Krishna Saptami", 23: "Krishna Ashtami", 24: "Krishna Navami",
    25: "Krishna Dasami", 26: "Krishna Ekadasi", 27: "Krishna Dwadasi", 28: "Krishna Trayodasi (Pradosham)",
    29: "Krishna Chaturdasi", 30: "Amavasai (New Moon)"
}

NAKSHATRA_NAMES = {
    1: "Ashwini", 2: "Bharani", 3: "Krithigai", 4: "Rohini", 5: "Mrigashirisham",
    6: "Ardra", 7: "Punarvasu", 8: "Pushya", 9: "Ashlesha", 10: "Magha",
    11: "Poorva Phalguni", 12: "Uttara Phalguni", 13: "Hasta", 14: "Chitra",
    15: "Swati", 16: "Vishakha", 17: "Anuradha", 18: "Jyeshtha", 19: "Mula",
    20: "Poorva Ashadha", 21: "Uttara Ashadha", 22: "Shravana", 23: "Dhanishta",
    24: "Shatabhisha", 25: "Poorva Bhadrapada", 26: "Uttara Bhadrapada", 27: "Revati"
}

def get_julian_date(dt: datetime.datetime) -> float:
    """Converts a UTC datetime object to Julian Date."""
    year = dt.year
    month = dt.month
    day = dt.day + dt.hour / 24.0 + dt.minute / 1440.0 + dt.second / 86400.0
    
    if month <= 2:
        year -= 1
        month += 12
        
    A = int(year / 100)
    B = 2 - A + int(A / 4)
    
    jd = int(365.25 * (year + 4716)) + int(30.6001 * (month + 1)) + day + B - 1524.5
    return jd

def calculate_panchangam_for_date(date_str: str) -> dict:
    """
    Computes Tithi, Nakshatram, and Special Days for a given date string 'YYYY-MM-DD'.
    The calculation is evaluated at Chennai Sunrise (approx 6:00 AM IST / 00:30 UTC).
    """
    try:
        dt = datetime.datetime.strptime(date_str, "%Y-%m-%d")
    except ValueError:
        raise ValueError("Invalid date format. Use YYYY-MM-DD")
        
    # Evaluate at local Sunrise in Chennai: 06:00 AM IST = 00:30 AM UTC
    sunrise_utc = datetime.datetime(dt.year, dt.month, dt.day, 0, 30, 0)
    
    jd = get_julian_date(sunrise_utc)
    t = (jd - 2451545.0) / 36525.0
    
    # --- Sun's Ecliptic Longitude ---
    # Sun mean anomaly
    g = 357.52911 + 35999.05029 * t - 0.0001537 * t**2
    g_rad = math.radians(g % 360)
    # Sun mean longitude
    L_sun = 280.46646 + 36000.76983 * t + 0.0003032 * t**2
    # Equation of center
    C = (1.914602 - 0.004817 * t - 0.000014 * t**2) * math.sin(g_rad) + \
        (0.019993 - 0.000101 * t) * math.sin(2 * g_rad) + \
        0.000289 * math.sin(3 * g_rad)
    lam_sun = (L_sun + C) % 360
    
    # --- Moon's Ecliptic Longitude ---
    # Moon mean longitude
    L_moon = 218.3164477 + 481267.88123421 * t - 0.0015786 * t**2
    # Moon mean anomaly
    M_moon = 134.9633964 + 477198.8675055 * t + 0.0087414 * t**2
    M_moon_rad = math.radians(M_moon % 360)
    # Moon mean elongation
    D = 297.8501921 + 445267.1114034 * t - 0.0018819 * t**2
    D_rad = math.radians(D % 360)
    
    # Perturbations
    moon_pert = 6.289 * math.sin(M_moon_rad) + \
                1.274 * math.sin(2 * D_rad - M_moon_rad) - \
                0.658 * math.sin(g_rad) + \
                0.214 * math.sin(2 * M_moon_rad) - \
                0.186 * math.sin(g_rad) + \
                0.127 * math.sin(2 * D_rad - 2 * M_moon_rad) - \
                0.114 * math.sin(2 * D_rad) + \
                0.058 * math.sin(M_moon_rad - g_rad) + \
                0.057 * math.sin(2 * D_rad - M_moon_rad - g_rad) + \
                0.053 * math.sin(2 * D_rad + M_moon_rad) + \
                0.046 * math.sin(2 * D_rad - M_moon_rad + g_rad)
                
    lam_moon = (L_moon + moon_pert) % 360
    
    # --- Tithi Calculation ---
    # Difference in longitude
    diff = (lam_moon - lam_sun) % 360
    tithi_idx = math.floor(diff / 12) + 1
    if tithi_idx > 30:
        tithi_idx = 30
        
    # --- Nakshatram Calculation ---
    nakshatra_idx = math.floor(lam_moon / (360.0 / 27.0)) + 1
    if nakshatra_idx > 27:
        nakshatra_idx = 27
        
    tithi_name = TITHI_NAMES.get(tithi_idx, f"Tithi {tithi_idx}")
    nakshatra_name = NAKSHATRA_NAMES.get(nakshatra_idx, f"Nakshatra {nakshatra_idx}")
    
    # Determine Special Days
    special_days = []
    
    if tithi_idx == 30:
        special_days.append("Amavasai")
    elif tithi_idx == 15:
        special_days.append("Pournami")
        
    if tithi_idx in [11, 26]:
        special_days.append("Ekadasi")
        
    if tithi_idx in [13, 28]:
        special_days.append("Pradosham")
        
    if tithi_idx in [6, 21]:
        special_days.append("Shasti")
        
    if tithi_idx == 19:
        special_days.append("Sankatahara Chaturthi")
        
    if nakshatra_idx == 3:
        special_days.append("Krithigai")
        
    return {
        "date": date_str,
        "tithi": tithi_name,
        "nakshatram": nakshatra_name,
        "special_days": special_days
    }
