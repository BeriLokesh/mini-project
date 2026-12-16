const page = document.body.dataset.page;
const messageBox = document.getElementById("message");
const postId = window.location.pathname.match(/\/posts\/(\d+)/)?.[1];

document.querySelectorAll("#year").forEach((item) => {
    item.textContent = new Date().getFullYear();
});

function showMessage(text, type = "error") {
    if (!messageBox) return;
    messageBox.textContent = text;
    messageBox.className = `message ${type}`;
    messageBox.hidden = false;
}

function formatDate(value) {
    const date = new Date(value.replace(" ", "T"));
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, {
        year: "numeric", month: "long", day: "numeric"
    });
}

async function request(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: { "Content-Type": "application/json", ...options.headers }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Something went wrong. Please try again.");
    return data;
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    }[character]));
}

async function loadPosts() {
    const list = document.getElementById("post-list");
    try {
        const posts = await request("/api/posts");
        if (!posts.length) {
            list.innerHTML = '<div class="empty-state"><div class="empty-icon">✎</div><h3>No stories just yet</h3><p>Be the first to share something with the community.</p><a class="button button-primary" href="/create">Create a post <span aria-hidden="true">→</span></a></div>';
            return;
        }
        list.innerHTML = posts.map((post, index) => `
            <article class="post-card card-${index % 3}">
                <div class="card-top"><span class="category-tag">${escapeHtml(post.category)}</span><span class="card-number">${String(index + 1).padStart(2, "0")}</span></div>
                <h3>${escapeHtml(post.title)}</h3>
                <p class="card-excerpt">${escapeHtml(post.content.length > 155 ? `${post.content.slice(0, 155).trim()}…` : post.content)}</p>
                <div class="card-bottom"><div class="byline"><span class="avatar">${escapeHtml(post.author.charAt(0).toUpperCase())}</span><div><strong>${escapeHtml(post.author)}</strong><small>${escapeHtml(formatDate(post.created_at))}</small></div></div><a class="read-link" href="/posts/${post.id}" aria-label="Read ${escapeHtml(post.title)}">Read more <span aria-hidden="true">↗</span></a></div>
            </article>`).join("");
    } catch (error) {
        showMessage(error.message);
    }
}

function postFormData(form) {
    return Object.fromEntries(new FormData(form).entries());
}

async function setupCreateForm() {
    const form = document.getElementById("post-form");
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;
        const button = form.querySelector("button[type='submit']");
        button.disabled = true;
        try {
            const post = await request("/api/posts", { method: "POST", body: JSON.stringify(postFormData(form)) });
            window.location.href = `/posts/${post.id}`;
        } catch (error) {
            showMessage(error.message);
            button.disabled = false;
        }
    });
}

function renderArticle(post) {
    document.title = `${post.title} | MyBlog`;
    document.getElementById("article").innerHTML = `
        <header class="article-header"><span class="category-tag">${escapeHtml(post.category)}</span><h1>${escapeHtml(post.title)}</h1><div class="article-byline"><span class="avatar">${escapeHtml(post.author.charAt(0).toUpperCase())}</span><div><strong>${escapeHtml(post.author)}</strong><small>Published ${escapeHtml(formatDate(post.created_at))}</small></div></div></header>
        <div class="article-content">${escapeHtml(post.content).split("\n").map((paragraph) => `<p>${paragraph || "&nbsp;"}</p>`).join("")}</div>
        <div class="article-actions"><a class="button button-light" href="/posts/${post.id}/edit">Edit post</a><button class="button button-danger" id="delete-post" type="button">Delete post</button></div>`;
    document.getElementById("delete-post").addEventListener("click", async () => {
        if (!window.confirm("Delete this post? This cannot be undone.")) return;
        try {
            await request(`/api/posts/${post.id}`, { method: "DELETE" });
            window.location.href = "/?deleted=1";
        } catch (error) {
            showMessage(error.message);
        }
    });
}

async function loadArticle() {
    try {
        const post = await request(`/api/posts/${postId}`);
        renderArticle(post);
        document.getElementById("edit-back").href = `/posts/${post.id}`;
        document.getElementById("cancel-edit").href = `/posts/${post.id}`;
    } catch (error) {
        showMessage(error.message);
    }
}

async function setupEditForm() {
    const form = document.getElementById("post-form");
    try {
        const post = await request(`/api/posts/${postId}`);
        for (const field of ["title", "author", "category", "content"]) {
            form.elements[field].value = post[field];
        }
        document.getElementById("edit-back").href = `/posts/${post.id}`;
        document.getElementById("cancel-edit").href = `/posts/${post.id}`;
    } catch (error) {
        showMessage(error.message);
        form.querySelector("button[type='submit']").disabled = true;
        return;
    }
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;
        const button = form.querySelector("button[type='submit']");
        button.disabled = true;
        try {
            await request(`/api/posts/${postId}`, { method: "PUT", body: JSON.stringify(postFormData(form)) });
            window.location.href = `/posts/${postId}`;
        } catch (error) {
            showMessage(error.message);
            button.disabled = false;
        }
    });
}

if (page === "home") loadPosts();
if (page === "create") setupCreateForm();
if (page === "details") loadArticle();
if (page === "edit") setupEditForm();
