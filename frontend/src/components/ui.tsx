import { useState, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Check, Info, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { fetchLiveData, invalidateLiveData } from '../lib/data'
import { cn, initials } from '../lib/utils'

type ButtonVariant = 'brand' | 'primary' | 'ghost'

export function Button({ className, variant = 'ghost', type = 'button', ...props }:
  ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return <button type={type} className={cn('button', `button--${variant}`, className)} {...props} />
}

export function ActionLink({ to, children, variant = 'ghost', className, onClick }: {
  to: string
  children: ReactNode
  variant?: ButtonVariant
  className?: string
  onClick?: () => void
}) {
  return <Link to={to} onClick={onClick} className={cn('button', `button--${variant}`, className)}>{children}</Link>
}

export function CardHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="panel-heading">
      <div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
      {action}
    </div>
  )
}

const badgeTone: Record<string, string> = {
  verified: 'success', active: 'info', sent: 'info', mailed: 'info',
  replied: 'success', interested: 'success', 'not-now': 'warning',
  bounce: 'danger', 'out-of-office': 'info', warning: 'warning',
}

export function Badge({ tone = 'muted', children, className }: {
  tone?: string; children: ReactNode; className?: string
}) {
  return (
    <span className={cn('status', `tone-${badgeTone[tone] ?? 'muted'}`, className)}>
      {children}
    </span>
  )
}

export function TideTag({ tone = 'info', rise = false, children, className }: {
  tone?: string; rise?: boolean; children: ReactNode; className?: string
}) {
  const known = ['success', 'warning', 'danger', 'info', 'muted'].includes(tone) ? tone : 'info'
  return <span className={cn('tide-tag', `tide-tag--${known}`, rise && 'tide-tag--rise', className)}>{children}</span>
}

export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  return <span className={`initials initials--${size}`} aria-hidden="true">{initials(name)}</span>
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton', className)} aria-hidden="true" />
}

export function SkeletonRows({ rows = 5 }: { rows?: number }) {
  return (
    <div className="skeleton-rows" role="status" aria-label="Loading rows">
      {Array.from({ length: rows }, (_, index) => (
        <div className="skeleton-row" key={index} aria-hidden="true">
          <span className="skeleton" /><span className="skeleton" /><span className="skeleton" />
        </div>
      ))}
    </div>
  )
}

export function LoadingState({ label }: { label: string }) {
  return (
    <div className="panel p-6" role="status">
      <p className="text-muted">{label}</p>
      <Skeleton className="mt-4 h-4 w-2/3" />
      <Skeleton className="mt-3 h-4 w-1/2" />
    </div>
  )
}

export function EmptyState({ icon: Icon, title, body, action, inline = false }: {
  icon: LucideIcon; title: string; body: string; action?: ReactNode; inline?: boolean
}) {
  return (
    <div className={cn('empty', !inline && 'panel')}>
      <Icon size={24} aria-hidden="true" />
      <h2>{title}</h2>
      <p>{body}</p>
      {action && <div>{action}</div>}
    </div>
  )
}

export function Alert({ tone = 'info', children }: { tone?: 'info' | 'warning' | 'error'; children: ReactNode }) {
  return <div role={tone === 'error' ? 'alert' : 'status'} className={`notice tone-${tone === 'error' ? 'danger' : tone}`}>{children}</div>
}

export function DemoDataNotice({ what }: { what: string }) {
  return (
    <div role="note" className="notice demo-note">
      <Info size={16} aria-hidden="true" />
      <span><strong>Demo data.</strong> Showing sample {what}.</span>
      <ReloadRecords label="Retry connection" />
    </div>
  )
}

function ReloadRecords({ label }: { label: string }) {
  const [busy, setBusy] = useState(false)
  return <Button className="notice-action" disabled={busy} onClick={async () => {
    setBusy(true)
    invalidateLiveData()
    try {
      await fetchLiveData()
    } finally {
      setBusy(false)
    }
  }}>{busy ? 'Loading records…' : label}</Button>
}

export function RecordsUnavailable({ children }: { children: ReactNode }) {
  return <Alert tone="error"><span>{children}</span><ReloadRecords label="Reload records" /></Alert>
}

export function PageHeader({ title, subtitle, actions, kicker }: {
  title: string; subtitle?: string; actions?: ReactNode; kicker?: string
}) {
  return (
    <header className="page-heading">
      <div>
        {kicker && <p className="page-kicker">{kicker}</p>}
        <h1>{title}</h1>
        {subtitle && <p className="page-description">{subtitle}</p>}
      </div>
      {actions && <div className="page-actions">{actions}</div>}
    </header>
  )
}

export type PipelineStepState = 'done' | 'current' | 'waiting' | 'queued'

const stepStatus: Record<PipelineStepState, string> = {
  done: 'Done', current: 'In progress', waiting: 'Needs approval', queued: 'Queued',
}

export function PipelineSteps({ steps, stateFor, compact = false }: {
  steps: readonly { key: string; label: string; detail: string }[]
  stateFor: (key: string) => PipelineStepState
  compact?: boolean
}) {
  return (
    <ol className={cn('pipeline', compact && 'pipeline--compact')}>
      {steps.map((step, index) => {
        const state = stateFor(step.key)
        return (
          <li key={step.key} data-state={state} aria-current={state === 'current' || state === 'waiting' ? 'step' : undefined}>
            <span className="pipeline-mark" aria-hidden="true">{state === 'done' ? <Check size={16} /> : String(index + 1).padStart(2, '0')}</span>
            <div>
              <strong>{step.label}</strong>
              {!compact && <p>{step.detail}</p>}
            </div>
            <span className="pipeline-state">{stepStatus[state]}</span>
          </li>
        )
      })}
    </ol>
  )
}
