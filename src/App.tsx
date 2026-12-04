import { Component, type ReactNode } from 'react';
import { useGameStore } from './store/gameStore';
import { ChatView } from './components/ChatView';
import { Onboarding } from './components/Onboarding';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, error: null, errorInfo: null };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('[ErrorBoundary] Caught error:', error, errorInfo);
    this.setState({ error, errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen w-full items-center justify-center bg-[#0a0a12] bg-radial-gold p-4">
          <div className="bg-[#181828] border border-[#c44d4d] rounded-xl p-6 max-w-md text-center">
            <AlertTriangle className="w-12 h-12 text-[#c44d4d] mx-auto mb-4" />
            <h2 className="text-[#e8e8f0] text-xl font-semibold mb-2">Ошибка рендера</h2>
            <pre className="text-[#ff6b6b] text-xs text-left bg-[#0a0a12] p-4 rounded-lg overflow-auto max-h-60 font-mono whitespace-pre-wrap">
              {this.state.error?.message}
              {this.state.error?.stack && '\n\n' + this.state.error.stack}
            </pre>
            <button
              onClick={() => this.setState({ hasError: false, error: null, errorInfo: null })}
              className="mt-4 px-4 py-2 bg-gradient-to-r from-[#d4a843] to-[#f0c85a] text-[#0a0a12] rounded-lg font-semibold hover:shadow-[0_0_20px_-5px_rgb(212_168_67_/_0.5)]"
            >
              <RefreshCw className="inline w-4 h-4 mr-1" /> Попробовать снова
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  const { playerName, currentSceneId, onboardingComplete } = useGameStore();

  // Onboarding scenes that should show the Onboarding component
  const onboardingScenes = ['name_input', 'chat_selection', 'chat_intro', 'golden_youth_intro', 'street_kids_intro', 'night_shadow_intro', 'golden_youth_context', 'street_kids_context', 'night_shadow_context', 'golden_youth_reactions', 'street_kids_reactions', 'night_shadow_reactions'];
  const isOnboardingScene = currentSceneId && onboardingScenes.includes(currentSceneId);
  const isOnboarding = !playerName || isOnboardingScene || !onboardingComplete;

  return (
    <ErrorBoundary>
      <div className="h-screen w-full">
        {isOnboarding ? <Onboarding /> : <ChatView />}
      </div>
    </ErrorBoundary>
  );
}

export default App;