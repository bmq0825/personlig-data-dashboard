# Personal Data Dashboard

A lightweight vanilla JavaScript dashboard for tracking a personal reading list. The app demonstrates the key requirements from the "Javascript Advanced Oppgave 2" brief: localStorage persistence, data manipulation with `map`, `filter`, `sort`, and `reduce`, and a clean UI for inspecting, editing, and analysing personal data.

## Features

- Stores books in `localStorage` under the key `reading-dashboard-books`.
- Add, edit, or delete entries without leaving the page.
- Filter by genre or status, search by any text field, and sort by title, author, pages, or status.
- Statistics cards summarise totals (finished books, in-progress reads, sum of pages, etc.).
- Sample data seeding button makes it easy to reset the dataset for demos.
- Responsive layout built with semantic HTML and modern CSS (no frameworks required).

## Getting started

1. Open `index.html` in any modern browser. No build step is necessary.
2. Use the form on the left to register a book. Submitting without an ID saves a new entry; selecting **Edit** on a row loads the book into the form for inline updates.
3. Refine the dataset using the filters and sorting controls. The table updates in real time.
4. Optional: click **Reset to sample data** to reseed the demo dataset.

## Implementation notes

- `localStorage` persistence is handled in `app.js` via helper functions (`loadBooks`, `saveBooks`, `seedBooks`).
- Array helpers fulfil the assignment requirements: `map` populates select options, `filter` narrows visible rows, `sort` orders results, and `reduce` calculates aggregate stats.
- Destructuring is used when extracting book fields for rendering and editing, keeping the code concise and readable.
- The UI intentionally separates responsibilities: the form manages CRUD actions while the table + filters handle discovery and analysis.

## Suggested extensions

- Add advanced analytics such as average pages per genre or weekly reading streaks.
- Export/import data as JSON for backup purposes.
- Validate duplicate titles or track reading start/end dates for more nuanced stats.
