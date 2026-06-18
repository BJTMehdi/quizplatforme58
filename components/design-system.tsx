/**
 * Design System — Shared Components
 * PT58 Quiz Platform
 *
 * Exports:
 *  - PageHeader
 *  - StatCard
 *  - StatusBadge
 *  - EmptyState
 *  - DataTable
 *  - QuizCard
 */

"use client"

import React from "react"
import Link from "next/link"
import {
  BookOpen,
  CheckCircle2,
  AlertCircle,
  FileEdit,
  Trophy,
  Clock,
  Users,
  ArrowUpRight,
  MoreHorizontal,
  Inbox,
} from "lucide-react"
import type { QuizStatus } from "@/lib/types"

/* ─────────────────────────────────────────────
   PageHeader
───────────────────────────────────────────── */
interface PageHeaderProps {
  title: string
  subtitle?: string
  children?: React.ReactNode /** CTA slot (button, link…) */
}

export function PageHeader({ title, subtitle, children }: PageHeaderProps) {
  return (
    <header
      className="flex items-center gap-4 px-8 py-4 bg-white border-b"
      style={{ borderColor: "#E2E8F0", position: "sticky", top: 0, zIndex: 30 }}
    >
      <div className="flex-1 min-w-0">
        <h1
          className="text-lg font-bold text-slate-900 truncate"
          style={{ fontFamily: "'Poppins', system-ui" }}
        >
          {title}
        </h1>
        {subtitle && (
          <p className="text-xs text-slate-500 mt-0.5 truncate">{subtitle}</p>
        )}
      </div>
      {children && <div className="flex items-center gap-3 flex-shrink-0">{children}</div>}
    </header>
  )
}

/* ─────────────────────────────────────────────
   StatusBadge
───────────────────────────────────────────── */
const STATUS_MAP: Record<
  QuizStatus,
  { cls: string; icon: React.ReactNode; label?: string }
> = {
  Actif: {
    cls: "badge badge-active",
    icon: <CheckCircle2 className="h-3 w-3" />,
  },
  Expiré: {
    cls: "badge badge-expired",
    icon: <AlertCircle className="h-3 w-3" />,
  },
  Brouillon: {
    cls: "badge badge-draft",
    icon: <FileEdit className="h-3 w-3" />,
  },
  Terminé: {
    cls: "badge badge-done",
    icon: <Trophy className="h-3 w-3" />,
  },
}

export function StatusBadge({
  status,
  showIcon = true,
}: {
  status: QuizStatus
  showIcon?: boolean
}) {
  const cfg = STATUS_MAP[status] ?? { cls: "badge", icon: null }
  return (
    <span className={cfg.cls}>
      {showIcon && cfg.icon}
      {cfg.label ?? status}
    </span>
  )
}

/* ─────────────────────────────────────────────
   StatCard
───────────────────────────────────────────── */
export interface StatCardProps {
  icon: React.ReactNode
  iconBg: string
  iconColor: string
  value: number | string
  label: string
  trend?: string
  trendUp?: boolean
  suffix?: string
}

export function StatCard({
  icon,
  iconBg,
  iconColor,
  value,
  label,
  trend,
  trendUp,
  suffix = "",
}: StatCardProps) {
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between mb-4">
        <div className="stat-card-icon" style={{ background: iconBg }}>
          <span style={{ color: iconColor }}>{icon}</span>
        </div>
        {trend !== undefined && (
          <span
            className="text-xs font-semibold px-2 py-1 rounded-full"
            style={{
              background: trendUp ? "#D1FAE5" : "#FEE2E2",
              color: trendUp ? "#065F46" : "#991B1B",
            }}
          >
            {trendUp ? "↑" : "↓"} {trend}
          </span>
        )}
      </div>
      <div className="stat-card-value">
        {value}
        {suffix && (
          <span style={{ fontSize: "1rem", color: "#94A3B8", fontWeight: 400 }}>
            {suffix}
          </span>
        )}
      </div>
      <div className="stat-card-label">{label}</div>
    </div>
  )
}

/* ─────────────────────────────────────────────
   EmptyState
───────────────────────────────────────────── */
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div
        className="h-14 w-14 rounded-2xl flex items-center justify-center mb-4"
        style={{ background: "#F1F5F9" }}
      >
        {icon ?? <Inbox className="h-7 w-7 text-slate-300" />}
      </div>
      <h3
        className="text-base font-semibold text-slate-800 mb-1"
        style={{ fontFamily: "'Poppins', system-ui" }}
      >
        {title}
      </h3>
      {description && (
        <p className="text-sm text-slate-400 max-w-xs mb-6">{description}</p>
      )}
      {action}
    </div>
  )
}

