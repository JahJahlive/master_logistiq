import { createServerSupabaseClient } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import OrdersCalendar from '@/components/OrdersCalendar';
import DashboardCharts from '@/components/DashboardCharts';

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient();
  
  // 1. Vérifier la session
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // 2. Récupérer le profil (avec le rôle)
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  // 3. Requête des missions avec jointure Profil (pour les couleurs)
  let query = supabase
    .from('orders')
    .select(`
      *,
      profiles:initial_driver_id (
        couleur,
        prenom,
        nom
      )
    `);

  // Si pas admin, on ne voit que ses missions
  if (profile?.role !== 'admin') {
    query = query.eq('initial_driver_id', user.id);
  }

  const { data: orders } = await query.order('scheduled_date', { ascending: true });

  // 4. Préparer les données du graphique
  const quartierData = orders?.reduce((acc: any[], o) => {
    const name = o.quartier_dep || 'Inconnu';
    const entry = acc.find(i => i.name === name);
    if (entry) entry.count++;
    else acc.push({ name, count: 1 });
    return acc;
  }, []) || [];

  return (
    <div className="p-8 space-y-8 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight">Vue d'ensemble</h1>
          <p className="text-gray-500 font-medium text-sm">
            Connecté en tant que : <span className="font-bold text-blue-600">{profile?.prenom} ({profile?.role})</span>
          </p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <OrdersCalendar orders={orders || []} />
      </div>

      <div className="grid grid-cols-1 gap-6">
        <DashboardCharts data={quartierData} />
      </div>
    </div>
  );
}