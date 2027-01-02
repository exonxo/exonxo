# Map of India (28 states, 8 union territories)

- **Source:** state boundaries `States/Admin2.shp` of https://github.com/datameet/maps, by the DataMeet India community (https://datameet.org), downloaded on 26 December 2026.
- **Licence:** Creative Commons Attribution. The repository says CC BY 4.0; its page for the states (https://projects.datameet.org/maps/states/) says CC BY 2.5 India. Both ask for the credit below.
- **Credit line, required wherever a film with this map is posted:** `Map: India state boundaries by DataMeet India community (github.com/datameet/maps), CC BY 4.0, simplified and coloured.`
- **What we changed:** projected (Lambert conformal conic), thinned to 1 km (0.4 km around West Bengal), islets under 25 km² (5 km² in West Bengal) left out, small territories marked with a dot. Nothing was moved or redrawn.
- **Outline:** the full one of the Survey of India: Jammu and Kashmir with Muzaffarabad and Mirpur; Ladakh with Gilgit, Skardu, the Shaksgam valley and Aksai Chin; Arunachal Pradesh with Tawang and Walong. Checked on 26 December 2026 against Khunjerab, Aghil, Marpo and Karakoram passes and Lanak La (all within 2 km of the drawn border) and against Natural Earth's India outline (public domain, 98.9 % overlap). It was not laid over an original Survey of India sheet. DataMeet itself warns that some state borders are older than the last changes.
- **Make it again:** `python3 -I build-india.py Admin2.shp Admin2.dbf india.json`.
