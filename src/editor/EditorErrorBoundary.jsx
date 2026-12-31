import { Component } from 'react'
import { Button, EmptyState } from '@kolkrabbi/kol-component'

/**
 * EditorErrorBoundary — last line of defense around the editor tree. A render
 * or unmount crash used to blank the whole app, and because the localStorage
 * draft faithfully restored the crashing state, a refresh stayed blank ("too
 * persistent"). This boundary catches the crash and offers two ways out:
 * reload (keep the draft — for transient errors) or reset (discard the draft
 * — the guaranteed recovery).
 *
 * Hard refresh deliberately does NOT clear the draft: that persistence is
 * what makes accidental reloads safe. The reset button here is the escape
 * hatch for the poisoned-draft case.
 */
export default class EditorErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('[editor] crashed:', error, info?.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div
        className="flex items-center justify-center h-dvh"
        style={{ background: 'var(--kol-surface-primary)', color: 'var(--kol-fg-emphasis)' }}
      >
        <EmptyState title="The editor hit an error." description={String(this.state.error?.message ?? this.state.error)}>
          <Button variant="secondary" size="xs" onClick={() => window.location.reload()}>
            Reload (keep canvas)
          </Button>
          <Button
            variant="secondary"
            size="xs"
            onClick={() => {
              try { localStorage.removeItem('kol.editor.draft') } catch { /* ignore */ }
              window.location.reload()
            }}
          >
            Reset canvas and reload
          </Button>
        </EmptyState>
      </div>
    )
  }
}
