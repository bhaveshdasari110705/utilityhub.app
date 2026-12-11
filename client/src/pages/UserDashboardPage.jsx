import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Star,
  Clock,
  Settings,
  Save,
  KeyRound,
  Sun,
  Moon,
  Monitor,
} from 'lucide-react';
import { userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { TOOLS_BY_SLUG } from '../data/toolsRegistry';
import ToolCard from '../components/common/ToolCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { useSEO } from '../hooks/useSEO';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'favourites', label: 'Favourites', icon: Star },
  { id: 'history', label: 'Usage History', icon: Clock },
  { id: 'settings', label: 'Account & Theme', icon: Settings },
];

export default function UserDashboardPage() {
  const { user, setUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState('overview');
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  // Settings form
  const [profileForm, setProfileForm] = useState({ name: '', bio: '', themePreference: 'system' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [saving, setSaving] = useState(false);

  useSEO({
    title: 'User Dashboard',
    description: 'Manage your UtilityHub profile, favourites, recent tools, and preferences.',
    path: '/dashboard',
  });

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const { data } = await userAPI.getDashboard();
        if (active && data.success) {
          setDashboard(data);
          setProfileForm({
            name: data.profile.name || '',
            bio: data.profile.bio || '',
            themePreference: data.profile.themePreference || theme,
          });
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Could not load dashboard data.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await userAPI.updateProfile(profileForm);
      setUser(data.user);
      setTheme(profileForm.themePreference);
      toast.success('Profile and preferences saved.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await userAPI.changePassword(pwForm);
      setPwForm({ currentPassword: '', newPassword: '' });
      toast.success('Password updated successfully.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update password.');
    } finally {
      setSaving(false);
    }
  };

  const favouriteTools = (user?.favourites || []).map((s) => TOOLS_BY_SLUG[s]).filter(Boolean);
  const recentTools = (dashboard?.profile?.recentTools || [])
    .map((item) => ({ ...item, tool: TOOLS_BY_SLUG[item.slug] }))
    .filter((item) => item.tool);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <div className="surface-card p-4 space-y-4">
            <div className="border-b border-zinc-200 pb-4 dark:border-zinc-800">
              <p className="text-sm font-semibold truncate">{user?.name}</p>
              <p className="text-xs text-zinc-500 truncate">{user?.email}</p>
              <span className="mt-2 inline-block rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-medium uppercase text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
                {user?.plan || 'free'} plan
              </span>
            </div>

            <nav className="flex flex-col gap-1">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                      activeTab === tab.id
                        ? 'bg-brand-600 text-white'
                        : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Content */}
        <div className="lg:col-span-9 space-y-6">
          {loading ? (
            <LoadingSpinner label="Loading your dashboard..." />
          ) : (
            <>
              {activeTab === 'overview' && (
                <>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="surface-card p-5">
                      <p className="text-xs text-zinc-500">Total Tool Runs</p>
                      <p className="mt-1 text-2xl font-bold">{dashboard?.stats?.totalUses || 0}</p>
                    </div>
                    <div className="surface-card p-5">
                      <p className="text-xs text-zinc-500">Saved Favourites</p>
                      <p className="mt-1 text-2xl font-bold">{favouriteTools.length}</p>
                    </div>
                    <div className="surface-card p-5">
                      <p className="text-xs text-zinc-500">Upload Limit</p>
                      <p className="mt-1 text-2xl font-bold">
                        {dashboard?.planLimits?.maxFileSizeMb || 20} MB
                      </p>
                    </div>
                  </div>

                  <div className="surface-card p-6">
                    <div className="mb-4 flex items-center justify-between">
                      <h2 className="text-base font-semibold">Recently Used Tools</h2>
                      <Link to="/tools" className="text-xs font-medium text-brand-600 hover:underline dark:text-brand-400">
                        Explore all tools &rarr;
                      </Link>
                    </div>
                    {recentTools.length > 0 ? (
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {recentTools.slice(0, 6).map(({ tool }) => (
                          <ToolCard key={tool.slug} tool={tool} />
                        ))}
                      </div>
                    ) : (
                      <EmptyState
                        title="No recent tools yet"
                        description="Run any image, PDF, QR code, or developer tool to see it appear here."
                        action={<Link to="/tools" className="btn-primary !text-xs">Open Tools</Link>}
                      />
                    )}
                  </div>
                </>
              )}

              {activeTab === 'favourites' && (
                <div className="surface-card p-6">
                  <h2 className="mb-4 text-base font-semibold">Favourite Tools</h2>
                  {favouriteTools.length > 0 ? (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {favouriteTools.map((tool) => (
                        <ToolCard key={tool.slug} tool={tool} />
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      title="No favourites saved"
                      description="Click the star icon on any tool card to pin it here for quick access."
                      action={<Link to="/tools" className="btn-primary !text-xs">Browse Tools</Link>}
                    />
                  )}
                </div>
              )}

              {activeTab === 'history' && (
                <div className="surface-card p-6">
                  <h2 className="mb-4 text-base font-semibold">Usage History</h2>
                  {dashboard?.usageHistory?.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-800">
                          <tr>
                            <th className="py-2 pr-4 font-medium">Tool</th>
                            <th className="py-2 pr-4 font-medium">Category</th>
                            <th className="py-2 pr-4 font-medium">Mode</th>
                            <th className="py-2 font-medium">Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/70">
                          {dashboard.usageHistory.map((item) => {
                            const t = TOOLS_BY_SLUG[item.toolSlug];
                            return (
                              <tr key={item._id}>
                                <td className="py-2.5 pr-4 font-medium">
                                  <Link to={`/tools/${item.toolSlug}`} className="hover:text-brand-600">
                                    {t ? t.name : item.toolSlug}
                                  </Link>
                                </td>
                                <td className="py-2.5 pr-4 capitalize text-zinc-500">{item.category}</td>
                                <td className="py-2.5 pr-4 capitalize text-zinc-500">{item.processingMode}</td>
                                <td className="py-2.5 text-zinc-500">
                                  {new Date(item.createdAt).toLocaleString()}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <EmptyState
                      title="No usage history recorded"
                      description="Your tool executions will be logged here (without storing your file contents)."
                    />
                  )}
                </div>
              )}

              {activeTab === 'settings' && (
                <div className="space-y-6">
                  <form onSubmit={handleSaveProfile} className="surface-card p-6 space-y-4">
                    <h2 className="text-base font-semibold">Profile &amp; Theme Preferences</h2>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium">Display Name</label>
                        <input
                          type="text"
                          required
                          value={profileForm.name}
                          onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium">Theme Preference</label>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            ['light', 'Light', Sun],
                            ['dark', 'Dark', Moon],
                            ['system', 'System', Monitor],
                          ].map(([val, lbl, Icon]) => (
                            <button
                              key={val}
                              type="button"
                              onClick={() => {
                                setProfileForm({ ...profileForm, themePreference: val });
                                setTheme(val);
                              }}
                              className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-medium transition ${
                                profileForm.themePreference === val
                                  ? 'border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                                  : 'border-zinc-200 dark:border-zinc-700'
                              }`}
                            >
                              <Icon className="h-3.5 w-3.5" />
                              {lbl}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium">Short Bio</label>
                      <textarea
                        rows={3}
                        value={profileForm.bio}
                        onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                        placeholder="Optional bio..."
                        className="input-field"
                      />
                    </div>
                    <button type="submit" disabled={saving} className="btn-primary">
                      <Save className="h-4 w-4" /> Save Changes
                    </button>
                  </form>

                  <form onSubmit={handleChangePassword} className="surface-card p-6 space-y-4">
                    <h2 className="text-base font-semibold">Change Password</h2>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium">Current Password</label>
                        <input
                          type="password"
                          required
                          value={pwForm.currentPassword}
                          onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-medium">New Password (min 8 chars)</label>
                        <input
                          type="password"
                          required
                          minLength={8}
                          value={pwForm.newPassword}
                          onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                          className="input-field"
                        />
                      </div>
                    </div>
                    <button type="submit" disabled={saving} className="btn-secondary">
                      <KeyRound className="h-4 w-4" /> Update Password
                    </button>
                  </form>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
