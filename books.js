// books.js - Firebase Firestore book management module for BookLand

import { db } from './firebase-config.js';
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy
} from 'https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js';

// Get all books with optional search
export async function getBooks(searchQuery = "") {
  try {
    const booksRef = collection(db, 'books');
    let q = query(booksRef, orderBy('createdAt', 'desc'));

    const querySnapshot = await getDocs(q);
    let books = [];

    querySnapshot.forEach((doc) => {
      books.push({ id: doc.id, ...doc.data() });
    });

    // Filter by search query if provided
    if (searchQuery) {
      const queryLower = searchQuery.toLowerCase();
      books = books.filter(book =>
        book.title.toLowerCase().includes(queryLower) ||
        book.author.toLowerCase().includes(queryLower)
      );
    }

    return books;
  } catch (error) {
    console.error('Error getting books:', error);
    throw new Error('Failed to load books');
  }
}

// Get book by ID
export async function getBookById(id) {
  try {
    const bookDoc = await getDoc(doc(db, 'books', id));
    if (bookDoc.exists()) {
      return { id: bookDoc.id, ...bookDoc.data() };
    } else {
      return null;
    }
  } catch (error) {
    console.error('Error getting book:', error);
    throw new Error('Failed to load book');
  }
}

// Add a new book
export async function addBook(bookData) {
  try {
    const newBook = {
      title: bookData.title,
      author: bookData.author,
      publication_year: parseInt(bookData.publication_year),
      isbn: bookData.isbn,
      createdAt: new Date().toISOString()
    };

    const docRef = await addDoc(collection(db, 'books'), newBook);
    return { id: docRef.id, ...newBook };
  } catch (error) {
    console.error('Error adding book:', error);
    throw new Error('Failed to add book');
  }
}

// Update a book
export async function updateBook(id, updatedData) {
  try {
    const bookRef = doc(db, 'books', id);
    const updatedBook = {
      title: updatedData.title,
      author: updatedData.author,
      publication_year: parseInt(updatedData.publication_year),
      isbn: updatedData.isbn,
      updatedAt: new Date().toISOString()
    };

    await updateDoc(bookRef, updatedBook);
    return { id, ...updatedBook };
  } catch (error) {
    console.error('Error updating book:', error);
    throw new Error('Failed to update book');
  }
}

// Delete a book
export async function deleteBook(id) {
  try {
    await deleteDoc(doc(db, 'books', id));
    return true;
  } catch (error) {
    console.error('Error deleting book:', error);
    throw new Error('Failed to delete book');
  }
}
