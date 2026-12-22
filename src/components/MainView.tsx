import React from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { AlertCircle, CheckCircle2, Clock, Radio } from 'lucide-react-native';
import { Jornada, Match, TeamResultFilter } from '../types/football';
import { MatchCard } from './MatchCard';

interface MainViewProps {
  matches: Match[];
  matchSubTab: 'all' | 'recent' | 'upcoming';
  selectedJornada?: Jornada | null;
  selectedTeamName?: string;
  teamResultFilter?: TeamResultFilter;
  onClearTeamResultFilter?: () => void;
  onClearJornadaFilter?: () => void;
  onClearTeamFilter?: () => void;
  onOpenDetails: (match: Match) => void;
  onOpenHighlights: (match: Match) => void;
}

export const MainView: React.FC<MainViewProps> = ({
  matches,
  matchSubTab,
  selectedJornada,
  selectedTeamName,
  teamResultFilter,
  onClearTeamResultFilter,
  onClearJornadaFilter,
  onClearTeamFilter,
  onOpenDetails,
  onOpenHighlights,
}) => {
  const { width } = useWindowDimensions();
  const cols = width >= 1024 ? 3 : width >= 768 ? 2 : 1;

  const liveMatches = matches.filter((m) => m.status?.state === 'in');
  const finishedMatches = matches
    .filter((m) => m.status?.completed || m.status?.state === 'post')
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const upcomingMatches = matches
    .filter((m) => m.status?.state === 'pre')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const hasLive = liveMatches.length > 0;
  const hasFinished = finishedMatches.length > 0;
  const hasUpcoming = upcomingMatches.length > 0;

  const showLive = hasLive && (matchSubTab === 'all' || matchSubTab === 'recent');
  const showFinished =
    hasFinished &&
    (matchSubTab === 'all' || matchSubTab === 'recent' || (!hasUpcoming && !hasLive));
  const showUpcoming =
    hasUpcoming &&
    (matchSubTab === 'all' || matchSubTab === 'upcoming' || (!hasFinished && !hasLive));

  const renderGrid = (items: Match[]) => (
    <View className="flex-row flex-wrap -mx-2">
      {items.map((m) => (
        <View
          key={m.id}
          style={{ width: `${100 / cols}%` }}
          className="px-2 mb-4"
        >
          <MatchCard
            match={m}
            onOpenDetails={onOpenDetails}
            onOpenHighlights={onOpenHighlights}
          />
        </View>
      ))}
    </View>
  );

  if (matches.length === 0) {
    return (
      <View className="py-14 items-center bg-slate-900/40 rounded-2xl border border-slate-800/80 px-6">
        <AlertCircle size={38} color="#64748b" />
        <Text className="text-base font-semibold text-slate-200 mt-3 text-center">
          No se encontraron partidos
        </Text>
        <Text className="text-xs text-slate-400 mt-1 text-center max-w-sm">
          {teamResultFilter && selectedTeamName
            ? `No hay partidos con resultado de ${
                teamResultFilter === 'win'
                  ? 'victoria'
                  : teamResultFilter === 'draw'
                  ? 'empate'
                  : 'derrota'
              } para ${selectedTeamName}${selectedJornada ? ` en la ${selectedJornada.label}` : ''}.`
            : selectedTeamName && selectedJornada
            ? `No hay partidos de ${selectedTeamName} en la ${selectedJornada.label}. El equipo puede no jugar en esa jornada o los datos aún no están disponibles.`
            : selectedJornada
            ? `No hay partidos cargados para la ${selectedJornada.label}. Comprueba la conexión o selecciona otra jornada.`
            : 'Prueba a cambiar o limpiar los filtros de equipo y jornada.'}
        </Text>
        <View className="flex-row flex-wrap items-center justify-center gap-2 mt-4">
          {teamResultFilter && onClearTeamResultFilter && (
            <Pressable
              onPress={onClearTeamResultFilter}
              className="px-3 py-1.5 rounded-lg bg-indigo-500/20 border border-indigo-500/30 active:bg-indigo-500/30"
            >
              <Text className="text-xs font-medium text-indigo-300">
                Ver todos los partidos de {selectedTeamName || 'este equipo'}
              </Text>
            </Pressable>
          )}
          {selectedJornada && onClearJornadaFilter && (
            <Pressable
              onPress={onClearJornadaFilter}
              className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 active:bg-slate-700"
            >
              <Text className="text-xs font-medium text-slate-300">
                {selectedTeamName
                  ? `Ver todos los partidos de ${selectedTeamName}`
                  : 'Ver todas las jornadas'}
              </Text>
            </Pressable>
          )}
          {selectedTeamName && onClearTeamFilter && (
            <Pressable
              onPress={onClearTeamFilter}
              className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 active:bg-slate-700"
            >
              <Text className="text-xs font-medium text-slate-300">
                {selectedJornada
                  ? `Ver todos los partidos de ${selectedJornada.label}`
                  : 'Ver todos los equipos'}
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    );
  }

  return (
    <View className="gap-5">
      {/* Context banner */}
      {selectedJornada && selectedTeamName ? (
        <View className="flex-row items-center justify-between px-3.5 py-2.5 bg-slate-900/60 rounded-xl border border-slate-800/80 gap-2">
          <View className="flex-row items-center gap-2 flex-wrap flex-1">
            <Text className="text-xs font-bold text-white">{selectedTeamName}</Text>
            <Text className="text-xs text-slate-400">•</Text>
            <Text className="text-xs font-semibold text-slate-200">{selectedJornada.label}</Text>
            <Text className="text-xs text-slate-400">({selectedJornada.dateRange})</Text>
            {selectedJornada.isCurrent && (
              <View className="px-1.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/30">
                <Text className="text-[10px] font-bold text-rose-300">Jornada Actual</Text>
              </View>
            )}
          </View>
          <Text className="text-xs text-slate-400 font-medium">
            {matches.length} {matches.length === 1 ? 'partido' : 'partidos'}
          </Text>
        </View>
      ) : selectedJornada ? (
        <View className="flex-row items-center justify-between px-3.5 py-2.5 bg-slate-900/60 rounded-xl border border-slate-800/80 gap-2">
          <View className="flex-row items-center gap-2 flex-wrap flex-1">
            <Text className="text-xs font-bold text-slate-100">{selectedJornada.label}</Text>
            <Text className="text-xs text-slate-400">• {selectedJornada.dateRange}</Text>
            {selectedJornada.isCurrent && (
              <View className="px-1.5 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/30">
                <Text className="text-[10px] font-bold text-rose-300">Jornada Actual</Text>
              </View>
            )}
          </View>
          <Text className="text-xs text-slate-400 font-medium">
            {matches.length} {matches.length === 1 ? 'partido' : 'partidos'}
          </Text>
        </View>
      ) : null}

      {/* Selected Team Result filter banner */}
      {teamResultFilter && selectedTeamName && (
        <View className="flex-row items-center justify-between px-3.5 py-2.5 bg-indigo-950/40 rounded-xl border border-indigo-800/60 gap-2">
          <View className="flex-row items-center gap-2 flex-1">
            <View className="w-2 h-2 rounded-full bg-indigo-400" />
            <Text className="text-xs text-slate-300 flex-1">
              Mostrando solo{' '}
              <Text className="font-bold text-white uppercase">
                {teamResultFilter === 'win'
                  ? 'victorias (G)'
                  : teamResultFilter === 'draw'
                  ? 'empates (E)'
                  : 'derrotas (L)'}
              </Text>{' '}
              de <Text className="font-bold text-indigo-200">{selectedTeamName}</Text>
            </Text>
          </View>
          {onClearTeamResultFilter && (
            <Pressable
              onPress={onClearTeamResultFilter}
              className="px-2.5 py-1 rounded bg-indigo-500/20 border border-indigo-500/30 active:bg-indigo-500/30"
            >
              <Text className="text-[11px] font-semibold text-indigo-300">Ver todos</Text>
            </Pressable>
          )}
        </View>
      )}

      {/* 1. LIVE MATCHES */}
      {showLive && (
        <View className="gap-3">
          <View className="flex-row items-center gap-2">
            <View className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <Radio size={15} color="#fb7185" />
            <Text className="text-sm font-extrabold uppercase text-rose-400">
              Partidos en directo
            </Text>
            <View className="px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/30">
              <Text className="text-xs font-bold text-rose-300">{liveMatches.length}</Text>
            </View>
          </View>
          {renderGrid(liveMatches)}
        </View>
      )}

      {/* 2. FINISHED MATCHES */}
      {showFinished && (
        <View className="gap-3">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <CheckCircle2 size={15} color="#34d399" />
              <Text className="text-sm font-extrabold uppercase text-slate-200">
                Recién Jugados
              </Text>
              <View className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700/60">
                <Text className="text-xs font-bold text-slate-400">{finishedMatches.length}</Text>
              </View>
            </View>
            <Text className="text-[11px] text-slate-500">Resultados y resúmenes</Text>
          </View>
          {renderGrid(finishedMatches)}
        </View>
      )}

      {/* 3. UPCOMING MATCHES */}
      {showUpcoming && (
        <View className="gap-3">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <Clock size={15} color="#60a5fa" />
              <Text className="text-sm font-extrabold uppercase text-slate-200">
                Próximos Partidos
              </Text>
              <View className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700/60">
                <Text className="text-xs font-bold text-slate-400">{upcomingMatches.length}</Text>
              </View>
            </View>
            <Text className="text-[11px] text-slate-500">Horarios y previas</Text>
          </View>
          {renderGrid(upcomingMatches)}
        </View>
      )}
    </View>
  );
};
