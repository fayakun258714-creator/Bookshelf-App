document.addEventListener("DOMContentLoaded", function () {
  const STORAGE_KEY = "BOOKSHELF_APPS";
  let books = [];
  let editBookId = null; // dipakai untuk fitur edit

  // local storage

  // Simpan data buku ke localStorage
  function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  }

  // Ambil data buku dari localStorage saat halaman dibuka
  function loadData() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      books = JSON.parse(stored);
    }
  }

  /* =========================================================
     RENDER BUKU (menampilkan ke rak)
     ========================================================= */

  function renderBooks(filteredBooks = null) {
    const incompleteBookList = document.querySelector("#incompleteBookList");
    const completeBookList = document.querySelector("#completeBookList");

    // kosongkan rak sebelum render ulang
    incompleteBookList.innerHTML = "";
    completeBookList.innerHTML = "";

    const data = filteredBooks || books;

    data.forEach((book) => {
      // container buku
      const bookItem = document.createElement("div");
      bookItem.setAttribute("data-testid", "bookItem");
      bookItem.dataset.id = book.id;

      // judul
      const title = document.createElement("h3");
      title.setAttribute("data-testid", "bookItemTitle");
      title.innerText = book.title;

      // penulis
      const author = document.createElement("p");
      author.setAttribute("data-testid", "bookItemAuthor");
      author.innerText = `Penulis: ${book.author}`;

      // tahun
      const year = document.createElement("p");
      year.setAttribute("data-testid", "bookItemYear");
      year.innerText = `Tahun: ${book.year}`;

      // tombol pindah rak
      const toggleBtn = document.createElement("button");
      toggleBtn.setAttribute("data-testid", "bookItemIsCompleteButton");
      toggleBtn.innerText = book.isComplete
        ? "Belum selesai dibaca"
        : "Selesai dibaca";

      // tombol hapus
      const deleteBtn = document.createElement("button");
      deleteBtn.setAttribute("data-testid", "bookItemDeleteButton");
      deleteBtn.innerText = "Hapus Buku";

      // tombol edit
      const editBtn = document.createElement("button");
      editBtn.setAttribute("data-testid", "bookItemEditButton");
      editBtn.innerText = "Edit Buku";

      // gabungkan
      bookItem.append(title, author, year, toggleBtn, deleteBtn, editBtn);

      // masukkan ke rak sesuai status
      if (book.isComplete) {
        completeBookList.appendChild(bookItem);
      } else {
        incompleteBookList.appendChild(bookItem);
      }
    });
  }

  /* =========================================================
     TAMBAH & EDIT BUKU (FORM SUBMIT)
     ========================================================= */

  const bookForm = document.querySelector("#bookForm");

  bookForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const title = document.querySelector("#bookFormTitle").value;
    const author = document.querySelector("#bookFormAuthor").value;
    const year = parseInt(document.querySelector("#bookFormYear").value);
    const isComplete = document.querySelector("#bookFormIsComplete").checked;

    // MODE EDIT
    if (editBookId !== null) {
      const book = books.find((b) => b.id === editBookId);
      book.title = title;
      book.author = author;
      book.year = year;
      book.isComplete = isComplete;

      editBookId = null;
    }
    // MODE TAMBAH
    else {
      const newBook = {
        id: new Date().getTime(),
        title,
        author,
        year,
        isComplete,
      };
      books.push(newBook);
    }

    saveData();
    renderBooks();
    bookForm.reset();
  });

  /* =========================================================
     EVENT DELEGATION (SEMUA TOMBOL AKSI BUKU)
     ========================================================= */

  document.body.addEventListener("click", function (e) {
    const bookItem = e.target.closest('[data-testid="bookItem"]');
    if (!bookItem) return;

    const id = Number(bookItem.dataset.id);
    const book = books.find((b) => b.id === id);

    // PINDAH RAK
    if (e.target.matches('[data-testid="bookItemIsCompleteButton"]')) {
      book.isComplete = !book.isComplete;
      saveData();
      renderBooks();
    }

    // HAPUS BUKU
    if (e.target.matches('[data-testid="bookItemDeleteButton"]')) {
      books = books.filter((b) => b.id !== id);
      saveData();
      renderBooks();
    }

    // EDIT BUKU (isi form dengan data lama)
    if (e.target.matches('[data-testid="bookItemEditButton"]')) {
      document.querySelector("#bookFormTitle").value = book.title;
      document.querySelector("#bookFormAuthor").value = book.author;
      document.querySelector("#bookFormYear").value = book.year;
      document.querySelector("#bookFormIsComplete").checked = book.isComplete;

      editBookId = id;

      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });

  /* =========================================================
     SEARCH / FILTER BUKU
     ========================================================= */

  const searchForm = document.querySelector("#searchBook");

  searchForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const keyword = document
      .querySelector("#searchBookTitle")
      .value.toLowerCase();

    const filtered = books.filter((book) =>
      book.title.toLowerCase().includes(keyword),
    );

    // hanya memfilter tampilan (tidak menghapus data asli)
    renderBooks(filtered);
  });

  /* =========================================================
     INIT APP
     ========================================================= */

  loadData(); // ambil data dari localStorage
  renderBooks(); // tampilkan saat pertama kali dibuka
});
