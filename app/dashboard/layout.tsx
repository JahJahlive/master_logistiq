import { createServerSupabaseClient } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import LogoutButton from '@/components/LogoutButton';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Sécurité supplémentaire si le middleware rate quelque chose
  if (!user) redirect('/login');

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar de Navigation */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6">
          <h2 className="text-xl font-black text-blue-600 tracking-tighter">LOGISTICS</h2>
        </div>
        
        <nav className="flex-1 px-4 space-y-2">
          <Link href="/dashboard" className="block p-3 rounded-xl hover:bg-gray-100 font-medium">🏠 Dashboard</Link>
          <Link href="/dashboard/orders/new" className="block p-3 rounded-xl hover:bg-gray-100 font-medium">➕ Nouvelle Mission</Link>
          <Link href="/dashboard/users" className="block p-3 rounded-xl hover:bg-gray-100 font-medium">👥 Équipe</Link>
        </nav>

        <div className="p-4 border-t">
          <div className="mb-4 px-2">
            <p className="text-xs text-gray-400 uppercase font-bold">Utilisateur</p>
            <p className="text-sm font-medium truncate">{user.email}</p>
          </div>
          <LogoutButton />
        </div>
      </aside>

      {/* Contenu Principal */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}