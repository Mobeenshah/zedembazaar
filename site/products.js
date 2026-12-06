/* =====================================================================
   ZEDEM BAZAAR: PRODUCT CATALOGUE AND SHOP SETTINGS
   This one file feeds the shop page AND the secure checkout, so the price a
   customer sees is always the price they're charged.

   HOW TO EDIT (it's JSON, so keep the format exact):
   - Prices are in CENTS of Canadian dollars: 4500 = $45.00 CAD
   - Text goes in "double quotes"
   - Every item is followed by a comma, EXCEPT the last one in a list
   - To add a photo: put it in /img and add  "photo": "img/your-photo.jpg"
   - parcels = packed box weight (kg) and size (cm) per category, for live shipping quotes
   - shipping = backup rates (only used if live quotes fail) and the countries you ship to
   - plates = countries and provinces/states offered for the Custom Number Plate
   - focus = which part of the thumbnail to keep when it is cropped wider, e.g. "30% 82%" (left-right, top-bottom)
   - instagram = photos for "Fresh from the workshop". One per piece: each "product" may appear only once.
   - reviews = REAL customer reviews only, e.g.
       {"name": "Ayesha K.", "place": "Mississauga, ON", "stars": 5, "product": "Faisal Masjid", "text": "..."}
     The reviews section stays hidden while this list is empty.
   ===================================================================== */
