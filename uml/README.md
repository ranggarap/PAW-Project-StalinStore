# UML Diagrams — Stalin Store

Dokumentasi UML dalam format **PlantUML** (`.puml`). Satu diagram = satu file agar mudah dibaca dan direview.

## Cara melihat diagram

**VS Code**
1. Install ekstensi **PlantUML** (`jebbs.plantuml`).
2. Buka file `.puml`, lalu tekan `Alt + D` untuk preview.

**IntelliJ IDEA / WebStorm**
- Install plugin **PlantUML Integration**, lalu klik file `.puml` untuk melihat preview.

**Online (tanpa install)**
- Buka <https://www.plantuml.com/plantuml/uml/>, lalu paste isi file `.puml`.

**CLI (butuh Java)**
```bash
java -jar plantuml.jar -tpng uml/behavior/*.puml uml/structural/*.puml
```

## Daftar file

| Kategori | Diagram | File | PJ |
|---|---|---|---|
| Behavioral | Use Case | `behavior/use-case.puml` | Rangga Fadhilah Akbar |
| Behavioral | Activity | `behavior/activity.puml` | Andy Zaky Zein |
| Behavioral | Sequence | `behavior/sequence.puml` | Andy Zaky Zein |
| Behavioral | State Machine | `behavior/state-machine.puml` | Rangga Fadhilah Akbar |
| Behavioral | Communication | `behavior/communication.puml` | Sheillo Agra Putratama |
| Structural | Class | `structural/class.puml` | Muhammad Choirul Rizal |
| Structural | ERD | `structural/erd.puml` | Muhammad Choirul Rizal |
| Structural | Component | `structural/component.puml` | Sheillo Agra Putratama |
| Structural | Deployment | `structural/deployment.puml` | Sheillo Agra Putratama |
| Structural | Package | `structural/package.puml` | Rangga Fadhilah Akbar |

## Catatan
- Nama diagram dan PJ tercantum pada `title` di setiap file.
- Semua file sudah divalidasi dengan `plantuml -checkonly` dan berhasil dirender ke PNG.
