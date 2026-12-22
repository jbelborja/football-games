import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Platform, Pressable, Text, View } from 'react-native';
import {
  AndroidReleaseInfo,
  AndroidUpdateDownloader,
  DownloadProgress,
  checkForAndroidUpdate,
  createAndroidUpdateDownloader,
  getInstalledAppVersion,
  openApkInBrowser,
} from '../services/appUpdate';

type UpdateStatus = 'available' | 'downloading' | 'installing' | 'error';

function formatMegabytes(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Checks for a newer Android APK release on GitHub Releases and guides the user
 * through downloading and launching the package installer.
 */
export default function AndroidUpdateModal() {
  const [release, setRelease] = useState<AndroidReleaseInfo | null>(null);
  const [status, setStatus] = useState<UpdateStatus>('available');
  const [progress, setProgress] = useState<DownloadProgress | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const downloaderRef = useRef<AndroidUpdateDownloader | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }

    mountedRef.current = true;
    void checkForAndroidUpdate().then((update) => {
      if (mountedRef.current && update) {
        setRelease(update);
        setStatus('available');
      }
    });

    return () => {
      mountedRef.current = false;
      const active = downloaderRef.current;
      downloaderRef.current = null;
      if (active) {
        void active.cancel();
      }
    };
  }, []);

  if (Platform.OS !== 'android' || !release) {
    return null;
  }

  const installedVersion = getInstalledAppVersion();
  const percent =
    progress?.progress !== null && progress?.progress !== undefined
      ? Math.round(progress.progress * 100)
      : null;

  const handleClose = () => {
    if (status === 'downloading') {
      return;
    }
    setRelease(null);
  };

  const handleCancelDownload = async () => {
    const active = downloaderRef.current;
    downloaderRef.current = null;
    if (active) {
      await active.cancel();
    }
    if (mountedRef.current) {
      setProgress(null);
      setStatus('available');
    }
  };

  const handleStartDownload = async () => {
    setErrorMessage(null);
    setProgress(null);
    setStatus('downloading');

    const downloader = createAndroidUpdateDownloader(
      release.apkUrl,
      (nextProgress) => {
        if (mountedRef.current) {
          setProgress(nextProgress);
        }
      },
      () => {
        if (mountedRef.current) {
          setStatus('installing');
        }
      },
    );

    downloaderRef.current = downloader;

    try {
      const outcome = await downloader.start();
      if (mountedRef.current && outcome === 'installed') {
        setRelease(null);
      }
    } catch (error) {
      if (mountedRef.current) {
        setStatus('error');
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'No se pudo descargar la actualización.',
        );
      }
    } finally {
      if (downloaderRef.current === downloader) {
        downloaderRef.current = null;
      }
    }
  };

  return (
    <Modal
      visible={Boolean(release)}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View className="flex-1 bg-black/80 items-center justify-center p-4">
        <View className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-5 gap-4">
          <View className="gap-1">
            <Text className="text-base font-extrabold text-white">
              Nueva versión disponible
            </Text>
            <Text className="text-xs text-slate-400">
              LaLiga Partidos {release.version} está lista (tienes la {installedVersion}).
            </Text>
          </View>

          {status === 'downloading' && (
            <View className="gap-2 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
              <View className="flex-row items-center justify-between">
                <Text className="text-xs font-semibold text-slate-200">
                  Descargando actualización...
                </Text>
                {percent !== null && (
                  <Text className="text-xs font-bold text-rose-400">{percent}%</Text>
                )}
              </View>
              {progress && (
                <Text className="text-[11px] text-slate-400">
                  {formatMegabytes(progress.bytesWritten)}
                  {progress.totalBytes > 0
                    ? ` / ${formatMegabytes(progress.totalBytes)}`
                    : ''}
                </Text>
              )}
              <View className="h-2 bg-slate-800 rounded-full overflow-hidden">
                <View
                  className="h-full bg-rose-500"
                  style={{ width: `${percent ?? 35}%` }}
                />
              </View>
            </View>
          )}

          {status === 'installing' && (
            <View className="flex-row items-center gap-2 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
              <ActivityIndicator size="small" color="#f43f5e" />
              <Text className="text-xs text-slate-200">
                Abriendo instalador de Android...
              </Text>
            </View>
          )}

          {status === 'error' && (
            <View className="bg-rose-950/40 border border-rose-500/40 p-3 rounded-xl gap-2">
              <Text className="text-xs text-rose-300">{errorMessage}</Text>
              <Pressable
                onPress={() => void openApkInBrowser(release.apkUrl)}
                className="self-start px-3 py-1.5 rounded-lg bg-slate-800"
              >
                <Text className="text-xs font-semibold text-slate-200">
                  Descargar en el navegador
                </Text>
              </Pressable>
            </View>
          )}

          <View className="flex-row items-center justify-end gap-2">
            {status === 'downloading' ? (
              <Pressable
                onPress={() => void handleCancelDownload()}
                className="px-4 py-2 rounded-xl bg-slate-800 active:bg-slate-700"
              >
                <Text className="text-xs font-semibold text-slate-200">Cancelar</Text>
              </Pressable>
            ) : (
              <>
                <Pressable
                  onPress={handleClose}
                  className="px-4 py-2 rounded-xl bg-slate-800 active:bg-slate-700"
                >
                  <Text className="text-xs font-semibold text-slate-300">Más tarde</Text>
                </Pressable>
                <Pressable
                  onPress={() => void handleStartDownload()}
                  className="px-4 py-2 rounded-xl bg-rose-500 active:bg-rose-600"
                >
                  <Text className="text-xs font-bold text-white">Actualizar</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}