/* ─────────────────────────────────────────────
   DataTable
   Generic, accessible, sortable data table
───────────────────────────────────────────── */
export interface Column<T> {
  key: string
  header: string
  render: (row: T, idx: number) => React.ReactNode
  width?: string
}

export function DataTable<T extends { id: string }>({
  columns,
  data,
  emptyState,
}: {
  columns: Column<T>[]
  data: T[]
  emptyState?: React.ReactNode
}) {
  if (data.length === 0) {
    return (
      <div
        className="bg-white rounded-2xl border overflow-hidden"
        style={{ borderColor: "#E2E8F0" }}
      >
        {emptyState ?? (
          <EmptyState title="Aucune donnée" description="Rien à afficher pour le moment." />
        )}
      </div>
    )
  }

  return (
    <div
      className="bg-white rounded-2xl border overflow-hidden"
      style={{ borderColor: "#E2E8F0" }}
    >
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                style={col.width ? { width: col.width } : undefined}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={row.id}>
              {columns.map((col) => (
                <td key={col.key}>{col.render(row, idx)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ─────────────────────────────────────────────
   QuizCard  (student-facing card)
───────────────────────────────────────────── */
export function QuizCard({
  title,
  status,
  questionCount,
  durationMinutes,
  gradingSystem,
  expiresAt,
  onStart,
  disabled = false,
}: {
  title: string
  status: QuizStatus
  questionCount: number
  durationMinutes: number
  gradingSystem: "standard" | "canadien"
  expiresAt: Date
  onStart?: () => void
  disabled?: boolean
}) {
  const isActive = status === "Actif"
  return (
    <div
      className="bg-white rounded-2xl border flex flex-col transition-all duration-200"
      style={{
        borderColor: isActive ? "#C7D2FE" : "#E2E8F0",
        boxShadow: isActive ? "0 4px 20px rgba(79,70,229,0.08)" : undefined,
        opacity: disabled ? 0.65 : 1,
      }}
    >
      {/* Card header */}
      <div
        className="h-2 rounded-t-2xl"
        style={{
          background: isActive
            ? "linear-gradient(90deg, #4F46E5 0%, #7C3AED 100%)"
            : "#F1F5F9",
        }}
      />
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between mb-3">
          <StatusBadge status={status} />
        </div>
        <h3
          className="text-base font-semibold text-slate-900 mb-1 flex-1"
          style={{ fontFamily: "'Poppins', system-ui" }}
        >
          {title}
        </h3>
        <p className="text-xs text-slate-400 mb-4">
          Notation {gradingSystem === "canadien" ? "Canadienne" : "Standard"}
        </p>

        {/* Meta */}
        <div className="flex items-center gap-4 text-xs text-slate-500 mb-4">
          <div className="flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-slate-300" />
            {questionCount} questions
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-slate-300" />
            {durationMinutes} min
          </div>
        </div>

        <p className="text-xs text-slate-400 mb-5">
          Expire le{" "}
          {new Date(expiresAt).toLocaleDateString("fr-FR", {
            day: "2-digit",
            month: "long",
          })}
        </p>

        {/* CTA */}
        {isActive && onStart && (
          <button
            onClick={onStart}
            className="mt-auto w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200"
            style={{
              background: "linear-gradient(135deg, #4F46E5, #7C3AED)",
              boxShadow: "0 2px 10px rgba(79,70,229,0.3)",
            }}
          >
            Start Quiz
            <ArrowUpRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────
   SkeletonCard  (loading placeholder)
───────────────────────────────────────────── */
export function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border p-5 animate-pulse" style={{ borderColor: "#E2E8F0" }}>
      <div className="h-3 w-16 bg-slate-100 rounded-full mb-4" />
      <div className="h-4 w-3/4 bg-slate-100 rounded mb-2" />
      <div className="h-3 w-1/2 bg-slate-100 rounded mb-4" />
      <div className="flex gap-3 mb-4">
        <div className="h-3 w-20 bg-slate-100 rounded" />
        <div className="h-3 w-16 bg-slate-100 rounded" />
      </div>
      <div className="h-9 bg-slate-100 rounded-xl" />
    </div>
  )
}
