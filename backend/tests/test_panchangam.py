import sys
import os
# Add the app directory to sys.path so we can import from app
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app import panchangam

def test_new_moon():
    # May 16, 2026 is known to be an Amavasai (New Moon)
    info = panchangam.calculate_panchangam_for_date("2026-05-16")
    print("New Moon Test:", info)
    assert "Amavasai" in info["special_days"]
    assert info["tithi"] == "Amavasai (New Moon)"

def test_full_moon():
    # May 31, 2026 is known to be a Pournami (Full Moon)
    info = panchangam.calculate_panchangam_for_date("2026-05-31")
    print("Full Moon Test:", info)
    assert "Pournami" in info["special_days"]
    assert info["tithi"] == "Pournami (Full Moon)"

def test_ekadasi():
    # June 11, 2026 is a Krishna Ekadasi (11th tithi)
    info = panchangam.calculate_panchangam_for_date("2026-06-11")
    print("Ekadasi Test:", info)
    assert "Ekadasi" in info["special_days"]

if __name__ == "__main__":
    print("Running Panchangam Calculations Tests...")
    test_new_moon()
    test_full_moon()
    test_ekadasi()
    print("All tests passed successfully!")
