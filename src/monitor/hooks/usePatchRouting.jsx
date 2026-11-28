// Patch cable routing — purely structural connections, no config mutation
// Adapted from arc-case/case-03, port-based instead of busKey/configKey

import { createContext, useContext, useState, useRef, useCallback, useEffect, useMemo } from 'react'
import { createContext as createSelectorContext, useContextSelector } from 'use-context-selector'
import { rackChanged } from './rackChanged.js'

// Split contexts: callbacks/refs are stable across the app's lifetime;
// data (connections + pendingOutput + per-module port map) changes on patch.
// Consumers that only need callbacks (most app chrome) do not re-render on cable changes.
//
// PatchDataContext uses use-context-selector: consumers subscribe to a slice (e.g. their
// own module's port Set) and only re-render when that slice's reference changes — so
// a cable connected to module X doesn't re-render every JackSocket in modules Y, Z, ...
const PatchCallbackContext = createContext(null)
const PatchDataContext = createSelectorContext(null)

const EMPTY_PORT_SET = new Set()

// Content-equality check: returns true if two Sets hold the same string keys.
function setsEqual(a, b) {
  if (a === b) return true
  if (!a || !b || a.size !== b.size) return false
  for (const x of a) if (!b.has(x)) return false
  return true
}

export function PatchRoutingProvider({ initialConnections, children }) {
  const [pendingOutput, setPendingOutput] = useState(null)
  const [connections, setConnections] = useState(initialConnections || [])
  const connectionsRef = useRef([])
  const jackRefs = useRef({})
  const pendingRef = useRef(null)
  const dragActive = useRef(false)
  // Touch HOLDS the cable between taps instead of dragging it: a tap on an output
  // fires pointerup at once, and the 24px drop radius then landed on whatever
  // input sat under the finger at phone zoom (user, 2026-09-02: "press output to
  // catch the cable, press destination to release"). Mouse is unchanged.
  const stickyRef = useRef(false)

  // Keep refs in sync with state
  useEffect(() => { pendingRef.current = pendingOutput }, [pendingOutput])
  /* every cable made, removed or loaded passes here: the patch changed (rackChanged.js) */
  useEffect(() => { connectionsRef.current = connections; rackChanged() }, [connections])

  // ESC to cancel
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') { setPendingOutput(null); dragActive.current = false }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  // Global pointerup — find nearest input jack, create connection
  useEffect(() => {
    const handleUp = (e) => {
      if (!dragActive.current || !pendingRef.current) return
      dragActive.current = false

      let closest = null
      let closestDist = 24
      for (const [jackId, el] of Object.entries(jackRefs.current)) {
        if (!jackId.includes(':in:')) continue
        const rect = el.getBoundingClientRect()
        const cx = rect.left + rect.width / 2
        const cy = rect.top + rect.height / 2
        const dist = Math.sqrt((e.clientX - cx) ** 2 + (e.clientY - cy) ** 2)
        if (dist < closestDist) {
          closestDist = dist
          closest = jackId
        }
      }

      if (closest) {
        // Parse jack ID: {moduleId}:in:{port}
        const parts = closest.split(':in:')
        if (parts.length === 2) {
          const toModuleId = parts[0]
          const toPort = parts[1]
          const pending = pendingRef.current

          // Release on the same input we grabbed from = disconnect (no reconnect).
          const grabbed = grabbedInputRef.current
          const sameAsGrabbed = grabbed && grabbed.toModuleId === toModuleId && grabbed.toPort === toPort
          if (!sameAsGrabbed) {
            setConnections(conns => {
              // Toggle: if already connected to this input, disconnect
              const existing = conns.findIndex(
                c => c.toModuleId === toModuleId && c.toPort === toPort
              )
              if (existing >= 0) {
                return conns.filter((_, i) => i !== existing)
              }
              return [...conns, {
                fromModuleId: pending.moduleId,
                fromPort: pending.port,
                toModuleId,
                toPort,
              }]
            })
          }
        }
      }
      grabbedInputRef.current = null
      setPendingOutput(null)
    }
    window.addEventListener('pointerup', handleUp)
    return () => window.removeEventListener('pointerup', handleUp)
  }, [])

  const registerJack = useCallback((id, element) => {
    if (element) {
      jackRefs.current[id] = element
      element.dataset.jackId = id
    } else {
      delete jackRefs.current[id]
    }
  }, [])

  const selectOutput = useCallback((moduleId, port, sticky = false) => {
    setPendingOutput({ moduleId, port })
    stickyRef.current = sticky
    dragActive.current = !sticky
  }, [])

  // Grab an existing cable by its input end. Detaches the cable, then starts a
  // pending drag from the original source output — cable follows mouse so user
  // can drop on a new input (re-route) or release in empty space (disconnect).
  // Tracks the origin input so a release on the same jack counts as disconnect.
  const grabbedInputRef = useRef(null)
  const grabInput = useCallback((toModuleId, toPort, sticky = false) => {
    setConnections(conns => {
      const idx = conns.findIndex(c => c.toModuleId === toModuleId && c.toPort === toPort)
      if (idx < 0) return conns
      const c = conns[idx]
      grabbedInputRef.current = { toModuleId, toPort }
      setPendingOutput({ moduleId: c.fromModuleId, port: c.fromPort })
      stickyRef.current = sticky
      dragActive.current = !sticky
      return [...conns.slice(0, idx), ...conns.slice(idx + 1)]
    })
  }, [])

  // Add by name — the patch table's path (PatchTableOverlay, 2026-09-01). Same
  // rule the jack drop applies: an input holds one cable, so a new one replaces it.
  const addConnection = useCallback((fromModuleId, fromPort, toModuleId, toPort) => {
    setConnections(prev => [
      ...prev.filter(c => !(c.toModuleId === toModuleId && c.toPort === toPort)),
      { fromModuleId, fromPort, toModuleId, toPort },
    ])
  }, [])

  // A held cable lands on the tapped input. Returns false when nothing is held so
  // the jack can fall through to its own gesture.
  const completeInput = useCallback((toModuleId, toPort) => {
    const pending = pendingRef.current
    if (!pending) return false
    addConnection(pending.moduleId, pending.port, toModuleId, toPort)
    grabbedInputRef.current = null
    stickyRef.current = false
    setPendingOutput(null)
    return true
  }, [addConnection])

  const cancelPending = useCallback(() => {
    stickyRef.current = false
    dragActive.current = false
    grabbedInputRef.current = null
    setPendingOutput(null)
  }, [])

  // A held cable lets go on a touch anywhere that is not a jack (the jack seam
  // flags its own pointerdown so a switch of output is not read as a release).
  useEffect(() => {
    const down = (e) => { if (stickyRef.current && !e._kolJack) cancelPending() }
    window.addEventListener('pointerdown', down)
    return () => window.removeEventListener('pointerdown', down)
  }, [cancelPending])

  const removeConnection = useCallback((toModuleId, toPort) => {
    setConnections(prev => prev.filter(
      c => !(c.toModuleId === toModuleId && c.toPort === toPort)
    ))
  }, [])

  // Every cable into or out of a module — a deleted module takes its cables with it (plan 16 W1)
  const removeModuleConnections = useCallback((moduleId) => {
    setConnections(prev => prev.filter(c => c.fromModuleId !== moduleId && c.toModuleId !== moduleId))
  }, [])

  const loadPatch = useCallback((connections) => {
    setConnections(connections)
    setPendingOutput(null)
  }, [])

  const lockedRef = useRef(false)
  const visibilityRef = useRef('on')

  // Stable across app lifetime — callback identities and refs never change after mount
  const callbacks = useMemo(() => ({
    connectionsRef,
    jackRefs,
    lockedRef,
    visibilityRef,
    registerJack,
    selectOutput,
    grabInput,
    completeInput,
    cancelPending,
    addConnection,
    removeConnection,
    removeModuleConnections,
    loadPatch,
  }), [registerJack, selectOutput, grabInput, completeInput, cancelPending, addConnection, removeConnection, removeModuleConnections, loadPatch])

  // Pre-compute per-module connected-input map once per connection change.
  // Replaces N × O(connections) per-module scans with a single O(connections) pass.
  // CRITICAL: preserve Set reference identity across rebuilds for modules whose ports
  // didn't change — that's what lets useContextSelector's reference-equality skip
  // re-rendering those modules when cables change elsewhere.
  const prevPortsByModuleRef = useRef(new Map())
  const portsByModule = useMemo(() => {
    const m = new Map()
    for (const c of connections) {
      let s = m.get(c.toModuleId)
      if (!s) { s = new Set(); m.set(c.toModuleId, s) }
      s.add(c.toPort)
    }
    // Reuse old Set where contents match so downstream selectors see stable refs
    const prev = prevPortsByModuleRef.current
    for (const [moduleId, newSet] of m) {
      const oldSet = prev.get(moduleId)
      if (oldSet && setsEqual(oldSet, newSet)) m.set(moduleId, oldSet)
    }
    prevPortsByModuleRef.current = m
    return m
  }, [connections])

  const data = useMemo(() => ({
    pendingOutput,
    connections,
    portsByModule,
  }), [pendingOutput, connections, portsByModule])

  return (
    <PatchCallbackContext.Provider value={callbacks}>
      <PatchDataContext.Provider value={data}>
        {children}
      </PatchDataContext.Provider>
    </PatchCallbackContext.Provider>
  )
}

// Backward-compat hook — reads both contexts and merges. Use only when both are needed;
// prefer the narrow hooks below (usePatchCallbacks / usePatchData) when you can.
// NOTE: this hook subscribes to ALL data changes — use it sparingly. The overlay and
// a handful of app-chrome consumers need the combined view; modules should not.
export function usePatchRouting() {
  const cb = useContext(PatchCallbackContext)
  const data = useContextSelector(PatchDataContext, (s) => s)
  if (!cb || !data) return null
  return { ...cb, ...data }
}

export function usePatchCallbacks() { return useContext(PatchCallbackContext) }
export function usePatchData() { return useContextSelector(PatchDataContext, (s) => s) }

// O(1) per-module port lookup with selector-based subscription.
// Re-renders ONLY when THIS module's port Set reference changes. Cable changes on other
// modules — most of the rack — don't touch this hook's consumers. Combined with the
// Set-identity-preservation in portsByModule above, that's full isolation.
export function useConnectedPorts(moduleId) {
  return useContextSelector(PatchDataContext, (s) => s?.portsByModule?.get(moduleId) || EMPTY_PORT_SET)
}
