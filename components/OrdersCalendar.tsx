'use client';

import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import frLocale from '@fullcalendar/core/locales/fr';
import tippy from 'tippy.js';
import 'tippy.js/dist/tippy.css'; // Style de base
import 'tippy.js/themes/light.css'; // Optionnel : thème clair

export default function OrdersCalendar({ orders }: { orders: any[] }) {
  
  const events = orders.map(order => ({
    id: order.id,
    title: order.client_nom,
    start: order.scheduled_date,
    backgroundColor: order.profiles?.couleur || '#3B82F6', 
    borderColor: 'transparent',
    // On passe toutes les infos dont on a besoin pour le hover ici
    extendedProps: {
      driver: order.profiles?.prenom || 'Non assigné',
      phone: order.phone,
      dep: order.adresse_dep,
      arr: order.adresse_arr,
      items: order.items || []
    }
  }));

  return (
    <div className="calendar-container">
      <FullCalendar
        plugins={[dayGridPlugin]}
        initialView="dayGridMonth"
        locale={frLocale}
        events={events}
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth'
        }}
        // CONFIGURATION DU HOVER (Tippy.js)
        eventDidMount={(info) => {
          const { extendedProps } = info.event;
          const itemsCount = extendedProps.items.length;
          
          // Contenu HTML de l'infobulle
          const content = `
            <div style="padding: 10px; font-family: sans-serif;">
              <p style="margin: 0 0 5px 0; font-weight: bold; color: #1e293b;">📍 ${extendedProps.dep}</p>
              <p style="margin: 0 0 10px 0; font-weight: bold; color: #1e293b;">🏁 ${extendedProps.arr}</p>
              <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 10px 0;"/>
              <p style="margin: 5px 0; font-size: 12px;">📞 <strong>${extendedProps.phone}</strong></p>
              <p style="margin: 5px 0; font-size: 12px;">👤 Chauffeur: <strong>${extendedProps.driver}</strong></p>
              <p style="margin: 5px 0; font-size: 12px;">📦 ${itemsCount} meuble(s) listés</p>
            </div>
          `;

          tippy(info.el, {
            content: content,
            allowHTML: true,
            theme: 'light',
            placement: 'top',
            arrow: true,
            animation: 'shift-away',
          });
        }}
        height="700px"
      />

      <style jsx global>{`
        /* Personnalisation du style Tippy pour que ça ressemble à ton app */
        .tippy-box[data-theme~='light'] {
          background-color: white;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
          border-radius: 12px;
          border: 1px solid #f1f5f9;
        }
      `}</style>
    </div>
  );
}