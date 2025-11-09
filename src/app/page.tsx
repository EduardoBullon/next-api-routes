'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Author {
  id: string
  name: string
  email: string
  bio?: string
  nationality?: string
  birthYear?: number
  _count?: {
    books: number
  }
}

interface Stats {
  totalAuthors: number
  totalBooks: number
}

export default function Home() {
  const [authors, setAuthors] = useState<Author[]>([])
  const [stats, setStats] = useState<Stats>({ totalAuthors: 0, totalBooks: 0 })
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingAuthor, setEditingAuthor] = useState<Author | null>(null)

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    bio: '',
    nationality: '',
    birthYear: '',
  })

  useEffect(() => {
    fetchAuthors()
  }, [])

  const fetchAuthors = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/authors')
      const data = await response.json()
      setAuthors(data)

      // Calcular estadísticas
      const totalBooks = data.reduce(
        (sum: number, author: Author) => sum + (author._count?.books || 0),
        0
      )
      setStats({
        totalAuthors: data.length,
        totalBooks,
      })
    } catch (error) {
      console.error('Error al cargar autores:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const url = editingAuthor
        ? `/api/authors/${editingAuthor.id}`
        : '/api/authors'
      const method = editingAuthor ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          birthYear: formData.birthYear ? parseInt(formData.birthYear) : null,
        }),
      })

      if (response.ok) {
        await fetchAuthors()
        resetForm()
      } else {
        const error = await response.json()
        alert(error.error || 'Error al guardar autor')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al guardar autor')
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este autor?')) return

    try {
      const response = await fetch(`/api/authors/${id}`, { method: 'DELETE' })
      if (response.ok) {
        await fetchAuthors()
      } else {
        const error = await response.json()
        alert(error.error || 'Error al eliminar autor')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al eliminar autor')
    }
  }

  const handleEdit = (author: Author) => {
    setEditingAuthor(author)
    setFormData({
      name: author.name,
      email: author.email,
      bio: author.bio || '',
      nationality: author.nationality || '',
      birthYear: author.birthYear?.toString() || '',
    })
    setShowForm(true)
  }

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      bio: '',
      nationality: '',
      birthYear: '',
    })
    setEditingAuthor(null)
    setShowForm(false)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-xl">Cargando...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Sistema de Biblioteca
          </h1>
          <p className="text-gray-600">
            Gestión de autores y libros
          </p>
        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">
              Total de Autores
            </h3>
            <p className="text-3xl font-bold text-blue-600">
              {stats.totalAuthors}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-sm font-medium text-gray-500 mb-2">
              Total de Libros
            </h3>
            <p className="text-3xl font-bold text-green-600">
              {stats.totalBooks}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <Link
              href="/books"
              className="block text-center bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-medium"
            >
              Ver Todos los Libros
            </Link>
          </div>
        </div>

        {/* Botón Crear Autor */}
        <div className="mb-6">
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition font-medium"
          >
            {showForm ? 'Cancelar' : '+ Crear Nuevo Autor'}
          </button>
        </div>

        {/* Formulario */}
        {showForm && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {editingAuthor ? 'Editar Autor' : 'Crear Nuevo Autor'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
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
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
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
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Nacionalidad
                  </label>
                  <input
                    type="text"
                    value={formData.nationality}
                    onChange={(e) =>
                      setFormData({ ...formData, nationality: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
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
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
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

              <div className="flex gap-4">
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition font-medium"
                >
                  {editingAuthor ? 'Actualizar' : 'Crear'} Autor
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="bg-gray-300 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-400 transition font-medium"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Lista de Autores */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900">Autores</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {authors.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No hay autores registrados
              </div>
            ) : (
              authors.map((author) => (
                <div
                  key={author.id}
                  className="p-6 hover:bg-gray-50 transition"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        {author.name}
                      </h3>
                      <p className="text-gray-800 mb-1 font-medium">{author.email}</p>
                      {author.nationality && (
                        <p className="text-sm text-gray-700 font-medium">
                          🌍 {author.nationality}
                          {author.birthYear && ` • Nacido en ${author.birthYear}`}
                        </p>
                      )}
                      {author.bio && (
                        <p className="text-sm text-gray-800 mt-2 font-medium">{author.bio}</p>
                      )}
                      <p className="text-sm text-blue-600 mt-2 font-bold">
                        📚 {author._count?.books || 0} libro(s)
                      </p>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Link
                        href={`/authors/${author.id}`}
                        className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition text-sm font-medium"
                      >
                        Ver Detalles
                      </Link>
                      <button
                        onClick={() => handleEdit(author)}
                        className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition text-sm font-medium"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(author.id)}
                        className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition text-sm font-medium"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

