import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Users,
  Wrench,
  Settings,
  Mail,
  Save,
  ShieldCheck,
} from 'lucide-react';
import { adminAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { TOOLS_BY_SLUG } from '../data/toolsRegistry';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { useSEO } from '../hooks/useSEO';

const TABS = [
  { id: 'overview', label: 'Analytics Overview', icon: BarChart3 },
  { id: 'users', label: 'User Management', icon: Users },
  { id: 'tools', label: 'Tool Controls', icon: Wrench },
  { id: 'settings', label: 'Site Settings', icon: Settings },
  { id: 'messages', label: 'Contact Inbox', icon: Mail },
];

export default function AdminDashboardPage() {
  const { refreshConfig } = useAuth();
  const { toast } = useToast();

  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [tools, setTools] = useState([]);
  const [settings, setSettings] = useState(null);
  const [messages, setMessages] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);

  useSEO({
    title: 'Admin Dashboard',
    description: 'UtilityHub administrator controls for analytics, users, tools, and site settings.',
    path: '/admin',
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [ovRes, uRes, tRes, sRes, mRes] = await Promise.all([
        adminAPI.getOverview(),
        adminAPI.listUsers(),
        adminAPI.listTools(),
        adminAPI.getSettings(),
        adminAPI.listMessages(),
      ]);
      setOverview(ovRes.data.overview);
      setUsers(uRes.data.users || []);
      setTools(tRes.data.tools || []);
      setSettings(sRes.data.settings || null);
      setMessages(mRes.data.messages || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Admin authorization failed or server unreachable.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleUserUpdate = async (id, patch) => {
    try {
      const { data } = await adminAPI.updateUser(id, patch);
      setUsers((prev) => prev.map((u) => (u.id === id ? data.user : u)));
      toast.success('User updated.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update user.');
    }
  };

  const handleToolToggle = async (slug, currentEnabled) => {
    try {
      const { data } = await adminAPI.updateTool(slug, { enabled: !currentEnabled });
      setTools((prev) => prev.map((t) => (t.slug === slug ? data.tool : t)));
      refreshConfig();
      toast.success(`${data.tool.name} ${data.tool.enabled ? 'enabled' : 'disabled'}.`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to toggle tool.');
    }
  };

  const handleSaveSiteSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const { data } = await adminAPI.updateSettings(settings);
      setSettings(data.settings);
      refreshConfig();
      toast.success('Site settings updated.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save site settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return true;
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-2.5">
        <ShieldCheck className="h-6 w-6 text-brand-600 dark:text-brand-400" />
        <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <div className="surface-card p-3 space-y-1">
            {TABS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                    tab === t.id
                      ? 'bg-brand-600 text-white'
                      : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 space-y-6">
          {loading ? (
            <LoadingSpinner label="Loading admin console..." />
          ) : (
            <>
              {tab === 'overview' && overview && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="surface-card p-5">
                      <p className="text-xs text-zinc-500">Registered Users</p>
                      <p className="mt-1 text-2xl font-bold">{overview.totalUsers}</p>
                    </div>
                    <div className="surface-card p-5">
                      <p className="text-xs text-zinc-500">Total Tool Uses</p>
                      <p className="mt-1 text-2xl font-bold">{overview.totalUsage}</p>
                    </div>
                    <div className="surface-card p-5">
                      <p className="text-xs text-zinc-500">Last 7 Days Usage</p>
                      <p className="mt-1 text-2xl font-bold">{overview.recentUsageCount}</p>
                    </div>
                    <div className="surface-card p-5">
                      <p className="text-xs text-zinc-500">Unread Contact Messages</p>
                      <p className="mt-1 text-2xl font-bold">{overview.unreadMessages}</p>
                    </div>
                  </div>

                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="surface-card p-5">
                      <h2 className="mb-3 text-sm font-semibold">Popular Tools</h2>
                      {overview.popularTools?.length > 0 ? (
                        <ul className="space-y-2 text-xs">
                          {overview.popularTools.map((item) => (
                            <li key={item._id} className="flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-2 dark:bg-zinc-950">
                              <span className="font-medium">
                                {TOOLS_BY_SLUG[item._id]?.name || item._id}
                              </span>
                              <span className="font-mono font-semibold text-brand-600 dark:text-brand-400">
                                {item.count}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-xs text-zinc-500">No tool usage recorded yet.</p>
                      )}
                    </div>

                    <div className="surface-card p-5">
                      <h2 className="mb-3 text-sm font-semibold">Usage by Category</h2>
                      {overview.categoryBreakdown?.length > 0 ? (
                        <div className="space-y-3 text-xs">
                          {overview.categoryBreakdown.map((cat) => {
                            const pct = overview.totalUsage
                              ? Math.round((cat.count / overview.totalUsage) * 100)
                              : 0;
                            return (
                              <div key={cat._id}>
                                <div className="mb-1 flex justify-between">
                                  <span className="capitalize font-medium">{cat._id}</span>
                                  <span className="text-zinc-500">{cat.count} ({pct}%)</span>
                                </div>
                                <div className="h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                                  <div className="h-full bg-brand-600" style={{ width: `${pct}%` }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-xs text-zinc-500">No category data yet.</p>
                      )}
                    </div>
                  </div>
                </>
              )}

              {tab === 'users' && (
                <div className="surface-card p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-sm font-semibold">Registered Users ({filteredUsers.length})</h2>
                    <input
                      type="search"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Search by name or email..."
                      className="input-field !w-64 text-xs"
                    />
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800">
                        <tr>
                          <th className="py-2 pr-4">User</th>
                          <th className="py-2 pr-4">Role</th>
                          <th className="py-2 pr-4">Plan</th>
                          <th className="py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                        {filteredUsers.map((u) => (
                          <tr key={u.id}>
                            <td className="py-2.5 pr-4">
                              <p className="font-medium">{u.name}</p>
                              <p className="text-[11px] text-zinc-500">{u.email}</p>
                            </td>
                            <td className="py-2.5 pr-4">
                              <select
                                value={u.role}
                                onChange={(e) => handleUserUpdate(u.id, { role: e.target.value })}
                                className="input-field !w-24 !py-1 text-xs"
                              >
                                <option value="user">user</option>
                                <option value="admin">admin</option>
                              </select>
                            </td>
                            <td className="py-2.5 pr-4">
                              <select
                                value={u.plan}
                                onChange={(e) => handleUserUpdate(u.id, { plan: e.target.value })}
                                className="input-field !w-24 !py-1 text-xs"
                              >
                                <option value="free">free</option>
                                <option value="pro">pro</option>
                              </select>
                            </td>
                            <td className="py-2.5">
                              <button
                                type="button"
                                onClick={() => handleUserUpdate(u.id, { isActive: !u.isActive })}
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                  u.isActive
                                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                    : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                                }`}
                              >
                                {u.isActive ? 'Active' : 'Suspended'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === 'tools' && (
                <div className="surface-card p-5 space-y-4">
                  <h2 className="text-sm font-semibold">Enable / Disable Tools ({tools.length})</h2>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {tools.map((t) => (
                      <div
                        key={t.slug}
                        className="flex items-center justify-between rounded-lg border border-zinc-200 px-3.5 py-2.5 text-xs dark:border-zinc-800"
                      >
                        <div>
                          <p className="font-medium">{t.name}</p>
                          <p className="capitalize text-[11px] text-zinc-500">{t.category}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToolToggle(t.slug, t.enabled)}
                          className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                            t.enabled
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                          }`}
                        >
                          {t.enabled ? 'Enabled' : 'Disabled'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'settings' && settings && (
                <form onSubmit={handleSaveSiteSettings} className="surface-card p-6 space-y-4">
                  <h2 className="text-sm font-semibold">Platform &amp; Monetisation Settings</h2>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium">Site Name</label>
                      <input
                        type="text"
                        value={settings.siteName || ''}
                        onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium">Announcement Banner (optional)</label>
                      <input
                        type="text"
                        value={settings.announcementBanner || ''}
                        onChange={(e) => setSettings({ ...settings, announcementBanner: e.target.value })}
                        placeholder="Leave blank to hide banner"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium">Free Max File Size (MB)</label>
                      <input
                        type="number"
                        min={1}
                        max={100}
                        value={settings.maxFileSizeMbFree || 20}
                        onChange={(e) => setSettings({ ...settings, maxFileSizeMbFree: Number(e.target.value) })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium">Pro Max File Size (MB)</label>
                      <input
                        type="number"
                        min={5}
                        max={500}
                        value={settings.maxFileSizeMbPro || 100}
                        onChange={(e) => setSettings({ ...settings, maxFileSizeMbPro: Number(e.target.value) })}
                        className="input-field"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-6 pt-1 text-xs font-medium">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={Boolean(settings.allowRegistrations)}
                        onChange={(e) => setSettings({ ...settings, allowRegistrations: e.target.checked })}
                        className="h-4 w-4 accent-brand-600"
                      />
                      Allow New User Registrations
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={Boolean(settings.adsEnabled)}
                        onChange={(e) => setSettings({ ...settings, adsEnabled: e.target.checked })}
                        className="h-4 w-4 accent-brand-600"
                      />
                      Show Ad Placement Slots (Free Tier)
                    </label>
                  </div>
                  <button type="submit" disabled={savingSettings} className="btn-primary">
                    <Save className="h-4 w-4" />
                    {savingSettings ? 'Saving...' : 'Save Site Settings'}
                  </button>
                </form>
              )}

              {tab === 'messages' && (
                <div className="surface-card p-5 space-y-4">
                  <h2 className="text-sm font-semibold">Contact Form Submissions ({messages.length})</h2>
                  {messages.length > 0 ? (
                    <div className="space-y-3">
                      {messages.map((m) => (
                        <div key={m._id} className="rounded-lg border border-zinc-200 p-4 text-xs dark:border-zinc-800">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="font-semibold">{m.subject}</p>
                            <span className="text-[11px] text-zinc-500">
                              {new Date(m.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-zinc-500">
                            From {m.name} ({m.email})
                          </p>
                          <p className="mt-2 whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">
                            {m.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      title="No contact messages"
                      description="Messages submitted from the Contact page will appear here."
                    />
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
