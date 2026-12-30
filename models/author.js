const mongoose = require('mongoose');
const bookModel = require('./book');

const authorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
});

authorSchema.pre(
  'deleteOne',
  { document: true, query: false },
  async function () {
    const books = await bookModel.find({ author: this.id });
    if (books.length > 0)
      throw new Error('This author has books, thus cannot be deleted');
  },
);

module.exports = mongoose.model('Author', authorSchema);
