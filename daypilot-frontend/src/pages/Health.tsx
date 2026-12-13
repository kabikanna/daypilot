import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Search, Plus, Trash2, Droplets, Footprints, Flame, Apple, TrendingUp } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { healthApi } from '@/services/api'
import { toast } from '@/hooks/use-toast'

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack']

interface FoodResult {
  name: string
  calories: number
  protein: number
  carbs: number
  fat: number
  per: string
}

async function searchOpenFoodFacts(query: string): Promise<FoodResult[]> {
  const res = await fetch(
    `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=8&fields=product_name,nutriments`
  )
  const data = await res.json()
  return (data.products || [])
    .filter((p: any) => p.product_name && p.nutriments?.['energy-kcal_100g'])
    .map((p: any) => ({
      name: p.product_name,
      calories: Math.round(p.nutriments['energy-kcal_100g'] || 0),
      protein: Math.round(p.nutriments['proteins_100g'] || 0),
      carbs: Math.round(p.nutriments['carbohydrates_100g'] || 0),
      fat: Math.round(p.nutriments['fat_100g'] || 0),
      per: '100g',
    }))
}

export default function Health() {
  const qc = useQueryClient()
  const [tab, setTab] = useState<'today' | 'food' | 'week'>('today')
  const [foodQuery, setFoodQuery] = useState('')
  const [searchResults, setSearchResults] = useState<FoodResult[]>([])
  const [searching, setSearching] = useState(false)
  const [mealType, setMealType] = useState('snack')
  const [steps, setSteps] = useState('')
  const [water, setWater] = useState('')

  const { data: log } = useQuery({ queryKey: ['health-log'], queryFn: healthApi.getToday })
  const { data: foods } = useQuery({ queryKey: ['food-logs'], queryFn: healthApi.getFoodsToday })
  const { data: suggestion } = useQuery({ queryKey: ['health-suggestion'], queryFn: healthApi.getSuggestion })
  const { data: week } = useQuery({ queryKey: ['health-week'], queryFn: healthApi.getWeek })

  const updateLog = useMutation({
    mutationFn: healthApi.updateToday,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['health-log'] }); qc.invalidateQueries({ queryKey: ['health-suggestion'] }) },
  })

  const addFood = useMutation({
    mutationFn: healthApi.addFood,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['food-logs'] }); qc.invalidateQueries({ queryKey: ['health-suggestion'] }); setSearchResults([]); setFoodQuery('') },
  })

  const deleteFood = useMutation({
    mutationFn: healthApi.deleteFood,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['food-logs'] }); qc.invalidateQueries({ queryKey: ['health-suggestion'] }) },
  })

  const handleSearch = async () => {
    if (!foodQuery.trim()) return
    setSearching(true)
    try {
      const results = await searchOpenFoodFacts(foodQuery)
      setSearchResults(results)
      if (results.length === 0) toast({ title: 'No results found', description: 'Try a different search term' })
    } catch {
      toast({ title: 'Search failed', variant: 'destructive' })
    } finally {
      setSearching(false)
    }
  }

  const handleAddFood = (food: FoodResult) => {
    addFood.mutate({ foodName: food.name, calories: food.calories, proteinG: food.protein, carbsG: food.carbs, fatG: food.fat, quantity: 1, unit: food.per, mealType })
    toast({ title: `${food.name} added` })
  }

  const handleUpdateActivity = () => {
    const updates: any = {}
    if (steps) updates.steps = parseInt(steps)
    if (water) updates.waterMl = parseInt(water)
    if (Object.keys(updates).length > 0) {
      updateLog.mutate(updates)
      setSteps(''); setWater('')
      toast({ title: 'Activity updated' })
    }
  }

  const caloriesIn = suggestion?.caloriesIn ?? 0
  const caloriesOut = suggestion?.caloriesOut ?? 0
  const net = suggestion?.net ?? 0
  const goal = suggestion?.goal ?? 2000
  const pct = Math.min((caloriesIn / goal) * 100, 100)

  const statusColor: Record<string, string> = {
    good: 'text-green-500',
    warning: 'text-yellow-500',
    over: 'text-red-500',
    neutral: 'text-muted-foreground',
  }

  return (
    <div className="p-4 pb-24 lg:pb-6 max-w-2xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold flex items-center gap-2"><Apple className="w-6 h-6 text-green-500" /> Health</h1>

      {/* Tabs */}
      <div className="flex gap-2 border-b">
        {(['today', 'food', 'week'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium capitalize border-b-2 transition-colors ${tab === t ? 'border-primary text-primary' : 'border-transparent text-muted-foreground'}`}>
            {t === 'today' ? 'Today' : t === 'food' ? 'Log Food' : 'Weekly'}
          </button>
        ))}
      </div>

      {/* TODAY TAB */}
      {tab === 'today' && (
        <div className="space-y-4">
          {/* Calorie ring summary */}
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between mb-3">
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-500">{caloriesIn}</p>
                  <p className="text-xs text-muted-foreground">Eaten</p>
                </div>
                <div className="flex-1 mx-4">
                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                    <span>Goal: {goal} kcal</span>
                    <span>{Math.round(pct)}%</span>
                  </div>
                  <div className="h-3 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <p className={`text-xs mt-1 font-medium ${statusColor[suggestion?.status ?? 'neutral']}`}>
                    {suggestion?.suggestion}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-orange-500">{caloriesOut}</p>
                  <p className="text-xs text-muted-foreground">Burned</p>
                </div>
              </div>
              <div className="text-center text-sm text-muted-foreground">
                Net: <span className={net > goal ? 'text-red-500 font-bold' : 'text-foreground font-bold'}>{net} kcal</span>
              </div>
            </CardContent>
          </Card>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3">
            <Card>
              <CardContent className="pt-4 text-center">
                <Footprints className="w-5 h-5 mx-auto text-blue-500 mb-1" />
                <p className="text-xl font-bold">{log?.steps ?? 0}</p>
                <p className="text-xs text-muted-foreground">Steps</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 text-center">
                <Droplets className="w-5 h-5 mx-auto text-cyan-500 mb-1" />
                <p className="text-xl font-bold">{log?.waterMl ?? 0}</p>
                <p className="text-xs text-muted-foreground">ml Water</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 text-center">
                <Flame className="w-5 h-5 mx-auto text-orange-500 mb-1" />
                <p className="text-xl font-bold">{log?.caloriesBurned ?? 0}</p>
                <p className="text-xs text-muted-foreground">Burned</p>
              </CardContent>
            </Card>
          </div>

          {/* Update activity */}
          <Card>
            <CardHeader><CardTitle className="text-sm">Update Activity</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <Input placeholder="Steps today" type="number" value={steps} onChange={e => setSteps(e.target.value)} />
                <Input placeholder="Water (ml)" type="number" value={water} onChange={e => setWater(e.target.value)} />
              </div>
              <Button onClick={handleUpdateActivity} className="w-full">Save Activity</Button>
            </CardContent>
          </Card>

          {/* Today's food log */}
          {foods && foods.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-sm">Today's Food</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {MEAL_TYPES.map(meal => {
                  const mealFoods = foods.filter((f: any) => f.mealType === meal)
                  if (mealFoods.length === 0) return null
                  return (
                    <div key={meal}>
                      <p className="text-xs font-semibold uppercase text-muted-foreground mb-1 capitalize">{meal}</p>
                      {mealFoods.map((f: any) => (
                        <div key={f.id} className="flex items-center justify-between py-1 border-b last:border-0">
                          <div>
                            <p className="text-sm font-medium">{f.foodName}</p>
                            <p className="text-xs text-muted-foreground">{f.quantity} {f.unit} · P:{f.proteinG}g C:{f.carbsG}g F:{f.fatG}g</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-green-500">{f.calories} kcal</span>
                            <button onClick={() => deleteFood.mutate(f.id)} className="text-muted-foreground hover:text-destructive">
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                })}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* LOG FOOD TAB */}
      {tab === 'food' && (
        <div className="space-y-4">
          <div className="flex gap-2">
            <select value={mealType} onChange={e => setMealType(e.target.value)}
              className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm">
              {MEAL_TYPES.map(m => <option key={m} value={m} className="capitalize">{m}</option>)}
            </select>
          </div>
          <div className="flex gap-2">
            <Input placeholder="Search food (e.g. banana, chicken rice...)" value={foodQuery}
              onChange={e => setFoodQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()} />
            <Button onClick={handleSearch} disabled={searching}>
              <Search className="w-4 h-4" />
            </Button>
          </div>

          {searching && <p className="text-sm text-muted-foreground text-center">Searching Open Food Facts...</p>}

          {searchResults.map((food, i) => (
            <Card key={i} className="cursor-pointer hover:border-primary transition-colors">
              <CardContent className="pt-3 pb-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{food.name}</p>
                    <p className="text-xs text-muted-foreground">per {food.per} · P:{food.protein}g C:{food.carbs}g F:{food.fat}g</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-green-500">{food.calories} kcal</span>
                    <Button size="sm" onClick={() => handleAddFood(food)}>
                      <Plus className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {searchResults.length === 0 && !searching && (
            <div className="text-center text-muted-foreground py-8">
              <Apple className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">Search for a food to log it</p>
              <p className="text-xs mt-1">Powered by Open Food Facts (3M+ products)</p>
            </div>
          )}
        </div>
      )}

      {/* WEEKLY TAB */}
      {tab === 'week' && (
        <div className="space-y-3">
          <Card>
            <CardHeader><CardTitle className="text-sm flex items-center gap-2"><TrendingUp className="w-4 h-4" /> Last 7 Days</CardTitle></CardHeader>
            <CardContent>
              {week && week.length > 0 ? (
                <div className="space-y-2">
                  {[...week].reverse().map((d: any) => (
                    <div key={d.date} className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground w-20">{new Date(d.date).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-orange-400 rounded-full" style={{ width: `${Math.min((d.steps / 10000) * 100, 100)}%` }} />
                      </div>
                      <span className="text-xs w-16 text-right">{d.steps.toLocaleString()} steps</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">No data yet — start logging today!</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
