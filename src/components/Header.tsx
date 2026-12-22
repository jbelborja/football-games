import React from 'react';
import { Pressable, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { Calendar, RefreshCw, Search, Trophy, X } from 'lucide-react-native';

interface HeaderProps {
  activeTab: 'matches' | 'standings';
  onTabChange: (tab: 'matches' | 'standings') => void;
  onRefresh: () => void;
  isLoading: boolean;
  lastUpdated: Date | null;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  onRefresh,
  isLoading,
  lastUpdated,
  searchQuery,
  onSearchChange,
}) => {
  const { width } = useWindowDimensions();
  const isWide = width >= 768;

  return (
    <View className="bg-[#0b0e17] border-b border-slate-800/80 px-3 sm:px-6 py-2.5">
      <View className="max-w-7xl w-full mx-auto">
        <View className="flex-row items-center justify-between gap-2">
          {/* Brand Logo & Title */}
          <View className="flex-row items-center gap-2.5 flex-1">
            <View className="w-10 h-10 rounded-xl bg-[#ff004b] items-center justify-center shadow-lg">
              <Text className="text-white font-extrabold text-xl tracking-tighter">
                LL
              </Text>
            </View>
            <View className="flex-1">
              <View className="flex-row items-center gap-2">
                <Text className="font-extrabold text-base text-white">
                  LaLiga EA Sports
                </Text>
                <View className="px-1.5 py-0.5 rounded bg-rose-500/20 border border-rose-500/30">
                  <Text className="text-[10px] font-bold text-rose-400">ESP</Text>
                </View>
              </View>
              <View className="flex-row items-center gap-1.5 mt-0.5">
                <View className="w-2 h-2 rounded-full bg-emerald-500" />
                <Text className="text-[11px] text-slate-400">Datos en vivo</Text>
                {lastUpdated && (
                  <Text className="text-[11px] text-slate-500">
                    • {lastUpdated.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                )}
              </View>
            </View>
          </View>

          {/* Desktop Search */}
          {isWide && (
            <View className="relative flex-1 max-w-xs flex-row items-center bg-slate-900/80 border border-slate-700/60 rounded-lg px-2.5">
              <Search size={15} color="#94a3b8" />
              <TextInput
                placeholder="Buscar equipo..."
                placeholderTextColor="#64748b"
                value={searchQuery}
                onChangeText={onSearchChange}
                className="flex-1 px-2 py-1.5 text-xs text-slate-200"
              />
              {searchQuery.length > 0 && (
                <Pressable onPress={() => onSearchChange('')} hitSlop={8}>
                  <X size={14} color="#94a3b8" />
                </Pressable>
              )}
            </View>
          )}

          {/* Refresh Button */}
          <Pressable
            onPress={onRefresh}
            disabled={isLoading}
            className={`px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 flex-row items-center gap-1.5 ${
              isLoading ? 'opacity-50' : 'active:bg-slate-800'
            }`}
          >
            <RefreshCw size={14} color="#fb7185" />
            <Text className="text-xs font-medium text-slate-200">
              {isLoading ? 'Cargando...' : 'Actualizar'}
            </Text>
          </Pressable>
        </View>

        {/* Mobile Search Input */}
        {!isWide && (
          <View className="mt-2 flex-row items-center bg-slate-900/90 border border-slate-800 rounded-lg px-3">
            <Search size={15} color="#94a3b8" />
            <TextInput
              placeholder="Filtrar por equipo (ej. Madrid, Barça)..."
              placeholderTextColor="#64748b"
              value={searchQuery}
              onChangeText={onSearchChange}
              className="flex-1 px-2 py-2 text-xs text-slate-200"
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => onSearchChange('')} hitSlop={8}>
                <X size={14} color="#94a3b8" />
              </Pressable>
            )}
          </View>
        )}

        {/* Main Tab Navigation */}
        <View className="flex-row items-center gap-2 mt-2.5 border-t border-slate-800/60 pt-2">
          <Pressable
            onPress={() => onTabChange('matches')}
            className={`flex-1 sm:flex-none flex-row items-center justify-center gap-2 px-4 py-2 rounded-lg ${
              activeTab === 'matches' ? 'bg-rose-500' : 'bg-transparent active:bg-slate-900/60'
            }`}
          >
            <Calendar size={15} color={activeTab === 'matches' ? '#ffffff' : '#94a3b8'} />
            <Text
              className={`text-xs sm:text-sm font-semibold ${
                activeTab === 'matches' ? 'text-white' : 'text-slate-400'
              }`}
            >
              Partidos
            </Text>
          </Pressable>

          <Pressable
            onPress={() => onTabChange('standings')}
            className={`flex-1 sm:flex-none flex-row items-center justify-center gap-2 px-4 py-2 rounded-lg ${
              activeTab === 'standings' ? 'bg-rose-500' : 'bg-transparent active:bg-slate-900/60'
            }`}
          >
            <Trophy size={15} color={activeTab === 'standings' ? '#ffffff' : '#94a3b8'} />
            <Text
              className={`text-xs sm:text-sm font-semibold ${
                activeTab === 'standings' ? 'text-white' : 'text-slate-400'
              }`}
            >
              Clasificación
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};
