'use client';

import React, { useState } from 'react';
import { Author } from '../../model/Author.interface';

export const AuthorForm: React.FC = () => {
  const [name, setName] = useState<string>('');
  const [birthDate, setBirthDate] = useState<string>(''); // formato ISO yyyy-mm-dd
  const [description, setDescription] = useState<string>('');
  const [image, setImage] = useState<string>('');

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      const payload = {
        name,
        birthDate,
        description,
        image,
      } as Pick<Author, 'name' | 'birthDate' | 'description' | 'image'>;

      await new Promise((r) => setTimeout(r, 800));

      await fetch('http://localhost:8080/api/authors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      setSuccessMsg('Autor creado correctamente');
      setName(''); setBirthDate(''); setDescription(''); setImage('');
    } catch (err) {
      setErrorMsg('Ocurrió un error al crear el autor');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-md">
      <h2 className="text-xl font-semibold">Author Form</h2>

      {/* Name */}
      <div className="flex flex-col gap-1">
        <label htmlFor="name">Nombre</label>
        <input
          id="name"
          type="text"
          placeholder="Gabriel García Márquez"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border rounded px-3 py-2"
        />
      </div>

      {/* Birth Date */}
      <div className="flex flex-col gap-1">
        <label htmlFor="birthDate">Fecha de nacimiento</label>
        <input
          id="birthDate"
          type="date"
          value={birthDate}
          onChange={(e) => setBirthDate(e.target.value)}
          className="border rounded px-3 py-2"
        />
      </div>

      {/* Description */}
      <div className="flex flex-col gap-1">
        <label htmlFor="description">Descripción</label>
        <textarea
          id="description"
          placeholder="Breve biografía o descripción del autor"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="border rounded px-3 py-2 min-h-[100px]"
        />
      </div>

      {/* Image */}
      <div className="flex flex-col gap-1">
        <label htmlFor="image">Imagen (URL)</label>
        <input
          id="image"
          type="url"
          placeholder="https://example.com/author.jpg"
          value={image}
          onChange={(e) => setImage(e.target.value)}
          className="border rounded px-3 py-2"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="bg-blue-600 text-white rounded px-4 py-2 disabled:opacity-60"
      >
        {submitting ? 'Cargando...' : 'Crear'}
      </button>

      {errorMsg && <p className="text-red-600">{errorMsg}</p>}
      {successMsg && <p className="text-green-600">{successMsg}</p>}
    </form>
  );
}
