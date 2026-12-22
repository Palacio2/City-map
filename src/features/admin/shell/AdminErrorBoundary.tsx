import React from 'react';

interface AdminErrorBoundaryProps {
    children: React.ReactNode;
    fallback: React.ReactNode;
}

export class AdminErrorBoundary extends React.Component<AdminErrorBoundaryProps, { hasError: boolean }> {
    constructor(props: AdminErrorBoundaryProps) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        console.error("AdminPanel ErrorBoundary caught an error", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return this.props.fallback;
        }
        return this.props.children;
    }
}
