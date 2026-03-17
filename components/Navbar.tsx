'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase-client';
import { LogOut, LayoutDashboard, PlusCircle, Users } from 'lucide-react';

export default function Navbar() {
  const router = useRouter();
    // On initialise le client Supabase pour le navigateur
  const supabase = createClient();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.refresh();
    router.push('/login');
  };

  return (
    <nav className="flex items-center justify-between px-8 py-4 bg-white border-b shadow-sm">
      <div className="flex items-center gap-10">
        <div className="font-black text-blue-600 text-xl tracking-tighter">LOGISTICS MASTER</div>
        <div className="flex gap-6">
          <Link href="/dashboard" className="flex items-center gap-2 text-gray-600 hover:text-blue-600">
            <LayoutDashboard size={18} /> Dashboard
          </Link>
          <Link href="/dashboard/orders/new" className="flex items-center gap-2 text-gray-600 hover:text-blue-600">
            <PlusCircle size={18} /> Nouvelle Commande
          </Link>
          <Link href="/dashboard/users" className="flex items-center gap-2 text-gray-600 hover:text-blue-600">
            <Users size={18} /> Équipe
          </Link>
        </div>
      </div>
      <button 
        onClick={handleLogout}
        className="flex items-center gap-2 px-4 py-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition font-semibold"
      >
        <LogOut size={18} /> Déconnexion
      </button>
    </nav>
  );
}