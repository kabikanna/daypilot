import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { User, Palette, LogOut, Shield, Trash2, AlertTriangle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { profileApi } from '@/services/api'
import { useAuth } from '@/contexts/AuthContext'
import { toast } from '@/hooks/use-toast'

export default function Settings() {
  const { user, signOut } = useAuth()
  const qc = useQueryClient()
  const { data: profile, isLoading } = useQuery({ queryKey: ['profile'], queryFn: profileApi.get })

  const [fullName, setFullName] = useState('')
  const [timezone, setTimezone] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const updateProfile = useMutation({
    mutationFn: profileApi.update,
    onSuccess: (data) => {
      qc.setQueryData(['profile'], data)
      toast({ title: 'Profile updated' })
    },
    onError: (e: any) => toast({ title: 'Failed', description: e.message, variant: 'destructive' }),
  })

  const deleteAccount = useMutation({
    mutationFn: profileApi.deleteAccount,
    onSuccess: () => {
      toast({ title: 'Account deleted', description: 'All your data has been removed.' })
      signOut()
    },
    onError: (e: any) => toast({ title: 'Failed to delete account', description: e.message, variant: 'destructive' }),
  })

  const handleSave = () => {
    updateProfile.mutate({
      fullName: fullName || profile?.fullName,
      timezone: timezone || profile?.timezone,
    })
  }

  const handleDeleteAccount = () => {
    if (deleteConfirm === 'DELETE') {
      deleteAccount.mutate()
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border px-5 pt-5 pb-4">
        <h1 className="text-lg font-bold">Settings</h1>
      </div>

    <div className="p-5 pb-28 lg:pb-6 max-w-2xl mx-auto space-y-5">
      {/* Profile */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <User className="w-4 h-4" /> Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-xl font-bold text-primary">
              {(profile?.fullName || user?.email || 'U')[0].toUpperCase()}
            </div>
            <div>
              <p className="font-medium">{profile?.fullName || 'No name set'}</p>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
            </div>
          </div>

          <div className="space-y-1">
            <Label>Full Name</Label>
            <Input
              placeholder={profile?.fullName || 'Your name'}
              defaultValue={profile?.fullName || ''}
              onChange={e => setFullName(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <Label>Timezone</Label>
            <select
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              defaultValue={profile?.timezone}
              onChange={e => setTimezone(e.target.value)}
            >
              <option value="UTC">UTC</option>
              <option value="America/New_York">Eastern Time</option>
              <option value="America/Chicago">Central Time</option>
              <option value="America/Denver">Mountain Time</option>
              <option value="America/Los_Angeles">Pacific Time</option>
              <option value="Europe/London">London</option>
              <option value="Europe/Paris">Paris</option>
              <option value="Asia/Tokyo">Tokyo</option>
              <option value="Asia/Kolkata">India (IST)</option>
              <option value="Asia/Singapore">Singapore</option>
            </select>
          </div>

          <Button onClick={handleSave} disabled={updateProfile.isPending}>
            {updateProfile.isPending ? 'Saving…' : 'Save Changes'}
          </Button>
        </CardContent>
      </Card>

      {/* Theme */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Palette className="w-4 h-4" /> Appearance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            {(['light', 'dark', 'system'] as const).map(theme => (
              <button
                key={theme}
                onClick={() => updateProfile.mutate({ theme })}
                className={`flex-1 py-3 rounded-lg border text-sm font-medium capitalize transition-all ${
                  profile?.theme === theme
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border hover:bg-accent'
                }`}
              >
                {theme}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Account */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Shield className="w-4 h-4" /> Account
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Your account is secured with Supabase Auth. Password management is handled by Supabase.
          </p>
          <Button
            variant="destructive"
            onClick={signOut}
            className="flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </Button>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2 text-destructive">
            <AlertTriangle className="w-4 h-4" /> Danger Zone
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-4 space-y-2">
            <p className="text-sm font-medium text-destructive">Delete your account</p>
            <p className="text-sm text-muted-foreground">
              This will permanently delete all your tasks, habits, notes, calendar events, reminders, and account data.
              <strong className="text-foreground"> This action cannot be undone.</strong>
            </p>
          </div>

          {!showDeleteConfirm ? (
            <Button
              variant="outline"
              className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground flex items-center gap-2"
              onClick={() => setShowDeleteConfirm(true)}
            >
              <Trash2 className="w-4 h-4" /> Delete Account
            </Button>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Type <strong>DELETE</strong> to confirm:
              </p>
              <Input
                placeholder="Type DELETE to confirm"
                value={deleteConfirm}
                onChange={e => setDeleteConfirm(e.target.value)}
                className="border-destructive/50 focus-visible:ring-destructive"
              />
              <div className="flex gap-2">
                <Button
                  variant="destructive"
                  disabled={deleteConfirm !== 'DELETE' || deleteAccount.isPending}
                  onClick={handleDeleteAccount}
                  className="flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  {deleteAccount.isPending ? 'Deleting…' : 'Permanently Delete Account'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => { setShowDeleteConfirm(false); setDeleteConfirm('') }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
    </div>
  )
}
