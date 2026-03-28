"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { Camera, Shirt, Sparkles, Upload, CloudSun, Calendar, Loader2, ShoppingBag, ArrowDownUp, Settings as SettingsIcon, MapPin, UserIcon, CalendarDays, Check } from "lucide-react";
import { getWardrobeItems, addWardrobeItem, wearItems, ClothingItem } from "@/lib/mockDb";
import { minimaxVisionExtract, minimaxOrchestrateOutfit, minimaxShoppingRecommendations, OutfitRecommendation, ShoppingRecommendation } from "@/lib/minimax";
import { signIn, signOut, useSession } from "next-auth/react";

export type GenderPreference = 'unisex' | 'male' | 'female';

export interface UserSettings {
  location: string;
  gender: GenderPreference;
  calendarConnected: boolean;
  upcomingEvent?: string;
  isCalendarLoaded?: boolean;
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<'capture' | 'wardrobe' | 'daily' | 'shopping'>('daily');
  const [wardrobeRefreshKey, setWardrobeRefreshKey] = useState(0);
  const [dailyRefreshKey, setDailyRefreshKey] = useState(0);
  const [showSettings, setShowSettings] = useState(false);

  const [userSettings, setUserSettings] = useState<UserSettings>({
    location: 'San Francisco, CA',
    gender: 'unisex',
    calendarConnected: false,
    isCalendarLoaded: false
  });

  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === 'loading') return;

    if (status === 'authenticated') {
      setUserSettings(prev => ({ ...prev, calendarConnected: true, isCalendarLoaded: false }));
      fetch('/api/calendar')
        .then(res => res.json())
        .then(data => {
          if (data && data.title) {
            setUserSettings(prev => ({ ...prev, upcomingEvent: data.title, isCalendarLoaded: true }));
          } else {
            setUserSettings(prev => ({ ...prev, upcomingEvent: 'No events scheduled', isCalendarLoaded: true }));
          }
          setDailyRefreshKey(k => k + 1);
        })
        .catch(err => {
          console.error("Failed to fetch calendar", err);
          setUserSettings(prev => ({ ...prev, upcomingEvent: 'No events scheduled', isCalendarLoaded: true }));
          setDailyRefreshKey(k => k + 1);
        });
    } else {
      setUserSettings(prev => ({ ...prev, calendarConnected: false, upcomingEvent: undefined, isCalendarLoaded: true }));
      setDailyRefreshKey(k => k + 1);
    }
  }, [status]);

  const handleCaptured = () => {
    setWardrobeRefreshKey(prev => prev + 1);
    setDailyRefreshKey(prev => prev + 1);
    setActiveTab('wardrobe');
  };

  const handleSettingsSave = () => {
    setShowSettings(false);
    // Force a data refresh when settings close to update AI recommendations
    setDailyRefreshKey(prev => prev + 1);
  };

  return (
    <div className="flex flex-col h-full w-full relative pb-20">
      {/* Header */}
      <header className="px-6 py-4 flex items-center justify-between sticky top-0 bg-white/80 dark:bg-black/80 backdrop-blur-md z-10 border-b border-gray-100 dark:border-gray-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-neutral-900 to-neutral-500 dark:from-white dark:to-neutral-400">FitSnap</h1>
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Powered by MiniMax AI</p>
        </div>
        <button onClick={() => setShowSettings(true)} className="p-2 bg-gray-50 dark:bg-neutral-800 border border-gray-100 dark:border-neutral-700 rounded-full text-gray-500 hover:text-black dark:hover:text-white transition-colors">
          <SettingsIcon size={20} />
        </button>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-6">
        <div className={activeTab === 'capture' ? 'block h-full' : 'hidden'}><CaptureView onCaptured={handleCaptured} /></div>
        <div className={activeTab === 'wardrobe' ? 'block h-full' : 'hidden'}><WardrobeView refreshKey={wardrobeRefreshKey} /></div>
        <div className={activeTab === 'daily' ? 'block h-full' : 'hidden'}><DailyView refreshKey={dailyRefreshKey} userSettings={userSettings} onWorn={() => setWardrobeRefreshKey(prev => prev + 1)} /></div>
        <div className={activeTab === 'shopping' ? 'block h-full' : 'hidden'}><ShoppingView refreshKey={wardrobeRefreshKey} userSettings={userSettings} /></div>
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 w-full max-w-[480px] bg-white/95 dark:bg-neutral-900/95 backdrop-blur-xl border-t border-gray-100 dark:border-gray-800 flex items-center justify-around px-2 pb-8 pt-4 z-[999] pointer-events-auto">
        <NavItem
          icon={<Camera size={22} />}
          label="Capture"
          isActive={activeTab === 'capture'}
          onClick={() => setActiveTab('capture')}
        />
        <NavItem
          icon={<Shirt size={22} />}
          label="Wardrobe"
          isActive={activeTab === 'wardrobe'}
          onClick={() => setActiveTab('wardrobe')}
        />
        <NavItem
          icon={<Sparkles size={22} />}
          label="Daily AI"
          isActive={activeTab === 'daily'}
          onClick={() => setActiveTab('daily')}
        />
        <NavItem
          icon={<ShoppingBag size={22} />}
          label="Shopping"
          isActive={activeTab === 'shopping'}
          onClick={() => setActiveTab('shopping')}
        />
      </nav>

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-[1000] bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center animate-in fade-in">
          <div className="bg-white dark:bg-neutral-900 w-full max-w-[480px] rounded-t-3xl sm:rounded-3xl p-6 pb-12 shadow-2xl animate-in slide-in-from-bottom-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Preferences</h2>
              <button onClick={handleSettingsSave} className="text-gray-600 dark:text-gray-300 font-bold bg-gray-100 dark:bg-neutral-800 px-4 py-1.5 rounded-full text-sm hover:scale-105 transition-transform">Save</button>
            </div>

            <div className="flex flex-col gap-6">
              {/* Location */}
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5"><MapPin size={14} /> Location</label>
                <div className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={userSettings.location}
                    onChange={e => setUserSettings({ ...userSettings, location: e.target.value })}
                    className="flex-1 bg-gray-50 dark:bg-neutral-800 border border-gray-100 dark:border-neutral-700 rounded-xl px-4 py-2.5 text-sm font-medium outline-none focus:border-indigo-500 transition-colors"
                  />
                  <button onClick={() => setUserSettings({ ...userSettings, location: 'San Francisco, CA' })} className="px-4 py-2.5 bg-gray-100 dark:bg-neutral-800 text-xs font-bold rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-200 uppercase tracking-wider transition-colors">Reset</button>
                </div>
              </div>

              {/* Gender */}
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5"><UserIcon size={14} /> Attire Style</label>
                <div className="flex bg-gray-50 dark:bg-neutral-800 rounded-xl p-1 gap-1 border border-gray-100 dark:border-neutral-700">
                  {(['unisex', 'male', 'female'] as GenderPreference[]).map(g => (
                    <button
                      key={g}
                      onClick={() => setUserSettings({ ...userSettings, gender: g })}
                      className={`flex-1 py-2 text-sm font-bold rounded-lg capitalize transition-all ${userSettings.gender === g ? 'bg-white dark:bg-neutral-700 shadow-sm text-black dark:text-white' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Calendar */}
              <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 flex items-center gap-1.5"><CalendarDays size={14} /> Integrations</label>
                <div className="flex items-center justify-between bg-gray-50 dark:bg-neutral-800 border border-gray-100 dark:border-neutral-700 p-4 rounded-xl">
                  <div className="flex items-center gap-3">
                    <Calendar size={20} className={userSettings.calendarConnected ? "text-indigo-500" : "text-gray-400"} />
                    <span className="font-bold text-sm">Google Calendar</span>
                  </div>
                  <button
                    onClick={() => {
                      if (status === 'authenticated') signOut();
                      else signIn("google");
                    }}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-colors ${status === 'authenticated' ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30' : 'bg-black dark:bg-white text-white dark:text-black border border-transparent'}`}
                  >
                    {status === 'loading' ? '...' : status === 'authenticated' ? 'Disconnect' : 'Connect'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function NavItem({ icon, label, isActive, onClick }: { icon: React.ReactNode, label: string, isActive: boolean, onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center gap-1.5 transition-colors ${isActive ? 'text-black dark:text-white' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'} w-1/4`}
    >
      <div className={`p-2.5 rounded-2xl transition-all ${isActive ? 'bg-black/5 dark:bg-white/10 scale-110' : 'scale-100'}`}>
        {icon}
      </div>
      <span className={`text-[9px] tracking-wide ${isActive ? 'font-bold' : 'font-semibold'}`}>{label}</span>
    </button>
  );
}

// -------------------------------------------------------------
// Capture View
// -------------------------------------------------------------

function CaptureView({ onCaptured }: { onCaptured: () => void }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<'idle' | 'analyzing' | 'confirm'>('idle');
  const [visionResult, setVisionResult] = useState<{ category: any, label: string, color: string, imageUrl: string } | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setState('analyzing');
      const file = e.target.files[0];

      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = reader.result as string;
        try {
          const result = await minimaxVisionExtract(base64Data);
          setVisionResult({ ...result, imageUrl: base64Data });
          setState('confirm');
        } catch (err: any) {
          console.error(err);
          alert(err.message || "Failed to analyze image");
          setState('idle');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!visionResult) return;
    setState('analyzing');
    await addWardrobeItem({
      image_url: visionResult.imageUrl,
      category: visionResult.category,
      label: visionResult.label,
      color: visionResult.color
    });
    onCaptured();
  };

  return (
    <div className="flex flex-col items-center justify-center h-full animate-in fade-in duration-300">
      <h2 className="text-2xl font-bold mb-2">Add to Wardrobe</h2>
      <p className="text-center text-gray-500 text-sm max-w-[280px] mb-8">
        MiniMax Vision MCP will automatically categorize and tag your items.
      </p>

      {state === 'idle' && (
        <div
          onClick={() => fileInputRef.current?.click()}
          className="w-full max-w-sm aspect-square border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-3xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 dark:hover:bg-neutral-800/50 transition-colors"
        >
          <div className="w-20 h-20 bg-black/5 dark:bg-white/10 rounded-full flex items-center justify-center text-black dark:text-white mb-4 shadow-sm">
            <Upload size={32} />
          </div>
          <span className="font-semibold text-lg">Tap to Upload</span>
          <span className="text-sm text-gray-400 mt-1">or take a photo</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileChange}
          />
        </div>
      )}

      {state === 'analyzing' && (
        <div className="flex flex-col items-center justify-center mt-12">
          <Loader2 size={48} className="animate-spin text-neutral-800 dark:text-neutral-200 mb-6" />
          <p className="text-lg font-semibold animate-pulse">MiniMax is analyzing...</p>
        </div>
      )}

      {state === 'confirm' && visionResult && (
        <div className="w-full max-w-sm flex flex-col items-center">
          <div className="w-48 aspect-square rounded-3xl overflow-hidden mb-6 shadow-lg border border-gray-200 dark:border-gray-800">
            <img src={visionResult.imageUrl} alt="Uploaded item" className="w-full h-full object-cover" />
          </div>

          <div className="w-full bg-gray-50 dark:bg-neutral-800/50 p-5 rounded-2xl mb-6 border border-gray-100 dark:border-neutral-800">
            <div className="mb-4">
              <label className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">AI Generated Label</label>
              <input type="text" value={visionResult.label} onChange={e => setVisionResult({ ...visionResult, label: e.target.value })} className="w-full bg-transparent border-b border-gray-200 dark:border-gray-600 py-1 font-semibold outline-none focus:border-black dark:focus:border-white transition-colors text-base" />
            </div>
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Category</label>
                <select value={visionResult.category} onChange={e => setVisionResult({ ...visionResult, category: e.target.value as any })} className="w-full bg-transparent border-b border-gray-200 dark:border-gray-600 py-1 text-sm outline-none font-medium">
                  <option value="top">Top</option>
                  <option value="bottom">Bottom</option>
                  <option value="outerwear">Outerwear</option>
                  <option value="footwear">Footwear</option>
                  <option value="headwear">Headwear</option>
                  <option value="eyewear">Eyewear</option>
                  <option value="jewelry">Jewelry</option>
                </select>
              </div>
              <div className="flex-1">
                <label className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Color</label>
                <input type="text" value={visionResult.color} onChange={e => setVisionResult({ ...visionResult, color: e.target.value })} className="w-full bg-transparent border-b border-gray-200 dark:border-gray-600 py-1 text-sm outline-none font-medium" />
              </div>
            </div>
          </div>

          <button onClick={handleSave} className="w-full bg-black dark:bg-white text-white dark:text-black py-4 rounded-xl font-bold shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-transform">
            Save to Wardrobe
          </button>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// Wardrobe View
// -------------------------------------------------------------

type SortOption = 'recent' | 'frequent' | 'category' | 'color';

function WardrobeView({ refreshKey }: { refreshKey: number }) {
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<SortOption>('recent');

  useEffect(() => {
    getWardrobeItems().then(data => {
      setItems(data);
      setLoading(false);
    });
  }, [refreshKey]);

  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => {
      if (sortBy === 'recent') {
        const dateA = a.last_worn ? new Date(a.last_worn).getTime() : 0;
        const dateB = b.last_worn ? new Date(b.last_worn).getTime() : 0;
        return dateB - dateA; // descending
      }
      if (sortBy === 'frequent') {
        return b.wear_count - a.wear_count; // descending
      }
      if (sortBy === 'category') {
        return a.category.localeCompare(b.category);
      }
      if (sortBy === 'color') {
        return a.color.localeCompare(b.color);
      }
      return 0;
    });
  }, [items, sortBy]);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 pb-20">
      <div className="flex flex-col gap-4 mb-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Your Wardrobe</h2>
          <span className="bg-gray-100 dark:bg-neutral-800 text-xs font-bold px-3 py-1 rounded-full">{items.length} Items</span>
        </div>

        {/* Sort Controls */}
        <div className="flex items-center gap-2 bg-gray-50 dark:bg-neutral-900 border border-gray-100 dark:border-neutral-800 p-1.5 rounded-xl">
          <ArrowDownUp size={16} className="text-gray-400 ml-2" />
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as SortOption)}
            className="flex-1 bg-transparent text-sm font-medium outline-none py-1.5 px-2 appearance-none"
          >
            <option value="recent">Most Recently Worn</option>
            <option value="frequent">Most Often Worn</option>
            <option value="category">Category (A-Z)</option>
            <option value="color">Color (A-Z)</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center mt-20"><Loader2 className="animate-spin text-gray-400" /></div>
      ) : items.length === 0 ? (
        <div className="text-center mt-20 text-gray-500">No items found. Add some!</div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {sortedItems.map((item) => (
            <div key={item.id} className="aspect-[4/5] bg-gray-100 dark:bg-neutral-800 rounded-2xl flex flex-col justify-end p-0 overflow-hidden relative group shadow-sm border border-black/5 dark:border-white/5">
              <img src={item.image_url} alt={item.label} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
              <div className="relative z-20 text-white p-3">
                <span className="text-[9px] uppercase font-bold tracking-widest bg-white/20 backdrop-blur-md px-2 py-0.5 rounded-sm inline-block mb-1.5 shadow-sm">{item.category}</span>
                <p className="font-semibold text-sm leading-tight text-shadow drop-shadow-md">{item.label}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-[10px] text-gray-300 opacity-80">{item.color}</span>
                  <span className="text-[10px] text-gray-300 opacity-80">• Worn {item.wear_count}x</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// Daily View
// -------------------------------------------------------------

function DailyView({ refreshKey, userSettings, onWorn }: { refreshKey: number, userSettings: UserSettings, onWorn: () => void }) {
  const [outfit, setOutfit] = useState<OutfitRecommendation | null>(null);
  const [loading, setLoading] = useState(true);
  const [chatInput, setChatInput] = useState('');
  const [isChatting, setIsChatting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [wornSuccess, setWornSuccess] = useState(false);

  // Dynamically build ContextParams from userSettings
  const contextParams = useMemo(() => {
    let eventTitle = 'No events scheduled';
    let dressCode = 'Smart Casual';

    if (!userSettings.isCalendarLoaded) {
      eventTitle = 'Checking calendar...';
    } else if (userSettings.calendarConnected && userSettings.upcomingEvent && userSettings.upcomingEvent !== 'No events scheduled') {
      eventTitle = userSettings.upcomingEvent;
      dressCode = 'Event Appropriate';
    }

    return {
      weather: { temp: 68, condition: 'Sunny', location: userSettings.location },
      event: { title: eventTitle, dress_code: dressCode },
      gender: userSettings.gender
    };
  }, [userSettings]);

  const fetchRecommendations = async (input?: string) => {
    if (!userSettings.isCalendarLoaded) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const wardrobeItems = await getWardrobeItems();
      const result = await minimaxOrchestrateOutfit(wardrobeItems, contextParams, input);
      setOutfit(result);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchRecommendations();
  }, [refreshKey]);

  const handleChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setIsChatting(true);
    await fetchRecommendations(chatInput);
    setIsChatting(false);
    setChatInput('');
  };

  const handleWear = async () => {
    if (!outfit) return;
    await wearItems(outfit.primary.map(i => i.id));
    setWornSuccess(true);
    onWorn();
    setTimeout(() => setWornSuccess(false), 3000);
  };

  return (
    <div className="animate-in fade-in zoom-in-95 duration-400 flex flex-col h-full min-h-[70vh]">
      <div className="bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950/40 dark:to-blue-900/20 p-5 rounded-3xl mb-6 shadow-sm border border-indigo-100/50 dark:border-indigo-500/10 relative overflow-hidden">
        {/* Decorative circle */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl"></div>
        <div className="flex justify-between items-start relative z-10">
          <div className="flex items-start gap-3">
            <div className="bg-white/60 dark:bg-black/40 p-2.5 rounded-xl shadow-sm border border-white/40 dark:border-white/5 backdrop-blur-md">
              <Calendar size={20} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <p className="text-xs text-indigo-900/60 dark:text-indigo-200/60 font-bold uppercase tracking-wider mb-0.5">Up Next</p>
              <h2 className="text-xl font-bold text-indigo-950 dark:text-indigo-100 leading-tight">{contextParams.event.title}</h2>
            </div>
          </div>
          <div className="text-right flex flex-col items-end">
            <div className="flex items-center gap-1.5 text-indigo-950 dark:text-indigo-100">
              <CloudSun size={18} />
              <h2 className="text-xl font-bold">{contextParams.weather.temp}°</h2>
            </div>
            <p className="text-xs text-indigo-900/60 dark:text-indigo-200/60 font-bold tracking-wide">{contextParams.weather.condition}</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 rounded-3xl bg-gray-50 dark:bg-neutral-800/30 border border-gray-100 dark:border-neutral-800 flex flex-col items-center justify-center p-6">
          <Loader2 className="animate-spin mb-4 text-indigo-500" size={32} />
          <p className="font-medium animate-pulse text-indigo-900/70 dark:text-indigo-200/70">MiniMax AI is styling you...</p>
        </div>
      ) : errorMsg ? (
        <div className="flex-1 rounded-3xl flex items-center justify-center text-red-500 bg-red-50 dark:bg-red-900/10 p-6 text-center text-sm font-medium border border-red-100 dark:border-red-900/30">
          {errorMsg}
        </div>
      ) : outfit && outfit.primary.length > 0 ? (
        <div className="flex-1 flex flex-col gap-4 relative pb-16">
          <div className="flex-1 rounded-3xl bg-gray-50 dark:bg-neutral-800/30 border border-gray-100 dark:border-neutral-800 overflow-hidden relative shadow-inner min-h-[300px]">
            <div className="absolute inset-0 grid grid-cols-2 gap-2 p-2 auto-rows-fr">
              {outfit.primary.map((item, idx) => (
                <div key={idx} className={`relative rounded-2xl overflow-hidden shadow-sm ${idx === 0 ? 'col-span-2 row-span-2' : ''}`}>
                  <img src={item.image_url} alt={item.label} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-neutral-900 p-4 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800 mb-2">
            <div className="flex items-start gap-3">
              <Sparkles className="text-indigo-500 mt-1 flex-shrink-0" size={18} />
              <p className="text-sm font-medium leading-relaxed">{outfit.reasoning}</p>
            </div>
          </div>

          <button
            onClick={handleWear}
            disabled={wornSuccess}
            className={`w-full py-4 rounded-2xl font-bold shadow-lg transition-all flex items-center justify-center gap-2 mb-10 ${wornSuccess ? 'bg-green-500 text-white cursor-not-allowed scale-[0.98]' : 'bg-black dark:bg-white text-white dark:text-black hover:scale-[1.02] active:scale-[0.98]'}`}
          >
            {wornSuccess ? (
              <><Check size={20} className="stroke-[3]" /> Logged in Wardrobe!</>
            ) : (
              <><Shirt size={20} /> I Wore It!</>
            )}
          </button>

          {/* AI Chat Bar */}
          <form onSubmit={handleChat} className="absolute -bottom-2 left-0 right-0 bg-white/95 dark:bg-black/95 backdrop-blur-xl border border-gray-200 dark:border-gray-700 p-1.5 rounded-full flex items-center shadow-xl">
            <input
              type="text"
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              placeholder="Refine with MiniMax AI..."
              className="flex-1 bg-transparent px-4 text-sm font-medium outline-none disabled:opacity-50"
              disabled={isChatting}
            />
            <button
              type="submit"
              disabled={!chatInput.trim() || isChatting}
              className="w-10 h-10 rounded-full bg-black dark:bg-white text-white dark:text-black flex items-center justify-center disabled:opacity-50 transition-transform active:scale-90"
            >
              {isChatting ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            </button>
          </form>
        </div>
      ) : (
        <div className="flex-1 rounded-3xl flex items-center justify-center text-gray-400 bg-gray-50 dark:bg-neutral-900">
          Not enough items in wardrobe to create an outfit.
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// Shopping View
// -------------------------------------------------------------

function ShoppingView({ refreshKey, userSettings }: { refreshKey: number, userSettings: UserSettings }) {
  const [recommendations, setRecommendations] = useState<ShoppingRecommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchShopping = async () => {
      setLoading(true);
      setErrorMsg('');
      const wardrobeItems = await getWardrobeItems();
      try {
        const result = await minimaxShoppingRecommendations(wardrobeItems, userSettings.gender);
        setRecommendations(result);
      } catch (e: any) {
        console.error(e);
        setErrorMsg(e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchShopping();
  }, [refreshKey, userSettings.gender]); // re-fetch if gender preference changes

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 pb-20">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-bold">Discover</h2>
        <Sparkles className="text-indigo-500" size={24} />
      </div>
      <p className="text-sm text-gray-500 mb-6">Curated pieces to fill gaps in your wardrobe, selected by MiniMax AI.</p>

      {loading ? (
        <div className="flex flex-col items-center justify-center mt-20">
          <Loader2 className="animate-spin text-indigo-500 mb-4" size={32} />
          <p className="text-sm font-medium text-gray-500 animate-pulse">Analyzing your style patterns...</p>
        </div>
      ) : errorMsg ? (
        <div className="text-center mt-20 text-red-500 text-sm font-medium border border-red-100 dark:border-red-900/30 p-4 rounded-xl">
          {errorMsg}
        </div>
      ) : recommendations.length === 0 ? (
        <div className="text-center mt-20 text-gray-500">No recommendations available.</div>
      ) : (
        <div className="flex flex-col gap-6">
          {recommendations.map((rec, idx) => (
            <div key={idx} className="bg-white dark:bg-neutral-900 rounded-3xl overflow-hidden shadow-sm border border-gray-100 dark:border-neutral-800 flex flex-col">
              <div className="h-64 relative bg-gray-100 dark:bg-neutral-800">
                <img src={rec.image_url} alt={rec.name} className="w-full h-full object-cover" />
                <div className="absolute top-3 left-3 bg-white/90 dark:bg-black/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm">
                  {rec.category}
                </div>
              </div>
              <div className="p-5">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg leading-tight pr-4">{rec.name}</h3>
                  <p className="font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-0.5 rounded text-sm">${rec.price}</p>
                </div>
                {rec.brand && <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-3">{rec.brand}</p>}

                <div className="bg-gradient-to-r from-gray-50 to-white dark:from-neutral-800 dark:to-neutral-900 p-3 rounded-xl border border-gray-100 dark:border-neutral-800 mt-2">
                  <p className="text-sm text-gray-600 dark:text-gray-300 italic"><span className="font-semibold text-indigo-500 dark:text-indigo-400 not-italic mr-1">Why?</span> {rec.reason}</p>
                </div>

                <button className="w-full mt-4 bg-black dark:bg-white text-white dark:text-black py-3 rounded-xl font-bold shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-transform">
                  Find Similar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
