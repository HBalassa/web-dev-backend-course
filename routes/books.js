const express = require('express');
const router = express.Router();
const Book = require('../models/book');
const Author = require('../models/author');

const imageMimeTypes = ['image/jpeg', 'image/png', 'image/gif'];

// All books route
router.get('/', async (req, res) => {
  let query = Book.find();
  if (req.query.title != null && req.query.title != '') {
    query = query.regex('title', new RegExp(req.query.title, 'i'));
  }
  if (req.query.publishedBefore != null && req.query.publishedBefore != '') {
    query = query.lte('publishDate', req.query.publishedBefore);
  }
  if (req.query.publishedAfter != null && req.query.publishedAfter != '') {
    query = query.gte('publishDate', req.query.publishedAfter);
  }
  try {
    const books = await query.exec();
    res.render('books/index', { books: books, searchOptions: req.query });
  } catch {
    res.redirect('/');
  }
});

// New book route
router.get('/new', async (req, res) => {
  try {
    const authors = await Author.find({});
    const book = new Book();
    res.render('books/new', { book: book, authors: authors });
  } catch (error) {
    res.redirect('/books');
  }
});

// Add book route
router.post('/', async (req, res) => {
  const book = new Book({
    title: req.body.title,
    author: req.body.author,
    publishDate: new Date(req.body.publishDate),
    pageCount: req.body.pageCount,
    description: req.body.description,
  });

  saveCover(book, req.body.cover);

  book
    .save()
    .then(newBook => {
      res.redirect(`/books/${book.id}`);
    })
    .catch(async error => {
      try {
        const authors = await Author.find({});
        res.render('books/new', {
          book: book,
          authors: authors,
          errorMessage: 'Error Creating Book',
        });
      } catch {
        res.redirect('/books');
      }
    });
});

// Show one book
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate('author').exec();
    res.render('books/show', { book: book });
  } catch {}
});

// Edit one book
router.get('/:id/edit', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    const authors = await Author.find({});
    res.render('books/edit', { book: book, authors: authors });
  } catch {
    res.redirect('/books');
  }
});

// Update one book
router.put('/:id', async (req, res) => {
  let book;
  try {
    book = await Book.findById(req.params.id);
    book.title = req.body.title;
    book.author = req.body.author;
    book.publishDate = new Date(req.body.publishDate);
    book.pageCount = req.body.pageCount;
    book.description = req.body.description;
    if (req.body.cover != null && req.body.cover !== '')
      saveCover(book, req.body.cover);
    await book.save();
    res.redirect(`/books/${book.id}`);
  } catch {
    if (book != null) res.redirect(`/books/${book.id}`);
    else res.redirect('/');
  }
});

// Delete one book
router.delete('/:id', async (req, res) => {
  let book;
  try {
    book = await Book.findById(req.params.id);
    if (book == null) res.redirect('/');
    await book.deleteOne();
    res.redirect('/books');
  } catch {
    if (book == null) {
      res.redirect('/');
    } else {
      res.redirect(`/books/${book.id}`);
    }
  }
});

function saveCover(book, coverEncoded) {
  if (coverEncoded == null) return;

  const cover = JSON.parse(coverEncoded);

  if (cover != null && imageMimeTypes.includes(cover.type)) {
    book.coverImage = new Buffer.from(cover.data, 'base64');
    book.coverImageType = cover.type;
  }
}

module.exports = router;
