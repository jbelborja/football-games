import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught app error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <View className="flex-1 bg-[#0b0e17] items-center justify-center p-6">
          <View className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 items-center">
            <Text className="text-lg font-bold text-white mb-2">
              Algo salió mal
            </Text>
            <Text className="text-xs text-slate-400 text-center mb-4">
              {this.state.error?.message || 'Error inesperado al renderizar la aplicación.'}
            </Text>
            <Pressable
              onPress={() => this.setState({ hasError: false, error: null })}
              className="px-4 py-2 rounded-xl bg-rose-500 active:bg-rose-600"
            >
              <Text className="text-xs font-bold text-white">Reintentar</Text>
            </Pressable>
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}
