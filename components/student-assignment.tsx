"use client"

import { useState, useMemo } from "react"
import { Search, ChevronRight, ChevronLeft, ChevronsRight, ChevronsLeft } from "lucide-react"
import { MOCK_STUDENTS } from "@/lib/quiz-utils"

type Student = (typeof MOCK_STUDENTS)[number]

interface DualListTransferProps {
  selectedIds: string[]
  onChange: (ids: string[]) => void
}

function SearchInput({
  value,
  onChange,
  placeholder,
}: {
  value: string
  onChange: (v: string) => void
  placeholder: string
}) {
  return (
    <div className="relative mb-2">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-slate-200 bg-slate-50 outline-none focus:border-indigo-400 focus:bg-white transition-all"
      />
    </div>
  )
}

function StudentRow({
  student,
  selected,
  onClick,
}: {
  student: Student
  selected: boolean
  onClick: () => void
}) {
  const initials = student.name
    .split(" ")
    .map((n) => n[0])
    .join("")

  return (
    <div
      onClick={onClick}
      className="flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer transition-all duration-100 select-none"
      style={{
        background: selected ? "#EEF2FF" : undefined,
        border: selected ? "1px solid #C7D2FE" : "1px solid transparent",
      }}
      onMouseEnter={(e) => {
        if (!selected) (e.currentTarget as HTMLElement).style.background = "#F8FAFC"
      }}
      onMouseLeave={(e) => {
        if (!selected) (e.currentTarget as HTMLElement).style.background = ""
      }}
    >
      <div
        className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
        style={{ background: `hsl(${student.id.charCodeAt(1) * 60 + 180}, 55%, 45%)` }}
      >
        {initials}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-800 truncate">{student.name}</p>
        <p className="text-[11px] text-slate-400 truncate">{student.email}</p>
      </div>
    </div>
  )
}

