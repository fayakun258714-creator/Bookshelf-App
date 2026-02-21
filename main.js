document.addEventListener("DOMContentLoaded", function () {
  const STORAGE_KEY = "BOOKSHELF_APPS";
  let books = [];
  let editBookId = null;

  /* ================= LOCAL STORAGE ================= */

  function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  }

  function loadData() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        books = JSON.parse(stored);
      } catch (e) {
        books = [];
      }
    }
  }

  /* ================= RENDER ================= */

  function renderBooks(filteredBooks) {
    const incompleteBookList = document.getElementById("incompleteBookList");
    const completeBookList = document.getElementById("completeBookList");
    const incompleteCount = document.getElementById("incompleteCount");
    const completeCount = document.getElementById("completeCount");

    incompleteBookList.innerHTML = "";
    completeBookList.innerHTML = "";

    const data = filteredBooks !== undefined ? filteredBooks : books;

    const incomplete = data.filter(function (b) {
      return !b.isComplete;
    });
    const complete = data.filter(function (b) {
      return b.isComplete;
    });

    incompleteCount.textContent = incomplete.length;
    completeCount.textContent = complete.length;

    if (incomplete.length === 0) {
      incompleteBookList.innerHTML =
        '<p class="empty-state">Belum ada buku di rak ini.</p>';
    } else {
      incomplete.forEach(function (book) {
        incompleteBookList.appendChild(createBookElement(book));
      });
    }

    if (complete.length === 0) {
      completeBookList.innerHTML =
        '<p class="empty-state">Belum ada buku di rak ini.</p>';
    } else {
      complete.forEach(function (book) {
        completeBookList.appendChild(createBookElement(book));
      });
    }
  }

  function createBookElement(book) {
    var bookItem = document.createElement("div");
    bookItem.setAttribute("data-bookid", book.id);
    bookItem.setAttribute("data-testid", "bookItem");
    bookItem.className =
      "book-card" + (book.isComplete ? " book-complete" : "");

    var title = document.createElement("h3");
    title.setAttribute("data-testid", "bookItemTitle");
    title.textContent = book.title;

    var author = document.createElement("p");
    author.setAttribute("data-testid", "bookItemAuthor");
    author.textContent = "Penulis: " + book.author;

    var year = document.createElement("p");
    year.setAttribute("data-testid", "bookItemYear");
    year.textContent = "Tahun: " + book.year;

    var actions = document.createElement("div");
    actions.className = "book-actions";

    var toggleBtn = document.createElement("button");
    toggleBtn.setAttribute("data-testid", "bookItemIsCompleteButton");
    toggleBtn.className = "btn-toggle";
    toggleBtn.textContent = book.isComplete
      ? "Belum selesai dibaca"
      : "Selesai dibaca";

    var deleteBtn = document.createElement("button");
    deleteBtn.setAttribute("data-testid", "bookItemDeleteButton");
    deleteBtn.className = "btn-delete";
    deleteBtn.textContent = "Hapus Buku";

    var editBtn = document.createElement("button");
    editBtn.setAttribute("data-testid", "bookItemEditButton");
    editBtn.className = "btn-edit";
    editBtn.textContent = "Edit Buku";

    actions.appendChild(toggleBtn);
    actions.appendChild(deleteBtn);
    actions.appendChild(editBtn);

    bookItem.appendChild(title);
    bookItem.appendChild(author);
    bookItem.appendChild(year);
    bookItem.appendChild(actions);

    return bookItem;
  }

  /* ================= TAMBAH / EDIT ================= */

  var bookForm = document.getElementById("bookForm");
  var submitBtnText = document.getElementById("submitBtnText");
  var cancelEditBtn = document.getElementById("cancelEdit");
  var formTitle = document.getElementById("formTitle");

  bookForm.addEventListener("submit", function (e) {
    e.preventDefault();

    var title = document.getElementById("bookFormTitle").value.trim();
    var author = document.getElementById("bookFormAuthor").value.trim();
    var year = parseInt(document.getElementById("bookFormYear").value);
    var isComplete = document.getElementById("bookFormIsComplete").checked;

    if (!title || !author || isNaN(year)) return;

    if (editBookId !== null) {
      for (var i = 0; i < books.length; i++) {
        if (books[i].id === editBookId) {
          books[i].title = title;
          books[i].author = author;
          books[i].year = year;
          books[i].isComplete = isComplete;
          break;
        }
      }
      exitEditMode();
    } else {
      books.push({
        id: new Date().getTime(),
        title: title,
        author: author,
        year: year,
        isComplete: isComplete,
      });
    }

    saveData();
    renderBooks();
    bookForm.reset();
  });

  cancelEditBtn.addEventListener("click", function () {
    exitEditMode();
    bookForm.reset();
  });

  function enterEditMode(book) {
    editBookId = book.id;
    document.getElementById("bookFormTitle").value = book.title;
    document.getElementById("bookFormAuthor").value = book.author;
    document.getElementById("bookFormYear").value = book.year;
    document.getElementById("bookFormIsComplete").checked = book.isComplete;
    formTitle.textContent = "Edit Buku";
    submitBtnText.textContent = "Simpan Perubahan";
    cancelEditBtn.style.display = "inline-block";
    bookForm.scrollIntoView({ behavior: "smooth" });
  }

  function exitEditMode() {
    editBookId = null;
    formTitle.textContent = "Tambah Buku Baru";
    submitBtnText.textContent = "Masukkan Buku ke rak";
    cancelEditBtn.style.display = "none";
  }

  /* ================= EVENT DELEGATION ================= */

  document.body.addEventListener("click", function (e) {
    var bookItem = e.target.closest('[data-testid="bookItem"]');
    if (!bookItem) return;

    var id = Number(bookItem.getAttribute("data-bookid"));
    var book = null;
    for (var i = 0; i < books.length; i++) {
      if (books[i].id === id) {
        book = books[i];
        break;
      }
    }
    if (!book) return;

    var testid = e.target.getAttribute("data-testid");

    if (testid === "bookItemIsCompleteButton") {
      book.isComplete = !book.isComplete;
      saveData();
      renderBooks();
    }

    if (testid === "bookItemDeleteButton") {
      if (confirm('Hapus buku "' + book.title + '"?')) {
        books = books.filter(function (b) {
          return b.id !== id;
        });
        saveData();
        renderBooks();
      }
    }

    if (testid === "bookItemEditButton") {
      enterEditMode(book);
    }
  });

  /* ================= SEARCH ================= */

  var searchForm = document.getElementById("searchBook");

  searchForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var keyword = document
      .getElementById("searchBookTitle")
      .value.toLowerCase()
      .trim();
    if (keyword === "") {
      renderBooks();
      return;
    }
    var filtered = books.filter(function (b) {
      return b.title.toLowerCase().indexOf(keyword) !== -1;
    });
    renderBooks(filtered);
  });

  document
    .getElementById("searchBookTitle")
    .addEventListener("input", function () {
      if (this.value === "") renderBooks();
    });

  /* ================= INIT ================= */

  loadData();
  renderBooks();
});
