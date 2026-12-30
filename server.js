// Only load the development environment if we are still on production (development)
if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
}

/***********************/
/* IMPORTS
/***********************/
const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const methodOverride = require('method-override');

const mongoose = require('mongoose');

const indexRouter = require('./routes/index');
const authorRouter = require('./routes/authors');
const bookRouter = require('./routes/books');

/***********************/
/* START THE APPLICATION
/***********************/
const app = express();

/***********************/
/* SET UP VIEWS
/***********************/
app.set('view engine', 'ejs');
app.set('views', __dirname + '/views');
app.set('layout', 'layouts/layout');
app.use(expressLayouts);
app.use(express.static('public'));

// Method override
app.use(methodOverride('_method'));

// Body parser
app.use(express.urlencoded({ limit: '10mb', extended: false }));

/***********************/
/* SET UP MODEL
/***********************/
mongoose.connect(process.env.DATABASE_URL);
const db = mongoose.connection;
db.on('error', error => console.error(error));
db.on('open', () => console.log('Connected to mongoose'));

/***********************/
/* SET UP ROUTES
/***********************/
app.use('/', indexRouter);
app.use('/authors', authorRouter);
app.use('/books', bookRouter);

/***********************/
/* LISTEN
/***********************/
app.listen(process.env.PORT || 3000);