export function StudentAssignment({ selectedIds, onChange }: DualListTransferProps) {
  const [leftSearch, setLeftSearch]   = useState("")
  const [rightSearch, setRightSearch] = useState("")
  const [leftSel, setLeftSel]   = useState<Set<string>>(new Set())
  const [rightSel, setRightSel] = useState<Set<string>>(new Set())

  const allStudents = MOCK_STUDENTS as readonly Student[]

  const available = useMemo(
    () =>
      allStudents.filter(
        (s) =>
          !selectedIds.includes(s.id) &&
          (s.name.toLowerCase().includes(leftSearch.toLowerCase()) ||
            s.email.toLowerCase().includes(leftSearch.toLowerCase()))
      ),
    [allStudents, selectedIds, leftSearch]
  )

  const assigned = useMemo(
    () =>
      allStudents.filter(
        (s) =>
          selectedIds.includes(s.id) &&
          (s.name.toLowerCase().includes(rightSearch.toLowerCase()) ||
            s.email.toLowerCase().includes(rightSearch.toLowerCase()))
      ),
    [allStudents, selectedIds, rightSearch]
  )

  /* ── Left list selection ── */
  const toggleLeft = (id: string) =>
    setLeftSel((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })

  /* ── Right list selection ── */
  const toggleRight = (id: string) =>
    setRightSel((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })

  /* ── Transfer actions ── */
  const addSelected = () => {
    if (leftSel.size === 0) return
    onChange([...selectedIds, ...Array.from(leftSel)])
    setLeftSel(new Set())
  }

  const addAll = () => {
    onChange([...new Set([...selectedIds, ...allStudents.map((s) => s.id)])])
    setLeftSel(new Set())
  }

  const removeSelected = () => {
    if (rightSel.size === 0) return
    onChange(selectedIds.filter((id) => !rightSel.has(id)))
    setRightSel(new Set())
  }

  const removeAll = () => {
    onChange([])
    setRightSel(new Set())
  }

  /* ── Column header style ── */
  const colHeader = (title: string, count: number, accent: string) => (
    <div className="flex items-center justify-between mb-3">
      <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        {title}
      </span>
      <span
        className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
        style={{ background: accent === "indigo" ? "#EEF2FF" : "#F0FDF4", color: accent === "indigo" ? "#4338CA" : "#15803D" }}
      >
        {count} étudiant{count > 1 ? "s" : ""}
      </span>
    </div>
  )

  return (
    <div
      className="rounded-2xl border overflow-hidden"
      style={{ borderColor: "#E2E8F0" }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-3 border-b"
        style={{ background: "#F8FAFC", borderColor: "#E2E8F0" }}
      >
        <p className="text-sm font-semibold text-slate-700" style={{ fontFamily: "'Poppins', system-ui" }}>
          Affectation nominative des étudiants
        </p>
        <span className="text-xs text-slate-400">
          {selectedIds.length} / {allStudents.length} affecté{selectedIds.length > 1 ? "s" : ""}
        </span>
      </div>

      <div className="flex" style={{ minHeight: "320px" }}>

        {/* ── Left column — Available ──────────────────── */}
        <div className="flex-1 p-4 border-r" style={{ borderColor: "#F1F5F9" }}>
          {colHeader("Disponibles", available.length, "slate")}
          <SearchInput value={leftSearch} onChange={setLeftSearch} placeholder="Rechercher…" />
          <div className="overflow-y-auto space-y-0.5" style={{ maxHeight: "220px" }}>
            {available.length === 0 ? (
              <p className="text-center py-8 text-xs text-slate-400">
                {leftSearch ? "Aucun résultat" : "Tous les étudiants sont affectés"}
              </p>
            ) : (
              available.map((s) => (
                <StudentRow
                  key={s.id}
                  student={s}
                  selected={leftSel.has(s.id)}
                  onClick={() => toggleLeft(s.id)}
                />
              ))
            )}
          </div>
        </div>

        {/* ── Center — Transfer buttons ────────────────── */}
        <div
          className="flex flex-col items-center justify-center gap-2 px-3"
          style={{ background: "#F8FAFC", borderRight: "1px solid #F1F5F9", minWidth: "56px" }}
        >
          <button
            type="button"
            onClick={addAll}
            title="Affecter tous"
            className="flex items-center justify-center h-8 w-8 rounded-lg transition-all border"
            style={{ border: "1px solid #E2E8F0", background: "white" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "#4F46E5"; (e.currentTarget as HTMLElement).style.color = "#4F46E5" }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "#E2E8F0"; (e.currentTarget as HTMLElement).style.color = "" }}
          >
            <ChevronsRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={addSelected}
            disabled={leftSel.size === 0}
            title="Affecter la sélection"
            className="flex items-center justify-center h-8 w-8 rounded-lg transition-all border disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ border: "1px solid #E2E8F0", background: "white" }}
            onMouseEnter={(e) => { if (leftSel.size > 0) { (e.currentTarget as HTMLElement).style.borderColor = "#4F46E5"; (e.currentTarget as HTMLElement).style.color = "#4F46E5" } }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "#E2E8F0"; (e.currentTarget as HTMLElement).style.color = "" }}
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <div className="h-px w-5" style={{ background: "#E2E8F0" }} />

          <button
            type="button"
            onClick={removeSelected}
            disabled={rightSel.size === 0}
            title="Retirer la sélection"
            className="flex items-center justify-center h-8 w-8 rounded-lg transition-all border disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ border: "1px solid #E2E8F0", background: "white" }}
            onMouseEnter={(e) => { if (rightSel.size > 0) { (e.currentTarget as HTMLElement).style.borderColor = "#EF4444"; (e.currentTarget as HTMLElement).style.color = "#EF4444" } }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "#E2E8F0"; (e.currentTarget as HTMLElement).style.color = "" }}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={removeAll}
            disabled={selectedIds.length === 0}
            title="Retirer tous"
            className="flex items-center justify-center h-8 w-8 rounded-lg transition-all border disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ border: "1px solid #E2E8F0", background: "white" }}
            onMouseEnter={(e) => { if (selectedIds.length > 0) { (e.currentTarget as HTMLElement).style.borderColor = "#EF4444"; (e.currentTarget as HTMLElement).style.color = "#EF4444" } }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.borderColor = "#E2E8F0"; (e.currentTarget as HTMLElement).style.color = "" }}
          >
            <ChevronsLeft className="h-4 w-4" />
          </button>
        </div>

        {/* ── Right column — Assigned ──────────────────── */}
        <div className="flex-1 p-4">
          {colHeader("Affectés", assigned.length, "indigo")}
          <SearchInput value={rightSearch} onChange={setRightSearch} placeholder="Rechercher…" />
          <div className="overflow-y-auto space-y-0.5" style={{ maxHeight: "220px" }}>
            {assigned.length === 0 ? (
              <p className="text-center py-8 text-xs text-slate-400">
                {rightSearch ? "Aucun résultat" : "Aucun étudiant affecté"}
              </p>
            ) : (
              assigned.map((s) => (
                <StudentRow
                  key={s.id}
                  student={s}
                  selected={rightSel.has(s.id)}
                  onClick={() => toggleRight(s.id)}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div
        className="px-5 py-2.5 border-t text-xs text-slate-400"
        style={{ background: "#F8FAFC", borderColor: "#E2E8F0" }}
      >
        Cliquez sur un étudiant pour le sélectionner, puis utilisez les boutons au centre pour le déplacer.
      </div>
    </div>
  )
}
