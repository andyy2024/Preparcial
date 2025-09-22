'use client';

import { useEffect, useState } from 'react';
import { Author } from '../model/Author.interface';

type EditableAuthor = Pick<Author, 'id' | 'name' | 'birthDate' | 'description' | 'image'>;

export const AuthorsGrid = () => {
  const [authors, setAuthors] = useState<EditableAuthor[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<EditableAuthor | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string>('');
  const [ok, setOk] = useState<string>('');

  useEffect(() => {
    getAuthors();
  }, []);

  const getAuthors = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('http://localhost:8080/api/authors');
      const data: Author[] = await response.json();
      const mapped: EditableAuthor[] = data.map(a => ({
        id: a.id,
        name: a.name,
        birthDate: a.birthDate,
        description: a.description,
        image: a.image,
      }));
      setAuthors(mapped);
    } catch {
      setError('No se pudieron cargar los autores');
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (a: EditableAuthor) => {
    setEditingId(a.id);
    setForm({ ...a });
    setOk('');
    setError('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(null);
    setOk('');
    setError('');
  };

  const onChange = (key: keyof EditableAuthor, value: string) => {
    if (!form) return;
    setForm({ ...form, [key]: value });
  };

  const save = async () => {
    if (!form) return;
    setSaving(true);
    setOk('');
    setError('');
    try {
      const res = await fetch(`http://localhost:8080/api/authors/${form.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          birthDate: form.birthDate,
          description: form.description,
          image: form.image,
        }),
      });
      if (!res.ok) throw new Error('Error al guardar');

      setAuthors(prev => prev.map(a => (a.id === form.id ? { ...a, ...form } : a)));
      setOk('Cambios guardados');
      setEditingId(null);
      setForm(null);
    } catch {
      setError('No se pudieron guardar los cambios');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: number) => {
    const confirm = window.confirm('¿Eliminar este autor? Esta acción no se puede deshacer.');
    if (!confirm) return;

    setDeletingId(id);
    setOk('');
    setError('');
    try {
      const res = await fetch(`http://localhost:8080/api/authors/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Error al eliminar');

      // Si estaba en edición, salir
      if (editingId === id) {
        setEditingId(null);
        setForm(null);
      }
      // Remover del estado
      setAuthors(prev => prev.filter(a => a.id !== id));
      setOk('Autor eliminado');
    } catch {
      setError('No se pudo eliminar el autor');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-yellow-100 via-pink-100 to-purple-100 p-6">
      <div className="mx-auto max-w-6xl">
        <h1 className="text-2xl font-semibold text-purple-700">Autores</h1>

        {loading && <p className="mt-4 text-purple-700">Cargando autores...</p>}

        {error && (
          <div className="mt-4 rounded-md bg-pink-200 text-pink-900 px-4 py-2">
            {error}
          </div>
        )}

        {ok && (
          <div className="mt-4 rounded-md bg-emerald-200 text-emerald-900 px-4 py-2">
            {ok}
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {authors.map(a => {
            const isEditing = editingId === a.id;
            const isDeleting = deletingId === a.id;
            return (
              <div
                key={a.id}
                className="rounded-xl border border-purple-200/60 bg-white/80 shadow-sm backdrop-blur-sm overflow-hidden"
              >
                {/* Imagen */}
                <div className="w-full h-44 bg-yellow-100">
                  <img
                    src={isEditing ? form?.image || '' : a.image}
                    alt={a.name}
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="p-4 space-y-3">
                  {/* Nombre */}
                  {isEditing ? (
                    <input
                      className="w-full rounded-lg border border-purple-300 bg-purple-50/60 px-3 py-2 text-purple-900 placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-300"
                      placeholder="Nombre"
                      value={form?.name ?? ''}
                      onChange={e => onChange('name', e.target.value)}
                    />
                  ) : (
                    <h2 className="text-lg font-medium text-purple-800">{a.name}</h2>
                  )}

                  {/* BirthDate */}
                  <div>
                    <label className="block text-sm text-purple-700 mb-1">Fecha de nacimiento</label>
                    {isEditing ? (
                      <input
                        type="date"
                        className="w-full rounded-lg border border-yellow-300 bg-yellow-50/70 px-3 py-2 text-purple-900 focus:outline-none focus:ring-2 focus:ring-yellow-300"
                        value={form?.birthDate ?? ''}
                        onChange={e => onChange('birthDate', e.target.value)}
                      />
                    ) : (
                      <p className="text-purple-700 bg-yellow-50/60 rounded px-2 py-1 inline-block">{a.birthDate}</p>
                    )}
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm text-purple-700 mb-1">Descripción</label>
                    {isEditing ? (
                      <textarea
                        rows={3}
                        className="w-full rounded-lg border border-pink-300 bg-pink-50/70 px-3 py-2 text-purple-900 placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-pink-300"
                        placeholder="Breve descripción"
                        value={form?.description ?? ''}
                        onChange={e => onChange('description', e.target.value)}
                      />
                    ) : (
                      <p className="text-purple-800 bg-pink-50/60 rounded px-3 py-2">{a.description}</p>
                    )}
                  </div>

                  {/* Image URL (solo edición) */}
                  {isEditing && (
                    <div>
                      <label className="block text-sm text-purple-700 mb-1">URL de imagen</label>
                      <input
                        type="url"
                        className="w-full rounded-lg border border-purple-300 bg-purple-50/60 px-3 py-2 text-purple-900 placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-purple-300"
                        placeholder="https://ejemplo.com/autor.jpg"
                        value={form?.image ?? ''}
                        onChange={e => onChange('image', e.target.value)}
                      />
                    </div>
                  )}

                  {/* Acciones */}
                  <div className="pt-2 flex gap-3">
                    {isEditing ? (
                      <>
                        <button
                          onClick={save}
                          disabled={saving}
                          className="rounded-lg bg-purple-500 text-white px-4 py-2 hover:bg-purple-600 transition disabled:opacity-60"
                        >
                          {saving ? 'Guardando...' : 'Guardar'}
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="rounded-lg bg-yellow-300 text-purple-900 px-4 py-2 hover:bg-yellow-400 transition"
                        >
                          Cancelar
                        </button>
                        <button
                          onClick={() => remove(a.id)}
                          disabled={isDeleting}
                          className="rounded-lg bg-rose-300 text-purple-900 px-4 py-2 hover:bg-rose-400 transition disabled:opacity-60 ml-auto"
                          title="Eliminar autor"
                        >
                          {isDeleting ? 'Eliminando...' : 'Eliminar'}
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => startEdit(a)}
                          className="rounded-lg bg-pink-300 text-purple-900 px-4 py-2 hover:bg-pink-400 transition"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => remove(a.id)}
                          disabled={isDeleting}
                          className="rounded-lg bg-rose-300 text-purple-900 px-4 py-2 hover:bg-rose-400 transition ml-auto disabled:opacity-60"
                          title="Eliminar autor"
                        >
                          {isDeleting ? 'Eliminando...' : 'Eliminar'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
