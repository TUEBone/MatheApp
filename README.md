# MatheApp

Statische App ohne Build. Lokal mit `python3 -m http.server 3000 --directory docs` starten. Die Tests in test.py benötigen Python Playwright und Chromium unter /usr/bin/chromium. Testbilder landen im benachbarten Verzeichnis scratch.

## Veröffentlichung

GitHub Pages verwendet den Ordner `/docs` auf dem Branch `main`.

## Erweiterungen

- docs/content.js enthält Jahrgänge, Themen und Beispiele. Navigation über Hash-Routen in app.js. Name und Stilwelt liegen im lokalen Browserspeicher. Zum Ändern des Namens die Begrüßung antippen.
- docs/sprite.js zeigt einen Frame der unveränderten PNG-Bögen an. Bewegungszeiten und Richtungen stehen in docs/sprites/Anleitung.txt. Nur die drei Bögen und die Anleitung aus dem Paket übernehmen. Keine Fotos einchecken.
- Für später sind eigene editierbare Karten und ein Mathe-Memory mit Aufgabe und Ergebnis als Paar vorgesehen. Spiel gegen den Computer oder eine zweite Person.

Bei jeder Veröffentlichung in docs/index.html data-release und alle ?v= auf die nächste gemeinsame Ganzzahl erhöhen. Die App prüft beim Öffnen, bei Rückkehr und alle zwei Minuten im Vordergrund auf eine höhere Nummer.
