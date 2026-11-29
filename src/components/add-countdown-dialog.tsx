import { useState } from 'react'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { releaseTime, useCustomCountdowns } from '@/lib/countdown'

type Errors = Partial<Record<'title' | 'date', string>>

export function AddCountdownDialog() {
  const { add } = useCustomCountdowns()
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [errors, setErrors] = useState<Errors>({})

  const reset = () => {
    setTitle('')
    setDate('')
    setTime('')
    setErrors({})
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const next: Errors = {}
    const cleanTitle = title.trim()
    if (!cleanTitle) next.title = 'Give it a name, like "Opening night".'
    else if (cleanTitle.length > 60) next.title = 'Keep it under 60 characters.'
    if (!date) next.date = 'Pick the day it arrives.'
    else if (releaseTime(date, time || undefined) <= Date.now())
      next.date = 'That moment has already passed. Pick a future date.'
    setErrors(next)
    if (Object.keys(next).length) return

    add({ title: cleanTitle, date, time: time || undefined })
    toast.success(`${cleanTitle} is on the board`, {
      description: 'It is saved in this browser. Star it to keep it pinned.',
    })
    reset()
    setOpen(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) reset()
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="font-flap text-xs tracking-[0.15em] uppercase"
        >
          <Plus /> Add your own
        </Button>
      </DialogTrigger>
      <DialogContent className="border-border bg-card">
        <form onSubmit={submit} noValidate className="space-y-5">
          <DialogHeader>
            <DialogTitle className="font-display text-3xl font-black tracking-wide uppercase">
              Add a countdown
            </DialogTitle>
            <DialogDescription>
              Something we're missing, or a premiere night with friends? It's
              saved in this browser, and you can share a link to it.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="cd-title">What are you waiting for?</Label>
            <Input
              id="cd-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Doomsday watch party"
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? 'cd-title-err' : undefined}
              autoFocus
            />
            {errors.title && (
              <p id="cd-title-err" className="text-sm text-destructive">
                {errors.title}
              </p>
            )}
          </div>

          <div className="grid grid-cols-[1fr_8rem] gap-3">
            <div className="space-y-2">
              <Label htmlFor="cd-date">Date</Label>
              <Input
                id="cd-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                aria-invalid={!!errors.date}
                aria-describedby={errors.date ? 'cd-date-err' : undefined}
                className="font-flap [color-scheme:dark]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cd-time">
                Time <span className="text-muted-foreground">(optional)</span>
              </Label>
              <Input
                id="cd-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="font-flap [color-scheme:dark]"
              />
            </div>
            {errors.date && (
              <p
                id="cd-date-err"
                className="col-span-2 text-sm text-destructive"
              >
                {errors.date}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="submit"
              className="font-flap tracking-[0.12em] uppercase"
            >
              Put it on the board
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
