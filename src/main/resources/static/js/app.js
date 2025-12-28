// URL of backend 
const API_URL = "http://localhost:8080/api/books";

// Function to fetch all books
async function fetchBooks() {
    try {
        const response = await fetch(API_URL);
        const books = await response.json(); // backend returns JSON
        displayBooks(books);
    } catch (error) {
        console.error("Error fetching books:", error);
    }
}

// Function to display books in the table
function displayBooks(books) {
    const tbody = document.getElementById("bookList");
    tbody.innerHTML = ""; // clear previous content

    books.forEach(book => {
        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>${book.title}</td>
            <td>${book.author}</td>
            <td>₹${book.price}</td>
            <td>
                <button class="edit-btn" onclick="editBook(${book.id})">Edit</button>
                <button class="delete-btn" onclick="deleteBook(${book.id})">Remove</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Function to delete book
async function deleteBook(id) {
    const confirmDelete = confirm("Are you sure you want to remove this book?");
    if (!confirmDelete) return; // user cancelled

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (response.ok) {
            alert("Book removed successfully!");
            fetchBooks(); // refresh the table
        } else {
            alert("Failed to delete the book.");
        }
    } catch (error) {
        console.error("Error deleting book:", error);
    }
}

// Add book form submission
const addBookForm = document.getElementById("addBookForm");

if(addBookForm) {  // check if we are on add-book.html
    addBookForm.addEventListener("submit", async (e) => {
        e.preventDefault(); // prevent page reload

        const title = document.getElementById("title").value;
        const author = document.getElementById("author").value;
        const price = parseFloat(document.getElementById("price").value);

        const bookData = { title, author, price };

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(bookData)
            });

            if(response.ok) {
                alert("Book added successfully!"); 
                addBookForm.reset(); // clear the form
            } else {
                alert("Failed to add book.");
            }
        } catch (error) {
            console.error("Error adding book:", error);
        }
    });
}

let editBookId = null; // keep track of which book is being edited

// Function called when Edit button clicked
function editBook(id) {
    editBookId = id;
    // Fetch book details by ID
    fetch(`${API_URL}/${id}`)
        .then(res => res.json())
        .then(book => {
            // Redirect to add-book.html and prefill
            window.location.href = `add-book.html?id=${book.id}`;
        })
        .catch(err => console.error("Error fetching book:", err));
}

// Prefill Add Book form if editing
document.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    if (id) {
        editBookId = id;
        fetch(`${API_URL}/${id}`)
            .then(res => res.json())
            .then(book => {
                document.getElementById("title").value = book.title;
                document.getElementById("author").value = book.author;
                document.getElementById("price").value = book.price;
                document.querySelector("h2").innerText = "Edit Book"; // change heading
                document.querySelector(".submit-btn").innerText = "Update Book"; // change button
            })
            .catch(err => console.error("Error fetching book for edit:", err));
    }
});

// Update book on form submission
if(addBookForm) {
    addBookForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const title = document.getElementById("title").value;
        const author = document.getElementById("author").value;
        const price = parseFloat(document.getElementById("price").value);

        const bookData = { title, author, price };

        if(editBookId) {
            // PUT request to update book
            try {
                const response = await fetch(`${API_URL}/${editBookId}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(bookData)
                });

                if(response.ok) {
                    alert("Book updated successfully!");
                    window.location.href = "manage-books.html"; // redirect to list
                } else {
                    alert("Failed to update book.");
                }
            } catch (error) {
                console.error("Error updating book:", error);
            }
        } else {
            // POST (Add) request is already handled above
        }
    });
}

// Call fetchBooks on page load
document.addEventListener("DOMContentLoaded", fetchBooks);
