import sys
import os
# Add the app directory to sys.path so we can import from app
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app import llm_parser

def test_sambhar_parsing():
    text = "For Ammavaasai, prepare Drumstick Sambhar with ingredients Drumstick, Tamarind, Toor Dal"
    result = llm_parser.parse_note_locally(text)
    print("Test 1 Result:", result)
    assert result["target_event"] == "Amavasai"
    assert result["dish_name"] == "Drumstick Sambhar"
    assert "Drumstick" in result["ingredients"]
    assert "Tamarind" in result["ingredients"]
    assert "Toor Dal" in result["ingredients"]

def test_khichdi_parsing():
    text = "For Ekadasi, prepare Sabudana Khichdi with ingredients Sabudana, Potato, Peanuts"
    result = llm_parser.parse_note_locally(text)
    print("Test 2 Result:", result)
    assert result["target_event"] == "Ekadasi"
    assert result["dish_name"] == "Sabudana Khichdi"
    assert "Sabudana" in result["ingredients"]
    assert "Potato" in result["ingredients"]

def test_payasam_parsing():
    text = "Prepare Payasam on Pournami with Milk, Rice, Sugar"
    result = llm_parser.parse_note_locally(text)
    print("Test 3 Result:", result)
    assert result["target_event"] == "Pournami"
    assert result["dish_name"] == "Payasam"
    assert "Milk" in result["ingredients"]

if __name__ == "__main__":
    print("Running Note Ingestion Parser Tests...")
    test_sambhar_parsing()
    test_khichdi_parsing()
    test_payasam_parsing()
    print("All parser tests passed successfully!")
