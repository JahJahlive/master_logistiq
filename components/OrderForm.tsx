'use client';

import { useState, useRef, useMemo, useEffect } from 'react';
import { Autocomplete, useJsApiLoader } from '@react-google-maps/api';
import { createClient } from '@/lib/supabase-client';
import { useRouter } from 'next/navigation';

const LIBRARIES: ("places")[] = ["places"];
const QUEBEC_BOUNDS = { north: 62.5, south: 44.5, west: -80.0, east: -56.0 };

const TEMPS_MANUTENTION: Record<string, number> = {
  "Divan 2 places / Love seat": 15, "Divan 3 places / 3-seater Sofa": 20, "Sectionnel (2 morceaux / 2-piece)": 25,
  "Sectionnel (3+ morceaux / 3+ piece)": 40, "Fauteuil / Armchair": 10, "Meuble TV / TV Stand": 15,
  "Frigo / Fridge": 25, "Cuisinière / Stove": 15, "Laveuse / Washer": 20, "Sécheuse / Dryer": 15,
  "Lit Queen / Queen Bed": 25, "Lit King / King Bed": 30, "Boîte standard / Standard box": 3,
};

const ETAGES = [{ fr: "Sous-sol" }, { fr: "Rez-de-chaussée" }, { fr: "1er étage" }, { fr: "2e étage" }, { fr: "3e étage" }, { fr: "4e étage" }, { fr: "5e étage +" }];

const FORFAITS = [
  { id: 'camion_seul', titre: 'Camion + Chauffeur', label: '1 déménageur (chauffeur seul)', prix: 90, icone: '🚚' },
  { id: 'chauffeur_aide', titre: 'Chauffeur + Aide', label: '1 déménageur + aide ponctuelle', prix: 180, icone: '💪' },
  { id: 'equipe_complete', titre: 'Équipe (2 pers.)', label: '2 déménageurs professionnels', prix: 240, icone: '👥' },
];

const OPTIONS_MEUBLES: Record<string, string[]> = {
  "Salon": ["Divan 2 places / Love seat", "Divan 3 places / 3-seater Sofa", "Sectionnel (2 morceaux / 2-piece)", "Fauteuil / Armchair", "Meuble TV / TV Stand"],
  "Cuisine": ["Frigo / Fridge", "Cuisinière / Stove", "Laveuse / Washer", "Sécheuse / Dryer"],
  "Chambres": ["Lit Simple / Twin Bed", "Lit Double / Double Bed", "Lit Queen / Queen Bed", "Lit King / King Bed"],
  "Divers": ["Boîte standard / Standard box", "Boîte grand format / Large box", "Bac plastique / Plastic bin"]
};

