# Simple Blog Application

MyBlog is a small full-stack blog application for writing and managing posts. It uses a Flask server, a SQLite database, and a responsive frontend made with HTML, CSS, and vanilla JavaScript.

## Objectives

- Build a complete create, read, update, and delete (CRUD) blog application.
- Connect a simple frontend to a Flask JSON API.
- Store posts persistently in SQLite.
- Keep the project easy for a student to read and extend.

## Technologies

- HTML5, CSS3, vanilla JavaScript
- Python 3 and Flask
- SQLite with Python's built-in `sqlite3` module

## Features

- Browse posts on the home page and open a full post.
- Create, edit, and delete posts.
- Choose a category and include an author name.
- Required fields are validated in the browser and API.
- Responsive layout for phone and desktop screens.
- SQLite database is created automatically on startup.

## Project structure

```text
BlogApplication/
├── app.py
├── database.py
├── blog.db                 # Created automatically when the app starts
├── requirements.txt
├── README.md
├── templates/
│   ├── index.html
│   ├── create.html
│   ├── details.html
│   └── edit.html
└── static/
    ├── css/style.css
    └── js/script.js
```

## Database

The `posts` table contains `id` (primary key), `title`, `author`, `category`, `content`, and `created_at`. Posts remain in `blog.db` when the application is restarted. The database file is created beside `app.py` the first time the app starts.

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/posts` | Return all posts, newest first |
| GET | `/api/posts/<id>` | Return one post |
| POST | `/api/posts` | Create a post with JSON fields `title`, `author`, `category`, `content` |
| PUT | `/api/posts/<id>` | Update those fields on a post |
| DELETE | `/api/posts/<id>` | Delete a post |

The API returns JSON. Invalid or missing post IDs return `404`; invalid request data returns `400`; a successful create returns `201`.

## Requirements and setup

You need Python 3.9 or newer and `pip`. SQLite is included with standard Python installations.

1. Open a terminal in the project folder.
2. (Recommended) Create and activate a virtual environment:

   **Windows PowerShell**

   ```powershell
   py -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```

   **macOS or Linux**

   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   ```

3. Install the dependency:

   ```bash
   pip install -r requirements.txt
   ```

4. Start the server:

   ```bash
   python app.py
   ```

   On Windows, `py app.py` also works.

5. Open <http://127.0.0.1:5000> in a browser.

The server creates `blog.db` automatically. Stop it with `Ctrl+C`.

If PowerShell says that `py` is not recognized, Python's Launcher is not installed or is not on your PATH. If you have [uv](https://docs.astral.sh/uv/) installed, you can create the environment and run the app with:

```powershell
uv venv .venv
uv pip install --python .venv\Scripts\python.exe -r requirements.txt
.\.venv\Scripts\python.exe app.py
```

## Future enhancements

- Add user accounts and sign-in.
- Add search, pagination, and post image uploads.
- Add moderation and richer category management.
