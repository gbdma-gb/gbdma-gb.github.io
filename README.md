# gbdma-gb.github.io
gbdmaemergency Details


## Which file does what

Updating the information works the same as before: change `data.json` (and `photos.json` for photos). Every page reads from it.

| File | What it is |
| --- | --- |
| `data.json`, `photos.json`, `geo.json` | The information, photos and map lines |
| `ur.json` | Urdu for the information. `ur-pages.json` has Urdu for headings and buttons |
| `site.js` | Header, page links, search and footer for all pages |
| `site.css` | Colours, text sizes and spacing for all pages |
| `index.html`, `roads.html`, `map.html`, `incidents.html`, `weather.html`, `response.html`, `photos.html`, `contacts.html`, `district.html` | The pages |
| `map.js`, `map.css` | Only for the map |
| `mini-map.json` | Small highway drawing on the first page, made from `geo.json` |
| `lite.html` | Light version for slow internet |

To see it on your own computer, run `python -m http.server 8123` in this folder and open http://localhost:8123
