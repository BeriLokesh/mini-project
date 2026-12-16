from flask import Flask, jsonify, render_template, request

from database import get_post, get_posts, init_db, create_post, update_post, delete_post

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/create")
def create_page():
    return render_template("create.html")


@app.route("/posts/<int:post_id>")
def details_page(post_id):
    return render_template("details.html")


@app.route("/posts/<int:post_id>/edit")
def edit_page(post_id):
    return render_template("edit.html")


def validate_post(data):
    if not isinstance(data, dict):
        return None, "Please send post details as JSON."
    fields = ("title", "author", "category", "content")
    if any(not isinstance(data.get(field), str) for field in fields):
        return None, "Title, author, category, and content must be text."
    cleaned = {field: data[field].strip() for field in fields}
    if any(not value for value in cleaned.values()):
        return None, "Title, author, category, and content are required."
    return cleaned, None


@app.route("/api/posts", methods=["GET", "POST"])
def posts_api():
    if request.method == "GET":
        return jsonify(get_posts())

    post_data, error = validate_post(request.get_json(silent=True))
    if error:
        return jsonify({"error": error}), 400
    post_id = create_post(post_data)
    return jsonify(get_post(post_id)), 201


@app.route("/api/posts/<int:post_id>", methods=["GET", "PUT", "DELETE"])
def post_api(post_id):
    post = get_post(post_id)
    if post is None:
        return jsonify({"error": "Post not found."}), 404

    if request.method == "GET":
        return jsonify(post)
    if request.method == "PUT":
        post_data, error = validate_post(request.get_json(silent=True))
        if error:
            return jsonify({"error": error}), 400
        update_post(post_id, post_data)
        return jsonify(get_post(post_id))

    delete_post(post_id)
    return jsonify({"message": "Post deleted."})


@app.errorhandler(404)
def not_found(error):
    if request.path.startswith("/api/"):
        return jsonify({"error": "The requested resource was not found."}), 404
    return "Page not found", 404


@app.errorhandler(500)
def server_error(error):
    if request.path.startswith("/api/"):
        return jsonify({"error": "Something went wrong on the server."}), 500
    return "Something went wrong on the server.", 500


init_db()

if __name__ == "__main__":
    app.run(debug=True)
