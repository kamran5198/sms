"use client"

import { useCallback, useEffect, useState, useSyncExternalStore } from "react"
import type { ModuleId } from "./modules"

export interface Participant {
  id: string
  name: string
  email?: string
  organisation: string
  role?: string
  cohort?: string
  signedInAt: string
}

export interface ReportTable {
  title: string
  columns: string[]
  rows: (string | number)[][]
}

export interface ReportSection {
  id: string
  title: string
  headline?: string
  metrics?: { label: string; value: string | number }[]
  highlights?: string[]
  tables?: ReportTable[]
  ai?: { text: string; source?: string }
  updatedAt?: string
}

export interface ModuleResult {
  moduleId: ModuleId
  status: "in-progress" | "completed"
  updatedAt: string
  /** 0-100, drives the dashboard radar */
  score?: number
  headline: string
  metrics?: { label: string; value: string | number }[]
  highlights?: string[]
  tables?: ReportTable[]
  ai?: { text: string; source?: string }
  sections?: ReportSection[]
}

interface SuiteState {
  participant: Participant | null
  results: Partial<Record<ModuleId, ModuleResult>>
  synthesis?: { text: string; source?: string; at: string }
}

const KEY = "stratsim:v1"
const EMPTY: SuiteState = { participant: null, results: {} }

let cache: SuiteState | null = null
const listeners = new Set<() => void>()

function read(): SuiteState {
  if (cache) return cache
  if (typeof window === "undefined") return EMPTY
  try {
    const raw = window.localStorage.getItem(KEY)
    cache = raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY
  } catch {
    cache = EMPTY
  }
  return cache!
}

function write(next: SuiteState) {
  cache = next
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* storage blocked: keep in memory */
  }
  listeners.forEach((l) => l())
}

function subscribe(l: () => void) {
  listeners.add(l)
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null
      l()
    }
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(l)
    window.removeEventListener("storage", onStorage)
  }
}

export function getSuiteState() {
  return read()
}

export function useSuite() {
  const state = useSyncExternalStore(subscribe, read, () => EMPTY)
  return state
}

/** True after the first client render, so pages can wait for localStorage. */
export function useHydrated() {
  const [h, setH] = useState(false)
  useEffect(() => setH(true), [])
  return h
}

export function signIn(p: Omit<Participant, "id" | "signedInAt">) {
  const s = read()
  const id =
    s.participant?.id ??
    (typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10))
  write({ ...s, participant: { ...p, id, signedInAt: new Date().toISOString() } })
}

export function updateParticipant(p: Partial<Participant>) {
  const s = read()
  if (!s.participant) return
  write({ ...s, participant: { ...s.participant, ...p } })
}

export function signOut(wipe = false) {
  if (wipe) {
    try {
      Object.keys(window.localStorage)
        .filter((k) => k.startsWith("stratsim:"))
        .forEach((k) => window.localStorage.removeItem(k))
    } catch {}
    write({ ...EMPTY })
  } else {
    write({ ...read(), participant: null })
  }
}

export function reportResult(
  moduleId: ModuleId,
  input: Omit<ModuleResult, "moduleId" | "updatedAt" | "status"> & { status?: ModuleResult["status"]; keepSections?: string[] },
) {
  const { keepSections, ...r } = input
  const s = read()
  const prev0 = s.results[moduleId]
  const prev = prev0 && keepSections ? { ...prev0, sections: prev0.sections?.filter((x) => keepSections.includes(x.id)) } : prev0
  const next: ModuleResult = {
    ...prev,
    ...r,
    moduleId,
    status: r.status ?? "completed",
    updatedAt: new Date().toISOString(),
    ai: r.ai ?? prev?.ai,
    sections: mergeSections(prev?.sections, r.sections),
  }
  write({ ...s, results: { ...s.results, [moduleId]: next } })
}

function mergeSections(prev: ReportSection[] = [], next: ReportSection[] = []) {
  const out = [...prev]
  const now = new Date().toISOString()
  for (const sec of next) {
    const i = out.findIndex((x) => x.id === sec.id)
    const merged = { ...(i >= 0 ? out[i] : {}), ...sec, ai: sec.ai ?? (i >= 0 ? out[i].ai : undefined), updatedAt: now }
    if (i >= 0) out[i] = merged
    else out.push(merged)
  }
  return out.length ? out : undefined
}

/** Add or update one section of a module's report without touching the rest. */
export function reportSection(moduleId: ModuleId, section: ReportSection, order?: string[]) {
  const s = read()
  const prev = s.results[moduleId]
  let sections = mergeSections(prev?.sections, [section]) ?? []
  if (order) sections = [...sections].sort((a, b) => idx(order, a.id) - idx(order, b.id))
  const next: ModuleResult = prev
    ? { ...prev, sections, updatedAt: new Date().toISOString() }
    : { moduleId, status: "in-progress", updatedAt: new Date().toISOString(), headline: `${section.title} recorded.`, sections }
  write({ ...s, results: { ...s.results, [moduleId]: next } })
}
const idx = (order: string[], id: string) => {
  const i = order.findIndex((o) => id === o || id.startsWith(o))
  return i < 0 ? 999 : i
}

/** Attach AI text to one section. */
export function attachSectionAI(moduleId: ModuleId, sectionId: string, title: string, text: string, source?: string) {
  reportSection(moduleId, { id: sectionId, title, ai: { text, source } })
}

export function attachAI(moduleId: ModuleId, text: string, source?: string) {
  const s = read()
  const prev = s.results[moduleId]
  const next: ModuleResult = prev
    ? { ...prev, ai: { text, source }, updatedAt: new Date().toISOString() }
    : { moduleId, status: "in-progress", updatedAt: new Date().toISOString(), headline: "AI analysis generated", ai: { text, source } }
  write({ ...s, results: { ...s.results, [moduleId]: next } })
}

export function clearResult(moduleId: ModuleId) {
  const s = read()
  const results = { ...s.results }
  delete results[moduleId]
  write({ ...s, results })
}

export function saveSynthesis(text: string, source?: string) {
  write({ ...read(), synthesis: { text, source, at: new Date().toISOString() } })
}

/**
 * Drop-in replacement for useState that survives navigation between modules
 * and page reloads. Keys are namespaced per suite.
 */
export function usePersistentState<T>(key: string, initial: T | (() => T)) {
  const storageKey = `stratsim:state:${key}`
  const [value, setValue] = useState<T>(initial as T | (() => T))
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey)
      if (raw != null) setValue(JSON.parse(raw))
    } catch {}
    setReady(true)
  }, [storageKey])

  useEffect(() => {
    if (!ready) return
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(value))
    } catch {}
  }, [storageKey, value, ready])

  const reset = useCallback(() => {
    try {
      window.localStorage.removeItem(storageKey)
    } catch {}
  }, [storageKey])

  return [value, setValue, reset, ready] as const
}
