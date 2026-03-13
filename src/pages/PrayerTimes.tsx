import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun, Clock, MapPin, Compass } from 'lucide-react';

const cityMap: Record<string, string> = {
  'Tashkent': 'Toshkent',
  'Samarkand': 'Samarqand',
  'Bukhara': 'Buxoro',
  'Namangan': 'Namangan',
  'Andijan': 'Andijon',
  'Fergana': "Farg'ona",
  'Nukus': 'Nukus',
  'Termez': 'Termiz',
  'Jizzakh': 'Jizzax',
  'Navoi': 'Navoiy',
  'Qarshi': 'Qarshi',
  'Urgench': 'Urganch'
};

export function PrayerTimes() {
  const [times, setTimes] = useState<any>(null);
  const [city, setCity] = useState('Toshkent');
  const [loading, setLoading] = useState(true);
  const [isRamazon, setIsRamazon] = useState(false);

  useEffect(() => {
    // Check if it's Ramadan (simplified logic for demo)
    const today = new Date();
    const currentMonth = today.getMonth();
    setIsRamazon(currentMonth === 2 || currentMonth === 3);

    const fetchWithCity = async (uzbekCity: string) => {
      try {
        const res = await fetch(`/api/ramazon/times?city=${uzbekCity}`);
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();
        setTimes(data);
        setCity(uzbekCity);
      } catch (error) {
        console.error(error);
        if (uzbekCity !== 'Toshkent') {
          fetchWithCity('Toshkent');
        }
      } finally {
        setLoading(false);
      }
    };

    const detectLocation = () => {
      if (!navigator.geolocation) {
        fetchWithCity('Toshkent');
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
            const data = await res.json();
            
            const detectedCity = data.address?.city || data.address?.town || data.address?.county || '';
            
            // Find mapped city or fallback
            let uzbekCity = 'Toshkent';
            for (const [eng, uzb] of Object.entries(cityMap)) {
              if (detectedCity.includes(eng) || detectedCity.includes(uzb)) {
                uzbekCity = uzb;
                break;
              }
            }
            
            fetchWithCity(uzbekCity);
          } catch (error) {
            console.error("Geocoding error:", error);
            fetchWithCity('Toshkent');
          }
        },
        (error) => {
          console.error("Geolocation error:", error);
          fetchWithCity('Toshkent');
        }
      );
    };

    detectLocation();
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-full"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div></div>;
  }

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-center bg-gradient-to-r from-emerald-900/40 to-teal-900/40 p-8 rounded-3xl border border-emerald-500/20 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 text-emerald-400 mb-2 font-medium">
            <MapPin size={18} />
            {city}, O'zbekiston
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">Namoz vaqtlari</h1>
          <p className="text-emerald-200/70">{times?.date || 'Bugun'}</p>
        </div>
        <div className="relative z-10 hidden md:block">
          <Compass size={80} className="text-emerald-400/20" />
        </div>
      </header>

      {isRamazon && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-8 rounded-3xl bg-gradient-to-br from-emerald-500/20 to-teal-500/5 border border-emerald-500/30 backdrop-blur-xl relative overflow-hidden group"
          >
            <div className="absolute top-4 right-4 text-emerald-400/30 group-hover:scale-110 transition-transform">
              <Sun size={48} />
            </div>
            <h3 className="text-emerald-400 font-medium mb-2 uppercase tracking-wider text-sm">Saharlik</h3>
            <p className="text-5xl font-bold text-white mb-4">{times?.tong_saharlik || '--:--'}</p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-8 rounded-3xl bg-gradient-to-br from-teal-500/20 to-emerald-500/5 border border-teal-500/30 backdrop-blur-xl relative overflow-hidden group"
          >
            <div className="absolute top-4 right-4 text-teal-400/30 group-hover:scale-110 transition-transform">
              <Moon size={48} />
            </div>
            <h3 className="text-teal-400 font-medium mb-2 uppercase tracking-wider text-sm">Iftorlik</h3>
            <p className="text-5xl font-bold text-white mb-4">{times?.shom_iftor || '--:--'}</p>
          </motion.div>
        </div>
      )}

      <div className="p-6 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl">
        <h3 className="text-xl font-bold text-white mb-6">Bugungi namoz vaqtlari</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { name: 'Bomdod', time: times?.tong_saharlik },
            { name: 'Peshin', time: times?.peshin },
            { name: 'Asr', time: times?.asr },
            { name: 'Shom', time: times?.shom_iftor },
            { name: 'Xufton', time: times?.xufton },
          ].map((prayer, i) => (
            <div key={i} className="p-4 rounded-2xl bg-black/20 border border-white/5 text-center hover:bg-white/5 transition-colors">
              <p className="text-zinc-400 text-sm font-medium mb-2">{prayer.name}</p>
              <p className="text-xl font-bold text-white">{prayer.time || '--:--'}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
