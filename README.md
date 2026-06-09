# LAEMU Team-Backend

Internes **Content-Management-System (CMS)** für das LAEMU-Team. Damit lassen sich
alle Inhalte des Mitglieder-Frontends ([laemu-original](https://laemu-original.vercel.app))
pflegen — ohne Code anzufassen:

- 🎻 **Instrumente** anlegen und ordnen
- 🧑‍🏫 **Lehrpersonen** verwalten
- 📚 **Lehrgänge / Kurse → Module → Lektionen** erstellen, bearbeiten, sortieren
  (mit Video-URL, PDF-Verlinkung und Textinhalt je Lektion)
- 🎬 **Lernvideos (Stücke)** der Lernvideo-Datenbank pflegen — inkl.
  **Stimmen-Sektionen** (Stimmen-Videos, **Noten-PDFs**, Audio-Samples) und **Mixer**
  (Musiker & Spuren)
- 🏷️ **Tags** (Stil, Taktart, Melodie …) als Vokabular zum Verschlagworten
- 🖼️ **Medien-Bibliothek** zum Hochladen von Bildern, Videos, PDFs und Audio
- 👥 **Team-Konten** mit Rollen (Administrator / Redaktion)

Das Backend stellt zusätzlich eine **öffentliche Lese-API** bereit, über die das
Frontend die gepflegten Inhalte abrufen kann.

---

## Tech-Stack

- **Next.js 14** (App Router) + **TypeScript**
- **Prisma** ORM mit **SQLite** (kein DB-Server nötig; für Produktion auf
  PostgreSQL/MySQL umstellbar)
- **Tailwind CSS** im LAEMU-Branding
- Cookie-basierte Anmeldung (HMAC-signiert) mit `scrypt`-Passwort-Hashing —
  keine nativen Abhängigkeiten

---

## Schnellstart

```bash
# 1. Abhängigkeiten installieren
npm install

# 2. Umgebungsvariablen anlegen
cp .env.example .env
#    (SESSION_SECRET in Produktion unbedingt ändern!)

# 3. Datenbank erstellen + mit den bestehenden Inhalten befüllen
npm run setup
#    = prisma generate && prisma db push && tsx prisma/seed.ts

# 4. Entwicklungsserver starten
npm run dev
```

Anschliessend `http://localhost:3000` öffnen → Weiterleitung zu `/login`.

**Standard-Login (aus dem Seed):**

| E-Mail            | Passwort      | Rolle         |
| ----------------- | ------------- | ------------- |
| `admin@laemu.ch`  | `laemu-admin` | Administrator |

> Die Zugangsdaten lassen sich in `.env` (`SEED_ADMIN_*`) anpassen. Nach dem
> ersten Login das Passwort unter **Team-Konten** ändern.

---

## NPM-Skripte

| Skript               | Beschreibung                                            |
| -------------------- | ------------------------------------------------------- |
| `npm run dev`        | Entwicklungsserver                                      |
| `npm run build`      | Produktions-Build (`prisma generate` inklusive)         |
| `npm run start`      | Produktionsserver                                       |
| `npm run setup`      | DB generieren, Schema pushen und Seed laden             |
| `npm run db:seed`    | Nur Seed (Inhalte zurücksetzen & neu laden)             |
| `npm run prisma:push`| Schemaänderungen in die DB übernehmen                   |

---

## Projektstruktur

```
prisma/
  schema.prisma        Datenmodell (Instrument, Course, Lernvideo …)
  seed.ts              Import der bestehenden Frontend-Inhalte
src/
  app/
    login/             Anmeldung
    admin/             Geschützter Verwaltungsbereich
      instrumente/     CRUD Instrumente
      lehrpersonen/    CRUD Lehrpersonen
      kurse/           Kurse + verschachtelte Module/Lektionen
      lernvideos/      Lernvideos + Stimmen/Noten/Audio/Mixer
      tags/            Tag-Vokabular
      medien/          Medien-Upload & -Bibliothek
      team/            Team-Konten (nur Admin)
    api/public/        Öffentliche Lese-API für das Frontend
  components/admin/    Wiederverwendbare UI-Bausteine
  lib/                 DB-Client, Auth, Storage, Serializer, Helfer
```

---

## Öffentliche API (für das Frontend)

Alle Endpunkte liefern JSON mit offenen CORS-Headern (`GET`).

| Endpunkt                         | Inhalt                                             |
| -------------------------------- | -------------------------------------------------- |
| `GET /api/public/instruments`    | Alle Instrumente                                   |
| `GET /api/public/courses`        | Veröffentlichte Kurse, nach Instrument gruppiert   |
| `GET /api/public/lernvideos`     | Veröffentlichte Lernvideos (Liste, inkl. Stimmen)  |
| `GET /api/public/lernvideos/:id` | Einzelnes Lernvideo mit allen Details              |

Die Antworten sind bereits im Format des Frontends aufbereitet (Tag-Arrays und
`notesAvailable` ausgepackt, Felder wie `instrument`, `difficultyPlan`,
`stimmenSections` etc.).

---

## Datei-Uploads

Hochgeladene Medien liegen unter `public/uploads/` und sind über `/uploads/<datei>`
erreichbar. Die Speicherung ist in `src/lib/storage.ts` gekapselt — für Produktion
(z. B. S3 / Vercel Blob) genügt es, diese Datei anzupassen.

> Hinweis: Auf serverlosen Plattformen (Vercel) ist das lokale Dateisystem nicht
> dauerhaft beschreibbar. Dort sollte ein externer Objektspeicher angebunden und
> für die Datenbank PostgreSQL verwendet werden.

---

## Auf PostgreSQL umstellen (Produktion)

1. In `prisma/schema.prisma` `provider = "postgresql"` setzen.
2. `DATABASE_URL` in `.env` auf die Postgres-Verbindung ändern.
3. `npx prisma db push && npm run db:seed`.
