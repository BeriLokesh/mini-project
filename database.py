import sqlite3
from datetime import datetime
from pathlib import Path


DATABASE_PATH = Path(__file__).with_name("blog.db")


def connect_db():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def init_db():
    with connect_db() as connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS posts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                author TEXT NOT NULL,
                category TEXT NOT NULL,
                content TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)


def row_to_dict(row):
    return dict(row) if row else None


def get_posts():
    with connect_db() as connection:
        rows = connection.execute(
            "SELECT * FROM posts ORDER BY id DESC"
        ).fetchall()
    return [dict(row) for row in rows]


def get_post(post_id):
    with connect_db() as connection:
        row = connection.execute(
            "SELECT * FROM posts WHERE id = ?", (post_id,)
        ).fetchone()
    return row_to_dict(row)


def create_post(post):
    created_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    with connect_db() as connection:
        cursor = connection.execute(
            "INSERT INTO posts (title, author, category, content, created_at) VALUES (?, ?, ?, ?, ?)",
            (post["title"], post["author"], post["category"], post["content"], created_at),
        )
        return cursor.lastrowid


def update_post(post_id, post):
    with connect_db() as connection:
        connection.execute(
            "UPDATE posts SET title = ?, author = ?, category = ?, content = ? WHERE id = ?",
            (post["title"], post["author"], post["category"], post["content"], post_id),
        )


def delete_post(post_id):
    with connect_db() as connection:
        connection.execute("DELETE FROM posts WHERE id = ?", (post_id,))
