'use client';

import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid 
} from 'recharts';

interface ChartData {
  name: string;
  count: number;
}

export default function DashboardCharts({ data }: { data: ChartData[] }) {
  return (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
      <h3 className="font-bold mb-6 text-gray-700 uppercase text-xs tracking-wider">
        Volume par Quartier
      </h3>
      
      {/* CRUCIAL : Le div parent DOIT avoir une hauteur fixe (ex: h-[350px]).
          Sans cela, ResponsiveContainer ne peut pas calculer le 100%.
      */}
      <div className="w-full h-[350px]"> 
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
            <XAxis 
              dataKey="name" 
              fontSize={11} 
              tickLine={false} 
              axisLine={false} 
              tick={{fill: '#9CA3AF'}}
              dy={10}
            />
            <YAxis 
              fontSize={11} 
              tickLine={false} 
              axisLine={false} 
              tick={{fill: '#9CA3AF'}}
            />
            <Tooltip 
              cursor={{fill: '#F9FAFB'}} 
              contentStyle={{ 
                borderRadius: '12px', 
                border: 'none', 
                boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' 
              }}
            />
            <Bar 
              dataKey="count" 
              fill="#3B82F6" 
              radius={[4, 4, 0, 0]} 
              barSize={40} 
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}