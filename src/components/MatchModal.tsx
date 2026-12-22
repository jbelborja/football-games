import React from 'react';
import {
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import {
  Calendar,
  ExternalLink,
  MapPin,
  Play,
  Trophy,
  X,
  Youtube,
} from 'lucide-react-native';
import { Match } from '../types/football';
import { TeamLogo } from './TeamLogo';

interface MatchModalProps {
  match: Match | null;
  mode: 'details' | 'highlights';
  onClose: () => void;
}

function formatScoreValue(raw: unknown): string {
  if (raw !== null && typeof raw === 'object') {
    const obj = raw as { displayValue?: unknown; value?: unknown };
    return String(obj.displayValue ?? obj.value ?? '0');
  }
  return String(raw ?? '0');
}

export const MatchModal: React.FC<MatchModalProps> = ({
  match,
  mode,
  onClose,
}) => {
  if (!match) return null;

  const matchDate = new Date(match.date);
  const formattedDate = matchDate.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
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
  const cards = match.details.filter((d) => d.yellowCard || d.redCard);

  const highlightTargetUrl =
    match.highlights?.mp4Url || match.highlights?.webUrl || match.youtubeHighlightUrl;

  return (
    <Modal
      visible={Boolean(match)}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/80 items-center justify-center p-3 sm:p-4">
        <View className="w-full max-w-2xl max-h-[90%] bg-slate-900 border border-slate-700/80 rounded-3xl overflow-hidden">
          {/* Header Bar */}
          <View className="px-5 py-3.5 border-b border-slate-800 flex-row items-center justify-between bg-slate-950/60">
            <View className="flex-row items-center gap-2">
              <View className="w-2 h-2 rounded-full bg-rose-500" />
              <Text className="text-xs font-bold uppercase tracking-wider text-slate-300">
                {mode === 'highlights' ? 'Resumen & Vídeo' : 'Ficha del Partido'}
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={8}
              className="p-1.5 rounded-full active:bg-slate-800"
            >
              <X size={20} color="#94a3b8" />
            </Pressable>
          </View>

          {/* Scrollable Content */}
          <ScrollView className="p-4 sm:p-6" contentContainerStyle={{ gap: 20, paddingBottom: 24 }}>
            {/* Match Score Banner */}
            <View className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50">
              <View className="flex-row items-center justify-between gap-2">
                {/* Home */}
                <View className="flex-1 items-center">
                  <TeamLogo uri={match.homeTeam.team.logo} className="w-14 h-14 mb-2" />
                  <Text className="font-extrabold text-sm text-white text-center">
                    {match.homeTeam.team.displayName}
                  </Text>
                  <Text className="text-xs text-slate-400 font-medium">Local</Text>
                </View>

                {/* Score / Status */}
                <View className="items-center justify-center px-2">
                  {match.status.state === 'pre' ? (
                    <View className="items-center">
                      <Text className="text-lg font-black text-slate-200">{kickoffTime}</Text>
                      <Text className="text-[10px] text-slate-500 font-bold mt-0.5">VS</Text>
                    </View>
                  ) : (
                    <View className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700">
                      <Text className="text-2xl font-black text-white">
                        {formatScoreValue(match.homeTeam.score)}
                      </Text>
                      <Text className="text-slate-500 font-bold">:</Text>
                      <Text className="text-2xl font-black text-white">
                        {formatScoreValue(match.awayTeam.score)}
                      </Text>
                    </View>
                  )}
                  <Text className="text-[11px] font-semibold text-rose-400 mt-2 text-center">
                    {match.status.description}
                    {match.status.displayClock ? ` (${match.status.displayClock})` : ''}
                  </Text>
                </View>

                {/* Away */}
                <View className="flex-1 items-center">
                  <TeamLogo uri={match.awayTeam.team.logo} className="w-14 h-14 mb-2" />
                  <Text className="font-extrabold text-sm text-white text-center">
                    {match.awayTeam.team.displayName}
                  </Text>
                  <Text className="text-xs text-slate-400 font-medium">Visitante</Text>
                </View>
              </View>

              {/* Date & Venue meta */}
              <View className="mt-4 pt-3 border-t border-slate-800/80 flex-row flex-wrap items-center justify-center gap-4">
                <View className="flex-row items-center gap-1.5">
                  <Calendar size={13} color="#64748b" />
                  <Text className="text-xs text-slate-400 capitalize">{formattedDate}</Text>
                </View>
                {match.venue?.fullName && (
                  <View className="flex-row items-center gap-1.5">
                    <MapPin size={13} color="#64748b" />
                    <Text className="text-xs text-slate-400">
                      {match.venue.fullName}
                      {match.venue.city ? `, ${match.venue.city}` : ''}
                    </Text>
                  </View>
                )}
              </View>
            </View>

            {/* HIGHLIGHT VIDEO SECTION */}
            {match.highlights && (
              <View className="gap-3">
                <View className="flex-row items-center gap-2">
                  <Play size={15} color="#f43f5e" fill="#f43f5e" />
                  <Text className="text-sm font-bold text-white flex-1">
                    {match.highlights.headline}
                  </Text>
                </View>

                {match.highlights.thumbnail ? (
                  <Pressable
                    onPress={() => void Linking.openURL(highlightTargetUrl)}
                    className="rounded-xl overflow-hidden aspect-video border border-slate-800 bg-black relative"
                  >
                    <Image
                      source={{ uri: match.highlights.thumbnail }}
                      resizeMode="cover"
                      className="w-full h-full"
                    />
                    <View className="absolute inset-0 bg-black/40 items-center justify-center">
                      <View className="px-4 py-2.5 bg-rose-600 rounded-xl flex-row items-center gap-2">
                        <Play size={15} color="#ffffff" fill="#ffffff" />
                        <Text className="text-sm font-bold text-white">
                          Reproducir Resumen
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                ) : (
                  <Pressable
                    onPress={() => void Linking.openURL(highlightTargetUrl)}
                    className="px-4 py-3 bg-rose-600 rounded-xl flex-row items-center justify-center gap-2"
                  >
                    <Play size={15} color="#ffffff" fill="#ffffff" />
                    <Text className="text-sm font-bold text-white">
                      Ver Resumen en Vídeo
                    </Text>
                  </Pressable>
                )}

                {match.highlights.description && (
                  <Text className="text-xs text-slate-300 bg-slate-950/40 p-3 rounded-xl border border-slate-800/80 leading-relaxed">
                    {match.highlights.description}
                  </Text>
                )}
              </View>
            )}

            {/* GOALS TIMELINE */}
            {goals.length > 0 && (
              <View className="gap-2.5">
                <View className="flex-row items-center gap-1.5">
                  <Trophy size={13} color="#fbbf24" />
                  <Text className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Goles del Partido
                  </Text>
                </View>

                <View className="bg-slate-950/50 rounded-xl border border-slate-800/80 p-3 gap-2">
                  {goals.map((g, idx) => {
                    const isHome = g.team.id === match.homeTeam.team.id;
                    return (
                      <View
                        key={idx}
                        className="flex-row items-center justify-between py-1 border-b border-slate-800/60"
                      >
                        <View className="flex-row items-center gap-2 flex-1">
                          <Text className="font-bold text-slate-400 font-mono text-xs w-10">
                            {g.clock.displayValue}
                          </Text>
                          <Text className="text-sm">⚽</Text>
                          <Text className="font-semibold text-white text-xs flex-1" numberOfLines={1}>
                            {g.athleteName || 'Gol'}
                          </Text>
                        </View>
                        <Text className="text-[11px] font-medium text-slate-400">
                          {isHome
                            ? match.homeTeam.team.shortDisplayName
                            : match.awayTeam.team.shortDisplayName}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}

            {/* CARDS */}
            {cards.length > 0 && (
              <View className="gap-2">
                <Text className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Tarjetas
                </Text>
                <View className="gap-2">
                  {cards.map((c, idx) => (
                    <View
                      key={idx}
                      className="flex-row items-center gap-2 p-2.5 rounded-lg bg-slate-950/40 border border-slate-800"
                    >
                      <View
                        className={`w-3 h-4 rounded-sm ${
                          c.redCard ? 'bg-rose-600' : 'bg-amber-400'
                        }`}
                      />
                      <Text className="font-mono text-slate-400 text-[11px]">
                        {c.clock.displayValue}
                      </Text>
                      <Text className="text-xs text-slate-200 flex-1" numberOfLines={1}>
                        {c.athleteName || 'Jugador'}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Direct Highlight Links */}
            <View className="pt-3 border-t border-slate-800 gap-2">
              <Text className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Enlaces Directos
              </Text>
              <View className="flex-row flex-wrap gap-2">
                <Pressable
                  onPress={() => void Linking.openURL(match.youtubeHighlightUrl)}
                  className="flex-1 min-w-[180px] px-3.5 py-2.5 rounded-xl bg-red-600/10 border border-red-500/20 flex-row items-center justify-center gap-2 active:bg-red-600/20"
                >
                  <Youtube size={15} color="#f87171" />
                  <Text className="text-xs font-bold text-red-400">
                    Resumen en YouTube
                  </Text>
                  <ExternalLink size={12} color="#f87171" />
                </Pressable>

                <Pressable
                  onPress={() => void Linking.openURL(match.espnMatchUrl)}
                  className="flex-1 min-w-[180px] px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 flex-row items-center justify-center gap-2 active:bg-slate-700"
                >
                  <Text className="text-xs font-semibold text-slate-200">
                    Ficha Completa ESPN
                  </Text>
                  <ExternalLink size={12} color="#94a3b8" />
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};
