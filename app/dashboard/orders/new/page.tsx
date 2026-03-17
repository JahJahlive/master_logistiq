'use client';

import OrderForm from '@/components/OrderForm';
import { useRouter } from 'next/navigation';

export default function NewOrderPage() {
  const router = useRouter();

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <button 
        onClick={() => router.back()}
        className="mb-6 text-gray-500 hover:text-black flex items-center gap-2 transition-colors"
      >
        ← Retour au tableau de bord
      </button>

      <div className="space-y-2 mb-8 text-center">
        <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tighter">
          Nouvelle Mission
        </h1>
        <p className="text-gray-500">
          Remplissez les détails du client et l'inventaire des meubles.
        </p>
      </div>

      {/* On appelle le formulaire détaillé avec l'inventaire dynamique */}
      <OrderForm />
    </div>
  );
}