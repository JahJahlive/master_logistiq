'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase-client';

export default function Register() {
  const [form, setForm] = useState({ email: '', password: '', nom: '', prenom: '' });

  const handleSignUp = async (e: any) => {
    e.preventDefault();
      // On initialise le client Supabase pour le navigateur
  const supabase = createClient();
    await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { data: { nom: form.nom, prenom: form.prenom } }
    });
    alert("Vérifiez vos emails !");
  };

  return (
    <form onSubmit={handleSignUp} className="flex flex-col p-10 gap-4 max-w-md mx-auto">
      <h1 className="text-2xl font-bold">Création de compte</h1>
      <input className="border p-2" placeholder="Nom" onChange={e => setForm({...form, nom: e.target.value})} />
      <input className="border p-2" placeholder="Prénom" onChange={e => setForm({...form, prenom: e.target.value})} />
      <input className="border p-2" placeholder="Email" onChange={e => setForm({...form, email: e.target.value})} />
      <input className="border p-2" type="password" placeholder="Pass" onChange={e => setForm({...form, password: e.target.value})} />
      <button className="bg-blue-600 text-white p-2 rounded">S'inscrire</button>
    </form>
  );
}