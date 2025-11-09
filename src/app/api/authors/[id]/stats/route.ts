import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Obtener estadísticas completas de un autor
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  try {
    // Obtener autor con todos sus libros
    const author = await prisma.author.findUnique({
      where: { id },
      include: {
        books: {
          orderBy: {
            publishedYear: 'asc',
          },
        },
      },
    })

    if (!author) {
      return NextResponse.json(
        { error: 'Autor no encontrado' },
        { status: 404 }
      )
    }

    // Si no tiene libros
    if (author.books.length === 0) {
      return NextResponse.json({
        authorId: author.id,
        authorName: author.name,
        totalBooks: 0,
        firstBook: null,
        latestBook: null,
        averagePages: 0,
        genres: [],
        longestBook: null,
        shortestBook: null,
      })
    }

    // Calcular estadísticas
    const totalBooks = author.books.length

    // Primer y último libro
    const sortedByYear = [...author.books].sort(
      (a, b) => (a.publishedYear || 0) - (b.publishedYear || 0)
    )
    const firstBook = sortedByYear[0]
    const latestBook = sortedByYear[sortedByYear.length - 1]

    // Promedio de páginas
    const booksWithPages = author.books.filter((book) => book.pages !== null)
    const averagePages =
      booksWithPages.length > 0
        ? Math.round(
            booksWithPages.reduce((sum, book) => sum + (book.pages || 0), 0) /
              booksWithPages.length
          )
        : 0

    // Géneros únicos
    const genres = [
      ...new Set(
        author.books.filter((book) => book.genre).map((book) => book.genre!)
      ),
    ]

    // Libro con más y menos páginas
    const booksWithValidPages = author.books.filter(
      (book) => book.pages !== null && book.pages > 0
    )
    let longestBook = null
    let shortestBook = null

    if (booksWithValidPages.length > 0) {
      longestBook = booksWithValidPages.reduce((max, book) =>
        (book.pages || 0) > (max.pages || 0) ? book : max
      )
      shortestBook = booksWithValidPages.reduce((min, book) =>
        (book.pages || Infinity) < (min.pages || Infinity) ? book : min
      )
    }

    return NextResponse.json({
      authorId: author.id,
      authorName: author.name,
      totalBooks,
      firstBook: firstBook
        ? {
            title: firstBook.title,
            year: firstBook.publishedYear,
          }
        : null,
      latestBook: latestBook
        ? {
            title: latestBook.title,
            year: latestBook.publishedYear,
          }
        : null,
      averagePages,
      genres,
      longestBook: longestBook
        ? {
            title: longestBook.title,
            pages: longestBook.pages,
          }
        : null,
      shortestBook: shortestBook
        ? {
            title: shortestBook.title,
            pages: shortestBook.pages,
          }
        : null,
    })
  } catch (error) {
    console.log(error)
    return NextResponse.json(
      { error: 'Error al obtener estadísticas del autor' },
      { status: 500 }
    )
  }
}
