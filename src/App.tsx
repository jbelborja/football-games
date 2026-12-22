import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import { MainView } from './components/MainView';
import { StandingsTable } from './components/StandingsTable';
import { MatchModal } from './components/MatchModal';
import AndroidUpdateModal from './components/AndroidUpdateModal';
import {
  fetchMatches,
  fetchMatchesForJornada,
  fetchMatchesForTeam,
  fetchStandings,
} from './services/footballApi';
import { FALLBACK_MATCHES, FALLBACK_STANDINGS } from './services/fallbackData';
import { Match, StandingsTeamEntry, Team, TeamResultFilter } from './types/football';
import {
  getAllJornadas,
  getCurrentJornada,
  getJornadaByNumber,
  getJornadaForMatch,
} from './services/jornadas';

export const App: React.FC = () => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [standings, setStandings] = useState<StandingsTeamEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isFromCache, setIsFromCache] = useState<boolean>(false);

  const currentJornada = useMemo(() => getCurrentJornada(), []);
  const allJornadas = useMemo(() => getAllJornadas(), []);

  const [activeTab, setActiveTab] = useState<'matches' | 'standings'>('matches');
  const [matchSubTab, setMatchSubTab] = useState<'all' | 'recent' | 'upcoming'>('all');
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [teamResultFilter, setTeamResultFilter] = useState<TeamResultFilter>(null);
  const [selectedJornadaNumber, setSelectedJornadaNumber] = useState<number | null>(
    currentJornada.number,
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [teamSpecificMatches, setTeamSpecificMatches] = useState<Match[] | null>(null);

  const [modalMatch, setModalMatch] = useState<Match | null>(null);
  const [modalMode, setModalMode] = useState<'details' | 'highlights'>('details');

  const scrollRef = useRef<ScrollView | null>(null);
  const hasInitialDataRef = useRef(false);

  const loadData = useCallback(async (showLoading = true) => {
    if (showLoading) setIsLoading(true);
    let loadedFromCache = false;

    try {
      const matchRes = await fetchMatches();
      setMatches(matchRes.matches);
      setLastUpdated(matchRes.lastUpdated);
      hasInitialDataRef.current = true;
      if (matchRes.fromCache) loadedFromCache = true;
    } catch (err) {
      console.warn('Matches fetch error, applying fallback data:', err);
      if (!hasInitialDataRef.current) {
        setMatches(FALLBACK_MATCHES);
        setLastUpdated(new Date());
      }
    }

    try {
      const standingsRes = await fetchStandings();
      setStandings(standingsRes.standings);
      if (standingsRes.fromCache) loadedFromCache = true;
    } catch (err) {
      console.warn('Standings fetch error, applying fallback data:', err);
      setStandings((prev) => (prev.length === 0 ? FALLBACK_STANDINGS : prev));
    }

    setIsFromCache(loadedFromCache);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    void loadData(true);
  }, [loadData]);

  useEffect(() => {
    const interval = setInterval(() => {
      void loadData(false);
    }, 60000);
    return () => clearInterval(interval);
  }, [loadData]);

  const allTeams = useMemo<Team[]>(() => {
    const teamMap = new Map<string, Team>();
    standings.forEach((s) => {
      if (s.team.id) teamMap.set(s.team.id, s.team);
    });
    matches.forEach((m) => {
      if (m.homeTeam.team.id && !teamMap.has(m.homeTeam.team.id)) {
        teamMap.set(m.homeTeam.team.id, m.homeTeam.team);
      }
      if (m.awayTeam.team.id && !teamMap.has(m.awayTeam.team.id)) {
        teamMap.set(m.awayTeam.team.id, m.awayTeam.team);
      }
    });
    return Array.from(teamMap.values()).sort((a, b) =>
      a.displayName.localeCompare(b.displayName),
    );
  }, [standings, matches]);

  const selectedJornada = useMemo(() => {
    if (selectedJornadaNumber === null) return null;
    return getJornadaByNumber(selectedJornadaNumber) || null;
  }, [selectedJornadaNumber]);

  const getMatchResultForTeam = useCallback(
    (m: Match, teamId: string): 'win' | 'draw' | 'loss' | null => {
      const isCompleted = Boolean(m.status?.completed) || m.status?.state === 'post';
      if (!isCompleted) return null;
      const homeId = m.homeTeam?.team?.id || m.homeTeam?.id;
      const awayId = m.awayTeam?.team?.id || m.awayTeam?.id;
      const isHome = homeId === teamId;
      const isAway = awayId === teamId;
      if (!isHome && !isAway) return null;

      const parseNum = (score: unknown): number => {
        if (typeof score === 'number') return score;
        if (typeof score === 'string') return parseFloat(score);
        if (typeof score === 'object' && score !== null) {
          const obj = score as { value?: unknown; displayValue?: unknown };
          if (obj.value !== undefined) return Number(obj.value);
          if (obj.displayValue !== undefined) return parseFloat(String(obj.displayValue));
        }
        return NaN;
      };

      const homeScore = parseNum(m.homeTeam?.score);
      const awayScore = parseNum(m.awayTeam?.score);
      if (isNaN(homeScore) || isNaN(awayScore)) return null;

      if (isHome) {
        return homeScore > awayScore ? 'win' : homeScore < awayScore ? 'loss' : 'draw';
      }
      return awayScore > homeScore ? 'win' : awayScore < homeScore ? 'loss' : 'draw';
    },
    [],
  );

  const filteredMatches = useMemo(() => {
    const baseMatches =
      selectedTeamId && teamSpecificMatches ? teamSpecificMatches : matches;

    const preliminary = baseMatches.filter((m) => {
      if (!m || !m.homeTeam || !m.awayTeam) return false;

      if (selectedTeamId && !teamSpecificMatches) {
        const homeId = m.homeTeam.team?.id || m.homeTeam.id;
        const awayId = m.awayTeam.team?.id || m.awayTeam.id;
        if (homeId !== selectedTeamId && awayId !== selectedTeamId) return false;
      }

      if (selectedTeamId && teamResultFilter) {
        const outcome = getMatchResultForTeam(m, selectedTeamId);
        if (outcome !== teamResultFilter) return false;
      }

      if (selectedJornada) {
        const matchJornadaNum = m.jornadaNumber || getJornadaForMatch(m)?.number;
        if (matchJornadaNum !== undefined) {
          if (matchJornadaNum !== selectedJornada.number) return false;
        } else {
          let jornadaDates: string[];
          if (selectedJornada.dates.length === 1) {
            const d0 = selectedJornada.dates[0];
            const y = parseInt(d0.substring(0, 4), 10);
            const mo = parseInt(d0.substring(4, 6), 10) - 1;
            const dy = parseInt(d0.substring(6, 8), 10);
            jornadaDates = [];
            for (let off = -2; off <= 2; off++) {
              const dt = new Date(Date.UTC(y, mo, dy + off));
              jornadaDates.push(
                `${dt.getUTCFullYear()}${String(dt.getUTCMonth() + 1).padStart(2, '0')}${String(
                  dt.getUTCDate(),
                ).padStart(2, '0')}`,
              );
            }
          } else {
            jornadaDates = selectedJornada.dates;
          }

          const d = new Date(m.date);
          const yyyymmdd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(
            d.getDate(),
          ).padStart(2, '0')}`;
          if (!jornadaDates.includes(yyyymmdd)) return false;
        }
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const homeMatch =
          m.homeTeam.team?.displayName?.toLowerCase().includes(q) ||
          m.homeTeam.team?.abbreviation?.toLowerCase().includes(q);
        const awayMatch =
          m.awayTeam.team?.displayName?.toLowerCase().includes(q) ||
          m.awayTeam.team?.abbreviation?.toLowerCase().includes(q);
        if (!homeMatch && !awayMatch) return false;
      }

      return true;
    });

    if (selectedJornada && !selectedTeamId) {
      const seenTeams = new Set<string>();
      const deduplicated: Match[] = [];
      preliminary.forEach((m) => {
        const homeId = m.homeTeam?.team?.id || m.homeTeam?.id;
        const awayId = m.awayTeam?.team?.id || m.awayTeam?.id;
        if (homeId && awayId) {
          if (!seenTeams.has(homeId) && !seenTeams.has(awayId)) {
            seenTeams.add(homeId);
            seenTeams.add(awayId);
            deduplicated.push(m);
          }
        } else {
          deduplicated.push(m);
        }
      });
      return deduplicated;
    }

    return preliminary;
  }, [
    matches,
    teamSpecificMatches,
    selectedTeamId,
    teamResultFilter,
    selectedJornada,
    searchQuery,
    getMatchResultForTeam,
  ]);

  const recentCount = useMemo(
    () =>
      filteredMatches.filter(
        (m) => m.status?.completed || m.status?.state === 'post' || m.status?.state === 'in',
      ).length,
    [filteredMatches],
  );

  const upcomingCount = useMemo(
    () => filteredMatches.filter((m) => m.status?.state === 'pre').length,
    [filteredMatches],
  );

  const teamMatchCounts = useMemo(() => {
    if (!selectedTeamId) return undefined;
    const source = teamSpecificMatches || matches;
    const forTeam = teamSpecificMatches
      ? source
      : source.filter((m) => {
          const homeId = m.homeTeam?.team?.id || m.homeTeam?.id;
          const awayId = m.awayTeam?.team?.id || m.awayTeam?.id;
          return homeId === selectedTeamId || awayId === selectedTeamId;
        });
    let wins = 0;
    let draws = 0;
    let losses = 0;
    forTeam.forEach((m) => {
      const res = getMatchResultForTeam(m, selectedTeamId);
      if (res === 'win') wins++;
      else if (res === 'draw') draws++;
      else if (res === 'loss') losses++;
    });
    return {
      all: forTeam.length,
      wins,
      draws,
      losses,
    };
  }, [matches, teamSpecificMatches, selectedTeamId, getMatchResultForTeam]);

  const handleSelectJornada = useCallback(
    async (jornadaNumber: number | null) => {
      setSelectedJornadaNumber(jornadaNumber);
      setMatchSubTab('all');

      if (jornadaNumber === null) return;
      const targetJ = getJornadaByNumber(jornadaNumber);
      if (!targetJ) return;

      const matchesInJornada = matches.filter((m) => {
        const matchJ = m.jornadaNumber || getJornadaForMatch(m)?.number;
        return matchJ === targetJ.number;
      });

      if (matchesInJornada.length < 8) {
        try {
          setIsLoading(true);
          const newMatches = await fetchMatchesForJornada(targetJ);
          if (newMatches.length > 0) {
            setMatches((prev) => {
              const map = new Map<string, Match>();
              prev.forEach((m) => map.set(m.id, m));
              newMatches.forEach((m) => map.set(m.id, m));
              return Array.from(map.values()).sort(
                (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
              );
            });
          }
        } catch (e) {
          console.warn(`Could not fetch matches for Jornada ${jornadaNumber}:`, e);
        } finally {
          setIsLoading(false);
        }
      }
    },
    [matches],
  );

  const handleSelectTeam = useCallback(
    async (teamId: string | null, resultFilter: TeamResultFilter = null) => {
      setSelectedTeamId(teamId);
      setTeamResultFilter(resultFilter);

      if (!teamId) {
        setTeamSpecificMatches(null);
        return;
      }

      setSelectedJornadaNumber(null);
      setTeamSpecificMatches(null);
      setMatchSubTab('all');

      try {
        setIsLoading(true);
        const teamMatches = await fetchMatchesForTeam(teamId);
        if (teamMatches.length > 0) {
          setTeamSpecificMatches(teamMatches);
          setMatches((prev) => {
            const map = new Map<string, Match>();
            prev.forEach((m) => map.set(m.id, m));
            teamMatches.forEach((m) => map.set(m.id, m));
            return Array.from(map.values()).sort(
              (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
            );
          });
        }
      } catch (e) {
        console.warn(`Could not load all matches for team ${teamId}:`, e);
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const handleSelectTeamFromStandings = (
    teamId: string,
    resultFilter?: TeamResultFilter,
  ) => {
    void handleSelectTeam(teamId, resultFilter || null);
    setActiveTab('matches');
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const handleOpenDetails = (match: Match) => {
    setModalMatch(match);
    setModalMode('details');
  };

  const handleOpenHighlights = (match: Match) => {
    setModalMatch(match);
    setModalMode('highlights');
  };

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <SafeAreaView className="flex-1 bg-[#0b0e17]" edges={['top', 'bottom']}>
          <StatusBar style="light" backgroundColor="#0b0e17" />

          <Header
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onRefresh={() => void loadData(true)}
            isLoading={isLoading}
            lastUpdated={lastUpdated}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />

          <ScrollView
            ref={scrollRef}
            className="flex-1"
            contentContainerStyle={{ paddingBottom: 32 }}
          >
            <View className="max-w-7xl w-full mx-auto px-3 sm:px-6 py-4">
              {isFromCache && (
                <View className="mb-4 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/20 flex-row items-center justify-between gap-2">
                  <Text className="text-xs text-amber-300 flex-1">
                    Visualizando datos en caché local. Se actualizarán al reconectar.
                  </Text>
                  <Pressable onPress={() => void loadData(true)}>
                    <Text className="text-xs font-bold underline text-amber-200">
                      Reintentar
                    </Text>
                  </Pressable>
                </View>
              )}

              {activeTab === 'matches' ? (
                <View>
                  <FilterBar
                    matchSubTab={matchSubTab}
                    onSubTabChange={setMatchSubTab}
                    selectedTeamId={selectedTeamId}
                    onSelectTeam={(teamId) => void handleSelectTeam(teamId, null)}
                    teamResultFilter={teamResultFilter}
                    onSelectTeamResultFilter={setTeamResultFilter}
                    teamMatchCounts={teamMatchCounts}
                    selectedJornadaNumber={selectedJornadaNumber}
                    onSelectJornada={(j) => void handleSelectJornada(j)}
                    teams={allTeams}
                    jornadas={allJornadas}
                    currentJornadaNumber={currentJornada.number}
                    totalMatchesCount={filteredMatches.length}
                    recentCount={recentCount}
                    upcomingCount={upcomingCount}
                  />

                  <MainView
                    matches={filteredMatches}
                    matchSubTab={matchSubTab}
                    selectedJornada={selectedJornada}
                    selectedTeamName={
                      selectedTeamId
                        ? allTeams.find((t) => t.id === selectedTeamId)?.displayName
                        : undefined
                    }
                    teamResultFilter={teamResultFilter}
                    onClearTeamResultFilter={() => setTeamResultFilter(null)}
                    onClearJornadaFilter={() => setSelectedJornadaNumber(null)}
                    onClearTeamFilter={() => {
                      setSelectedTeamId(null);
                      setTeamResultFilter(null);
                      setTeamSpecificMatches(null);
                    }}
                    onOpenDetails={handleOpenDetails}
                    onOpenHighlights={handleOpenHighlights}
                  />
                </View>
              ) : (
                <View>
                  <View className="mb-4">
                    <Text className="text-lg font-black text-white">
                      Clasificación de LaLiga EA Sports
                    </Text>
                    <Text className="text-xs text-slate-400">
                      Temporada 2026/27 • Toca cualquier equipo para ver sus partidos
                    </Text>
                  </View>
                  <StandingsTable
                    standings={standings}
                    onSelectTeam={handleSelectTeamFromStandings}
                  />
                </View>
              )}
            </View>
          </ScrollView>

          <MatchModal
            match={modalMatch}
            mode={modalMode}
            onClose={() => setModalMatch(null)}
          />

          <AndroidUpdateModal />
        </SafeAreaView>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
};

export default App;
