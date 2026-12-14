import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, ChevronLeft, Fuel, Wrench, Trash2, X, Pencil, AlertTriangle, ChevronRight, Check } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { vehicleApi } from '@/services/api'
import { toast } from '@/hooks/use-toast'

type View = 'list' | 'detail' | 'addVehicle' | 'editVehicle' | 'addFuel' | 'addService'

const VEHICLE_TYPES = [
  { id: 'bike',    label: 'Bike',    emoji: '🏍️' },
  { id: 'scooter', label: 'Scooter', emoji: '🛵' },
  { id: 'car',     label: 'Car',     emoji: '🚗' },
  { id: 'truck',   label: 'Truck',   emoji: '🚛' },
]

const SERVICE_TYPES = [
  'Oil Change', 'Tyre Change', 'Tyre Rotation', 'Air Filter',
  'Chain Lube', 'Brake Pad', 'Battery', 'Full Service', 'Other',
]

function typeEmoji(type: string) {
  return VEHICLE_TYPES.find(t => t.id === type)?.emoji ?? '🚗'
}

function daysUntil(d: string | null | undefined) {
  if (!d) return null
  return Math.ceil((new Date(d).getTime() - Date.now()) / 86400000)
}

function fmt(d: string) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

function ExpiryBadge({ label, date }: { label: string; date: string | null | undefined }) {
  if (!date) return null
  const days = daysUntil(date)!
  const expired = days < 0
  const warn = days < 60
  if (!warn) return null
  return (
    <div className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium ${
      expired ? 'bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-300'
               : 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
    }`}>
      <AlertTriangle className="w-4 h-4 shrink-0" />
      <span>{label} {expired ? `expired ${Math.abs(days)}d ago` : `expires in ${days}d`} · {fmt(date)}</span>
    </div>
  )
}

export default function Vehicles() {
  const qc = useQueryClient()
  const [view, setView] = useState<View>('list')
  const [selected, setSelected] = useState<any>(null)
  const [activeTab, setActiveTab] = useState<'fuel' | 'service'>('fuel')
  const [confirmDeleteVehicle, setConfirmDeleteVehicle] = useState(false)
  const [confirmDeleteFuel, setConfirmDeleteFuel] = useState<string | null>(null)
  const [confirmDeleteService, setConfirmDeleteService] = useState<string | null>(null)

  const { data: vehicles = [], isLoading } = useQuery({ queryKey: ['vehicles'], queryFn: vehicleApi.getAll })
  const { data: fuelLogs = [] } = useQuery({ queryKey: ['fuel-logs', selected?.id], queryFn: () => vehicleApi.getFuelLogs(selected.id), enabled: !!selected })
  const { data: serviceLogs = [] } = useQuery({ queryKey: ['service-logs', selected?.id], queryFn: () => vehicleApi.getServiceLogs(selected.id), enabled: !!selected })
  const { data: stats } = useQuery({ queryKey: ['vehicle-stats', selected?.id], queryFn: () => vehicleApi.getStats(selected.id), enabled: !!selected })

  const deleteVehicle = useMutation({
    mutationFn: vehicleApi.delete,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vehicles'] })
      setView('list'); setSelected(null); setConfirmDeleteVehicle(false)
      toast({ title: 'Vehicle removed' })
    },
  })

  const deleteFuelLog = useMutation({
    mutationFn: ({ vehicleId, logId }: { vehicleId: string; logId: string }) => vehicleApi.deleteFuelLog(vehicleId, logId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['fuel-logs', selected?.id] })
      qc.invalidateQueries({ queryKey: ['vehicle-stats', selected?.id] })
      setConfirmDeleteFuel(null)
    },
  })

  const deleteServiceLog = useMutation({
    mutationFn: ({ vehicleId, logId }: { vehicleId: string; logId: string }) => vehicleApi.deleteServiceLog(vehicleId, logId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['service-logs', selected?.id] })
      qc.invalidateQueries({ queryKey: ['vehicle-stats', selected?.id] })
      setConfirmDeleteService(null)
    },
  })

  const goToDetail = (v: any) => { setSelected(v); setView('detail'); setActiveTab('fuel') }
  const goToList   = () => { setView('list'); setSelected(null); setConfirmDeleteVehicle(false) }

  // ── Add / Edit Vehicle ────────────────────────────────────────────
  if (view === 'addVehicle') {
    return <VehicleForm
      onDone={(v) => { qc.invalidateQueries({ queryKey: ['vehicles'] }); setView('list') }}
      onCancel={() => setView('list')}
    />
  }

  if (view === 'editVehicle' && selected) {
    return <VehicleForm
      initial={selected}
      onDone={(v) => {
        qc.invalidateQueries({ queryKey: ['vehicles'] })
        setSelected(v)
        setView('detail')
      }}
      onCancel={() => setView('detail')}
    />
  }

  // ── Log Fuel ──────────────────────────────────────────────────────
  if (view === 'addFuel' && selected) {
    return <AddFuelLog vehicle={selected} onBack={() => setView('detail')} onDone={() => {
      qc.invalidateQueries({ queryKey: ['fuel-logs', selected.id] })
      qc.invalidateQueries({ queryKey: ['vehicle-stats', selected.id] })
      setView('detail')
    }} />
  }

  // ── Log Service ───────────────────────────────────────────────────
  if (view === 'addService' && selected) {
    return <AddServiceLog vehicle={selected} onBack={() => setView('detail')} onDone={() => {
      qc.invalidateQueries({ queryKey: ['service-logs', selected.id] })
      qc.invalidateQueries({ queryKey: ['vehicle-stats', selected.id] })
      setView('detail')
    }} />
  }

  // ── Vehicle Detail ────────────────────────────────────────────────
  if (view === 'detail' && selected) {
    return (
      <div className="min-h-screen bg-background">
        {/* Sticky header */}
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border px-4 py-3 flex items-center gap-3">
          <button onClick={goToList} className="w-9 h-9 rounded-full bg-muted flex items-center justify-center shrink-0">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold truncate">{typeEmoji(selected.type)} {selected.name}</h1>
            <p className="text-xs text-muted-foreground truncate">{selected.plateNumber || 'No plate'}</p>
          </div>
          {/* Edit + Delete */}
          <button onClick={() => setView('editVehicle')}
            className="w-9 h-9 rounded-full bg-muted flex items-center justify-center">
            <Pencil className="w-4 h-4" />
          </button>
          {confirmDeleteVehicle ? (
            <div className="flex items-center gap-1.5">
              <button onClick={() => deleteVehicle.mutate(selected.id)}
                className="px-3 py-1.5 rounded-full bg-destructive text-destructive-foreground text-xs font-bold">
                Delete
              </button>
              <button onClick={() => setConfirmDeleteVehicle(false)}
                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button onClick={() => setConfirmDeleteVehicle(true)}
              className="w-9 h-9 rounded-full bg-destructive/10 flex items-center justify-center">
              <Trash2 className="w-4 h-4 text-destructive" />
            </button>
          )}
        </div>

        <div className="px-4 pb-28 space-y-4 max-w-2xl mx-auto pt-4">

          {/* Vehicle info card */}
          <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-3xl shrink-0">
                {typeEmoji(selected.type)}
              </div>
              <div>
                <p className="font-bold text-base">{selected.name}</p>
                <p className="text-sm text-muted-foreground capitalize">{selected.type}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {selected.make && <InfoRow label="Make" value={selected.make} />}
              {selected.model && <InfoRow label="Model" value={selected.model} />}
              {selected.yearOfMake && <InfoRow label="Year" value={String(selected.yearOfMake)} />}
              {selected.plateNumber && <InfoRow label="Plate" value={selected.plateNumber} />}
              {selected.insuranceExpiry && (
                <InfoRow label="Insurance" value={fmt(selected.insuranceExpiry)} highlight={daysUntil(selected.insuranceExpiry)! < 60} />
              )}
              {selected.rcExpiry && (
                <InfoRow label="RC Expiry" value={fmt(selected.rcExpiry)} highlight={daysUntil(selected.rcExpiry)! < 60} />
              )}
            </div>
          </div>

          {/* Expiry warnings */}
          <ExpiryBadge label="Insurance" date={selected.insuranceExpiry} />
          <ExpiryBadge label="RC" date={selected.rcExpiry} />

          {/* Stats grid */}
          {stats && (
            <div className="grid grid-cols-2 gap-3">
              <StatCard icon="⛽" title="Avg Mileage" value={stats.avgMileage ? `${stats.avgMileage} km/L` : '—'}
                sub={stats.lastFuelDate ? `Last: ${fmt(stats.lastFuelDate)}` : undefined} />
              <StatCard icon="🕐" title="Since Fuel" value={stats.daysSinceLastFuel != null ? `${stats.daysSinceLastFuel}d` : '—'}
                sub={stats.lastFuelOdometer ? `${stats.lastFuelOdometer} km` : undefined} />
              <StatCard icon="🔧" title="Since Service" value={stats.daysSinceLastService != null ? `${stats.daysSinceLastService}d` : '—'}
                sub={stats.lastServiceType || undefined} />
              <StatCard icon="📅" title="Next Service"
                value={stats.daysToNextService != null ? (stats.daysToNextService < 0 ? 'Overdue!' : `${stats.daysToNextService}d`) : '—'}
                sub={stats.nextServiceDate ? fmt(stats.nextServiceDate) : (stats.nextServiceKm ? `@ ${stats.nextServiceKm} km` : undefined)}
                warn={stats.daysToNextService != null && stats.daysToNextService < 15} />
            </div>
          )}

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => setView('addFuel')}
              className="flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-primary text-primary-foreground font-semibold text-sm">
              <Fuel className="w-4 h-4" /> Log Fuel
            </button>
            <button onClick={() => setView('addService')}
              className="flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-muted font-semibold text-sm border border-border">
              <Wrench className="w-4 h-4" /> Log Service
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 p-1 bg-muted rounded-xl">
            {(['fuel', 'service'] as const).map(t => (
              <button key={t} onClick={() => setActiveTab(t)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === t ? 'bg-background shadow-sm' : 'text-muted-foreground'}`}>
                {t === 'fuel' ? `⛽ Fuel (${(fuelLogs as any[]).length})` : `🔧 Service (${(serviceLogs as any[]).length})`}
              </button>
            ))}
          </div>

          {/* Fuel logs */}
          {activeTab === 'fuel' && (
            <div className="space-y-2">
              {(fuelLogs as any[]).length === 0 ? (
                <EmptyLogs icon="⛽" label="No fuel logs yet" />
              ) : (fuelLogs as any[]).map((log: any) => (
                <div key={log.id} className="bg-card border border-border/50 rounded-xl px-4 py-3 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm">₹{Number(log.totalCost).toFixed(0)}</span>
                      <span className="text-xs text-muted-foreground">{Number(log.liters).toFixed(1)} L</span>
                      <span className="text-xs text-muted-foreground">· {log.odometerReading} km</span>
                      {log.isFullTank && <span className="text-[10px] bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded-full font-medium">Full</span>}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{fmt(log.logDate)}{log.notes ? ` · ${log.notes}` : ''}</p>
                  </div>
                  {confirmDeleteFuel === log.id ? (
                    <div className="flex items-center gap-1 shrink-0">
                      <button onClick={() => deleteFuelLog.mutate({ vehicleId: selected.id, logId: log.id })}
                        className="px-2.5 h-7 rounded-lg bg-destructive text-destructive-foreground text-xs font-bold">Del</button>
                      <button onClick={() => setConfirmDeleteFuel(null)}
                        className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button onClick={() => setConfirmDeleteFuel(log.id)}
                      className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center shrink-0">
                      <Trash2 className="w-3.5 h-3.5 text-destructive" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Service logs */}
          {activeTab === 'service' && (
            <div className="space-y-2">
              {(serviceLogs as any[]).length === 0 ? (
                <EmptyLogs icon="🔧" label="No service logs yet" />
              ) : (serviceLogs as any[]).map((log: any) => (
                <div key={log.id} className="bg-card border border-border/50 rounded-xl px-4 py-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm">{log.serviceType}</p>
                      <div className="text-xs text-muted-foreground mt-0.5 flex flex-wrap gap-x-2">
                        <span>{fmt(log.logDate)}</span>
                        {log.cost && <span>₹{Number(log.cost).toFixed(0)}</span>}
                        {log.odometerReading && <span>{log.odometerReading} km</span>}
                      </div>
                      {log.nextServiceDate && (
                        <p className="text-xs text-primary mt-1">Next: {fmt(log.nextServiceDate)}{log.nextServiceKm ? ` or @ ${log.nextServiceKm} km` : ''}</p>
                      )}
                      {log.notes && <p className="text-xs text-muted-foreground mt-1">{log.notes}</p>}
                    </div>
                    {confirmDeleteService === log.id ? (
                      <div className="flex items-center gap-1 shrink-0">
                        <button onClick={() => deleteServiceLog.mutate({ vehicleId: selected.id, logId: log.id })}
                          className="px-2.5 h-7 rounded-lg bg-destructive text-destructive-foreground text-xs font-bold">Del</button>
                        <button onClick={() => setConfirmDeleteService(null)}
                          className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button onClick={() => setConfirmDeleteService(log.id)}
                        className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center shrink-0 mt-0.5">
                        <Trash2 className="w-3.5 h-3.5 text-destructive" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  // ── Vehicle List ──────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border px-5 pt-5 pb-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold">Vehicles</h1>
          <p className="text-xs text-muted-foreground">Fuel, service & document tracker</p>
        </div>
        <button onClick={() => setView('addVehicle')}
          className="flex items-center gap-1.5 bg-primary text-primary-foreground px-4 py-2 rounded-full text-sm font-medium">
          <Plus className="w-4 h-4" /> Add
        </button>
      </div>

      <div className="px-4 pb-28 space-y-3 max-w-2xl mx-auto pt-4">
        {isLoading ? (
          [1, 2].map(i => <div key={i} className="h-24 bg-muted rounded-2xl animate-pulse" />)
        ) : (vehicles as any[]).length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="text-6xl mb-4">🏍️</div>
            <p className="font-semibold text-lg">No vehicles yet</p>
            <p className="text-sm text-muted-foreground mt-1 max-w-xs">Add your bike, scooter, car or truck to track fuel and service</p>
            <button onClick={() => setView('addVehicle')}
              className="mt-5 bg-primary text-primary-foreground px-6 py-2.5 rounded-full text-sm font-medium">
              Add First Vehicle
            </button>
          </div>
        ) : (
          (vehicles as any[]).map((v: any) => {
            const insDays = daysUntil(v.insuranceExpiry)
            const rcDays  = daysUntil(v.rcExpiry)
            const warn = (insDays !== null && insDays < 30) || (rcDays !== null && rcDays < 30)
            return (
              <button key={v.id} onClick={() => goToDetail(v)}
                className="w-full text-left bg-card border border-border/50 rounded-2xl p-4 flex items-center gap-4 active:scale-[0.98] transition-transform">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-3xl shrink-0">
                  {typeEmoji(v.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-bold">{v.name}</p>
                    {warn && <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />}
                  </div>
                  <p className="text-sm text-muted-foreground">{v.make || ''}{v.make && v.model ? ' ' : ''}{v.model || ''}{(v.make || v.model) && v.yearOfMake ? ` · ${v.yearOfMake}` : v.yearOfMake || ''}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{v.plateNumber || 'No plate number'}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}

// ── Shared sub-components ─────────────────────────────────────────

function InfoRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`text-sm font-medium ${highlight ? 'text-amber-600 dark:text-amber-400' : ''}`}>{value}</p>
    </div>
  )
}

function StatCard({ icon, title, value, sub, warn }: { icon: string; title: string; value: string; sub?: string; warn?: boolean }) {
  return (
    <div className={`rounded-2xl p-4 border ${warn ? 'bg-red-500/10 border-red-300/40 dark:border-red-800/40' : 'bg-muted/40 border-border/40'}`}>
      <div className="text-2xl mb-1">{icon}</div>
      <div className={`text-xl font-bold ${warn ? 'text-red-600 dark:text-red-400' : ''}`}>{value}</div>
      <div className="text-xs text-muted-foreground">{title}</div>
      {sub && <div className="text-xs text-muted-foreground mt-0.5 truncate">{sub}</div>}
    </div>
  )
}

function EmptyLogs({ icon, label }: { icon: string; label: string }) {
  return (
    <div className="text-center py-10 text-muted-foreground">
      <div className="text-4xl mb-2">{icon}</div>
      <p className="text-sm">{label}</p>
    </div>
  )
}

// ── Vehicle Form (Add + Edit) ─────────────────────────────────────

function VehicleForm({ initial, onDone, onCancel }: {
  initial?: any
  onDone: (v: any) => void
  onCancel: () => void
}) {
  const isEdit = !!initial
  const [form, setForm] = useState({
    name:            initial?.name            ?? '',
    type:            initial?.type            ?? 'bike',
    make:            initial?.make            ?? '',
    model:           initial?.model           ?? '',
    yearOfMake:      initial?.yearOfMake      ? String(initial.yearOfMake) : '',
    plateNumber:     initial?.plateNumber     ?? '',
    insuranceExpiry: initial?.insuranceExpiry ?? '',
    rcExpiry:        initial?.rcExpiry        ?? '',
  })

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const save = useMutation({
    mutationFn: (data: any) => isEdit
      ? vehicleApi.update(initial.id, data)
      : vehicleApi.create(data),
    onSuccess: (v) => {
      toast({ title: isEdit ? 'Vehicle updated' : 'Vehicle added' })
      onDone(v)
    },
    onError: (e: any) => toast({ title: 'Failed', description: e.message, variant: 'destructive' }),
  })

  const payload = {
    ...form,
    yearOfMake: form.yearOfMake ? parseInt(form.yearOfMake) : undefined,
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border px-4 py-3 flex items-center gap-3">
        <button onClick={onCancel} className="w-9 h-9 rounded-full bg-muted flex items-center justify-center shrink-0">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold flex-1">{isEdit ? 'Edit Vehicle' : 'Add Vehicle'}</h1>
        <button
          onClick={() => form.name && save.mutate(payload)}
          disabled={!form.name || save.isPending}
          className="flex items-center gap-1.5 bg-primary text-primary-foreground px-4 py-2 rounded-full text-sm font-medium disabled:opacity-50">
          <Check className="w-4 h-4" /> {save.isPending ? 'Saving…' : 'Save'}
        </button>
      </div>

      <div className="px-4 pb-28 max-w-2xl mx-auto pt-5 space-y-4">
        {/* Type selector */}
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Type</label>
          <div className="flex gap-2 flex-wrap mt-2">
            {VEHICLE_TYPES.map(t => (
              <button key={t.id} onClick={() => set('type', t.id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm border font-medium transition-all ${form.type === t.id ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
                {t.emoji} {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Name */}
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Name *</label>
          <Input className="mt-1.5" placeholder="e.g. My Bullet, Family Car" value={form.name} onChange={e => set('name', e.target.value)} />
        </div>

        {/* Make / Model */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Make</label>
            <Input className="mt-1.5" placeholder="Royal Enfield" value={form.make} onChange={e => set('make', e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Model</label>
            <Input className="mt-1.5" placeholder="Classic 350" value={form.model} onChange={e => set('model', e.target.value)} />
          </div>
        </div>

        {/* Year / Plate */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Year</label>
            <Input className="mt-1.5" type="number" placeholder="2022" value={form.yearOfMake} onChange={e => set('yearOfMake', e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Plate Number</label>
            <Input className="mt-1.5" placeholder="TN 01 AB 1234" value={form.plateNumber} onChange={e => set('plateNumber', e.target.value)} />
          </div>
        </div>

        {/* Insurance / RC */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Insurance Expiry</label>
            <Input className="mt-1.5" type="date" value={form.insuranceExpiry} onChange={e => set('insuranceExpiry', e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">RC Expiry</label>
            <Input className="mt-1.5" type="date" value={form.rcExpiry} onChange={e => set('rcExpiry', e.target.value)} />
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Add Fuel Log ──────────────────────────────────────────────────

function AddFuelLog({ vehicle, onBack, onDone }: { vehicle: any; onBack: () => void; onDone: () => void }) {
  const [form, setForm] = useState({
    liters: '', totalCost: '', odometerReading: '',
    logDate: new Date().toISOString().split('T')[0],
    isFullTank: true, notes: '',
  })
  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }))

  const add = useMutation({
    mutationFn: (data: any) => vehicleApi.addFuelLog(vehicle.id, data),
    onSuccess: () => { toast({ title: '⛽ Fuel logged' }); onDone() },
    onError: (e: any) => toast({ title: 'Failed', description: e.message, variant: 'destructive' }),
  })

  const canSave = form.liters && form.totalCost && form.odometerReading

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border px-4 py-3 flex items-center gap-3">
        <button onClick={onBack} className="w-9 h-9 rounded-full bg-muted flex items-center justify-center shrink-0">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-lg font-bold">Log Fuel</h1>
          <p className="text-xs text-muted-foreground">{vehicle.name}</p>
        </div>
        <button onClick={() => canSave && add.mutate({
            liters: parseFloat(form.liters), totalCost: parseFloat(form.totalCost),
            odometerReading: parseInt(form.odometerReading), logDate: form.logDate,
            isFullTank: form.isFullTank, notes: form.notes || undefined,
          })}
          disabled={!canSave || add.isPending}
          className="flex items-center gap-1.5 bg-primary text-primary-foreground px-4 py-2 rounded-full text-sm font-medium disabled:opacity-50">
          <Check className="w-4 h-4" /> {add.isPending ? 'Saving…' : 'Save'}
        </button>
      </div>

      <div className="px-4 pb-28 max-w-2xl mx-auto pt-5 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Litres filled *</label>
            <Input className="mt-1.5" type="number" placeholder="e.g. 8.5" value={form.liters} onChange={e => set('liters', e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Total cost (₹) *</label>
            <Input className="mt-1.5" type="number" placeholder="e.g. 850" value={form.totalCost} onChange={e => set('totalCost', e.target.value)} />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Odometer (km) *</label>
          <Input className="mt-1.5" type="number" placeholder="e.g. 12450" value={form.odometerReading} onChange={e => set('odometerReading', e.target.value)} />
        </div>

        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Date</label>
          <Input className="mt-1.5" type="date" value={form.logDate} onChange={e => set('logDate', e.target.value)} />
        </div>

        {/* Full tank toggle */}
        <label className="flex items-center gap-3 cursor-pointer p-4 bg-muted/50 rounded-2xl">
          <div onClick={() => set('isFullTank', !form.isFullTank)}
            className={`w-11 h-6 rounded-full transition-colors flex items-center px-1 ${form.isFullTank ? 'bg-primary' : 'bg-border'}`}>
            <div className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${form.isFullTank ? 'translate-x-5' : 'translate-x-0'}`} />
          </div>
          <div>
            <p className="text-sm font-semibold">Full tank</p>
            <p className="text-xs text-muted-foreground">Required for mileage calculation</p>
          </div>
        </label>

        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Notes (optional)</label>
          <Input className="mt-1.5" placeholder="e.g. Petrol station near highway" value={form.notes} onChange={e => set('notes', e.target.value)} />
        </div>
      </div>
    </div>
  )
}

// ── Add Service Log ───────────────────────────────────────────────

function AddServiceLog({ vehicle, onBack, onDone }: { vehicle: any; onBack: () => void; onDone: () => void }) {
  const [form, setForm] = useState({
    serviceType: '', cost: '', odometerReading: '',
    logDate: new Date().toISOString().split('T')[0],
    nextServiceDate: '', nextServiceKm: '', notes: '',
  })
  const [customType, setCustomType] = useState('')
  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }))

  const add = useMutation({
    mutationFn: (data: any) => vehicleApi.addServiceLog(vehicle.id, data),
    onSuccess: () => { toast({ title: '🔧 Service logged' }); onDone() },
    onError: (e: any) => toast({ title: 'Failed', description: e.message, variant: 'destructive' }),
  })

  const effectiveType = form.serviceType === 'Other' ? customType : form.serviceType
  const canSave = effectiveType.trim().length > 0

  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border px-4 py-3 flex items-center gap-3">
        <button onClick={onBack} className="w-9 h-9 rounded-full bg-muted flex items-center justify-center shrink-0">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-lg font-bold">Log Service</h1>
          <p className="text-xs text-muted-foreground">{vehicle.name}</p>
        </div>
        <button onClick={() => canSave && add.mutate({
            serviceType: effectiveType,
            cost: form.cost ? parseFloat(form.cost) : undefined,
            odometerReading: form.odometerReading ? parseInt(form.odometerReading) : undefined,
            logDate: form.logDate,
            nextServiceDate: form.nextServiceDate || undefined,
            nextServiceKm: form.nextServiceKm ? parseInt(form.nextServiceKm) : undefined,
            notes: form.notes || undefined,
          })}
          disabled={!canSave || add.isPending}
          className="flex items-center gap-1.5 bg-primary text-primary-foreground px-4 py-2 rounded-full text-sm font-medium disabled:opacity-50">
          <Check className="w-4 h-4" /> {add.isPending ? 'Saving…' : 'Save'}
        </button>
      </div>

      <div className="px-4 pb-28 max-w-2xl mx-auto pt-5 space-y-4">
        {/* Service type chips */}
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Service type *</label>
          <div className="flex flex-wrap gap-2 mt-2">
            {SERVICE_TYPES.map(s => (
              <button key={s} onClick={() => set('serviceType', s)}
                className={`px-3 py-1.5 rounded-full text-sm border font-medium transition-all ${form.serviceType === s ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
                {s}
              </button>
            ))}
          </div>
          {form.serviceType === 'Other' && (
            <Input className="mt-2" placeholder="Describe the service…" value={customType} onChange={e => setCustomType(e.target.value)} autoFocus />
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Cost (₹)</label>
            <Input className="mt-1.5" type="number" placeholder="e.g. 1200" value={form.cost} onChange={e => set('cost', e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Odometer (km)</label>
            <Input className="mt-1.5" type="number" placeholder="e.g. 12450" value={form.odometerReading} onChange={e => set('odometerReading', e.target.value)} />
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Service date</label>
          <Input className="mt-1.5" type="date" value={form.logDate} onChange={e => set('logDate', e.target.value)} />
        </div>

        <div className="p-4 bg-muted/50 rounded-2xl space-y-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Next service reminder</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground">By date</label>
              <Input className="mt-1" type="date" value={form.nextServiceDate} onChange={e => set('nextServiceDate', e.target.value)} />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">By km</label>
              <Input className="mt-1" type="number" placeholder="e.g. 15000" value={form.nextServiceKm} onChange={e => set('nextServiceKm', e.target.value)} />
            </div>
          </div>
        </div>

        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Notes (optional)</label>
          <Input className="mt-1.5" placeholder="e.g. Used Motul oil" value={form.notes} onChange={e => set('notes', e.target.value)} />
        </div>
      </div>
    </div>
  )
}
