import React from 'react';
import { Linking, Pressable, Text, View } from 'react-native';
import { Info, MapPin, Play, Radio, Youtube } from 'lucide-react-native';
import { Match } from '../types/football';
import { TeamLogo } from './TeamLogo';

interface MatchCardProps {
  match: Match;
  onOpenDetails: (match: Match) => void;
  onOpenHighlights: (match: Match) => void;
}

function formatScoreValue(raw: unknown): string {
  if (raw !== null && typeof raw === 'object') {
    const obj = raw as { displayValue?: unknown; value?: unknown };
    return String(obj.displayValue ?? obj.value ?? '0');
  }
  return String(raw ?? '0');
}

export const MatchCard: React.FC<MatchCardProps> = ({
  match,
  onOpenDetails,
  onOpenHighlights,
}) => {
  const isLive = match.status.state === 'in';
  const isFinished = match.status.completed || match.status.state === 'post';
  const isScheduled = match.status.state === 'pre';

  const matchDate = new Date(match.date);
  const now = new Date();
  const isToday = matchDate.toDateString() === now.toDateString();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const isTomorrow = matchDate.toDateString() === tomorrow.toDateString();

  let datePrefix = matchDate.toLocaleDateString('es-ES', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  if (isToday) datePrefix = 'Hoy';
  else if (isTomorrow) datePrefix = 'Mañana';

  const kickoffTime = matchDate.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const goals = match.details.filter(
    (d) =>
      d.scoringPlay ||
      d.type?.text?.toLowerCase().includes('goal') ||
      d.type?.text?.toLowerCase().includes('gol'),
  );
  const homeGoals = goals.filter((g) => g.team.id === match.homeTeam.team.id);
  const awayGoals = goals.filter((g) => g.team.id === match.awayTeam.team.id);

  return (
    <View
      className={`rounded-2xl border overflow-hidden ${
        isLive
          ? 'bg-rose-950/20 border-rose-500/50'
          : 'bg-slate-900/90 border-slate-800/80'
      }`}
    >
      {/* Top Bar: Status & Venue */}
      <View className="px-4 py-2.5 border-b border-slate-800/60 flex-row items-center justify-between gap-2">
        <View className="flex-row items-center gap-1.5 flex-wrap flex-1">
          {match.jornadaNumber !== undefined && (
            <View className="px-1.5 py-0.5 rounded bg-slate-800 border border-rose-500/20">
              <Text className="text-[10px] font-bold text-rose-300">
                J{match.jornadaNumber}
              </Text>
            </View>
          )}
          {isLive ? (
            <View className="flex-row items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500">
              <Radio size={11} color="#ffffff" />
              <Text className="text-[11px] font-bold text-white">
                EN VIVO{match.status.displayClock ? ` • ${match.status.displayClock}` : ''}
              </Text>
            </View>
          ) : isFinished ? (
            <View className="flex-row items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700/60">
              <Text className="text-[11px] font-semibold text-slate-300">Finalizado</Text>
              <Text className="text-[11px] text-slate-400">• {datePrefix}</Text>
            </View>
          ) : (
            <View className="px-2.5 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20">
              <Text className="text-[11px] font-semibold text-blue-400">
                {datePrefix} • {kickoffTime}
              </Text>
            </View>
          )}
        </View>

        {match.venue?.fullName && (
          <View className="flex-row items-center gap-1 max-w-[140px]">
            <MapPin size={11} color="#64748b" />
            <Text className="text-[11px] text-slate-400" numberOfLines={1}>
              {match.venue.fullName}
            </Text>
          </View>
        )}
      </View>

      {/* Main Scoreboard Content */}
      <View className="p-4">
        <View className="flex-row items-center justify-between gap-2">
          {/* Home Team */}
          <View className="flex-1 items-center">
            <View className="w-14 h-14 items-center justify-center p-1 rounded-xl bg-slate-800/40 border border-slate-700/40 mb-2">
              <TeamLogo uri={match.homeTeam.team.logo} className="w-11 h-11" />
            </View>
            <Text className="font-bold text-xs text-white text-center" numberOfLines={1}>
              {match.homeTeam.team.shortDisplayName}
            </Text>
            <Text className="text-[10px] text-slate-400 font-medium">Local</Text>
          </View>

          {/* Score or Time */}
          <View className="items-center justify-center px-1">
            {isScheduled ? (
              <View className="items-center">
                <Text className="text-sm font-extrabold text-slate-200">{kickoffTime}</Text>
                <Text className="text-[10px] text-slate-400 uppercase font-semibold">VS</Text>
              </View>
            ) : (
              <View className="flex-row items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-950/80 border border-slate-800">
                <Text
                  className={`text-xl font-black ${
                    match.homeTeam.winner ? 'text-white' : 'text-slate-200'
                  }`}
                >
                  {formatScoreValue(match.homeTeam.score)}
                </Text>
                <Text className="text-slate-500 font-bold text-sm">:</Text>
                <Text
                  className={`text-xl font-black ${
                    match.awayTeam.winner ? 'text-white' : 'text-slate-200'
                  }`}
                >
                  {formatScoreValue(match.awayTeam.score)}
                </Text>
              </View>
            )}
          </View>

          {/* Away Team */}
          <View className="flex-1 items-center">
            <View className="w-14 h-14 items-center justify-center p-1 rounded-xl bg-slate-800/40 border border-slate-700/40 mb-2">
              <TeamLogo uri={match.awayTeam.team.logo} className="w-11 h-11" />
            </View>
            <Text className="font-bold text-xs text-white text-center" numberOfLines={1}>
              {match.awayTeam.team.shortDisplayName}
            </Text>
            <Text className="text-[10px] text-slate-400 font-medium">Visitante</Text>
          </View>
        </View>

        {/* Goal Scorers snippet */}
        {(homeGoals.length > 0 || awayGoals.length > 0) && (
          <View className="mt-3 pt-2.5 border-t border-slate-800/60 flex-row gap-2">
            <View className="flex-1 gap-0.5">
              {homeGoals.slice(0, 3).map((g, idx) => (
                <View key={idx} className="flex-row items-center gap-1">
                  <Text className="text-[10px]">⚽</Text>
                  <Text className="text-[11px] font-medium text-slate-300 flex-1" numberOfLines={1}>
                    {g.athleteName}
                  </Text>
                  <Text className="text-[10px] text-slate-500">{g.clock.displayValue}</Text>
                </View>
              ))}
              {homeGoals.length > 3 && (
                <Text className="text-[10px] text-slate-500">+{homeGoals.length - 3} más</Text>
              )}
            </View>

            <View className="flex-1 gap-0.5 items-end">
              {awayGoals.slice(0, 3).map((g, idx) => (
                <View key={idx} className="flex-row items-center justify-end gap-1">
                  <Text className="text-[10px] text-slate-500">{g.clock.displayValue}</Text>
                  <Text className="text-[11px] font-medium text-slate-300" numberOfLines={1}>
                    {g.athleteName}
                  </Text>
                  <Text className="text-[10px]">⚽</Text>
                </View>
              ))}
              {awayGoals.length > 3 && (
                <Text className="text-[10px] text-slate-500">+{awayGoals.length - 3} más</Text>
              )}
            </View>
          </View>
        )}
      </View>

      {/* Footer Actions */}
      <View className="px-3 py-2 bg-slate-950/60 border-t border-slate-800/80 flex-row items-center justify-between gap-2">
        <Pressable
          onPress={() => onOpenDetails(match)}
          className="px-2.5 py-1.5 rounded-lg flex-row items-center gap-1 active:bg-slate-800/60"
        >
          <Info size={13} color="#94a3b8" />
          <Text className="text-xs font-medium text-slate-400">Detalles</Text>
        </Pressable>

        {isFinished || isLive ? (
          <Pressable
            onPress={() => onOpenHighlights(match)}
            className="px-3 py-1.5 rounded-lg bg-rose-600 active:bg-rose-500 flex-row items-center gap-1.5"
          >
            <Play size={11} color="#ffffff" fill="#ffffff" />
            <Text className="text-xs font-bold text-white">Ver Resumen</Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={() => void Linking.openURL(match.youtubeHighlightUrl)}
            className="px-2.5 py-1.5 rounded-lg flex-row items-center gap-1 active:bg-slate-800/60"
          >
            <Youtube size={14} color="#f43f5e" />
            <Text className="text-xs font-medium text-slate-400">Previa</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
};
