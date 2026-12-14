import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Mail, Plus, Trash2, RefreshCw, AlertCircle, CheckCircle2,
  ExternalLink, Archive, PlusCircle
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { emailApi } from '@/services/api'
import { toast } from '@/hooks/use-toast'
import { formatDateTime } from '@/lib/utils'
import type { EmailProvider } from '@/types'

export default function EmailAccounts() {
  const qc = useQueryClient()
  const [showAddForm, setShowAddForm] = useState(false)
  const [activeTab, setActiveTab] = useState<'actionable' | 'all'>('actionable')

  const { data: accounts } = useQuery({ queryKey: ['email-accounts'], queryFn: emailApi.getAccounts })
  const { data: actionableEmails } = useQuery({ queryKey: ['email-actionable'], queryFn: emailApi.getActionableEmails })
  const { data: allEmails } = useQuery({ queryKey: ['email-all'], queryFn: () => emailApi.getEmails(0) })

  const deleteAccount = useMutation({
    mutationFn: emailApi.deleteAccount,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['email-accounts'] }); toast({ title: 'Account removed' }) },
  })

  const toggleAccount = useMutation({
    mutationFn: emailApi.toggleAccount,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['email-accounts'] }),
  })

  const archiveEmail = useMutation({
    mutationFn: emailApi.archiveEmail,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['email-actionable', 'email-all'] }),
  })

  const createTask = useMutation({
    mutationFn: emailApi.createTaskFromEmail,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['email-actionable', 'email-all', 'tasks'] })
      toast({ title: 'Task created from email' })
    },
  })

  const emails = activeTab === 'actionable' ? actionableEmails : allEmails

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border px-5 pt-5 pb-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold">Email</h1>
          <p className="text-xs text-muted-foreground">Accounts sync every hour</p>
        </div>
        <button onClick={() => setShowAddForm(true)}
          className="flex items-center gap-1.5 bg-primary text-primary-foreground px-4 py-2 rounded-full text-sm font-medium">
          <Plus className="w-4 h-4" /> Add
        </button>
      </div>

    <div className="p-5 pb-28 lg:pb-6 max-w-5xl mx-auto space-y-5">

      {/* Add account form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <AddAccountForm onDone={() => { setShowAddForm(false); qc.invalidateQueries({ queryKey: ['email-accounts'] }) }} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Connected accounts */}
      {accounts && accounts.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {accounts.map(account => (
            <Card key={account.id} className={!account.isActive ? 'opacity-60' : ''}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Mail className="w-4 h-4 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{account.displayName}</p>
                      <p className="text-xs text-muted-foreground truncate">{account.emailAddress}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={() => toggleAccount.mutate(account.id)}
                      className={`w-5 h-5 rounded-full border-2 transition-all ${
                        account.isActive ? 'bg-green-500 border-green-500' : 'border-muted-foreground'
                      }`}
                    />
                    <button onClick={() => deleteAccount.mutate(account.id)} className="text-muted-foreground hover:text-destructive ml-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">{account.provider}</Badge>
                  {account.fetchError && (
                    <span className="text-xs text-red-500 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> Error
                    </span>
                  )}
                  {account.lastFetchedAt && (
                    <span className="text-xs text-muted-foreground">
                      {formatDateTime(account.lastFetchedAt)}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Email list */}
      <div>
        <div className="flex gap-1 p-1 bg-muted rounded-lg w-fit mb-4">
          {(['actionable', 'all'] as const).map(t => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all capitalize ${
                activeTab === t ? 'bg-background shadow-sm' : 'text-muted-foreground'
              }`}
            >
              {t === 'actionable' ? (
                <span className="flex items-center gap-1">
                  Needs Action
                  {actionableEmails?.length ? (
                    <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">{actionableEmails.length}</span>
                  ) : null}
                </span>
              ) : 'All Emails'}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          {!emails?.length ? (
            <div className="text-center py-16 text-muted-foreground">
              <Mail className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>{activeTab === 'actionable' ? 'No emails needing action' : 'No emails yet'}</p>
              {accounts?.length === 0 && (
                <p className="text-sm mt-2">Add an email account to get started</p>
              )}
            </div>
          ) : (
            emails.map(email => (
              <Card key={email.id} className={email.needsAction ? 'border-orange-200 dark:border-orange-900/30' : ''}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                      email.needsAction ? 'bg-orange-500' : 'bg-muted-foreground/30'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-medium text-sm truncate">{email.subject}</p>
                          <p className="text-xs text-muted-foreground">{email.senderName || email.sender}</p>
                        </div>
                        <span className="text-xs text-muted-foreground shrink-0">
                          {formatDateTime(email.receivedAt)}
                        </span>
                      </div>
                      {email.preview && (
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{email.preview}</p>
                      )}
                      {email.actionReason && (
                        <div className="mt-2 flex items-center gap-1 text-xs text-orange-600 dark:text-orange-400">
                          <AlertCircle className="w-3 h-3" />
                          {email.actionReason}
                        </div>
                      )}
                      <div className="flex items-center gap-2 mt-3">
                        <Badge variant="outline" className="text-xs">{email.category.toLowerCase().replace('_', ' ')}</Badge>
                        {!email.taskCreated && email.needsAction && (
                          <button
                            onClick={() => createTask.mutate(email.id)}
                            className="text-xs text-primary hover:underline flex items-center gap-1"
                          >
                            <PlusCircle className="w-3 h-3" /> Create task
                          </button>
                        )}
                        {email.taskCreated && (
                          <span className="text-xs text-green-600 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Task created
                          </span>
                        )}
                        <button
                          onClick={() => archiveEmail.mutate(email.id)}
                          className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
                        >
                          <Archive className="w-3 h-3" /> Archive
                        </button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
    </div>
  )
}

function AddAccountForm({ onDone }: { onDone: () => void }) {
  const [form, setForm] = useState({
    emailAddress: '',
    displayName: '',
    username: '',
    password: '',
    provider: 'IMAP' as EmailProvider,
    imapHost: '',
    imapPort: '993',
  })

  const isGmail = form.emailAddress.endsWith('@gmail.com')
  const isOutlook = form.emailAddress.endsWith('@outlook.com') || form.emailAddress.endsWith('@hotmail.com')

  const add = useMutation({
    mutationFn: emailApi.addAccount,
    onSuccess: () => { toast({ title: 'Email account added' }); onDone() },
    onError: (e: any) => toast({ title: 'Failed', description: e.message, variant: 'destructive' }),
  })

  const detectedProvider = isGmail ? 'GMAIL' : isOutlook ? 'OUTLOOK' : 'IMAP'

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Add Email Account</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label>Email Address</Label>
            <Input
              type="email"
              placeholder="you@gmail.com"
              value={form.emailAddress}
              onChange={e => setForm(f => ({ ...f, emailAddress: e.target.value, username: e.target.value }))}
            />
          </div>
          <div className="space-y-1">
            <Label>Display Name (optional)</Label>
            <Input
              placeholder="Work Email"
              value={form.displayName}
              onChange={e => setForm(f => ({ ...f, displayName: e.target.value }))}
            />
          </div>
        </div>

        {!isGmail && !isOutlook && (
          <div className="space-y-1">
            <Label>IMAP Host</Label>
            <Input
              placeholder="imap.example.com"
              value={form.imapHost}
              onChange={e => setForm(f => ({ ...f, imapHost: e.target.value }))}
            />
          </div>
        )}

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label>Username / Email</Label>
            <Input
              value={form.username}
              onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
            />
          </div>
          <div className="space-y-1">
            <Label>Password / App Password</Label>
            <Input
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
            />
          </div>
        </div>

        {isGmail && (
          <p className="text-xs text-muted-foreground bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
            For Gmail: use an App Password (Google Account → Security → 2-Step Verification → App passwords).
            Regular passwords won't work if 2FA is enabled.
          </p>
        )}

        <div className="flex gap-2">
          <Button
            size="sm"
            onClick={() => add.mutate({
              ...form,
              imapPort: parseInt(form.imapPort),
              provider: detectedProvider,
            })}
            disabled={!form.emailAddress || !form.password || add.isPending}
          >
            {add.isPending ? 'Connecting…' : 'Add Account'}
          </Button>
          <Button size="sm" variant="ghost" onClick={onDone}>Cancel</Button>
        </div>
      </CardContent>
    </Card>
  )
}
