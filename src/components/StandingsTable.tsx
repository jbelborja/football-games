import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { StandingsTeamEntry, TeamResultFilter } from '../types/football';
import { TeamLogo } from './TeamLogo';

interface StandingsTableProps {
  standings: StandingsTeamEntry[];
  onSelectTeam: (teamId: string, resultFilter?: TeamResultFilter) => void;
}

export const StandingsTable: React.FC<StandingsTableProps> = ({
  standings,
  onSelectTeam,
}) => {
  return (
    <View className="gap-4">
      <View className="bg-slate-900/80 rounded-2xl border border-slate-800/90 overflow-hidden">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="min-w-[680px]">
            {/* Table Header */}
            <View className="flex-row items-center bg-slate-950/80 border-b border-slate-800 py-3 px-3">
              <Text className="w-9 text-center text-[10px] font-bold uppercase text-slate-400">
                Pos
              </Text>
              <Text className="w-44 px-2 text-[10px] font-bold uppercase text-slate-400">
                Equipo
              </Text>
              <Text className="w-9 text-center text-[10px] font-bold uppercase text-slate-400">
                PJ
              </Text>
              <Text className="w-9 text-center text-[10px] font-bold uppercase text-emerald-400">
                G
              </Text>
              <Text className="w-9 text-center text-[10px] font-bold uppercase text-amber-400">
                E
              </Text>
              <Text className="w-9 text-center text-[10px] font-bold uppercase text-rose-400">
                P
              </Text>
              <Text className="w-10 text-center text-[10px] font-bold uppercase text-slate-400">
                GF
              </Text>
              <Text className="w-10 text-center text-[10px] font-bold uppercase text-slate-400">
                GC
              </Text>
              <Text className="w-11 text-center text-[10px] font-bold uppercase text-slate-400">
                DG
              </Text>
              <Text className="w-12 text-center text-[10px] font-extrabold uppercase text-white">
                PTS
              </Text>
              <Text className="w-32 text-center text-[10px] font-bold uppercase text-slate-400">
                Forma
              </Text>
            </View>

            {/* Table Rows */}
            {standings.map((entry) => {
              const isChampions = entry.rank >= 1 && entry.rank <= 4;
              const isEuropa = entry.rank === 5;
              const isConference = entry.rank === 6;
              const isRelegation = entry.rank >= 18;

              let zoneBorder = 'border-l-4 border-transparent';
              if (isChampions) zoneBorder = 'border-l-4 border-blue-500';
              else if (isEuropa) zoneBorder = 'border-l-4 border-amber-500';
              else if (isConference) zoneBorder = 'border-l-4 border-emerald-500';
              else if (isRelegation) zoneBorder = 'border-l-4 border-rose-500';

              return (
                <Pressable
                  key={entry.team.id}
                  onPress={() => onSelectTeam(entry.team.id)}
                  className={`flex-row items-center py-2.5 px-3 border-b border-slate-800/60 active:bg-slate-800/60 ${zoneBorder}`}
                >
                  {/* Rank */}
                  <View className="w-9 items-center">
                    <View
                      className={`w-6 h-6 rounded items-center justify-center ${
                        entry.rank === 1 ? 'bg-amber-400/20 border border-amber-400/30' : ''
                      }`}
                    >
                      <Text
                        className={`text-[11px] font-bold ${
                          entry.rank === 1
                            ? 'text-amber-300 font-extrabold'
                            : isChampions
                            ? 'text-blue-400'
                            : isRelegation
                            ? 'text-rose-400'
                            : 'text-slate-400'
                        }`}
                      >
                        {entry.rank}
                      </Text>
                    </View>
                  </View>

                  {/* Team */}
                  <View className="w-44 px-2 flex-row items-center gap-2">
                    <TeamLogo uri={entry.team.logo} className="w-6 h-6" />
                    <Text className="text-xs font-semibold text-white flex-1" numberOfLines={1}>
                      {entry.team.displayName}
                    </Text>
                  </View>

                  {/* Played */}
                  <Text className="w-9 text-center text-xs text-slate-300 font-medium">
                    {entry.played}
                  </Text>

                  {/* Won */}
                  <Pressable
                    onPress={(e) => {
                      e.stopPropagation();
                      onSelectTeam(entry.team.id, 'win');
                    }}
                    className="w-9 py-1 items-center rounded active:bg-emerald-500/20"
                  >
                    <Text className="text-xs font-bold text-slate-200">{entry.won}</Text>
                  </Pressable>

                  {/* Drawn */}
                  <Pressable
                    onPress={(e) => {
                      e.stopPropagation();
                      onSelectTeam(entry.team.id, 'draw');
                    }}
                    className="w-9 py-1 items-center rounded active:bg-amber-500/20"
                  >
                    <Text className="text-xs font-bold text-slate-400">{entry.drawn}</Text>
                  </Pressable>

                  {/* Lost */}
                  <Pressable
                    onPress={(e) => {
                      e.stopPropagation();
                      onSelectTeam(entry.team.id, 'loss');
                    }}
                    className="w-9 py-1 items-center rounded active:bg-rose-500/20"
                  >
                    <Text className="text-xs font-bold text-slate-400">{entry.lost}</Text>
                  </Pressable>

                  {/* GF / GC / DG */}
                  <Text className="w-10 text-center text-xs text-slate-400">
                    {entry.goalsFor}
                  </Text>
                  <Text className="w-10 text-center text-xs text-slate-400">
                    {entry.goalsAgainst}
                  </Text>
                  <Text
                    className={`w-11 text-center text-xs font-medium ${
                      entry.goalDiff > 0
                        ? 'text-emerald-400'
                        : entry.goalDiff < 0
                        ? 'text-rose-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {entry.goalDiff > 0 ? `+${entry.goalDiff}` : entry.goalDiff}
                  </Text>

                  {/* Points */}
                  <View className="w-12 py-1 items-center bg-slate-950/30 rounded">
                    <Text className="text-sm font-black text-white">{entry.points}</Text>
                  </View>

                  {/* Form */}
                  <View className="w-32 flex-row items-center justify-center gap-1">
                    {entry.formMatches && entry.formMatches.length > 0 ? (
                      entry.formMatches.map((fm, idx) => {
                        const isWin = fm.result === 'G';
                        const isDraw = fm.result === 'E';
                        return (
                          <Pressable
                            key={idx}
                            onPress={(e) => {
                              e.stopPropagation();
                              onSelectTeam(
                                entry.team.id,
                                isWin ? 'win' : isDraw ? 'draw' : 'loss',
                              );
                            }}
                            className={`w-5 h-5 rounded-full items-center justify-center ${
                              isWin
                                ? 'bg-emerald-500'
                                : isDraw
                                ? 'bg-amber-500'
                                : 'bg-rose-500'
                            }`}
                          >
                            <Text className="text-[10px] font-black text-white">
                              {fm.result}
                            </Text>
                          </Pressable>
                        );
                      })
                    ) : entry.form && entry.form.trim() ? (
                      entry.form
                        .trim()
                        .split(/\s+/)
                        .map((letter, idx) => {
                          const upper = letter.toUpperCase();
                          const isWin = upper === 'G' || upper === 'W';
                          const isDraw = upper === 'E' || upper === 'D' || upper === 'T';
                          const badgeLetter = isWin ? 'G' : isDraw ? 'E' : 'L';
                          return (
                            <Pressable
                              key={idx}
                              onPress={(e) => {
                                e.stopPropagation();
                                onSelectTeam(
                                  entry.team.id,
                                  isWin ? 'win' : isDraw ? 'draw' : 'loss',
                                );
                              }}
                              className={`w-5 h-5 rounded-full items-center justify-center ${
                                isWin
                                  ? 'bg-emerald-500'
                                  : isDraw
                                  ? 'bg-amber-500'
                                  : 'bg-rose-500'
                              }`}
                            >
                              <Text className="text-[10px] font-black text-white">
                                {badgeLetter}
                              </Text>
                            </Pressable>
                          );
                        })
                    ) : (
                      <Text className="text-xs text-slate-600">-</Text>
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
      </View>

      {/* Legend */}
      <View className="flex-row flex-wrap items-center justify-between gap-3 p-3 bg-slate-900/40 rounded-xl border border-slate-800/60">
        <View className="flex-row flex-wrap items-center gap-3">
          <View className="flex-row items-center gap-1.5">
            <View className="w-2.5 h-2.5 rounded-sm bg-blue-500" />
            <Text className="text-[11px] text-slate-400">Champions (1-4)</Text>
          </View>
          <View className="flex-row items-center gap-1.5">
            <View className="w-2.5 h-2.5 rounded-sm bg-amber-500" />
            <Text className="text-[11px] text-slate-400">Europa League (5)</Text>
          </View>
          <View className="flex-row items-center gap-1.5">
            <View className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
            <Text className="text-[11px] text-slate-400">Conference (6)</Text>
          </View>
          <View className="flex-row items-center gap-1.5">
            <View className="w-2.5 h-2.5 rounded-sm bg-rose-500" />
            <Text className="text-[11px] text-slate-400">Descenso (18-20)</Text>
          </View>
        </View>

        <View className="flex-row items-center gap-2.5">
          <Text className="text-[11px] text-slate-400 font-semibold">Forma:</Text>
          <View className="flex-row items-center gap-1">
            <View className="w-4 h-4 rounded-full bg-emerald-500 items-center justify-center">
              <Text className="text-[9px] font-black text-white">G</Text>
            </View>
            <Text className="text-[11px] text-slate-400">Ganado</Text>
          </View>
          <View className="flex-row items-center gap-1">
            <View className="w-4 h-4 rounded-full bg-amber-500 items-center justify-center">
              <Text className="text-[9px] font-black text-white">E</Text>
            </View>
            <Text className="text-[11px] text-slate-400">Empatado</Text>
          </View>
          <View className="flex-row items-center gap-1">
            <View className="w-4 h-4 rounded-full bg-rose-500 items-center justify-center">
              <Text className="text-[9px] font-black text-white">L</Text>
            </View>
            <Text className="text-[11px] text-slate-400">Perdido</Text>
          </View>
        </View>
      </View>
    </View>
  );
};
