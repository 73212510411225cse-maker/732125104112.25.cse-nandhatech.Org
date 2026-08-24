import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Database,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Copy,
  Check,
  Server,
  Terminal,
  UploadCloud,
  Sparkles,
  ExternalLink,
  X,
  Key,
  Globe,
  Radio,
  Layers,
} from 'lucide-react';
import { getDbLogs, onDbLogsChange, DbLog } from '../../lib/supabase';

interface SupabaseDatabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupabaseDatabaseModal: React.FC<SupabaseDatabaseModalProps> = ({ isOpen, onClose }) => {
  const {
    supabaseStatus,
    supabaseConfig,
    saveSupabaseConfig,
    syncDataWithSupabase,
    seedSupabaseDatabase,
    restaurants,
    foods,
    orders,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'status' | 'config' | 'schema' | 'logs'>('status');
  const [urlInput, setUrlInput] = useState(supabaseConfig.url || '');
  const [keyInput, setKeyInput] = useState(supabaseConfig.anonKey || '');
  const [isSaving, setIsSaving] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [copiedSchema, setCopiedSchema] = useState(false);
  const [logs, setLogs] = useState<DbLog[]>([]);

  useEffect(() => {
    setUrlInput(supabaseConfig.url || '');
    setKeyInput(supabaseConfig.anonKey || '');
  }, [supabaseConfig]);

  useEffect(() => {
    setLogs(getDbLogs());
    const unsubscribe = onDbLogsChange((updatedLogs) => {
      setLogs(updatedLogs);
    });
    return unsubscribe;
  }, []);

  if (!isOpen) return null;

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setStatusMessage(null);
    try {
      const res = await saveSupabaseConfig(urlInput.trim(), keyInput.trim());
      if (res.success) {
        setStatusMessage({ text: res.message, type: 'success' });
      } else {
        setStatusMessage({ text: res.message, type: 'error' });
      }
    } catch (err: any) {
      setStatusMessage({ text: err?.message || 'Failed to save configuration', type: 'error' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSeed = async () => {
    setIsSeeding(true);
    setStatusMessage(null);
    try {
      const res = await seedSupabaseDatabase();
      if (res.success) {
        setStatusMessage({ text: res.message, type: 'success' });
      } else {
        setStatusMessage({ text: res.message, type: 'error' });
      }
    } catch (err: any) {
      setStatusMessage({ text: err?.message || 'Seed failed', type: 'error' });
    } finally {
      setIsSeeding(false);
    }
  };

  const handleSync = async () => {
    setIsSyncing(true);
    setStatusMessage(null);
    try {
      const res = await syncDataWithSupabase();
      if (res.success) {
        setStatusMessage({ text: res.message, type: 'success' });
      } else {
        setStatusMessage({ text: res.message, type: 'error' });
      }
    } catch (err: any) {
      setStatusMessage({ text: err?.message || 'Sync failed', type: 'error' });
    } finally {
      setIsSyncing(false);
    }
  };

  const sqlSchemaSnippet = `-- 1. Execute this in your Supabase SQL Editor:
CREATE TABLE IF NOT EXISTS public.restaurants (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    tagline TEXT,
    cuisine JSONB DEFAULT '[]'::jsonb,
    rating NUMERIC(3, 2) DEFAULT 4.5,
    review_count INTEGER DEFAULT 0,
    delivery_time TEXT DEFAULT '20-30 min',
    distance TEXT DEFAULT '1.5 km',
    delivery_fee NUMERIC(6, 2) DEFAULT 2.99,
    min_order NUMERIC(6, 2) DEFAULT 10.00,
    price_range TEXT DEFAULT '$$',
    banner_image TEXT,
    logo_image TEXT,
    is_featured BOOLEAN DEFAULT false,
    is_neon_recommended BOOLEAN DEFAULT false,
    discount_badge TEXT,
    hygiene_score TEXT DEFAULT '98% Food Safety Certified',
    is_pure_veg BOOLEAN DEFAULT false,
    opening_hours TEXT DEFAULT '10:00 AM - 11:00 PM',
    address TEXT,
    categories JSONB DEFAULT '[]'::jsonb,
    reviews JSONB DEFAULT '[]'::jsonb,
    total_orders_served INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.food_items (
    id TEXT PRIMARY KEY,
    restaurant_id TEXT REFERENCES public.restaurants(id) ON DELETE CASCADE,
    restaurant_name TEXT,
    name TEXT NOT NULL,
    description TEXT,
    price NUMERIC(6, 2) NOT NULL,
    original_price NUMERIC(6, 2),
    image TEXT,
    category TEXT DEFAULT 'Main Course',
    rating NUMERIC(3, 2) DEFAULT 4.5,
    review_count INTEGER DEFAULT 0,
    prep_time TEXT DEFAULT '15-20 min',
    is_veg BOOLEAN DEFAULT false,
    is_chef_special BOOLEAN DEFAULT false,
    is_popular BOOLEAN DEFAULT false,
    is_trending BOOLEAN DEFAULT false,
    in_stock BOOLEAN DEFAULT true,
    spice_level INTEGER DEFAULT 0,
    ingredients JSONB DEFAULT '[]'::jsonb,
    nutrition JSONB DEFAULT '{"calories": 450, "protein": "20g", "carbs": "45g", "fat": "15g"}'::jsonb,
    available_addons JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.orders (
    id TEXT PRIMARY KEY,
    order_number TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    restaurant_id TEXT,
    restaurant_name TEXT,
    restaurant_image TEXT,
    items JSONB NOT NULL DEFAULT '[]'::jsonb,
    subtotal NUMERIC(8, 2) NOT NULL,
    discount_amount NUMERIC(8, 2) DEFAULT 0.00,
    coupon_code TEXT,
    delivery_fee NUMERIC(6, 2) DEFAULT 0.00,
    platform_fee NUMERIC(6, 2) DEFAULT 0.00,
    tax NUMERIC(6, 2) DEFAULT 0.00,
    tip NUMERIC(6, 2) DEFAULT 0.00,
    total NUMERIC(8, 2) NOT NULL,
    delivery_address JSONB NOT NULL,
    payment_method TEXT DEFAULT 'credit_card',
    payment_status TEXT DEFAULT 'paid',
    status TEXT DEFAULT 'Order Confirmed',
    estimated_arrival TEXT,
    delivery_notes TEXT,
    driver JSONB,
    chat_messages JSONB DEFAULT '[]'::jsonb,
    timeline JSONB NOT NULL,
    invoice_number TEXT,
    customer_rating INTEGER,
    customer_feedback TEXT
);

-- Enable RLS & Allow public policies
ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.food_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read restaurants" ON public.restaurants FOR ALL USING (true);
CREATE POLICY "Public read food items" ON public.food_items FOR ALL USING (true);
CREATE POLICY "Public read orders" ON public.orders FOR ALL USING (true);
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;`;

  const handleCopySchema = () => {
    navigator.clipboard.writeText(sqlSchemaSnippet);
    setCopiedSchema(true);
    setTimeout(() => setCopiedSchema(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-950/50 via-slate-900 to-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-wide">Supabase Database Backend</h3>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full flex items-center gap-1 font-semibold ${
                    supabaseStatus === 'connected'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : supabaseStatus === 'checking'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      supabaseStatus === 'connected'
                        ? 'bg-emerald-400 animate-pulse'
                        : supabaseStatus === 'checking'
                        ? 'bg-amber-400 animate-pulse'
                        : 'bg-slate-500'
                    }`}
                  />
                  {supabaseStatus === 'connected'
                    ? 'Connected Live'
                    : supabaseStatus === 'checking'
                    ? 'Connecting...'
                    : 'Local Cache Mode'}
                </span>
              </div>
              <p className="text-xs text-slate-400">PostgreSQL cloud storage & Real-time synchronization</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950/60 px-4 pt-2 gap-2 overflow-x-auto text-xs">
          <button
            onClick={() => setActiveTab('status')}
            className={`pb-2.5 px-3 font-semibold transition-all border-b-2 flex items-center gap-1.5 ${
              activeTab === 'status'
                ? 'border-emerald-400 text-emerald-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Server className="w-3.5 h-3.5" />
            <span>Overview & Sync</span>
          </button>

          <button
            onClick={() => setActiveTab('config')}
            className={`pb-2.5 px-3 font-semibold transition-all border-b-2 flex items-center gap-1.5 ${
              activeTab === 'config'
                ? 'border-emerald-400 text-emerald-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span>API Credentials</span>
          </button>

          <button
            onClick={() => setActiveTab('schema')}
            className={`pb-2.5 px-3 font-semibold transition-all border-b-2 flex items-center gap-1.5 ${
              activeTab === 'schema'
                ? 'border-emerald-400 text-emerald-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>SQL Schema</span>
          </button>

          <button
            onClick={() => setActiveTab('logs')}
            className={`pb-2.5 px-3 font-semibold transition-all border-b-2 flex items-center gap-1.5 ${
              activeTab === 'logs'
                ? 'border-emerald-400 text-emerald-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Live Query Logs ({logs.length})</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* Status Message Notification */}
          {statusMessage && (
            <div
              className={`p-3 rounded-2xl text-xs flex items-start gap-2.5 ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-300'
                  : statusMessage.type === 'error'
                  ? 'bg-red-500/10 border border-red-500/30 text-red-300'
                  : 'bg-cyan-500/10 border border-cyan-500/30 text-cyan-300'
              }`}
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
              ) : (
                <XCircle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
              )}
              <span className="leading-relaxed">{statusMessage.text}</span>
            </div>
          )}

          {/* TAB 1: STATUS & QUICK ACTIONS */}
          {activeTab === 'status' && (
            <div className="space-y-4">
              {/* Status Overview Card */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                    <Radio className="w-4 h-4 text-emerald-400" />
                    <span>Database Status</span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {supabaseConfig.url ? 'Supabase Project Attached' : 'No Supabase URL Configured'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800/80 text-center">
                    <p className="text-[10px] text-slate-400 uppercase font-mono">Restaurants</p>
                    <p className="text-sm font-bold text-white mt-0.5">{restaurants.length}</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800/80 text-center">
                    <p className="text-[10px] text-slate-400 uppercase font-mono">Menu Dishes</p>
                    <p className="text-sm font-bold text-orange-400 mt-0.5">{foods.length}</p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800/80 text-center">
                    <p className="text-[10px] text-slate-400 uppercase font-mono">Orders Logged</p>
                    <p className="text-sm font-bold text-purple-400 mt-0.5">{orders.length}</p>
                  </div>
                </div>

                {supabaseConfig.url && (
                  <div className="pt-2 border-t border-slate-850 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Endpoint:</span>
                    <span className="font-mono text-emerald-400 truncate max-w-[260px]">{supabaseConfig.url}</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Database Operations</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    onClick={handleSeed}
                    disabled={isSeeding || isSyncing}
                    className="p-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-950 transition-all cursor-pointer"
                  >
                    {isSeeding ? <RefreshCw className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
                    <span>Seed Catalog to Supabase</span>
                  </button>

                  <button
                    onClick={handleSync}
                    disabled={isSyncing || isSeeding}
                    className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-750 disabled:opacity-50 text-slate-100 text-xs font-bold flex items-center justify-center gap-2 border border-slate-700 transition-all cursor-pointer"
                  >
                    {isSyncing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                    <span>Refresh & Pull from DB</span>
                  </button>
                </div>
              </div>

              {/* How it works info */}
              <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-850 space-y-1.5 text-xs text-slate-400">
                <p className="font-semibold text-slate-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Persistent & Realtime Ready</span>
                </p>
                <p className="text-[11px] leading-relaxed">
                  Every order placed, dish reviewed, or menu stock updated automatically syncs with your Supabase PostgreSQL instance. When no remote database is configured, NeonBite smoothly falls back to fast local storage.
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: CONFIGURATION */}
          {activeTab === 'config' && (
            <form onSubmit={handleSaveConfig} className="space-y-4">
              <div className="space-y-1 text-xs text-slate-300">
                <label className="font-bold flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Supabase Project URL</span>
                </label>
                <input
                  type="url"
                  placeholder="https://your-project.supabase.co"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:outline-none text-xs text-white placeholder-slate-600 font-mono"
                />
                <p className="text-[10px] text-slate-500">Found in your Supabase Project Settings → API → Project URL</p>
              </div>

              <div className="space-y-1 text-xs text-slate-300">
                <label className="font-bold flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Supabase Anon (Public) Key</span>
                </label>
                <input
                  type="password"
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-850 focus:border-emerald-500 focus:outline-none text-xs text-white placeholder-slate-600 font-mono"
                />
                <p className="text-[10px] text-slate-500">Found in Project Settings → API → Project API keys (`anon` / `public`)</p>
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  {isSaving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>Save & Test Connection</span>
                </button>

                {(urlInput || keyInput) && (
                  <button
                    type="button"
                    onClick={() => {
                      setUrlInput('');
                      setKeyInput('');
                      saveSupabaseConfig('', '');
                      setStatusMessage({ text: 'Cleared custom credentials. Using local mode.', type: 'info' });
                    }}
                    className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-all"
                  >
                    Clear
                  </button>
                )}
              </div>
            </form>
          )}

          {/* TAB 3: SQL SCHEMA */}
          {activeTab === 'schema' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-300 font-medium">
                  Run this SQL in your Supabase SQL Editor to create tables:
                </p>
                <button
                  onClick={handleCopySchema}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-[11px] font-bold flex items-center gap-1.5 transition-all"
                >
                  {copiedSchema ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy SQL</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-emerald-300/90 overflow-x-auto max-h-64 leading-relaxed">
                {sqlSchemaSnippet}
              </pre>

              <p className="text-[10px] text-slate-500 leading-relaxed">
                Also saved in <code className="text-emerald-400">supabase_schema.sql</code> in the project root directory.
              </p>
            </div>
          )}

          {/* TAB 4: QUERY LOGS */}
          {activeTab === 'logs' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400 pb-1 border-b border-slate-800">
                <span>Recent Database Operations ({logs.length})</span>
                <span className="text-[10px] font-mono">Live Listener</span>
              </div>

              {logs.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500 font-mono">
                  No database queries logged yet. Perform an action like placing an order or testing the connection.
                </div>
              ) : (
                <div className="space-y-1.5 max-h-64 overflow-y-auto font-mono text-[11px]">
                  {logs.map((l) => (
                    <div
                      key={l.id}
                      className="p-2 rounded-xl bg-slate-950 border border-slate-850 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 overflow-hidden">
                        <span
                          className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase ${
                            l.action === 'INSERT'
                              ? 'bg-purple-500/20 text-purple-300'
                              : l.action === 'UPDATE'
                              ? 'bg-amber-500/20 text-amber-300'
                              : l.action === 'SELECT'
                              ? 'bg-cyan-500/20 text-cyan-300'
                              : 'bg-emerald-500/20 text-emerald-300'
                          }`}
                        >
                          {l.action}
                        </span>
                        <span className="text-slate-300 truncate">{l.details || l.table}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 text-[10px]">
                        <span
                          className={`px-1 rounded ${
                            l.status === 'success'
                              ? 'text-emerald-400'
                              : l.status === 'error'
                              ? 'text-red-400'
                              : 'text-amber-400'
                          }`}
                        >
                          {l.status}
                        </span>
                        <span className="text-slate-500">{l.timestamp}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs">
          <a
            href="https://supabase.com/dashboard"
            target="_blank"
            rel="noreferrer"
            className="text-slate-400 hover:text-emerald-400 flex items-center gap-1 transition-colors"
          >
            <span>Supabase Dashboard</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition-all"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
