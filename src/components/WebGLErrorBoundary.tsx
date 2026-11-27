import React from 'react';

interface State {
  hasError: boolean;
}

export class WebGLErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode; fallback?: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#090C10] via-[#111C24] to-[#1A130D] p-8 text-center">
            <div className="max-w-sm space-y-2">
              <p className="text-sm font-semibold uppercase tracking-widest text-[#F98121]">
                Boutique do Gato 3D
              </p>
              <p className="text-sm text-white/70">
                Visualização interativa WebGL indisponível neste dispositivo. Continue explorando o
                catálogo completo abaixo.
              </p>
            </div>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
