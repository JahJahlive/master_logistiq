'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase-client'; // ✅ Utilise createClient

export default function UsersList() {
  // On initialise le client Supabase pour le navigateur
  const supabase = createClient();
  
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('profiles').select('*');
    if (error) {
      console.error("Erreur lors du chargement des profils:", error.message);
    } else {
      setUsers(data || []);
    }
    setLoading(false);
  };

  useEffect(() => { 
    fetchUsers(); 
  }, []);

  const updateColor = async (id: string, color: string) => {
    // Mise à jour optimiste (visuelle immédiate)
    setUsers(users.map(u => u.id === id ? { ...u, couleur: color } : u));

    const { error } = await supabase
      .from('profiles')
      .update({ couleur: color })
      .eq('id', id);

    if (error) {
      alert("Erreur lors du changement de couleur");
      fetchUsers(); // Rollback en cas d'erreur
    }
  };

  const deleteUser = async (id: string) => {
    if (!confirm("Voulez-vous vraiment supprimer ce chauffeur ?")) return;

    const { error } = await supabase.from('profiles').delete().eq('id', id);
    
    if (error) {
      alert("Erreur lors de la suppression");
    } else {
      setUsers(users.filter(u => u.id !== id));
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">
          Gestion de l'Équipe
        </h1>
        {loading && <span className="text-sm text-blue-500 animate-pulse font-bold">Mise à jour...</span>}
      </div>

      <div className="grid gap-4">
        {users.length === 0 && !loading && (
          <p className="text-gray-400 italic">Aucun membre dans l'équipe pour le moment.</p>
        )}

        {users.map(user => (
          <div key={user.id} className="flex items-center justify-between p-5 bg-white shadow-sm border border-gray-100 rounded-2xl hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4">
              {/* Pastille de couleur */}
              <div 
                className="w-3 h-12 rounded-full" 
                style={{ backgroundColor: user.couleur || '#3B82F6' }}
              />
              <div>
                <p className="font-bold text-gray-800 text-lg">
                  {user.prenom} {user.nom}
                </p>
                <span className="text-xs font-black uppercase px-2 py-1 bg-gray-100 text-gray-500 rounded-md">
                  {user.role || 'Chauffeur'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="flex flex-col items-center gap-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase">Couleur</label>
                <input 
                  type="color" 
                  className="w-8 h-8 cursor-pointer rounded-lg overflow-hidden border-none"
                  value={user.couleur || '#3B82F6'} 
                  onChange={e => updateColor(user.id, e.target.value)} 
                />
              </div>

              <button 
                onClick={() => deleteUser(user.id)}
                className="text-gray-300 hover:text-red-500 transition-colors p-2"
                title="Supprimer le membre"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}