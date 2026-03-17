'use client';
import { useState } from 'react';
import { createClient } from '@/lib/supabase-client';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();
  // On initialise le client Supabase pour le navigateur
  const supabase = createClient();
  
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) alert(error.message);
    else router.push('/dashboard');
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <form onSubmit={handleLogin} className="p-8 bg-white shadow-md rounded-lg w-96 space-y-4">
        <h1 className="text-2xl font-bold text-center">Connexion Logistique</h1>
        <input type="email" placeholder="Email" className="w-full border p-2 rounded" onChange={e => setEmail(e.target.value)} />
        <input type="password" placeholder="Mot de passe" className="w-full border p-2 rounded" onChange={e => setPassword(e.target.value)} />
        <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded font-bold">Entrer</button>
        <button type="button" onClick={() => router.push('/register')} className="w-full text-sm text-gray-500">Créer un compte</button>
      </form>
    </div>
  );
}