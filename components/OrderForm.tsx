'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase-client'; // Utilise le helper client-side
import { useRouter } from 'next/navigation';

const OPTIONS_MEUBLES: Record<string, string[]> = {
  "Salles à manger": ["2 places", "4 places", "6 places"],
  "Fauteuil": ["1 place", "3 places", "5 places", "7 places"],
  "Literie - Lit complet": ["Simple", "Double", "Queen", "King"],
  "Literie - Matelas": ["Simple", "Double", "Queen", "King"],
  "Literie - Matelas + Sommier": ["Simple", "Double", "Queen", "King"],
  "Literie - Matelas + Sommier + Base": ["Simple", "Double", "Queen", "King"],
  "Armoires": ["Petite", "Moyenne", "Grande"],
  "Électroménagers": ["Cuisinière", "Frigo petit", "Frigo régulier", "Frigo double", "Laveuse", "Sécheuse", "Micro-ondes"],
  "Bureau": ["Petit", "Moyen", "Grand"],
  "Divers": ["Boîtes", "Table basse", "Étagères"]
};

const ETAGES = ["Sous-sol", "Rez-de-chaussée", "1er étage", "2e étage", "3e étage"];

export default function OrderForm() {
  const supabase = createClient();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  // --- States du Formulaire ---
  const [clientNom, setClientNom] = useState('');
  const [phone, setPhone] = useState('');
  const [prixEstime, setPrixEstime] = useState('');
  const [prixFinal, setPrixFinal] = useState('');
  const [adresseDep, setAdresseDep] = useState('');
  const [adresseArr, setAdresseArr] = useState('');
  const [etageDep, setEtageDep] = useState('Rez-de-chaussée');
  const [etageArr, setEtageArr] = useState('Rez-de-chaussée');
  const [hasElevator, setHasElevator] = useState(false);
  
  // État pour la liste dynamique de meubles
  const [items, setItems] = useState<{ category: string, detail: string, qty: number }[]>([]);

  // --- Fonctions de gestion de l'inventaire ---
  const addMeuble = () => {
    setItems([...items, { category: "Salles à manger", detail: "4 places", qty: 1 }]);
  };

  const removeMeuble = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateMeuble = (index: number, field: string, value: any) => {
    const newItems = [...items];
    (newItems[index] as any)[field] = value;
    // Si on change la catégorie, on initialise le détail avec la 1ère option dispo
    if (field === 'category') newItems[index].detail = OPTIONS_MEUBLES[value][0];
    setItems(newItems);
  };

  // --- Soumission à Supabase ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.from('orders').insert([{
      client_nom: clientNom,
      phone: phone,
      estimated_price: parseFloat(prixEstime) || 0,
      final_price: parseFloat(prixFinal) || 0,
      adresse_dep: adresseDep,
      adresse_arr: adresseArr,
      floor_details: { 
        dep: etageDep, 
        arr: etageArr, 
        elevator: hasElevator 
      },
      items: items, // Stocké en JSONB dans Postgres
      status: 'en_attente'
    }]);

    if (error) {
      alert("Erreur lors de la création : " + error.message);
    } else {
      alert("Mission enregistrée !");
      router.push('/dashboard');
      router.refresh(); // Force le rafraîchissement des données via le middleware
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto p-6 space-y-8 bg-white rounded-3xl shadow-xl border border-gray-100">
      
      {/* 1. SECTION CLIENT */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-blue-600">👤 Contact Client</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input type="text" placeholder="Nom du client" className="p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" value={clientNom} onChange={e => setClientNom(e.target.value)} required />
          <input type="tel" placeholder="Téléphone" className="p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" value={phone} onChange={e => setPhone(e.target.value)} required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <input type="number" placeholder="Prix estimé ($)" className="p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" value={prixEstime} onChange={e => setPrixEstime(e.target.value)} />
          <input type="number" placeholder="Prix final ($)" className="p-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500" value={prixFinal} onChange={e => setPrixFinal(e.target.value)} />
        </div>
      </div>

      {/* 2. SECTION LOGISTIQUE (Adresses & Étages) */}
      <div className="space-y-4 bg-gray-50 p-5 rounded-2xl border border-gray-100">
        <h3 className="text-lg font-bold text-gray-700">📍 Adresses & Accessibilité</h3>
        <div className="space-y-3">
          <input type="text" placeholder="Adresse de départ" className="w-full p-3 border rounded-xl bg-white" value={adresseDep} onChange={e => setAdresseDep(e.target.value)} required />
          <input type="text" placeholder="Adresse d'arrivée" className="w-full p-3 border rounded-xl bg-white" value={adresseArr} onChange={e => setAdresseArr(e.target.value)} required />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <select className="p-3 border rounded-xl bg-white" value={etageDep} onChange={e => setEtageDep(e.target.value)}>
            {ETAGES.map(e => <option key={e} value={e}>Départ : {e}</option>)}
          </select>
          <select className="p-3 border rounded-xl bg-white" value={etageArr} onChange={e => setEtageArr(e.target.value)}>
            {ETAGES.map(e => <option key={e} value={e}>Arrivée : {e}</option>)}
          </select>
        </div>
        <label className="flex items-center gap-3 p-2 cursor-pointer">
          <input type="checkbox" className="w-5 h-5 accent-blue-600" checked={hasElevator} onChange={e => setHasElevator(e.target.checked)} />
          <span className="text-gray-700 font-medium">Présence d'un ascenseur</span>
        </label>
      </div>

      {/* 3. SECTION INVENTAIRE DYNAMIQUE */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-orange-600">📦 Inventaire des meubles</h3>
          <button type="button" onClick={addMeuble} className="bg-orange-100 text-orange-600 px-4 py-2 rounded-xl font-bold hover:bg-orange-200 transition-colors">
            + Ajouter un meuble
          </button>
        </div>

        <div className="space-y-3">
          {items.map((item, index) => (
            <div key={index} className="flex flex-wrap md:flex-nowrap gap-3 p-3 bg-white border rounded-xl items-center shadow-sm">
              <select className="flex-1 min-w-[150px] p-2 bg-gray-50 rounded-lg outline-none text-sm" value={item.category} onChange={e => updateMeuble(index, 'category', e.target.value)}>
                {Object.keys(OPTIONS_MEUBLES).map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
              
              <select className="flex-1 min-w-[150px] p-2 bg-gray-50 rounded-lg outline-none text-sm font-medium" value={item.detail} onChange={e => updateMeuble(index, 'detail', e.target.value)}>
                {OPTIONS_MEUBLES[item.category].map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>

              <div className="flex items-center gap-2 bg-gray-100 px-3 py-1 rounded-lg">
                <span className="text-xs font-bold text-gray-500">Qté</span>
                <input type="number" className="w-12 bg-transparent text-center font-black" value={item.qty} onChange={e => updateMeuble(index, 'qty', parseInt(e.target.value))} min="1" />
              </div>
              
              <button type="button" onClick={() => removeMeuble(index)} className="text-red-400 hover:text-red-600 px-2">
                ✕
              </button>
            </div>
          ))}
          {items.length === 0 && <p className="text-center text-gray-400 text-sm py-4 italic">L'inventaire est vide.</p>}
        </div>
      </div>

      {/* BOUTON FINAL */}
      <button 
        type="submit" 
        disabled={loading}
        className="w-full bg-blue-600 text-white font-black py-5 rounded-2xl text-xl shadow-lg hover:bg-blue-700 transition-all active:scale-[0.98] disabled:bg-gray-300"
      >
        {loading ? "TRAITEMENT EN COURS..." : "VALIDER LA COMMANDE"}
      </button>
    </form>
  );
}