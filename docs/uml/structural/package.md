# Package Diagram — Stalin Store

**PJ:** Rangga Fadhilah Akbar (20240140211)  
**Kategori:** Structural UML  
**Project:** Stalin Store — marketplace hardware komputer (Express 5 + EJS + PostgreSQL + AI Assistant)

> Diagram Mermaid di bawah dirender otomatis oleh GitHub, jadi bisa langsung dibaca tanpa install apa pun.

## Tujuan
Menggambarkan pengelompokan folder/package pada project dan dependensi antar package.

## Diagram

```mermaid
flowchart TB
    subgraph Routes["«package» routes"]
        R1[index.js]
        R2[chat.routes.js]
    end

    subgraph Controllers["«package» controllers"]
        C1[mainController.js]
        C2[authController.js]
        C3[chat.controller.js]
    end

    subgraph Models["«package» models"]
        M1[produkModel.js]
        M2[userModel.js]
    end

    subgraph Services["«package» services"]
        S1[gemini.service.js]
    end

    subgraph Middlewares["«package» middlewares"]
        MW1[auth.js]
        MW2[logger.js]
        MW3[validateChatInput.js]
    end

    subgraph Utils["«package» utils"]
        U1[validator.js]
        U2[formatter.js]
    end

    subgraph Config["«package» config"]
        CF1[appConfig.js]
        CF2[database.js]
        CF3[gemini.js]
    end

    subgraph Views["«package» views"]
        V1["views/*.ejs"]
    end

    Routes -.-> Controllers
    Controllers -.-> Models
    Controllers -.-> Services
    Controllers -.-> Utils
    Services -.-> Models
    Services -.-> Config
    Models -.-> Config
    Middlewares -.-> Config
    Views -.-> Controllers
```

## Penjelasan package

| Package | Isi | Tanggung jawab |
|---|---|---|
| `routes` | `index.js`, `chat.routes.js` | Mendefinisikan endpoint dan menghubungkan ke controller. |
| `controllers` | `mainController.js`, `authController.js`, `chat.controller.js` | Menangani request/response dan orkestrasi logika. |
| `models` | `produkModel.js`, `userModel.js` | Abstraksi data dan query database. |
| `services` | `gemini.service.js` | Logika AI, konteks katalog, dan fallback engine. |
| `middlewares` | `auth.js`, `logger.js`, `validateChatInput.js` | Autentikasi, logging, dan validasi request. |
| `utils` | `validator.js`, `formatter.js` | Validasi/sanitasi dan formatting. |
| `config` | `appConfig.js`, `database.js`, `gemini.js` | Konfigurasi aplikasi, database, dan Gemini. |
| `views` | `views/*.ejs` | Template tampilan (EJS). |

## Aturan dependensi
- `routes` bergantung pada `controllers`.
- `controllers` bergantung pada `models`, `services`, dan `utils`.
- `services` bergantung pada `models` dan `config`.
- `models` bergantung pada `config` (koneksi database).
- `middlewares` bergantung pada `config`.
- `views` menerima data dari `controllers` dan dirender oleh Express.
- Tidak ada dependensi melingkar (circular dependency) antar package.

## Catatan
- Struktur ini mengikuti pola **MVC + service layer**.
- `utils` dan `config` bersifat reusable dan tidak bergantung pada controller.
- Penamaan file menggunakan camelCase untuk modul dan kebab-case untuk file UML.