export default function OrderForm() {
  const supabase = createClient();
  const router = useRouter();
  const { isLoaded } = useJsApiLoader({ googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!, libraries: LIBRARIES });

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [calculatingTraffic, setCalculatingTraffic] = useState(false);
  const [minDateTime, setMinDateTime] = useState('');

  const [clientNom, setClientNom] = useState('');
  const [phone, setPhone] = useState('');
  const [dateTime, setDateTime] = useState('');
  const [selectedForfait, setSelectedForfait] = useState('camion_seul');
  const [budget, setBudget] = useState('');
  const [addrDep, setAddrDep] = useState('');
  const [addrArr, setAddrArr] = useState('');
  const [etageDep, setEtageDep] = useState('Rez-de-chaussée');
  const [etageArr, setEtageArr] = useState('Rez-de-chaussée');
  const [ascDep, setAscDep] = useState(false);
  const [ascArr, setAscArr] = useState(false);
  const [trafficTimeMinutes, setTrafficTimeMinutes] = useState(0);
  
  const [items, setItems] = useState([{ category: "Salon", detail: "Divan 2 places / Love seat", qty: 1 }]);

  // Fixer la date minimum à "maintenant"
  useEffect(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    setMinDateTime(now.toISOString().slice(0, 16));
  }, []);

  const autocompleteDep = useRef<google.maps.places.Autocomplete | null>(null);
  const autocompleteArr = useRef<google.maps.places.Autocomplete | null>(null);

  const handlePlaceChanged = (type: 'dep' | 'arr') => {
    const ac = type === 'dep' ? autocompleteDep.current : autocompleteArr.current;
    const place = ac?.getPlace();
    if (place?.formatted_address) {
      if (type === 'dep') setAddrDep(place.formatted_address);
      else setAddrArr(place.formatted_address);
    }
  };

  const tempsManutentionMinutes = useMemo(() => {
    let total = items.reduce((acc, it) => (acc + (TEMPS_MANUTENTION[it.detail] || 10) * it.qty), 0);
    const getEtageFactor = (et: string, asc: boolean) => {
      const idx = ETAGES.findIndex(e => e.fr === et);
      return (!asc && idx > 1) ? (idx * 0.10) : 0;
    };
    total += total * getEtageFactor(etageDep, ascDep);
    total += total * getEtageFactor(etageArr, ascArr);
    if (selectedForfait === 'equipe_complete') total *= 0.6;
    if (selectedForfait === 'chauffeur_aide') total *= 0.8;
    return Math.round(total);
  }, [items, etageDep, etageArr, ascDep, ascArr, selectedForfait]);

  const finalHeures = Math.max(1.5, Math.round(((tempsManutentionMinutes + trafficTimeMinutes) / 60) * 2) / 2);

  const handleNext = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation supplémentaire côté JS
    if (new Date(dateTime) < new Date()) {
      alert("La date de déménagement ne peut pas être dans le passé.");
      return;
    }

    setCalculatingTraffic(true);
    const service = new google.maps.DistanceMatrixService();
    try {
      const response = await service.getDistanceMatrix({
        origins: [addrDep],
        destinations: [addrArr],
        travelMode: google.maps.TravelMode.DRIVING,
        drivingOptions: { departureTime: new Date(dateTime), trafficModel: google.maps.TrafficModel.BEST_GUESS }
      });
      const data = response.rows[0].elements[0];
      setTrafficTimeMinutes(Math.round((data.duration_in_traffic?.value || data.duration.value) / 60));
      setStep(2);
    } catch (err) { console.error(err); }
    setCalculatingTraffic(false);
  };

  if (!isLoaded) return <div className="p-10 text-center font-black">CHARGEMENT...</div>;

  // --- ÉTAPE 2 : RÉSUMÉ ---
  if (step === 2) {
    const forfaitInfo = FORFAITS.find(f => f.id === selectedForfait);
    return (
      <div className="max-w-2xl mx-auto p-4">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border">
          <div className="bg-[#0f172a] p-6 flex justify-between items-center text-white">
            <div>
              <h2 className="text-xl font-black uppercase italic tracking-tighter">Confirmation</h2>
              <p className="text-[10px] text-blue-400 font-bold uppercase">{clientNom}</p>
            </div>
            <div className="text-right">
              <span className="text-4xl font-black text-blue-400">{finalHeures} h</span>
              <p className="text-[9px] font-black uppercase text-slate-500">Estimation Totale</p>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <div className="flex bg-blue-50 rounded-2xl border border-blue-100 items-center overflow-hidden">
              <div className="flex-1 p-4 flex items-center gap-4">
                <span className="text-4xl">{forfaitInfo?.icone}</span>
                <div>
                  <p className="text-sm font-black text-blue-900">{forfaitInfo?.titre}</p>
                  <p className="text-[10px] text-blue-700 font-bold opacity-70 uppercase">{forfaitInfo?.label}</p>
                </div>
              </div>
              <div className="p-4 text-right border-l border-blue-100 min-w-[120px]">
                <p className="text-[9px] font-black text-blue-400 uppercase mb-1">Budget Client</p>
                <p className="text-2xl font-black text-blue-600">{budget}$</p>
              </div>
            </div>

            {finalHeures > 1.5 && (
              <div className="flex justify-around text-[10px] font-black text-slate-400 bg-slate-50 py-2 rounded-xl border border-dashed border-slate-200">
                <span>MANUTENTION: {tempsManutentionMinutes} MIN</span>
                <span>TRAJET: {trafficTimeMinutes} MIN</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-6 border-y border-slate-100 py-4">
              <div>
                <p className="text-[9px] font-black text-orange-600 uppercase mb-1">📍 Départ</p>
                <p className="text-xs font-bold leading-tight">{addrDep}</p>
                <p className="text-[9px] text-slate-400 font-bold uppercase mt-1">{etageDep} {ascDep && "/ Ascenseur"}</p>
              </div>
              <div>
                <p className="text-[9px] font-black text-indigo-600 uppercase mb-1">🏁 Arrivée</p>
                <p className="text-xs font-bold leading-tight">{addrArr}</p>
                <p className="text-[9px] text-slate-400 font-bold uppercase mt-1">{etageArr} {ascArr && "/ Ascenseur"}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {items.map((it, i) => (
                <span key={i} className="px-3 py-1 bg-slate-100 rounded-full text-[10px] font-black text-slate-600 border border-slate-200">
                  {it.qty}x {it.detail.split('/')[0]}
                </span>
              ))}
            </div>
          </div>

          <div className="p-4 bg-slate-50 flex gap-4 border-t">
            <button onClick={() => setStep(1)} className="flex-1 py-4 font-black text-slate-400 uppercase text-xs">Modifier</button>
            <button 
              onClick={async () => {
                setLoading(true);
                await supabase.from('orders').insert([{ client_nom: clientNom, phone, scheduled_date: dateTime, adresse_dep: addrDep, adresse_arr: addrArr, forfait_type: selectedForfait, budget_client: budget, estimated_duration: finalHeures, items }]);
                router.push('/dashboard');
              }}
              className="flex-[2] bg-blue-600 py-4 rounded-2xl font-black text-white text-xs uppercase shadow-xl"
            >
              {loading ? "..." : "Valider la commande"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- ÉTAPE 1 : FORMULAIRE ---
  return (
    <form onSubmit={handleNext} className="max-w-6xl mx-auto space-y-6 p-4">
      
      <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Validation Nom: Lettres uniquement, min 3 */}
        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Nom Complet *</label>
          <input 
            type="text" 
            pattern="^[a-zA-ZÀ-ÿ\s]{3,40}$"
            title="Le nom doit contenir au moins 3 lettres et pas de caractères spéciaux."
            className="w-full p-4 bg-slate-50 rounded-xl outline-none font-bold focus:ring-2 focus:ring-blue-500" 
            value={clientNom} 
            onChange={e => setClientNom(e.target.value)} 
            required 
          />
        </div>
        
        {/* Validation Téléphone: Format 000-000-0000 ou 0000000000 */}
        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Téléphone *</label>
          <input 
            type="tel" 
            pattern="[0-9]{3}[- ]?[0-9]{3}[- ]?[0-9]{4}"
            title="Format requis: 514-000-0000"
            className="w-full p-4 bg-slate-50 rounded-xl outline-none font-bold focus:ring-2 focus:ring-blue-500" 
            value={phone} 
            onChange={e => setPhone(e.target.value)} 
            required 
          />
        </div>

        {/* Validation Date: Pas de passé */}
        <div className="space-y-1">
          <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Date & Heure *</label>
          <input 
            type="datetime-local" 
            min={minDateTime}
            className="w-full p-4 bg-slate-50 rounded-xl outline-none font-bold focus:ring-2 focus:ring-blue-500" 
            value={dateTime} 
            onChange={e => setDateTime(e.target.value)} 
            required 
          />
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {FORFAITS.map((f) => (
          <div key={f.id} onClick={() => setSelectedForfait(f.id)} className={`cursor-pointer p-6 rounded-2xl border-2 transition-all flex flex-col items-center text-center ${selectedForfait === f.id ? 'border-blue-600 bg-blue-50' : 'border-white bg-white shadow-sm'}`}>
            <span className="text-3xl mb-2">{f.icone}</span>
            <div className="font-black text-[10px] uppercase mb-1">{f.titre}</div>
            <div className="text-blue-600 font-black text-lg">{f.prix}$ <span className="text-[10px] text-slate-400">/ 1.5h</span></div>
          </div>
        ))}
        <div className="bg-slate-900 p-4 rounded-2xl flex flex-col justify-center border-2 border-slate-800">
            <p className="text-[9px] font-black text-slate-500 uppercase text-center mb-1 italic">Budget Client *</p>
            <input type="number" min="50" placeholder="Budget ($)" className="w-full bg-slate-800 p-3 rounded-xl text-center font-black text-white outline-none border border-slate-700" value={budget} onChange={e => setBudget(e.target.value)} required />
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
          <label className="text-[10px] font-black text-orange-600 uppercase italic">📍 Départ *</label>
          <Autocomplete onLoad={ac => autocompleteDep.current = ac} onPlaceChanged={() => handlePlaceChanged('dep')} options={{ componentRestrictions: { country: "ca" }, bounds: QUEBEC_BOUNDS, strictBounds: true }}>
            <input type="text" className="w-full p-4 bg-slate-50 rounded-xl outline-none font-bold text-sm" value={addrDep} onChange={e => setAddrDep(e.target.value)} required />
          </Autocomplete>
          <div className="flex gap-2">
            <select value={etageDep} onChange={e => setEtageDep(e.target.value)} className="flex-1 p-2 bg-slate-50 rounded-lg text-[10px] font-black outline-none">{ETAGES.map(et => <option key={et.fr}>{et.fr}</option>)}</select>
            <label className="flex items-center gap-2 px-3 bg-slate-50 rounded-lg cursor-pointer text-[10px] font-black uppercase"><input type="checkbox" checked={ascDep} onChange={e => setAscDep(e.target.checked)} /> Ascenseur</label>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
          <label className="text-[10px] font-black text-indigo-600 uppercase italic">🏁 Arrivée *</label>
          <Autocomplete onLoad={ac => autocompleteArr.current = ac} onPlaceChanged={() => handlePlaceChanged('arr')} options={{ componentRestrictions: { country: "ca" }, bounds: QUEBEC_BOUNDS, strictBounds: true }}>
            <input type="text" className="w-full p-4 bg-slate-50 rounded-xl outline-none font-bold text-sm" value={addrArr} onChange={e => setAddrArr(e.target.value)} required />
          </Autocomplete>
          <div className="flex gap-2">
            <select value={etageArr} onChange={e => setEtageArr(e.target.value)} className="flex-1 p-2 bg-slate-50 rounded-lg text-[10px] font-black outline-none">{ETAGES.map(et => <option key={et.fr}>{et.fr}</option>)}</select>
            <label className="flex items-center gap-2 px-3 bg-slate-50 rounded-lg cursor-pointer text-[10px] font-black uppercase"><input type="checkbox" checked={ascArr} onChange={e => setAscArr(e.target.checked)} /> Ascenseur</label>
          </div>
        </div>
      </div>

      <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-black text-slate-900 uppercase text-xs italic">Inventaire requis</h3>
          <button type="button" onClick={() => setItems([...items, { category: "Salon", detail: "Divan 2 places / Love seat", qty: 1 }])} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase">+ Ajouter</button>
        </div>
        <div className="space-y-2">
          {items.map((item, idx) => (
            <div key={idx} className="flex gap-2 bg-slate-50 p-2 rounded-xl items-center border border-slate-100">
              <select className="bg-white p-2 rounded-lg text-[10px] font-black flex-1 outline-none" value={item.category} onChange={e => {
                const n = [...items]; n[idx].category = e.target.value; n[idx].detail = OPTIONS_MEUBLES[e.target.value][0]; setItems(n);
              }}>{Object.keys(OPTIONS_MEUBLES).map(c => <option key={c} value={c}>{c}</option>)}</select>
              <select className="bg-white p-2 rounded-lg text-[10px] font-black flex-[2] outline-none" value={item.detail} onChange={e => {
                const n = [...items]; n[idx].detail = e.target.value; setItems(n);
              }}>{OPTIONS_MEUBLES[item.category]?.map(d => <option key={d} value={d}>{d}</option>)}</select>
              <input type="number" min="1" className="w-10 text-center font-black p-2 bg-white rounded-lg outline-none text-[11px]" value={item.qty} onChange={e => {
                const n = [...items]; n[idx].qty = Math.max(1, parseInt(e.target.value) || 1); setItems(n);
              }} />
              {items.length > 1 && (
                <button type="button" onClick={() => setItems(items.filter((_, i) => i !== idx))} className="text-red-400 font-bold px-2">✕</button>
              )}
            </div>
          ))}
        </div>
      </section>

      <button type="submit" disabled={calculatingTraffic} className="w-full bg-[#0f172a] text-white font-black py-6 rounded-2xl text-lg shadow-xl hover:bg-black transition-all">
        {calculatingTraffic ? "VÉRIFICATION..." : "VÉRIFIER LE RÉSUMÉ"}
      </button>
    </form>
  );
}