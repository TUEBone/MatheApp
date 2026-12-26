# MatheApp

Statische App ohne Build. Lokal mit `python3 -m http.server 3000 --directory docs` starten. Die Tests in test.py benötigen Python Playwright und Chromium unter /usr/bin/chromium. Testbilder landen im benachbarten Verzeichnis scratch.

## Veröffentlichung

GitHub Pages verwendet den Ordner `/docs` auf dem Branch `main`.

## Erweiterungen

- docs/content.js enthält Jahrgänge, Themen und Beispiele. Navigation über Hash-Routen in app.js. Name und Stilwelt liegen im lokalen Browserspeicher. Zum Ändern des Namens die Begrüßung antippen.
- docs/sprite.js zeigt einen Frame der unveränderten PNG-Bögen an. Bewegungszeiten und Richtungen stehen in docs/sprites/Anleitung.txt. Nur die drei Bögen und die Anleitung aus dem Paket übernehmen. Keine Fotos einchecken.
- memory.js und memory.css enthalten das Mathe-Memory. 7 × 9 nutzt die Mitte als Zähler. Tests mit `node memory-test.js` und `python test_memory.py`. Eigene editierbare Karten sind für später vorgesehen.

Bei jeder Veröffentlichung in docs/index.html data-release und alle ?v= auf die nächste gemeinsame Ganzzahl erhöhen. Die App prüft einmal pro neu geladener Seite auf eine höhere Nummer.
