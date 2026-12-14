import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, ChevronLeft, Fuel, Wrench, Trash2, X, Car, Bike, TrendingUp, Calendar, AlertTriangle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { vehicleApi } from '@/services/api'
import { toast } from '@/hooks/use-toast'

type View = 'list' | 'detail' | 'addFuel' | 'addService'

const VEHICLE_TYPES = [
  { id: 'bike', label: 'Bike', emoji: '🏍️' },
  { id: 'scooter', label: 'Scooter', emoji: '🛵' },
  { id: 'car', label: 'Car', emoji: '🚗' },
  { id: 'truck', label: 'Truck', emoji: '🚛' },
]

const SERVICE_TYPES = [
  'Oil Change', 'Tyre Change', 'Tyre Rotation', 'Air Filter',
  'Chain Lube', 'Brake Pad', 'Battery', 'Full Service', 'Other',
]

function daysUntil(dateStr: string | null) {
  if (!dateStr) return null
  const diff = Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000)
  return diff
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function Vehicles() {
  const qc = useQueryClient()
  const [view, setView] = useState<View>('list')
  const [selectedVehicle, setSelectedVehicle] = useState<any>(null)
  const [showAddVehicle, setShowAddVehicle] = useState(false)
  const [activeTab, setActiveTab] = useState<'fuel' | 'service'>('fuel')

  const { data: vehicles = [], isLoading } = useQuery({
    queryKey: ['vehicles'],
    queryFn: vehicleApi.getAll,
  })

  const { data: fuelLogs = [] } = useQuery({
    queryKey: ['fuel-logs', selectedVehicle?.id],
    queryFn: () => vehicleApi.getFuelLogs(selectedVehicle.id),
    enabled: !!selectedVehicle,
  })

  const { data: serviceLogs = [] } = useQuery({
    queryKey: ['service-logs', selectedVehicle?.id],
    queryFn: () => vehicleApi.getServiceLogs(selectedVehicle.id),
    enabled: !!selectedVehicle,
  })

  const { data: stats } = useQuery({
    queryKey: ['vehicle-stats', selectedVehicle?.id],
    queryFn: () => vehicleApi.getStats(selectedVehicle.id),
    enabled: !!selectedVehicle,
  })

  const deleteVehicle = useMutation({
    mutationFn: vehicleApi.delete,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['vehicles'] }); setView('list'); setSelectedVehicle(null) },
  })

  const deleteFuelLog = useMutation({
    mutationFn: ({ vehicleId, logId }: { vehicleId: string; logId: string }) =>
      vehicleApi.deleteFuelLog(vehicleId, logId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['fuel-logs', selectedVehicle?.id] }),
  })

  const deleteServiceLog = useMutation({
    mutationFn: ({ vehicleId, logId }: { vehicleId: string; logId: string }) =>
      vehicleApi.deleteServiceLog(vehicleId, logId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['service-logs', selectedVehicle?.id] }),
  })

  const openVehicle = (v: any) => { setSelectedVehicle(v); setView('detail') }

  if (view === 'addFuel' && selectedVehicle) {
    return <AddFuelLog vehicle={selectedVehicle} onBack={() => setView('detail')}
      onDone={() => { qc.invalidateQueries({ queryKey: ['fuel-logs', selectedVehicle.id] }); qc.invalidateQueries({ queryKey: ['vehicle-stats', selectedVehicle.id] }); setView('detail') }} />
  }

  if (view === 'addService' && selectedVehicle) {
    return <AddServiceLog vehicle={selectedVehicle} onBack={() => setView('detail')}
      onDone={() => { qc.invalidateQueries({ queryKey: ['service-logs', selectedVehicle.id] }); qc.invalidateQueries({ queryKey: ['vehicle-stats', selectedVehicle.id] }); setView('detail') }} />
  }

  if (view === 'detail' && selectedVehicle) {
    const insuranceDays = daysUntil(selectedVehicle.insuranceExpiry)
    const rcDays = daysUntil(selectedVehicle.rcExpiry)
    const typeEmoji = VEHICLE_TYPES.find(t => t.id === selectedVehicle.type)?.emoji ?? '🚗'

    return (
      <div className="pb-28 lg:pb-6 max-w-2xl mx-auto">
        {/* Header */}
        <div className="px-4 pt-5 pb-4 flex items-center gap-3">
          <button onClick={() => { setView('list'); setSelectedVehicle(null) }}
            className="w-9 h-9 rounded-full bg-muted flex items-center justify-center shrink-0">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-xl font-bold">{typeEmoji} {selectedVehicle.name}</h1>
            <p className="text-xs text-muted-foreground">{selectedVehicle.plateNumber || 'No plate'} · {selectedVehicle.make} {selectedVehicle.model}</p>
          </div>
          <button onClick={() => { if (window.confirm('Delete this vehicle?')) deleteVehicle.mutate(selectedVehicle.id) }}
            className="w-9 h-9 rounded-full bg-destructive/10 flex items-center justify-center">
            <Trash2 className="w-4 h-4 text-destructive" />
          </button>
        </div>

        <div className="px-4 space-y-4">
          {/* Expiry warnings */}
          {((insuranceDays !== null && insuranceDays < 60) || (rcDays !== null && rcDays < 60)) && (
            <div className="space-y-2">
              {insuranceDays !== null && insuranceDays < 60 && (
                <div className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium ${insuranceDays < 0 ? 'bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300' : 'bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300'}`}>
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Insurance {insuranceDays < 0 ? `expired ${Math.abs(insuranceDays)}d ago` : `expires in ${insuranceDays}d`} · {formatDate(selectedVehicle.insuranceExpiry)}</span>
                </div>
              )}
              {rcDays !== null && rcDays < 60 && (
                <div className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium ${rcDays < 0 ? 'bg-red-100 dark:bg-red-950/50 text-red-700 dark:text-red-300' : 'bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300'}`}>
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>RC {rcDays < 0 ? `expired ${Math.abs(rcDays)}d ago` : `expires in ${rcDays}d`} · {formatDate(selectedVehicle.rcExpiry)}</span>
                </div>
              )}
            </div>
          )}

          {/* Stats */}
          {stats && (
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gradient-to-br from-blue-500/15 to-cyan-500/5 rounded-2xl p-4 border border-border/40">
                <div className="text-2xl mb-1">⛽</div>
                <div className="text-xl font-bold">{stats.avgMileage ? `${stats.avgMileage} km/L` : '—'}</div>
                <div className="text-xs text-muted-foreground">Avg mileage</div>
                {stats.lastFuelDate && <div className="text-xs text-muted-foreground mt-1">Last: {formatDate(stats.lastFuelDate)}</div>}
              </div>
              <div className="bg-gradient-to-br from-emerald-500/15 to-teal-500/5 rounded-2xl p-4 border border-border/40">
                <div className="text-2xl mb-1">🔧</div>
                <div className="text-xl font-bold">{stats.daysSinceLastService != null ? `${stats.daysSinceLastService}d` : '—'}</div>
                <div className="text-xs text-muted-foreground">Since last service</div>
                {stats.nextServiceDate && <div className="text-xs text-muted-foreground mt-1">Next: {formatDate(stats.nextServiceDate)}</div>}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => setView('addFuel')}
              className="flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-primary text-primary-foreground font-semibold text-sm">
              <Fuel className="w-4 h-4" /> Log Fuel
            </button>
            <button onClick={() => setView('addService')}
              className="flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-muted text-foreground font-semibold text-sm border border-border">
              <Wrench className="w-4 h-4" /> Log Service
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 p-1 bg-muted rounded-xl">
            {(['fuel', 'service'] as const).map(t => (
              <button key={t} onClick={() => setActiveTab(t)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all capitalize ${activeTab === t ? 'bg-background shadow-sm' : 'text-muted-foreground'}`}>
                {t === 'fuel' ? `⛽ Fuel (${fuelLogs.length})` : `🔧 Service (${serviceLogs.length})`}
              </button>
            ))}
          </div>

          {/* Fuel logs */}
          {activeTab === 'fuel' && (
            <div className="space-y-2">
              {(fuelLogs as any[]).length === 0 ? (
                <div className="text-center py-10 text-muted-foreground">
                  <div className="text-4xl mb-2">⛽</div>
                  <p className="text-sm">No fuel logs yet</p>
                </div>
              ) : (
                (fuelLogs as any[]).map((log: any) => (
                  <div key={log.id} className="bg-card border border-border/50 rounded-xl px-4 py-3 flex items-center gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm">₹{log.totalCost}</span>
                        <span className="text-xs text-muted-foreground">· {log.liters}L</span>
                        {log.isFullTank && <span className="text-xs bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded-full">Full</span>}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {formatDate(log.logDate)} · {log.odometerReading} km
                      </div>
                    </div>
                    <button onClick={() => deleteFuelLog.mutate({ vehicleId: selectedVehicle.id, logId: log.id })}
                      className="w-7 h-7 rounded-lg bg-destructive/10 flex items-center justify-center">
                      <X className="w-3.5 h-3.5 text-destructive" />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Service logs */}
          {activeTab === 'service' && (
            <div className="space-y-2">
              {(serviceLogs as any[]).length === 0 ? (
                <div className="text-center py-10 text-muted-foreground">
                  <div className="text-4xl mb-2">🔧</div>
                  <p className="text-sm">No service logs yet</p>
                </div>
              ) : (
                (serviceLogs as any[]).map((log: any) => (
                  <div key={log.id} className="bg-card border border-border/50 rounded-xl px-4 py-3">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm">{log.serviceType}</span>
                      <button onClick={() => deleteServiceLog.mutate({ vehicleId: selectedVehicle.id, logId: log.id })}
                        className="w-7 h-7 rounded-lg bg-destructive/10 flex items-center justify-center">
                        <X className="w-3.5 h-3.5 text-destructive" />
                      </button>
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {formatDate(log.logDate)}
                      {log.cost && ` · ₹${log.cost}`}
                      {log.odometerReading && ` · ${log.odometerReading} km`}
                    </div>
                    {log.nextServiceDate && (
                      <div className="text-xs text-primary mt-1">Next service: {formatDate(log.nextServiceDate)}</div>
                    )}
                    {log.notes && <div className="text-xs text-muted-foreground mt-1">{log.notes}</div>}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    )
  }

  // Vehicle list view
  return (
    <div className="pb-28 lg:pb-6 max-w-2xl mx-auto">
      <div className="px-5 pt-6 pb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Vehicles</h1>
          <p className="text-sm text-muted-foreground">Fuel, service & document tracker</p>
        </div>
        <Button onClick={() => setShowAddVehicle(true)} size="sm" className="rounded-xl h-9 px-4 gap-1.5">
          <Plus className="w-4 h-4" /> Add
        </Button>
      </div>

      <div className="px-4 space-y-3">
        <AnimatePresence>
          {showAddVehicle && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <AddVehicleForm
                onDone={() => { setShowAddVehicle(false); qc.invalidateQueries({ queryKey: ['vehicles'] }) }}
                onCancel={() => setShowAddVehicle(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {isLoading ? (
          [1, 2].map(i => <div key={i} className="h-24 bg-muted rounded-2xl animate-pulse" />)
        ) : (vehicles as any[]).length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">🏍️</div>
            <p className="font-semibold">No vehicles yet</p>
            <p className="text-sm text-muted-foreground mt-1">Add your bike or car to start tracking</p>
          </div>
        ) : (
          (vehicles as any[]).map((v: any) => {
            const typeEmoji = VEHICLE_TYPES.find(t => t.id === v.type)?.emoji ?? '🚗'
            const insDays = daysUntil(v.insuranceExpiry)
            const rcDays2 = daysUntil(v.rcExpiry)
            const warn = (insDays !== null && insDays < 30) || (rcDays2 !== null && rcDays2 < 30)
            return (
              <button key={v.id} onClick={() => openVehicle(v)}
                className="w-full text-left bg-card border border-border/50 rounded-2xl p-4 flex items-center gap-4 active:scale-[0.98] transition-transform">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center text-3xl shrink-0">
                  {typeEmoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-bold">{v.name}</p>
                    {warn && <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />}
                  </div>
                  <p className="text-sm text-muted-foreground">{v.plateNumber || '—'} · {v.make} {v.model}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{v.yearOfMake || ''}</p>
                </div>
                <ChevronLeft className="w-4 h-4 text-muted-foreground rotate-180 shrink-0" />
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}

function AddVehicleForm({ onDone, onCancel }: { onDone: () => void; onCancel: () => void }) {
  const [form, setForm] = useState({ name: '', type: 'bike', make: '', model: '', yearOfMake: '', plateNumber: '', insuranceExpiry: '', rcExpiry: '' })

  const create = useMutation({
    mutationFn: vehicleApi.create,
    onSuccess: () => { toast({ title: '🚗 Vehicle added' }); onDone() },
  })

  return (
    <Card className="border-primary/30">
      <CardContent className="p-4 space-y-3">
        <div className="flex gap-2 flex-wrap">
          {VEHICLE_TYPES.map(t => (
            <button key={t.id} onClick={() => setForm(f => ({ ...f, type: t.id }))}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border transition-all ${form.type === t.id ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
              {t.emoji} {t.label}
            </button>
          ))}
        </div>
        <Input placeholder="Name (e.g. My Bullet)" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
        <div className="grid grid-cols-2 gap-2">
          <Input placeholder="Make (Royal Enfield)" value={form.make} onChange={e => setForm(f => ({ ...f, make: e.target.value }))} />
          <Input placeholder="Model (Classic 350)" value={form.model} onChange={e => setForm(f => ({ ...f, model: e.target.value }))} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Input placeholder="Year (2022)" value={form.yearOfMake} onChange={e => setForm(f => ({ ...f, yearOfMake: e.target.value }))} />
          <Input placeholder="Plate (TN 01 AB 1234)" value={form.plateNumber} onChange={e => setForm(f => ({ ...f, plateNumber: e.target.value }))} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div><label className="text-xs text-muted-foreground">Insurance expiry</label>
            <Input type="date" value={form.insuranceExpiry} onChange={e => setForm(f => ({ ...f, insuranceExpiry: e.target.value }))} /></div>
          <div><label className="text-xs text-muted-foreground">RC expiry</label>
            <Input type="date" value={form.rcExpiry} onChange={e => setForm(f => ({ ...f, rcExpiry: e.target.value }))} /></div>
        </div>
        <div className="flex gap-2">
          <Button className="flex-1 rounded-xl" onClick={() => form.name && create.mutate({ ...form, yearOfMake: form.yearOfMake ? parseInt(form.yearOfMake) : undefined })} disabled={!form.name || create.isPending}>
            Add Vehicle
          </Button>
          <Button variant="outline" className="flex-1 rounded-xl" onClick={onCancel}>Cancel</Button>
        </div>
      </CardContent>
    </Card>
  )
}

function AddFuelLog({ vehicle, onBack, onDone }: { vehicle: any; onBack: () => void; onDone: () => void }) {
  const [form, setForm] = useState({ liters: '', totalCost: '', odometerReading: '', logDate: new Date().toISOString().split('T')[0], isFullTank: true, notes: '' })

  const add = useMutation({
    mutationFn: (data: any) => vehicleApi.addFuelLog(vehicle.id, data),
    onSuccess: () => { toast({ title: '⛽ Fuel logged' }); onDone() },
  })

  return (
    <div className="pb-28 max-w-2xl mx-auto">
      <div className="px-4 pt-5 pb-4 flex items-center gap-3">
        <button onClick={onBack} className="w-9 h-9 rounded-full bg-muted flex items-center justify-center"><ChevronLeft className="w-5 h-5" /></button>
        <div><h1 className="text-xl font-bold">Log Fuel</h1><p className="text-xs text-muted-foreground">{vehicle.name}</p></div>
      </div>
      <div className="px-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div><label className="text-xs text-muted-foreground font-medium">Litres filled</label>
            <Input type="number" placeholder="e.g. 8.5" value={form.liters} onChange={e => setForm(f => ({ ...f, liters: e.target.value }))} /></div>
          <div><label className="text-xs text-muted-foreground font-medium">Total cost (₹)</label>
            <Input type="number" placeholder="e.g. 850" value={form.totalCost} onChange={e => setForm(f => ({ ...f, totalCost: e.target.value }))} /></div>
        </div>
        <div><label className="text-xs text-muted-foreground font-medium">Odometer reading (km)</label>
          <Input type="number" placeholder="e.g. 12450" value={form.odometerReading} onChange={e => setForm(f => ({ ...f, odometerReading: e.target.value }))} /></div>
        <div><label className="text-xs text-muted-foreground font-medium">Date</label>
          <Input type="date" value={form.logDate} onChange={e => setForm(f => ({ ...f, logDate: e.target.value }))} /></div>
        <label className="flex items-center gap-3 cursor-pointer">
          <div onClick={() => setForm(f => ({ ...f, isFullTank: !f.isFullTank }))}
            className={`w-11 h-6 rounded-full transition-colors ${form.isFullTank ? 'bg-primary' : 'bg-muted'} flex items-center px-1`}>
            <div className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${form.isFullTank ? 'translate-x-5' : 'translate-x-0'}`} />
          </div>
          <span className="text-sm font-medium">Full tank fill</span>
          <span className="text-xs text-muted-foreground">(needed for mileage calculation)</span>
        </label>
        <Input placeholder="Notes (optional)" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
        <Button className="w-full rounded-xl h-12"
          onClick={() => add.mutate({ ...form, liters: parseFloat(form.liters), totalCost: parseFloat(form.totalCost), odometerReading: parseInt(form.odometerReading) })}
          disabled={!form.liters || !form.totalCost || !form.odometerReading || add.isPending}>
          Save Fuel Log
        </Button>
      </div>
    </div>
  )
}

function AddServiceLog({ vehicle, onBack, onDone }: { vehicle: any; onBack: () => void; onDone: () => void }) {
  const [form, setForm] = useState({ serviceType: '', cost: '', odometerReading: '', logDate: new Date().toISOString().split('T')[0], nextServiceDate: '', nextServiceKm: '', notes: '' })

  const add = useMutation({
    mutationFn: (data: any) => vehicleApi.addServiceLog(vehicle.id, data),
    onSuccess: () => { toast({ title: '🔧 Service logged' }); onDone() },
  })

  return (
    <div className="pb-28 max-w-2xl mx-auto">
      <div className="px-4 pt-5 pb-4 flex items-center gap-3">
        <button onClick={onBack} className="w-9 h-9 rounded-full bg-muted flex items-center justify-center"><ChevronLeft className="w-5 h-5" /></button>
        <div><h1 className="text-xl font-bold">Log Service</h1><p className="text-xs text-muted-foreground">{vehicle.name}</p></div>
      </div>
      <div className="px-4 space-y-3">
        <div>
          <label className="text-xs text-muted-foreground font-medium">Service type</label>
          <div className="flex flex-wrap gap-2 mt-1.5">
            {SERVICE_TYPES.map(s => (
              <button key={s} onClick={() => setForm(f => ({ ...f, serviceType: s }))}
                className={`px-3 py-1.5 rounded-full text-sm border transition-all ${form.serviceType === s ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
                {s}
              </button>
            ))}
          </div>
          {form.serviceType === 'Other' && (
            <Input className="mt-2" placeholder="Describe service" onChange={e => setForm(f => ({ ...f, serviceType: e.target.value }))} />
          )}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="text-xs text-muted-foreground font-medium">Cost (₹)</label>
            <Input type="number" placeholder="e.g. 1200" value={form.cost} onChange={e => setForm(f => ({ ...f, cost: e.target.value }))} /></div>
          <div><label className="text-xs text-muted-foreground font-medium">Odometer (km)</label>
            <Input type="number" placeholder="e.g. 12450" value={form.odometerReading} onChange={e => setForm(f => ({ ...f, odometerReading: e.target.value }))} /></div>
        </div>
        <div><label className="text-xs text-muted-foreground font-medium">Service date</label>
          <Input type="date" value={form.logDate} onChange={e => setForm(f => ({ ...f, logDate: e.target.value }))} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="text-xs text-muted-foreground font-medium">Next service date</label>
            <Input type="date" value={form.nextServiceDate} onChange={e => setForm(f => ({ ...f, nextServiceDate: e.target.value }))} /></div>
          <div><label className="text-xs text-muted-foreground font-medium">Next service km</label>
            <Input type="number" placeholder="e.g. 15000" value={form.nextServiceKm} onChange={e => setForm(f => ({ ...f, nextServiceKm: e.target.value }))} /></div>
        </div>
        <Input placeholder="Notes (optional)" value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
        <Button className="w-full rounded-xl h-12"
          onClick={() => add.mutate({ ...form, cost: form.cost ? parseFloat(form.cost) : undefined, odometerReading: form.odometerReading ? parseInt(form.odometerReading) : undefined, nextServiceKm: form.nextServiceKm ? parseInt(form.nextServiceKm) : undefined })}
          disabled={!form.serviceType || add.isPending}>
          Save Service Log
        </Button>
      </div>
    </div>
  )
}
