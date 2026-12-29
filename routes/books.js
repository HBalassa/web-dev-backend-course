const express = require('express');
const router = express.Router();
const Book = require('../models/book');
const Author = require('../models/author');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadPath = path.join('public', Book.coverImageBasePath);

const imageMimeTypes = ['image/jpeg', 'image/png', 'image/gif'];

const upload = multer({
  dest: uploadPath,
  fileFilter: (req, file, cb) => {
    cb(null, imageMimeTypes.includes(file.mimetype));
  },
});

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
router.post('/', upload.single('cover'), async (req, res) => {
  const fileName = req.file != null ? req.file.filename : null;
  const book = new Book({
    title: req.body.title,
    author: req.body.author,
    publishDate: new Date(req.body.publishDate),
    pageCount: req.body.pageCount,
    description: req.body.description,
    coverImageName: fileName,
  });

  book
    .save()
    .then(newBook => {
      res.redirect('/books');
    })
    .catch(async error => {
      try {
        const authors = await Author.find({});
        if (book.coverImageName != null) removeBookCover(book.coverImageName);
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

function removeBookCover(fileName) {
  fs.unlink(path.join(uploadPath, fileName), error => {
    if (error) console.error(error);
  });
}

module.exports = router;
