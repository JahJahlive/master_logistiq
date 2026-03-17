'use client';

import { createClient } from '@/lib/supabase-client';
import { useRouter } from 'next/navigation';

export default function LogoutButton() {
  const supabase = createClient();
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh(); // Important pour nettoyer les cookies via le middleware
  };

  return (
    <button 
      onClick={handleLogout}
      className="w-full text-left p-3 rounded-xl text-red-500 hover:bg-red-50 font-bold transition-colors"
    >
      🚪 Se déconnecter
    </button>
  );
}