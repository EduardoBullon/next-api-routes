'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'

interface Author {
  id: string
  name: string
  email: string
  bio?: string
  nationality?: string
  birthYear?: number
}

interface Book {
  id: string
  title: string
  description?: string
  isbn?: string
  publishedYear?: number
  genre?: string
  pages?: number
}

interface Stats {
  authorId: string
  authorName: string
  totalBooks: number
  firstBook: {
    title: string
    year: number | null
  } | null
  latestBook: {
    title: string
    year: number | null
  } | null
  averagePages: number
  genres: string[]
  longestBook: {
    title: string
    pages: number | null
  } | null
  shortestBook: {
    title: string
    pages: number | null
  } | null
}

export default function AuthorDetailPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const [author, setAuthor] = useState<Author | null>(null)
  const [books, setBooks] = useState<Book[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [editMode, setEditMode] = useState(false)
  const [showBookForm, setShowBookForm] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    bio: '',
    nationality: '',
    birthYear: '',
  })

  const [bookFormData, setBookFormData] = useState({
    title: '',
    description: '',
    isbn: '',
    publishedYear: '',
    genre: '',
    pages: '',
  })

  useEffect(() => {
    if (id) {
      fetchAuthorData()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const fetchAuthorData = async () => {
    try {
      setLoading(true)

      // Cargar información del autor
      const authorResponse = await fetch(`/api/authors/${id}`)
      if (!authorResponse.ok) {
        router.push('/')
        return
      }
      const authorData = await authorResponse.json()
      setAuthor(authorData)
      setBooks(authorData.books || [])

      setFormData({
        name: authorData.name,
        email: authorData.email,
        bio: authorData.bio || '',
        nationality: authorData.nationality || '',
        birthYear: authorData.birthYear?.toString() || '',
      })

      // Cargar estadísticas
      const statsResponse = await fetch(`/api/authors/${id}/stats`)
      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setStats(statsData)
      }
    } catch (error) {
      console.error('Error al cargar datos del autor:', error)
      router.push('/')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateAuthor = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const response = await fetch(`/api/authors/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          birthYear: formData.birthYear ? parseInt(formData.birthYear) : null,
        }),
      })

      if (response.ok) {
        await fetchAuthorData()
        setEditMode(false)
        alert('Autor actualizado correctamente')
      } else {
        const error = await response.json()
        alert(error.error || 'Error al actualizar autor')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al actualizar autor')
    }
  }

  const handleCreateBook = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const response = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...bookFormData,
          publishedYear: bookFormData.publishedYear
            ? parseInt(bookFormData.publishedYear)
            : null,
          pages: bookFormData.pages ? parseInt(bookFormData.pages) : null,
          authorId: id,
        }),
      })

      if (response.ok) {
        await fetchAuthorData()
        setShowBookForm(false)
        setBookFormData({
          title: '',
          description: '',
          isbn: '',
          publishedYear: '',
          genre: '',
          pages: '',
        })
        alert('Libro agregado correctamente')
      } else {
        const error = await response.json()
        alert(error.error || 'Error al crear libro')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al crear libro')
    }
  }

  const handleDeleteBook = async (bookId: string) => {
    if (!confirm('¿Estás seguro de eliminar este libro?')) return

    try {
      const response = await fetch(`/api/books/${bookId}`, {
        method: 'DELETE',
      })
      if (response.ok) {
        await fetchAuthorData()
        alert('Libro eliminado correctamente')
      } else {
        const error = await response.json()
        alert(error.error || 'Error al eliminar libro')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al eliminar libro')
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-xl">Cargando...</div>
      </div>
    )
  }

  if (!author) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-xl text-red-600">Autor no encontrado</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900">
            Detalle del Autor
          </h1>
          <Link
            href="/"
            className="bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition font-medium"
          >
            ← Volver al Inicio
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Columna Izquierda - Información del Autor */}
          <div className="lg:col-span-1 space-y-6">
            {/* Card de Información */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold text-gray-900">
                  {author.name}
                </h2>
                <button
                  onClick={() => setEditMode(!editMode)}
                  className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition text-sm font-medium"
                >
                  {editMode ? 'Cancelar' : 'Editar'}
                </button>
              </div>

              {editMode ? (
                <form onSubmit={handleUpdateAuthor} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-2">
                      Nombre *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-2">
                      Nacionalidad
                    </label>
                    <input
                      type="text"
                      value={formData.nationality}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          nationality: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-2">
                      Año de Nacimiento
                    </label>
                    <input
                      type="number"
                      value={formData.birthYear}
                      onChange={(e) =>
                        setFormData({ ...formData, birthYear: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-2">
                      Biografía
                    </label>
                    <textarea
                      rows={4}
                      value={formData.bio}
                      onChange={(e) =>
                        setFormData({ ...formData, bio: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-medium"
                  >
                    Guardar Cambios
                  </button>
                </form>
              ) : (
                <div className="space-y-3">
                  <div>
                    <span className="text-sm font-medium text-gray-700">
                      Email:
                    </span>
                    <p className="text-gray-900 font-semibold">{author.email}</p>
                  </div>
                  {author.nationality && (
                    <div>
                      <span className="text-sm font-medium text-gray-700">
                        Nacionalidad:
                      </span>
                      <p className="text-gray-900 font-semibold">{author.nationality}</p>
                    </div>
                  )}
                  {author.birthYear && (
                    <div>
                      <span className="text-sm font-medium text-gray-700">
                        Año de Nacimiento:
                      </span>
                      <p className="text-gray-900 font-semibold">{author.birthYear}</p>
                    </div>
                  )}
                  {author.bio && (
                    <div>
                      <span className="text-sm font-medium text-gray-700">
                        Biografía:
                      </span>
                      <p className="text-gray-800 mt-1 font-medium">{author.bio}</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Estadísticas */}
            {stats && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">
                  Estadísticas
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-800 font-medium">Total de Libros:</span>
                    <span className="font-bold text-blue-600">
                      {stats.totalBooks}
                    </span>
                  </div>
                  {stats.averagePages > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-800 font-medium">Promedio Páginas:</span>
                      <span className="font-bold text-gray-900">{stats.averagePages}</span>
                    </div>
                  )}
                  {stats.genres.length > 0 && (
                    <div>
                      <span className="text-gray-800 font-medium">Géneros:</span>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {stats.genres.map((genre) => (
                          <span
                            key={genre}
                            className="bg-blue-100 text-blue-900 px-3 py-1 rounded-full text-sm font-semibold"
                          >
                            {genre}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {stats.firstBook && (
                    <div className="pt-3 border-t">
                      <span className="text-sm font-medium text-gray-700">
                        Primer Libro:
                      </span>
                      <p className="font-bold text-gray-900">
                        {stats.firstBook.title}
                        {stats.firstBook.year && ` (${stats.firstBook.year})`}
                      </p>
                    </div>
                  )}
                  {stats.latestBook && (
                    <div>
                      <span className="text-sm font-medium text-gray-700">
                        Último Libro:
                      </span>
                      <p className="font-bold text-gray-900">
                        {stats.latestBook.title}
                        {stats.latestBook.year && ` (${stats.latestBook.year})`}
                      </p>
                    </div>
                  )}
                  {stats.longestBook && (
                    <div>
                      <span className="text-sm font-medium text-gray-700">
                        Libro Más Largo:
                      </span>
                      <p className="font-bold text-gray-900">
                        {stats.longestBook.title} ({stats.longestBook.pages}{' '}
                        págs.)
                      </p>
                    </div>
                  )}
                  {stats.shortestBook && (
                    <div>
                      <span className="text-sm font-medium text-gray-700">
                        Libro Más Corto:
                      </span>
                      <p className="font-bold text-gray-900">
                        {stats.shortestBook.title} ({stats.shortestBook.pages}{' '}
                        págs.)
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Columna Derecha - Libros */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-lg">
              <div className="p-6 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-2xl font-bold">Libros del Autor</h2>
                <button
                  onClick={() => setShowBookForm(!showBookForm)}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition font-medium"
                >
                  {showBookForm ? 'Cancelar' : '+ Agregar Libro'}
                </button>
              </div>

              {/* Formulario Agregar Libro */}
              {showBookForm && (
                <div className="p-6 border-b border-gray-200 bg-gray-50">
                  <h3 className="text-lg font-bold mb-4 text-gray-900">Agregar Nuevo Libro</h3>
                  <form onSubmit={handleCreateBook} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-2">
                          Título *
                        </label>
                        <input
                          type="text"
                          required
                          value={bookFormData.title}
                          onChange={(e) =>
                            setBookFormData({
                              ...bookFormData,
                              title: e.target.value,
                            })
                          }
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-2">
                          ISBN
                        </label>
                        <input
                          type="text"
                          value={bookFormData.isbn}
                          onChange={(e) =>
                            setBookFormData({
                              ...bookFormData,
                              isbn: e.target.value,
                            })
                          }
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-2">
                          Año
                        </label>
                        <input
                          type="number"
                          value={bookFormData.publishedYear}
                          onChange={(e) =>
                            setBookFormData({
                              ...bookFormData,
                              publishedYear: e.target.value,
                            })
                          }
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-2">
                          Género
                        </label>
                        <input
                          type="text"
                          value={bookFormData.genre}
                          onChange={(e) =>
                            setBookFormData({
                              ...bookFormData,
                              genre: e.target.value,
                            })
                          }
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-900 mb-2">
                          Páginas
                        </label>
                        <input
                          type="number"
                          value={bookFormData.pages}
                          onChange={(e) =>
                            setBookFormData({
                              ...bookFormData,
                              pages: e.target.value,
                            })
                          }
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-900 mb-2">
                        Descripción
                      </label>
                      <textarea
                        rows={3}
                        value={bookFormData.description}
                        onChange={(e) =>
                          setBookFormData({
                            ...bookFormData,
                            description: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                      />
                    </div>

                    <button
                      type="submit"
                      className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition font-medium"
                    >
                      Crear Libro
                    </button>
                  </form>
                </div>
              )}

              {/* Lista de Libros */}
              <div className="divide-y divide-gray-200">
                {books.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">
                    Este autor aún no tiene libros publicados
                  </div>
                ) : (
                  books.map((book) => (
                    <div
                      key={book.id}
                      className="p-6 hover:bg-gray-50 transition"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 mb-2">
                            {book.title}
                          </h3>
                          {book.description && (
                            <p className="text-sm text-gray-800 mb-2 font-medium">
                              {book.description}
                            </p>
                          )}
                          <div className="flex flex-wrap gap-3 text-sm text-gray-700">
                            {book.genre && (
                              <span className="bg-blue-100 text-blue-900 px-2 py-1 rounded font-semibold">
                                {book.genre}
                              </span>
                            )}
                            {book.publishedYear && (
                              <span className="font-semibold">📅 {book.publishedYear}</span>
                            )}
                            {book.pages && <span className="font-semibold">📄 {book.pages} págs.</span>}
                            {book.isbn && <span className="font-semibold">ISBN: {book.isbn}</span>}
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteBook(book.id)}
                          className="ml-4 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition text-sm font-medium"
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