var ZB = /*DATA*/{
  "products": [
    {"id":"truck","name":"Pakistani Truck","cat":"Truck art","price":4000,"size":"Truck-art panels with floral detailing and the Zedem Bazaar crest","art":"truck","tint":"red","badge":"Bestseller","photo":"img/truck-main.jpg","focus":"30% 82%","photos":["img/truck-street.jpg","img/truck-studio.jpg","img/truck-roof.jpg"]},
    {"id":"rickshaw","name":"Rickshaw","cat":"Truck art","price":4000,"size":"Colourful three-wheeler","art":"rickshaw","tint":"saf","photo":"img/rickshaw-1.jpg","focus":"28% 75%","photos":["img/rickshaw-1.jpg","img/rickshaw-2.jpg","img/rickshaw-3.jpg","img/rickshaw-4.jpg"]},
    {"id":"tonga","name":"Tonga (Horse Cart)","cat":"Truck art","price":4200,"size":"114 × 56 × 64 mm","art":"tonga","tint":"grn","photo":"img/tonga-1.jpg","focus":"32% 85%","photos":["img/tonga-1.jpg","img/tonga-2.jpg"]},
    {"id":"faisal","name":"Faisal Masjid","cat":"Mosques","price":3000,"size":"Islamabad, Pakistan","art":"faisal","tint":"blue","badge":"Bestseller","photo":"img/faisal-masjid.jpg"},
    {"id":"sultan-ahmed","name":"Sultan Ahmed Mosque","cat":"Mosques","price":3000,"size":"The Blue Mosque, Istanbul","art":"mosque","tint":"blue","dome":"#8fb3ff","photo":"img/sultan-ahmed-main.jpg","photos":["img/sultan-ahmed-2.jpg","img/sultan-ahmed-1.jpg","img/sultan-ahmed-3.jpg"]},
    {"id":"al-aqsa","name":"Masjid Al-Aqsa","cat":"Mosques","price":3000,"size":"Dome of the Rock, Jerusalem","art":"mosque","tint":"saf","dome":"#c9ced8","minarets":1,"photo":"img/al-aqsa-main.jpg","photos":["img/al-aqsa-2.jpg","img/al-aqsa-3.jpg","img/al-aqsa-1.jpg"]},
    {"id":"badshahi","name":"Badshahi Mosque","cat":"Mosques","price":3000,"size":"Lahore, Pakistan","art":"mosque","tint":"red","dome":"#ffffff","photo":"img/badshahi-life.jpg","focus":"47% 70%","photos":["img/badshahi-life.jpg"]},
    {"id":"nabawi","name":"Masjid an-Nabawi","cat":"Mosques","price":3000,"size":"Madinah, with the green dome","art":"mosque","tint":"grn","dome":"#1e8a4c"},
    {"id":"sheikh-zayed","name":"Sheikh Zayed Grand Mosque","cat":"Mosques","price":3000,"size":"Abu Dhabi, UAE","art":"mosque","tint":"grn","dome":"#ffffff","photo":"img/sheikh-zayed-main.jpg","photos":["img/sheikh-zayed-1.jpg","img/sheikh-zayed-2.jpg"]},
    {"id":"hagia-sophia","name":"Hagia Sophia","cat":"Mosques","price":3000,"size":"Istanbul, pairs with the Sultan Ahmed Mosque","art":"mosque","tint":"saf","dome":"#ffd27a"},
    {"id":"minar","name":"Minar-e-Pakistan","cat":"Landmarks","price":3500,"size":"Lahore, Pakistan","art":"minar","tint":"grn","photo":"img/minar-life.jpg","focus":"50% 60%","photos":["img/minar-life.jpg","img/landmark-minar.jpg"]},
    {"id":"clock-tower","name":"Makkah Clock Tower","cat":"Landmarks","price":4500,"size":"181 mm tall","art":"clock","tint":"saf","photo":"img/clock-tower-life.jpg","focus":"50% 70%","photos":["img/clock-tower-life.jpg","img/landmark-clock-tower.jpg"]},
    {"id":"taj-mahal","name":"Taj Mahal","cat":"Landmarks","price":5000,"size":"Agra, India","art":"taj","tint":"red","photo":"img/taj-mahal-life.jpg","focus":"52% 70%","photos":["img/taj-mahal-life.jpg","img/landmark-taj-mahal.jpg"]},
    {"id":"cn-tower","name":"CN Tower","cat":"Landmarks","price":3500,"size":"Toronto, Canada","art":"cntower","tint":"red","photo":"img/cn-tower-life.jpg","focus":"75% 60%","photos":["img/cn-tower-life.jpg","img/landmark-cn-tower.jpg"]},
    {"id":"eiffel","name":"Eiffel Tower","cat":"Landmarks","price":4000,"size":"Paris, France","art":"eiffel","tint":"blue","photo":"img/eiffel-life.jpg","focus":"50% 60%","photos":["img/eiffel-life.jpg","img/landmark-eiffel.jpg"]},
    {"id":"big-ben","name":"Big Ben","cat":"Landmarks","price":4000,"size":"London, UK","art":"bigben","tint":"saf","photo":"img/big-ben-life.jpg","focus":"50% 60%","photos":["img/big-ben-life.jpg","img/landmark-big-ben.jpg"]},
    {"id":"empire-state","name":"Empire State Building","cat":"Landmarks","price":4000,"size":"New York, USA","art":"burj","tint":"blue","badge":"New","photo":"img/empire-state-life.jpg","focus":"50% 70%","photos":["img/empire-state-life.jpg"]},
    {"id":"liberty","name":"Statue of Liberty","cat":"Landmarks","price":4000,"size":"New York, USA","art":"liberty","tint":"grn","photo":"img/liberty-life.jpg","focus":"80% 60%","photos":["img/liberty-life.jpg","img/landmark-liberty.jpg"]},
    {"id":"burj-khalifa","name":"Burj Khalifa","cat":"Landmarks","price":4500,"size":"Dubai, UAE","art":"burj","tint":"blue","photo":"img/burj-khalifa-life.jpg","focus":"85% 60%","photos":["img/burj-khalifa-life.jpg","img/landmark-burj-khalifa.jpg"]},
    {"id":"colosseum","name":"Colosseum","cat":"Landmarks","price":5000,"size":"Rome, Italy","art":"colosseum","tint":"saf","photo":"img/colosseum-life.jpg","focus":"80% 75%","photos":["img/colosseum-life.jpg","img/landmark-colosseum.jpg"]},
    {"id":"pyramids","name":"Pyramids of Giza","cat":"Landmarks","price":3500,"size":"Egypt","art":"pyramid","tint":"saf","photo":"img/pyramids-life.jpg","focus":"37% 70%","photos":["img/pyramids-life.jpg","img/landmark-pyramids.jpg"]},
    {"id":"pisa","name":"Leaning Tower of Pisa","cat":"Landmarks","price":3500,"size":"Pisa, Italy","art":"pisa","tint":"red","photo":"img/pisa-life.jpg","focus":"15% 60%","photos":["img/pisa-life.jpg","img/landmark-pisa.jpg"]},
    {"id":"k2","name":"K2","cat":"Mountains","price":4000,"size":"Karakoram, Pakistan · 8,611 m","art":"mountain","tint":"blue","badge":"New","peaks":"k2","photo":"img/k2.jpg","focus":"50% 72%","photos":["img/k2.jpg"]},
    {"id":"nanga-parbat","name":"Nanga Parbat","cat":"Mountains","price":4000,"size":"Himalaya, Pakistan · 8,126 m","art":"mountain","tint":"grn","badge":"New","peaks":"wide","photo":"img/nanga-parbat.jpg","focus":"50% 72%","photos":["img/nanga-parbat.jpg"]},
    {"id":"rakaposhi","name":"Rakaposhi","cat":"Mountains","price":4000,"size":"Hunza Valley, Pakistan","art":"mountain","tint":"saf","badge":"New","peaks":"twin","photo":"img/rakaposhi.jpg","focus":"50% 72%","photos":["img/rakaposhi.jpg"]},
    {"id":"everest","name":"Mount Everest","cat":"Mountains","price":4000,"size":"Nepal · 8,849 m","art":"mountain","tint":"red","badge":"New","peaks":"k2","photo":"img/everest.jpg","focus":"50% 72%","photos":["img/everest.jpg"]},
    {"id":"fuji","name":"Mount Fuji","cat":"Mountains","price":4000,"size":"Japan","art":"mountain","tint":"blue","badge":"New","peaks":"fuji","photo":"img/fuji.jpg","focus":"50% 72%","photos":["img/fuji.jpg"]},
    {"id":"matterhorn","name":"Matterhorn","cat":"Mountains","price":4000,"size":"Switzerland","art":"mountain","tint":"grn","badge":"New","peaks":"horn","photo":"img/matterhorn.jpg","focus":"50% 72%","photos":["img/matterhorn.jpg"]},
    {"id":"kilimanjaro","name":"Mount Kilimanjaro","cat":"Mountains","price":4000,"size":"Tanzania · 5,895 m","art":"mountain","tint":"saf","badge":"New","peaks":"fuji","photo":"img/kilimanjaro.jpg","focus":"50% 72%","photos":["img/kilimanjaro.jpg"]},
    {"id":"denali","name":"Denali","cat":"Mountains","price":4000,"size":"Alaska, USA · 6,190 m","art":"mountain","tint":"red","badge":"New","peaks":"wide","photo":"img/denali.jpg","focus":"50% 72%","photos":["img/denali.jpg"]},
    {"id":"mont-blanc","name":"Mont Blanc","cat":"Mountains","price":4000,"size":"France & Italy · 4,806 m","art":"mountain","tint":"blue","badge":"New","peaks":"twin","photo":"img/mont-blanc.jpg","focus":"50% 72%","photos":["img/mont-blanc.jpg"]},
    {"id":"aconcagua","name":"Aconcagua","cat":"Mountains","price":4000,"size":"Andes, Argentina · 6,961 m","art":"mountain","tint":"saf","badge":"New","peaks":"wide","photo":"img/aconcagua.jpg","focus":"50% 72%","photos":["img/aconcagua.jpg"]},
    {"id":"map-toronto","name":"Toronto 3D Map","cat":"City maps","price":5000,"size":"Framed relief map with Lake Ontario","art":"map","tint":"red","badge":"New","water":"bottom","photo":"img/toronto-map-1.jpg","focus":"50% 70%","photos":["img/toronto-map-1.jpg","img/toronto-map-2.jpg"]},
    {"id":"map-new-york","name":"New York 3D Map","cat":"City maps","price":5000,"size":"Framed relief map of Manhattan","art":"map","tint":"blue","badge":"New","water":"sides"},
    {"id":"map-london","name":"London 3D Map","cat":"City maps","price":5000,"size":"Framed relief map with the Thames","art":"map","tint":"grn","badge":"New","water":"river"},
    {"id":"map-lahore","name":"Lahore 3D Map","cat":"City maps","price":5000,"size":"Framed relief map with the Ravi","art":"map","tint":"saf","badge":"New","water":"riverv"},
    {"id":"map-karachi","name":"Karachi 3D Map","cat":"City maps","price":5000,"size":"Framed relief map with the Arabian Sea","art":"map","tint":"blue","badge":"New","water":"bottom"},
    {"id":"map-islamabad","name":"Islamabad 3D Map","cat":"City maps","price":5000,"size":"Framed relief map with the Margalla Hills","art":"map","tint":"grn","badge":"New","water":"none"},
    {"id":"map-istanbul","name":"Istanbul 3D Map","cat":"City maps","price":5000,"size":"Framed relief map with the Bosphorus","art":"map","tint":"red","badge":"New","water":"riverv"},
    {"id":"map-dubai","name":"Dubai 3D Map","cat":"City maps","price":5000,"size":"Framed relief map with the coastline","art":"map","tint":"saf","badge":"New","water":"left"},
    {"id":"map-paris","name":"Paris 3D Map","cat":"City maps","price":5000,"size":"Framed relief map with the Seine","art":"map","tint":"blue","badge":"New","water":"river"},
    {"id":"lantern","name":"Heritage Lantern","cat":"Home","price":3200,"size":"Fits a 40 mm LED tea light","art":"lantern","tint":"saf","photo":"img/lantern.jpg","focus":"50% 60%","photos":["img/lantern.jpg"]},
    {"id":"tissue-box","name":"Truck-Art Tissue Box Cover","cat":"Home","price":3800,"size":"134 × 74 × 62 mm","art":"tissue","tint":"red","photo":"img/tissue-box.jpg","focus":"50% 70%","photos":["img/tissue-box.jpg"]},
    {"id":"peacock","name":"Peacock Wall Hanging","cat":"Home","price":2800,"size":"112 × 95 mm","art":"peacock","tint":"grn","photo":"img/peacock.jpg","focus":"50% 45%","photos":["img/peacock.jpg"]},
    {"id":"keychains","name":"Rosette Keychain","cat":"Gifts","price":900,"size":"Rosette or truck-front design","art":"keychain","tint":"blue","photo":"img/keychain-1.jpg","focus":"50% 92%","photos":["img/keychain-1.jpg","img/keychain-2.jpg","img/keychain-3.jpg"]},
    {"id":"name-plaque","name":"Custom Name Plaque","cat":"Gifts","price":2500,"size":"Your name in truck-art style","art":"plaque","tint":"blue","custom":true}
  ],
  "shop": {
    "currency": "cad",
    "testMode": false,
    "parcels": {
      "Truck art": {
        "kg": 0.35,
        "l": 22,
        "w": 14,
        "h": 15
      },
      "Mosques": {
        "kg": 0.3,
        "l": 20,
        "w": 18,
        "h": 14
      },
      "Landmarks": {
        "kg": 0.3,
        "l": 18,
        "w": 18,
        "h": 22
      },
      "Mountains": {
        "kg": 0.3,
        "l": 20,
        "w": 20,
        "h": 12
      },
      "City maps": {
        "kg": 0.9,
        "l": 36,
        "w": 36,
        "h": 6
      },
      "Home": {
        "kg": 0.35,
        "l": 20,
        "w": 16,
        "h": 14
      },
      "Gifts": {
        "kg": 0.1,
        "l": 12,
        "w": 10,
        "h": 4
      },
      "default": {
        "kg": 0.4,
        "l": 20,
        "w": 15,
        "h": 15
      }
    },
    "shipping": [
      {
        "id": "ca",
        "label": "Canada",
        "price": 1200,
        "countries": [
          "CA"
        ]
      },
      {
        "id": "us",
        "label": "United States",
        "price": 1800,
        "countries": [
          "US"
        ]
      },
      {
        "id": "intl",
        "label": "International",
        "price": 3500,
        "countries": [
          "GB",
          "IE",
          "FR",
          "DE",
          "NL",
          "BE",
          "LU",
          "IT",
          "ES",
          "PT",
          "SE",
          "NO",
          "DK",
          "FI",
          "CH",
          "AT",
          "PL",
          "AU",
          "NZ",
          "AE",
          "SA",
          "QA",
          "KW",
          "BH",
          "OM",
          "PK",
          "IN",
          "BD",
          "TR",
          "EG",
          "MA",
          "SG",
          "MY",
          "JP",
          "KR",
          "HK",
          "ZA",
          "MX",
          "BR"
        ]
      }
    ],
    "sale": {
      "on": true,
      "percent": 15,
      "label": "Launch Sale"
    },
    "featured": [
      "truck",
      "sultan-ahmed",
      "map-toronto",
      "everest"
    ],
    "instagram": [
      {"photo": "img/truck-roof.jpg", "product": "truck", "alt": "Pakistani truck model on a rooftop wall with mountains behind"},
      {"photo": "img/sultan-ahmed-2.jpg", "product": "sultan-ahmed", "alt": "Sultan Ahmed Mosque model on an Istanbul rooftop with Turkish tea"},
      {"photo": "img/faisal-masjid.jpg", "product": "faisal", "alt": "Faisal Masjid model with a cup of chai"},
      {"photo": "img/al-aqsa-2.jpg", "product": "al-aqsa", "alt": "Masjid Al-Aqsa model on a Jerusalem rooftop with tea and baklava"},
      {"photo": "img/sheikh-zayed-1.jpg", "product": "sheikh-zayed", "alt": "Sheikh Zayed Grand Mosque model on an Abu Dhabi terrace with Arabic coffee"},
      {"photo": "img/toronto-map-2.jpg", "product": "map-toronto", "alt": "Toronto 3D skyline map in a walnut frame with Lake Ontario"}
    ],
    "links": {
      "instagram": "https://instagram.com/zedembazaar",
      "whatsapp": "",
      "email": "zedembazaar@gmail.com"
    },
    "plates": {
      "CA": {
        "label": "Canada",
        "regionLabel": "Province or territory",
        "regions": {
          "AB": "Alberta",
          "BC": "British Columbia",
          "MB": "Manitoba",
          "NB": "New Brunswick",
          "NL": "Newfoundland and Labrador",
          "NS": "Nova Scotia",
          "NT": "Northwest Territories",
          "NU": "Nunavut",
          "ON": "Ontario",
          "PE": "Prince Edward Island",
          "QC": "Quebec",
          "SK": "Saskatchewan",
          "YT": "Yukon"
        }
      },
      "US": {
        "label": "United States",
        "regionLabel": "State",
        "regions": {
          "AL": "Alabama",
          "AK": "Alaska",
          "AZ": "Arizona",
          "AR": "Arkansas",
          "CA": "California",
          "CO": "Colorado",
          "CT": "Connecticut",
          "DE": "Delaware",
          "DC": "District of Columbia",
          "FL": "Florida",
          "GA": "Georgia",
          "HI": "Hawaii",
          "ID": "Idaho",
          "IL": "Illinois",
          "IN": "Indiana",
          "IA": "Iowa",
          "KS": "Kansas",
          "KY": "Kentucky",
          "LA": "Louisiana",
          "ME": "Maine",
          "MD": "Maryland",
          "MA": "Massachusetts",
          "MI": "Michigan",
          "MN": "Minnesota",
          "MS": "Mississippi",
          "MO": "Missouri",
          "MT": "Montana",
          "NE": "Nebraska",
          "NV": "Nevada",
          "NH": "New Hampshire",
          "NJ": "New Jersey",
          "NM": "New Mexico",
          "NY": "New York",
          "NC": "North Carolina",
          "ND": "North Dakota",
          "OH": "Ohio",
          "OK": "Oklahoma",
          "OR": "Oregon",
          "PA": "Pennsylvania",
          "RI": "Rhode Island",
          "SC": "South Carolina",
          "SD": "South Dakota",
          "TN": "Tennessee",
          "TX": "Texas",
          "UT": "Utah",
          "VT": "Vermont",
          "VA": "Virginia",
          "WA": "Washington",
          "WV": "West Virginia",
          "WI": "Wisconsin",
          "WY": "Wyoming"
        }
      },
      "PK": {
        "label": "Pakistan",
        "regionLabel": "Province",
        "regions": {
          "PB": "Punjab",
          "SD": "Sindh",
          "KP": "Khyber Pakhtunkhwa",
          "BA": "Balochistan",
          "IS": "Islamabad",
          "GB": "Gilgit-Baltistan",
          "AJK": "Azad Kashmir"
        }
      },
      "GB": {
        "label": "United Kingdom",
        "regionLabel": "Nation",
        "regions": {
          "ENG": "England",
          "SCT": "Scotland",
          "WLS": "Wales",
          "NIR": "Northern Ireland"
        }
      },
      "AE": {
        "label": "United Arab Emirates",
        "regionLabel": "Emirate",
        "regions": {
          "DXB": "Dubai",
          "AUH": "Abu Dhabi",
          "SHJ": "Sharjah",
          "AJM": "Ajman",
          "UAQ": "Umm Al Quwain",
          "RAK": "Ras Al Khaimah",
          "FUJ": "Fujairah"
        }
      }
    },
    "reviews": [
      {
        "name": "Mobeen",
        "place": "Toronto, Canada",
        "stars": 5,
        "product": "Pakistani Truck & Masjid al-Aqsa",
        "text": "Outstanding art. I ordered the Pakistani truck and Masjid al-Aqsa and was very, very impressed."
      }
    ]
  }
}/*END*/;
if (typeof window !== "undefined") { window.PRODUCTS = ZB.products; window.SHOP = ZB.shop; }
