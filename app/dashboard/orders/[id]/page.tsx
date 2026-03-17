'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase-client';
import { useRouter } from 'next/navigation';

const OPTIONS_MEUBLES: Record<string, string[]> = {
  "Salles à manger": ["2 places", "4 places", "6 places"],
  "Fauteuil": ["1 place", "3 places", "5 places", "7 places"],
  "Literie": ["Simple", "Double", "Queen", "King"],
  "Électroménagers": ["Cuisinière", "Frigo", "Laveuse", "Sécheuse"],
  "Divers": ["Boîtes", "Table basse", "Étagères", "Bureau"]
};

const ETAGES = ["Sous-sol", "Rez-de-chaussée", "1er étage", "2e étage", "3e étage", "4e+"];

export default function OrderForm() {
  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // States : Planification
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  
  // States : Client & Logistique
  const [clientNom, setClientNom] = useState('');
  const [phone, setPhone] = useState('');
  const [adresseDep, setAdresseDep] = useState('');
  const [adresseArr, setAdresseArr] = useState('');
  const [quartier, setQuartier] = useState('Plateau');
  const [etageDep, setEtageDep] = useState('Rez-de-chaussée');
  const [etageArr, setEtageArr] = useState('Rez-de-chaussée');
  const [hasElevator, setHasElevator] = useState(false);
  
  // State : Inventaire
  const [items, setItems] = useState<{ category: string, detail: string, qty: number }[]>([]);

  const addMeuble = () => {
    setItems([...items, { category: "Salles à manger", detail: "4 places", qty: 1 }]);
  };

  const updateMeuble = (index: number, field: string, value: any) => {
    const newItems = [...items];
    (newItems[index] as any)[field] = value;
    if (field === 'category') newItems[index].detail = OPTIONS_MEUBLES[value][0];
    setItems(newItems);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.from('orders').insert([{
      client_nom: clientNom,
      phone,
      adresse_dep: adresseDep,
      adresse_arr: adresseArr,
      quartier_dep: quartier,
      scheduled_date: scheduledDate, // Crucial pour le calendrier
      scheduled_time: scheduledTime,
      floor_details: { dep: etageDep, arr: etageArr, elevator: hasElevator },
      items: items,
      status: 'en_attente'
    }]);

    if (error) {
      alert("Erreur: " + error.message);
    } else {
      router.push('/dashboard');
      router.refresh();
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-6 pb-20">
      
      {/* SECTION DATE & HEURE (La priorité pour le calendrier) */}
      <section className="bg-blue-600 p-6 rounded-3xl text-white shadow-xl shadow-blue-100">
        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">📅 Planification de la mission</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold uppercase opacity-80">Date du déménagement</label>
            <input type="date" className="p-3 rounded-xl text-black outline-none" value={scheduledDate} onChange={e => setScheduledDate(e.target.value)} required />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold uppercase opacity-80">Heure de début</label>
            <input type="time" className="p-3 rounded-xl text-black outline-none" value={scheduledTime} onChange={e => setScheduledTime(e.target.value)} required />
          </div>
        </div>
      </section>

      {/* SECTION CLIENT */}
      <section className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-gray-800">👤 Information Client</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input type="text" placeholder="Nom complet" className="p-3 bg-gray-50 rounded-xl outline-none border border-transparent focus:border-blue-500" value={clientNom} onChange={e => setClientNom(e.target.value)} required />
          <input type="tel" placeholder="Téléphone" className="p-3 bg-gray-50 rounded-xl outline-none border border-transparent focus:border-blue-500" value={phone} onChange={e => setPhone(e.target.value)} required />
        </div>
      </section>

      {/* SECTION LOGISTIQUE */}
      <section className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
        <h3 className="text-lg font-bold text-gray-800">📍 Adresses & Étages</h3>
        <div className="grid grid-cols-1 gap-4">
          <input type="text" placeholder="Adresse de départ" className="p-3 bg-gray-50 rounded-xl outline-none" value={adresseDep} onChange={e => setAdresseDep(e.target.value)} required />
          <input type="text" placeholder="Adresse d'arrivée" className="p-3 bg-gray-50 rounded-xl outline-none" value={adresseArr} onChange={e => setAdresseArr(e.target.value)} required />
          <select className="p-3 bg-gray-50 rounded-xl outline-none font-bold text-blue-600" value={quartier} onChange={e => setQuartier(e.target.value)}>
            {['Plateau', 'Rosemont', 'Villeray', 'Verdun', 'Griffintown', 'Laval', 'Brossard'].map(q => <option key={q} value={q}>{q}</option>)}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-4 pt-2">
          <select className="p-3 bg-gray-50 rounded-xl text-sm" value={etageDep} onChange={e => setEtageDep(e.target.value)}>
            {ETAGES.map(e => <option key={e} value={e}>Départ: {e}</option>)}
          </select>
          <select className="p-3 bg-gray-50 rounded-xl text-sm" value={etageArr} onChange={e => setEtageArr(e.target.value)}>
            {ETAGES.map(e => <option key={e} value={e}>Arrivée: {e}</option>)}
          </select>
        </div>
        <label className="flex items-center gap-3 p-2 cursor-pointer hover:bg-gray-50 rounded-xl transition-colors">
          <input type="checkbox" className="w-5 h-5 accent-blue-600" checked={hasElevator} onChange={e => setHasElevator(e.target.checked)} />
          <span className="font-medium text-gray-600">Ascenseur disponible</span>
        </label>
      </section>

      {/* SECTION INVENTAIRE */}
      <section className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-orange-600">📦 Inventaire Meubles</h3>
          <button type="button" onClick={addMeuble} className="bg-orange-50 text-orange-600 px-4 py-2 rounded-xl font-bold text-sm">+ Ajouter</button>
        </div>
        <div className="space-y-3">
          {items.map((item, index) => (
            <div key={index} className="flex gap-2 items-center bg-gray-50 p-3 rounded-2xl">
              <select className="flex-1 bg-transparent text-sm" value={item.category} onChange={e => updateMeuble(index, 'category', e.target.value)}>
                {Object.keys(OPTIONS_MEUBLES).map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
              <select className="flex-1 bg-transparent text-sm font-bold" value={item.detail} onChange={e => updateMeuble(index, 'detail', e.target.value)}>
                {OPTIONS_MEUBLES[item.category].map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
              <input type="number" className="w-12 bg-white rounded-lg text-center font-bold p-1" value={item.qty} onChange={e => updateMeuble(index, 'qty', parseInt(e.target.value))} min="1" />
              <button type="button" onClick={() => setItems(items.filter((_, i) => i !== index))} className="text-red-300 px-2">✕</button>
            </div>
          ))}
        </div>
      </section>

      <button 
        type="submit" 
        disabled={loading}
        className="w-full bg-black text-white font-black py-5 rounded-3xl text-xl shadow-xl hover:bg-gray-800 transition-all disabled:bg-gray-400"
      >
        {loading ? "ENREGISTREMENT..." : "CONFIRMER LA MISSION"}
      </button>
    </form>
  );
}