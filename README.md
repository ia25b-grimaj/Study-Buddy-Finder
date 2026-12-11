# Study Buddy Finder

> **Projektarbeit im Modul 426 (BZZ – LB02)**  
> Agiles Softwareprojekt im Scrum-Team zur Entwicklung der Anwendung **Study Buddy Finder**.

---

## Über das Projekt

**Study Buddy Finder** ist ein Java-Projekt im Rahmen des Moduls **M426** (Agile Methoden / Scrum) am BZZ.  
Aktuell befindet sich das Repository in der **Initialisierungsphase** – es ist noch kein Anwendungscode (`src/` oder `pom.xml`) vorhanden. Diese `README.md` dient als Ausgangspunkt für das Team und wird im Verlauf der Sprints laufend ergänzt.

---

## Technologie-Stack (aktuell konfiguriert)

Basierend auf der aktuellen Projektkonfiguration (`.idea/misc.xml`, `.gitignore`):

- **Sprache / JDK:** Java – JDK 25 (`temurin-25`)
- **Build-Tool (vorbereitet):** Maven (`.gitignore` enthält Maven-Artefakte wie `target/` und `pom.xml.*`)
- **Framework (vorbereitet):** Spring Boot / lokale Konfigurationen (`.env`, `application-local.yml` / `.properties` in `.gitignore`)
- **IDE:** IntelliJ IDEA (`StudyBuddyFinder.iml`)

---

## Projektstruktur (aktuell)

```text
StudyBuddyFinder/
├── .env            # Lokale Umgebungsvariablen (nicht im Repository versioniert)
├── .gitignore      # Git-Ignore-Regeln für Maven, Java, IDEs und lokale Configs
└── README.md       # Projektdokumentation
```

---

## Erste Schritte (Setup)

1. **Repository klonen:**
   ```bash
   git clone https://github.com/ia25b-grimaj/Study-Buddy-Finder.git
   cd StudyBuddyFinder
   ```

2. **Voraussetzungen prüfen:**
   - Installiertes **JDK 25** (z. B. Eclipse Temurin 25)
   - IntelliJ IDEA (oder eine andere Java-IDE)

3. **Umgebungsvariablen einrichten:**
   - Die Datei `.env` lokal nach Bedarf befüllen (sie wird nicht über Git geteilt).

> *Hinweis: Sobald das Build-Setup (z. B. `pom.xml`) und der erste Anwendungscode erstellt sind, werden hier die konkreten Build-, Test- und Startbefehle ergänzt.*

---

## Git- & Scrum-Workflow (Modul 426)

Für die Zusammenarbeit im Scrum-Team gelten folgende Regeln:

- **Keine direkten Commits auf `main`:** Alle Änderungen erfolgen über eigene Feature-/Task-Branches.
- **Pull Requests & Reviews:** Änderungen werden über Pull Requests (PR) eingereicht und vor dem Merge durch Teammitglieder gereviewed.
- **Git-Konfiguration:** Git lokal mit dem eigenen richtigen Namen konfigurieren, damit Beiträge eindeutig nachvollziehbar sind.
- **KI-Transparenz:** Falls KI-Tools im Sprint verwendet werden, wird in jedem Pull Request kurz beschrieben, wofür KI eingesetzt wurde.
- **Scrum-Artefakte:** Planning, Dailies, Retrospektive, Product Backlog und Burndown werden parallel im Miro-Board gepflegt (Karten mit Initialen kennzeichnen).

### Wichtige Termine (LB02)

- **Sprint 3 Review:** 15.01.
- **Sprint 4 Review:** 22.01.
- **Poster-Session & Reflexion:** 29.01.
