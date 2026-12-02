import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ActivityChart, ReplyBreakdown } from '../components/charts'
import { ActionLink, Alert, Badge, CardHeader, DemoDataNotice, LoadingState, PageHeader, RecordsUnavailable, PipelineSteps, type PipelineStepState } from '../components/ui'
import { AGENT_STEPS, isPendingMail, SEED_CAMPAIGNS, SEED_DRAFTS, SEED_PEOPLE, useLiveData, type Health } from '../lib/data'
import { buildActivity } from '../lib/activity'
import { replyRecords, replyTypes } from '../lib/replies'
import { formatCount, timeAgo } from '../lib/utils'

export default function Dashboard({ health }: { health: Health | null }) {
  const { data, loading } = useLiveData()
  const live = Boolean(data?.live)
  const mails = data?.campaigns?.mails ?? []
  const people = live ? data?.people ?? [] : SEED_PEOPLE
  const companies = live ? data?.coverage?.companies ?? data?.campaigns?.companies ?? [] : SEED_CAMPAIGNS
  const incomplete = live && (!data?.campaigns || !data.people)
  const verified = people.filter((person) => person.verified).length
  const sent = live ? mails.filter((mail) => mail.status === 'sent').length : SEED_CAMPAIGNS.reduce((sum, company) => sum + company.sent, 0)
  const draftCount = live ? mails.filter((mail) => isPendingMail(mail.status)).length : SEED_DRAFTS.length
  const replies = replyRecords(live ? data?.campaigns ?? { companies: [], mails: [] } : null)
  const interested = replies.filter((reply) => reply.classification === 'interested').length
  const bounces = replies.filter((reply) => reply.classification === 'bounce').length
  const activity = buildActivity(mails)

  const steps: Record<string, PipelineStepState> = {
    research: companies.length ? 'done' : 'queued',
    people: people.length ? 'done' : 'queued',
    writer: mails.length || draftCount ? 'done' : 'queued',
    approval: draftCount ? 'waiting' : sent ? 'done' : 'queued',
    sender: sent ? 'done' : 'queued',
    tracker: replies.length ? 'done' : 'queued',
  }

  return (
    <>
      <PageHeader kicker="Workspace" title="Overview" subtitle="Review drafts, see what was sent and read the replies."
        actions={(loading || draftCount > 0 || incomplete) && <ActionLink to="/chat" variant={loading || incomplete ? "brand" : "ghost"}><Plus size={16} /> Look up a company</ActionLink>} />
      {loading ? <LoadingState label="Loading your outreach records…" /> : incomplete ? <RecordsUnavailable>Some outreach records are unavailable.</RecordsUnavailable> : (
        <>
          {!live && <DemoDataNotice what="letter sets, people, drafts and replies" />}
          {live && health && !health.gmail_configured && (
            <div className="mb-4"><Alert tone="warning"><span><strong>Gmail needs connecting.</strong> Drafts stay available for review.</span></Alert></div>
          )}
          <div className="overview-ledger">
            <div className="overview-primary">
              <section className="overview-action">
                <div>
                  <h2>{draftCount ? `${draftCount} ${draftCount === 1 ? 'draft' : 'drafts'} to review` : companies.length ? 'Look up a company' : 'Look up your first company'}</h2>
                  <p>{draftCount ? 'Check the recipients and messages before approving.' : 'Give me a company name and I will look it up.'}</p>
                  <ActionLink to={draftCount ? '/drafts' : '/chat'} variant="brand" className="mt-4">
                    {draftCount ? 'Review drafts' : 'Look up a company'}
                  </ActionLink>
                </div>
                <dl className="overview-action-figure tabular" aria-label="Drafts waiting for review">
                  <dt>{draftCount === 1 ? 'draft waiting' : 'drafts waiting'}</dt>
                  <dd>{formatCount(draftCount)}</dd>
                </dl>
              </section>
              <dl className="summary-strip tabular" aria-label="Outreach totals">
                {[
                  ['Letter sets', companies.length],
                  ['Emails checked', `${formatCount(verified)} / ${formatCount(people.length)}`],
                  ['Letters sent', sent],
                  ['Replies', replies.length],
                ].map(([label, value], index) => <div key={label}><dt><span className="summary-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>{label}</dt><dd>{typeof value === 'number' ? formatCount(value) : value}</dd></div>)}
              </dl>
              <section className="panel activity-sheet">
                <CardHeader title="Letters and replies" subtitle="Last seven days" />
                {live ? <ActivityChart data={activity} /> : (
                  <div className="activity-empty"><h3>No letters sent yet in this demo</h3></div>
                )}
              </section>
            </div>
            <section className="panel overview-pipeline">
              <CardHeader title="Where things stand" />
              <PipelineSteps steps={AGENT_STEPS} stateFor={(key) => steps[key] ?? 'queued'} />
            </section>
          </div>

          <div className="split overview-records">
            <section className="panel record-sheet reply-sheet">
              <CardHeader title="Latest replies" action={<Link to="/replies" className="text-link">See replies</Link>} />
              {!replies.length && <p className="p-5 text-sm text-muted">No replies yet.</p>}
              {replies.slice(0, 3).map((reply) => (
                <article key={reply.id} className="ledger-row px-5 py-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <strong className="text-sm">{reply.from}</strong>
                    <Badge tone={reply.classification}>{replyTypes[reply.classification].label}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted">{reply.company}{reply.receivedAt && <> <time dateTime={reply.receivedAt}>{timeAgo(reply.receivedAt)}</time></>}</p>
                </article>
              ))}
            </section>
            <section className="panel record-sheet">
              <CardHeader title="What the replies said" subtitle={replies.length ? `${interested} interested, ${bounces} ${bounces === 1 ? 'bounce' : 'bounces'}` : undefined} />
              <ReplyBreakdown replies={replies} />
            </section>
          </div>
        </>
      )}
    </>
  )
}
