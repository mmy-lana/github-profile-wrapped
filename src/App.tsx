import React, { useState } from 'react';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { Input } from './components/ui/Input';
import { Button } from './components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from './components/ui/Card';
import { ProfileHeader } from './features/profile/components/ProfileHeader';
import { StatsCard } from './features/profile/components/StatsCard';
import { SlideViewer } from './features/wrapped/components/SlideViewer';
import { SummarySlide } from './features/wrapped/components/SummarySlide';
import { useGitHubProfile } from './features/profile/hooks/useGitHubProfile';
import { sortReposByStars } from './features/profile/services/githubApi';
import { useWrappedData, shareWrapped } from './features/wrapped/hooks/useWrappedData';
import {
  Search,
  Star,
  GitFork,
  BookOpen,
  Sparkles,
  Code2,
  Trophy,
  BarChart2,
  Tv,
  ExternalLink,
  Flame,
} from 'lucide-react';

const PRESET_USERNAMES = ['torvalds', 'gaearon', 'sindresorhus', 'yyx990803'];

export const App: React.FC = () => {
  const [usernameInput, setUsernameInput] = useState<string>('');
  const [inputError, setInputError] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'wrapped'>('dashboard');

  const { isLoading, error, user, repos, stats, loadProfile } = useGitHubProfile();
  const { currentSlide, totalSlides, nextSlide, prevSlide, goToSlide, triggerConfetti } = useWrappedData(6);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const username = usernameInput.trim();
    if (!username) {
      // UI-002: empty submit must not be a silent no-op — show inline validation.
      setInputError('Please enter a GitHub username.');
      return;
    }
    setInputError('');
    const success = await loadProfile(username);
    if (success) {
      goToSlide(0);
    }
  };

  const handlePresetClick = async (username: string) => {
    setUsernameInput(username);
    setInputError('');
    const success = await loadProfile(username);
    if (success) {
      goToSlide(0);
    }
  };

  const renderWrappedSlideContent = () => {
    if (!user || !stats) return null;

    switch (currentSlide) {
      case 0:
        return (
          <div className="text-center space-y-4">
            <div className="inline-flex p-3 rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/40 shadow-neon">
              <Sparkles className="w-10 h-10 animate-bounce" />
            </div>
            <h2 className="text-3xl font-extrabold text-white">
              Ready for your <span className="text-purple-400">GitHub Wrapped</span>?
            </h2>
            <p className="text-gray-300 max-w-md mx-auto text-sm leading-relaxed">
              Let&apos;s look back at @{user.login}&apos;s all-time journey — top coding metrics and
              developer persona drawn from their whole public history.
            </p>
          </div>
        );

      case 1:
        return (
          <div className="text-center space-y-4">
            <div className="inline-flex p-3 rounded-full bg-yellow-500/10 text-yellow-400 border border-yellow-500/30">
              <Star className="w-10 h-10" />
            </div>
            <p className="text-xs font-semibold text-purple-400 tracking-widest uppercase">Star Power</p>
            <h3 className="text-5xl font-extrabold text-white">{stats.totalStars}</h3>
            <p className="text-sm text-gray-300 max-w-sm mx-auto">
              All-time stargazers accumulated across your public repositories.
            </p>
          </div>
        );

      case 2:
        return (
          <div className="w-full space-y-4">
            <div className="text-center mb-6">
              <p className="text-xs font-semibold text-purple-400 tracking-widest uppercase">Language Mastery</p>
              <h3 className="text-2xl font-bold text-white mt-1">Your Tech Stack Breakdown</h3>
            </div>
            <div className="space-y-3 max-w-md mx-auto">
              {stats.topLanguages.map((lang) => (
                <div key={lang.language} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-gray-200">{lang.language}</span>
                    <span className="text-purple-400">{lang.percentage}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${lang.percentage}%`, backgroundColor: lang.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 3:
        return (
          <div className="text-center space-y-4">
            <div className="inline-flex p-3 rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30">
              <Trophy className="w-10 h-10" />
            </div>
            <p className="text-xs font-semibold text-purple-400 tracking-widest uppercase">Crown Jewel Project</p>
            {stats.topRepo ? (
              <div className="p-4 bg-[#0d1117] border border-[#30363d] rounded-xl text-left max-w-md mx-auto space-y-2">
                <h4 className="text-lg font-bold text-white">{stats.topRepo.name}</h4>
                <p className="text-xs text-gray-400 line-clamp-2">{stats.topRepo.description || 'No description provided.'}</p>
                <div className="flex items-center gap-4 text-xs text-gray-300 pt-2 border-t border-[#30363d]">
                  <span className="flex items-center gap-1 text-yellow-400">
                    <Star className="w-3.5 h-3.5" /> {stats.topRepo.stargazers_count}
                  </span>
                  <span className="flex items-center gap-1 text-purple-400">
                    <GitFork className="w-3.5 h-3.5" /> {stats.topRepo.forks_count}
                  </span>
                  {stats.topRepo.language && (
                    <span className="text-gray-400 ml-auto">{stats.topRepo.language}</span>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-400">No public repositories found.</p>
            )}
          </div>
        );

      case 4:
        return (
          <div className="text-center space-y-4">
            <div className="inline-flex p-3 rounded-full bg-purple-500/20 text-purple-400 border border-purple-500/30 shadow-neon">
              <Flame className="w-10 h-10" />
            </div>
            <p className="text-xs font-semibold text-purple-400 tracking-widest uppercase">Developer Persona</p>
            <h3 className="text-3xl font-black text-white">{stats.developerArchetype}</h3>
            <p className="text-sm text-gray-300 max-w-sm mx-auto">
              Based on repository patterns, primary languages, and community engagement.
            </p>
          </div>
        );

      case 5:
        return (
          <SummarySlide
            user={user}
            stats={stats}
            onShare={() => {
              // "Celebrate & Share": celebrate with confetti AND share.
              // A11Y-004: skip decorative confetti when reduced motion is preferred.
              const prefersReducedMotion =
                typeof window !== 'undefined' &&
                typeof window.matchMedia === 'function' &&
                window.matchMedia('(prefers-reduced-motion: reduce)').matches;
              if (!prefersReducedMotion) triggerConfetti();
              void shareWrapped(user);
            }}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#0d1117] text-[#c9d1d9] flex flex-col selection:bg-purple-500 selection:text-white">
      <Header />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Hero & Search Form */}
        <section className="text-center space-y-6 max-w-2xl mx-auto">
          <div className="space-y-2">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
              GitHub Profile <span className="text-purple-400 underline decoration-purple-500/50">Wrapped</span>
            </h1>
            <p className="text-sm sm:text-base text-gray-400">
              Uncover developer analytics, top language distributions, and shareable profile stories
              instantly.
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
            <Input
              aria-label="GitHub username"
              placeholder="Enter GitHub username (e.g. torvalds)"
              value={usernameInput}
              onChange={(e) => {
                setUsernameInput(e.target.value);
                setInputError('');
              }}
              error={inputError}
              leftIcon={<Search className="w-4 h-4 text-gray-400" />}
              className="bg-[#161b22]"
            />
            <Button
              type="submit"
              variant="primary"
              glow
              isLoading={isLoading}
              leftIcon={<Sparkles className="w-4 h-4" />}
            >
              Analyze
            </Button>
          </form>

          {/* Preset Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-gray-400">
            <span>Try demo:</span>
            {PRESET_USERNAMES.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handlePresetClick(preset)}
                className="px-2.5 py-1 rounded-md bg-[#161b22] hover:bg-[#21262d] border border-[#30363d] text-gray-300 hover:text-purple-400 transition-colors"
              >
                @{preset}
              </button>
            ))}
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs text-red-400">
              {error}
            </div>
          )}
        </section>

        {/* Dynamic Profile & Stats View */}
        {user && stats && (
          <div className="space-y-6">
            {/* View Mode Switcher */}
            <div className="flex justify-center">
              <div
                role="tablist"
                aria-label="View mode"
                className="inline-flex p-1 bg-[#161b22] border border-[#30363d] rounded-xl"
              >
                <button
                  type="button"
                  role="tab"
                  id="view-mode-dashboard"
                  aria-controls="view-panel-dashboard"
                  aria-selected={activeTab === 'dashboard'}
                  onClick={() => setActiveTab('dashboard')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'dashboard'
                      ? 'bg-purple-600 text-white shadow-neon'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <BarChart2 className="w-4 h-4" />
                  Analytics Dashboard
                </button>
                <button
                  type="button"
                  role="tab"
                  id="view-mode-wrapped"
                  aria-controls="view-panel-wrapped"
                  aria-selected={activeTab === 'wrapped'}
                  onClick={() => setActiveTab('wrapped')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === 'wrapped'
                      ? 'bg-purple-600 text-white shadow-neon'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Tv className="w-4 h-4" />
                  Wrapped Story
                </button>
              </div>
            </div>

            {/* Dashboard Mode */}
            {activeTab === 'dashboard' ? (
              <div
                role="tabpanel"
                id="view-panel-dashboard"
                aria-labelledby="view-mode-dashboard"
                className="space-y-6"
              >
                <ProfileHeader user={user} />

                {/* Key Metrics Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatsCard
                    title="Total Stars"
                    value={stats.totalStars}
                    subtitle="Stargazers received"
                    icon={<Star className="w-5 h-5" />}
                    glow
                  />
                  <StatsCard
                    title="Total Forks"
                    value={stats.totalForks}
                    subtitle="Repository forks"
                    icon={<GitFork className="w-5 h-5" />}
                  />
                  <StatsCard
                    title="Public Repos"
                    value={stats.totalRepos}
                    subtitle="Publicly accessible"
                    icon={<BookOpen className="w-5 h-5" />}
                  />
                  <StatsCard
                    title="Primary Lang"
                    value={stats.primaryLanguage}
                    subtitle="Most used language"
                    icon={<Code2 className="w-5 h-5" />}
                  />
                </div>

                {/* Top Repositories Grid */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-purple-400" />
                      Top Repositories
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* CONTENT-003: heading says "Top", so order by stars —
                        the same "top" notion as the Crown Jewel pick. */}
                    {sortReposByStars(repos).slice(0, 6).map((repo) => (
                      <div
                        key={repo.id}
                        className="p-4 bg-[#0d1117] border border-[#30363d] rounded-xl flex flex-col justify-between hover:border-purple-500/50 transition-colors group"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <a
                              href={repo.html_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-semibold text-white group-hover:text-purple-400 flex items-center gap-1.5 transition-colors"
                            >
                              {repo.name}
                              <ExternalLink className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </a>
                          </div>
                          <p className="text-xs text-gray-400 line-clamp-2">
                            {repo.description || 'No description provided.'}
                          </p>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-gray-400 pt-3 mt-3 border-t border-[#30363d]">
                          {repo.language && <span className="text-purple-400 font-medium">{repo.language}</span>}
                          <span className="flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 text-yellow-400" /> {repo.stargazers_count}
                          </span>
                          <span className="flex items-center gap-1">
                            <GitFork className="w-3.5 h-3.5 text-gray-400" /> {repo.forks_count}
                          </span>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            ) : (
              /* Wrapped Slide Viewer Mode */
              <div
                role="tabpanel"
                id="view-panel-wrapped"
                aria-labelledby="view-mode-wrapped"
                className="py-4"
              >
                <SlideViewer
                  currentSlide={currentSlide}
                  totalSlides={totalSlides}
                  onNext={nextSlide}
                  onPrev={prevSlide}
                >
                  {renderWrappedSlideContent()}
                </SlideViewer>
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default App;