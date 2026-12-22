import React, { useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Shield,
  X,
} from 'lucide-react-native';
import { Jornada, Team, TeamResultFilter } from '../types/football';

interface FilterBarProps {
  matchSubTab: 'all' | 'recent' | 'upcoming';
  onSubTabChange: (subTab: 'all' | 'recent' | 'upcoming') => void;
  selectedTeamId: string | null;
  onSelectTeam: (teamId: string | null) => void;
  teamResultFilter?: TeamResultFilter;
  onSelectTeamResultFilter?: (filter: TeamResultFilter) => void;
  teamMatchCounts?: {
    all: number;
    wins: number;
    draws: number;
    losses: number;
  };
  selectedJornadaNumber: number | null;
  onSelectJornada: (jornadaNumber: number | null) => void;
  teams: Team[];
  jornadas: Jornada[];
  currentJornadaNumber: number;
  totalMatchesCount: number;
  recentCount: number;
  upcomingCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  matchSubTab,
  onSubTabChange,
  selectedTeamId,
  onSelectTeam,
  teamResultFilter = null,
  onSelectTeamResultFilter,
  teamMatchCounts,
  selectedJornadaNumber,
  onSelectJornada,
  teams,
  jornadas,
  currentJornadaNumber,
  recentCount,
  upcomingCount,
  totalMatchesCount,
}) => {
  const [teamPickerOpen, setTeamPickerOpen] = useState(false);
  const [jornadaPickerOpen, setJornadaPickerOpen] = useState(false);

  const hasActiveFilters =
    selectedTeamId !== null ||
    teamResultFilter !== null ||
    (selectedJornadaNumber !== null && selectedJornadaNumber !== currentJornadaNumber);

  const selectedTeam = selectedTeamId
    ? teams.find((t) => t.id === selectedTeamId)
    : null;
  const selectedJornada = selectedJornadaNumber
    ? jornadas.find((j) => j.number === selectedJornadaNumber)
    : null;

  const handlePrevJornada = () => {
    if (selectedJornadaNumber === null) {
      onSelectJornada(currentJornadaNumber > 1 ? currentJornadaNumber - 1 : 1);
    } else if (selectedJornadaNumber > 1) {
      onSelectJornada(selectedJornadaNumber - 1);
    }
  };

  const handleNextJornada = () => {
    if (selectedJornadaNumber === null) {
      onSelectJornada(currentJornadaNumber < 38 ? currentJornadaNumber + 1 : 38);
    } else if (selectedJornadaNumber < 38) {
      onSelectJornada(selectedJornadaNumber + 1);
    }
  };

  return (
    <View className="gap-3 mb-5">
      {/* Top Bar: Sub-Tabs & Filter Reset */}
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <View className="flex-row items-center gap-1 p-1 bg-slate-900/80 rounded-xl border border-slate-800/80">
          <Pressable
            onPress={() => onSubTabChange('all')}
            className={`px-3 py-1.5 rounded-lg ${
              matchSubTab === 'all' ? 'bg-slate-800' : 'bg-transparent'
            }`}
          >
            <Text
              className={`text-xs font-semibold ${
                matchSubTab === 'all' ? 'text-white' : 'text-slate-400'
              }`}
            >
              Todos ({totalMatchesCount})
            </Text>
          </Pressable>

          <Pressable
            onPress={() => onSubTabChange('recent')}
            className={`px-3 py-1.5 rounded-lg flex-row items-center gap-1.5 ${
              matchSubTab === 'recent' ? 'bg-slate-800' : 'bg-transparent'
            }`}
          >
            <Text
              className={`text-xs font-semibold ${
                matchSubTab === 'recent' ? 'text-white' : 'text-slate-400'
              }`}
            >
              Recién Jugados
            </Text>
            <View className="px-1.5 py-0.5 rounded-full bg-emerald-500/20">
              <Text className="text-[10px] font-bold text-emerald-400">{recentCount}</Text>
            </View>
          </Pressable>

          <Pressable
            onPress={() => onSubTabChange('upcoming')}
            className={`px-3 py-1.5 rounded-lg flex-row items-center gap-1.5 ${
              matchSubTab === 'upcoming' ? 'bg-slate-800' : 'bg-transparent'
            }`}
          >
            <Text
              className={`text-xs font-semibold ${
                matchSubTab === 'upcoming' ? 'text-white' : 'text-slate-400'
              }`}
            >
              Próximos
            </Text>
            <View className="px-1.5 py-0.5 rounded-full bg-blue-500/20">
              <Text className="text-[10px] font-bold text-blue-400">{upcomingCount}</Text>
            </View>
          </Pressable>
        </View>

        {hasActiveFilters && (
          <Pressable
            onPress={() => {
              onSelectTeam(null);
              if (onSelectTeamResultFilter) onSelectTeamResultFilter(null);
              onSelectJornada(currentJornadaNumber);
            }}
            className="px-2.5 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 flex-row items-center gap-1 active:bg-rose-500/20"
          >
            <X size={13} color="#fb7185" />
            <Text className="text-xs font-medium text-rose-400">Restablecer</Text>
          </Pressable>
        )}
      </View>

      {/* Main Selectors Row: Team Picker + Jornada Stepper / Picker */}
      <View className="flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        {/* Team Selector Button */}
        <Pressable
          onPress={() => setTeamPickerOpen(true)}
          className="sm:w-[240px] flex-row items-center justify-between px-3 py-2.5 bg-slate-900/90 border border-slate-800 rounded-xl active:bg-slate-800"
        >
          <View className="flex-row items-center gap-2 flex-1">
            <Shield size={14} color="#94a3b8" />
            <Text className="text-xs font-medium text-slate-200 flex-1" numberOfLines={1}>
              {selectedTeam ? selectedTeam.displayName : 'Todos los equipos'}
            </Text>
          </View>
          <ChevronDown size={14} color="#94a3b8" />
        </Pressable>

        {/* Jornada Stepper & Picker */}
        <View className="flex-row items-center gap-1 p-1 bg-slate-900/90 border border-slate-800 rounded-xl flex-1">
          <Pressable
            onPress={handlePrevJornada}
            disabled={selectedJornadaNumber === 1}
            className={`p-2 rounded-lg ${
              selectedJornadaNumber === 1 ? 'opacity-30' : 'active:bg-slate-800'
            }`}
          >
            <ChevronLeft size={16} color="#94a3b8" />
          </Pressable>

          <Pressable
            onPress={() => setJornadaPickerOpen(true)}
            className="flex-1 flex-row items-center justify-between px-2.5 py-1.5 bg-slate-800/70 rounded-lg active:bg-slate-800"
          >
            <View className="flex-row items-center gap-2 flex-1">
              <CalendarDays size={14} color="#f43f5e" />
              <Text className="text-xs font-semibold text-slate-100 flex-1" numberOfLines={1}>
                {selectedJornada
                  ? `${selectedJornada.label} — ${selectedJornada.dateRange}${
                      selectedJornada.number === currentJornadaNumber ? ' ★' : ''
                    }`
                  : 'Todas las jornadas (Temporada)'}
              </Text>
            </View>
            <ChevronDown size={14} color="#94a3b8" />
          </Pressable>

          {selectedJornada?.number === currentJornadaNumber && (
            <View className="px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-500/30">
              <Text className="text-[10px] font-bold text-rose-300">Actual</Text>
            </View>
          )}

          <Pressable
            onPress={handleNextJornada}
            disabled={selectedJornadaNumber === 38}
            className={`p-2 rounded-lg ${
              selectedJornadaNumber === 38 ? 'opacity-30' : 'active:bg-slate-800'
            }`}
          >
            <ChevronRight size={16} color="#94a3b8" />
          </Pressable>
        </View>
      </View>

      {/* Team Result Sub-Filter: Todos / Victorias (G) / Empates (E) / Derrotas (L) */}
      {selectedTeamId && onSelectTeamResultFilter && (
        <View className="flex-row flex-wrap items-center gap-1.5 p-2 bg-slate-900/90 rounded-xl border border-slate-800">
          <Text className="text-[11px] text-slate-400 font-semibold px-1">
            Filtrar:
          </Text>

          <Pressable
            onPress={() => onSelectTeamResultFilter(null)}
            className={`px-2.5 py-1 rounded-lg ${
              teamResultFilter === null
                ? 'bg-slate-800 border border-slate-700'
                : 'bg-transparent'
            }`}
          >
            <Text
              className={`text-xs font-semibold ${
                teamResultFilter === null ? 'text-white' : 'text-slate-400'
              }`}
            >
              Todos {teamMatchCounts ? `(${teamMatchCounts.all})` : ''}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => onSelectTeamResultFilter('win')}
            className={`px-2.5 py-1 rounded-lg flex-row items-center gap-1.5 ${
              teamResultFilter === 'win'
                ? 'bg-emerald-500/20 border border-emerald-500/40'
                : 'bg-transparent'
            }`}
          >
            <View className="w-4 h-4 rounded-full bg-emerald-500 items-center justify-center">
              <Text className="text-white font-black text-[9px]">G</Text>
            </View>
            <Text
              className={`text-xs font-semibold ${
                teamResultFilter === 'win' ? 'text-emerald-300' : 'text-slate-400'
              }`}
            >
              Victorias {teamMatchCounts ? `(${teamMatchCounts.wins})` : ''}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => onSelectTeamResultFilter('draw')}
            className={`px-2.5 py-1 rounded-lg flex-row items-center gap-1.5 ${
              teamResultFilter === 'draw'
                ? 'bg-amber-500/20 border border-amber-500/40'
                : 'bg-transparent'
            }`}
          >
            <View className="w-4 h-4 rounded-full bg-amber-500 items-center justify-center">
              <Text className="text-white font-black text-[9px]">E</Text>
            </View>
            <Text
              className={`text-xs font-semibold ${
                teamResultFilter === 'draw' ? 'text-amber-300' : 'text-slate-400'
              }`}
            >
              Empates {teamMatchCounts ? `(${teamMatchCounts.draws})` : ''}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => onSelectTeamResultFilter('loss')}
            className={`px-2.5 py-1 rounded-lg flex-row items-center gap-1.5 ${
              teamResultFilter === 'loss'
                ? 'bg-rose-500/20 border border-rose-500/40'
                : 'bg-transparent'
            }`}
          >
            <View className="w-4 h-4 rounded-full bg-rose-500 items-center justify-center">
              <Text className="text-white font-black text-[9px]">L</Text>
            </View>
            <Text
              className={`text-xs font-semibold ${
                teamResultFilter === 'loss' ? 'text-rose-300' : 'text-slate-400'
              }`}
            >
              Derrotas {teamMatchCounts ? `(${teamMatchCounts.losses})` : ''}
            </Text>
          </Pressable>
        </View>
      )}

      {/* Horizontal Pills Strip for Quick Jornada Navigation */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 6, paddingVertical: 4 }}
      >
        <Pressable
          onPress={() => onSelectJornada(null)}
          className={`px-3 py-1.5 rounded-lg ${
            selectedJornadaNumber === null
              ? 'bg-rose-500'
              : 'bg-slate-900/80 border border-slate-800/90'
          }`}
        >
          <Text
            className={`text-xs ${
              selectedJornadaNumber === null
                ? 'text-white font-bold'
                : 'text-slate-400 font-medium'
            }`}
          >
            Todas
          </Text>
        </Pressable>

        {jornadas.map((j) => {
          const isSelected = selectedJornadaNumber === j.number;
          const isCurrent = j.number === currentJornadaNumber;
          return (
            <Pressable
              key={j.number}
              onPress={() => onSelectJornada(j.number)}
              className={`px-2.5 py-1.5 rounded-lg flex-row items-center gap-1 ${
                isSelected
                  ? 'bg-rose-500'
                  : isCurrent
                  ? 'bg-slate-900/90 border border-rose-500/50'
                  : 'bg-slate-900/80 border border-slate-800/90'
              }`}
            >
              <Text
                className={`text-xs ${
                  isSelected
                    ? 'text-white font-bold'
                    : isCurrent
                    ? 'text-rose-300 font-semibold'
                    : 'text-slate-400 font-medium'
                }`}
              >
                {j.shortLabel}
              </Text>
              {isCurrent && !isSelected && (
                <View className="w-1.5 h-1.5 rounded-full bg-rose-400" />
              )}
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Team Picker Modal */}
      <Modal
        visible={teamPickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setTeamPickerOpen(false)}
      >
        <View className="flex-1 bg-black/80 items-center justify-center p-4">
          <View className="w-full max-w-md max-h-[80%] bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden">
            <View className="px-4 py-3 border-b border-slate-800 flex-row items-center justify-between bg-slate-950/60">
              <Text className="text-sm font-bold text-white">Seleccionar equipo</Text>
              <Pressable onPress={() => setTeamPickerOpen(false)} hitSlop={8}>
                <X size={18} color="#94a3b8" />
              </Pressable>
            </View>
            <FlatList
              data={[{ id: '', displayName: 'Todos los equipos' } as Team, ...teams]}
              keyExtractor={(item) => item.id || 'all'}
              renderItem={({ item }) => {
                const isSelected = (item.id || null) === selectedTeamId;
                return (
                  <Pressable
                    onPress={() => {
                      onSelectTeam(item.id || null);
                      setTeamPickerOpen(false);
                    }}
                    className={`px-4 py-3 border-b border-slate-800/60 flex-row items-center justify-between ${
                      isSelected ? 'bg-rose-500/15' : 'active:bg-slate-800'
                    }`}
                  >
                    <Text
                      className={`text-xs font-semibold ${
                        isSelected ? 'text-rose-300' : 'text-slate-200'
                      }`}
                    >
                      {item.displayName}
                    </Text>
                    {isSelected && <Check size={15} color="#fb7185" />}
                  </Pressable>
                );
              }}
            />
          </View>
        </View>
      </Modal>

      {/* Jornada Picker Modal */}
      <Modal
        visible={jornadaPickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setJornadaPickerOpen(false)}
      >
        <View className="flex-1 bg-black/80 items-center justify-center p-4">
          <View className="w-full max-w-md max-h-[80%] bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden">
            <View className="px-4 py-3 border-b border-slate-800 flex-row items-center justify-between bg-slate-950/60">
              <Text className="text-sm font-bold text-white">Seleccionar jornada</Text>
              <Pressable onPress={() => setJornadaPickerOpen(false)} hitSlop={8}>
                <X size={18} color="#94a3b8" />
              </Pressable>
            </View>
            <FlatList
              data={[{ number: -1, label: 'Todas las jornadas', dateRange: 'Temporada completa' } as Jornada, ...jornadas]}
              keyExtractor={(item) => String(item.number)}
              renderItem={({ item }) => {
                const value = item.number === -1 ? null : item.number;
                const isSelected = value === selectedJornadaNumber;
                const isCurrent = item.number === currentJornadaNumber;
                return (
                  <Pressable
                    onPress={() => {
                      onSelectJornada(value);
                      setJornadaPickerOpen(false);
                    }}
                    className={`px-4 py-3 border-b border-slate-800/60 flex-row items-center justify-between ${
                      isSelected ? 'bg-rose-500/15' : 'active:bg-slate-800'
                    }`}
                  >
                    <View className="flex-row items-center gap-2">
                      <Text
                        className={`text-xs font-semibold ${
                          isSelected ? 'text-rose-300' : 'text-slate-200'
                        }`}
                      >
                        {item.label} — {item.dateRange}
                      </Text>
                      {isCurrent && (
                        <View className="px-1.5 py-0.5 rounded bg-rose-500/20">
                          <Text className="text-[10px] font-bold text-rose-300">Actual</Text>
                        </View>
                      )}
                    </View>
                    {isSelected && <Check size={15} color="#fb7185" />}
                  </Pressable>
                );
              }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};
