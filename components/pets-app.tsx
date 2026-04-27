"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight, BadgeCheck, Bell, CalendarDays, ChevronRight, Dog, Gavel, Heart, LayoutGrid, Loader2, MessageSquare, PawPrint, Search, ShieldCheck, Sparkles, Star, Upload, Users } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"

type AuthStatus = { authenticated: boolean; user: { id: string; name: string; email: string; role: string } | null }
type Me = { id: string; name: string; email: string; role: string; city?: string | null }
type Listing = {
  id: string
  title: string
  species: string
  breed: string
  ageMonths: number
  location: string
  price: number | null
  askingType: "adopt" | "bid" | "sell"
  photos: string[]
  verified: boolean
  bookmarked?: boolean
}
type Conversation = { id: string; with: string; lastMessage: string; unread: number }

type ApiErrorShape = { error?: string; message?: string; details?: string | string[] }

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    credentials: "include",
  })
  if (!res.ok) {
    let body: ApiErrorShape | null = null
    try {
      body = await res.json()
    } catch {}
    throw new Error(body?.error || body?.message || `Request failed (${res.status})`)
  }
  return res.json() as Promise<T>
}

function money(value: number | null) {
  if (value == null) return "Open offer"
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value)
}

function useJson<T>(path: string | null) {
  const [data, setData] = React.useState<T | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(Boolean(path))
  const refresh = React.useCallback(async () => {
    if (!path) return
    setLoading(true)
    setError(null)
    try {
      setData(await api<T>(path))
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unexpected error")
    } finally {
      setLoading(false)
    }
  }, [path])
  React.useEffect(() => { void refresh() }, [refresh])
  return { data, error, loading, refresh, setData }
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{children}</div>
}

export default function PetsApp() {
  const router = useRouter()
  const auth = useJson<AuthStatus>("/api/auth/status")
  const me = useJson<Me>(auth.data?.authenticated ? "/api/me" : null)
  const listings = useJson<Listing[]>("/api/listings?scope=feed")
  const conversations = useJson<Conversation[]>(auth.data?.authenticated ? "/api/messages/threads" : null)
  const [query, setQuery] = React.useState("")
  const [busy, setBusy] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [success, setSuccess] = React.useState<string | null>(null)

  const [form, setForm] = React.useState({ title: "", species: "dog", breed: "", city: "", ageMonths: "", askingType: "adopt", price: "", description: "" })

  const filtered = (listings.data || []).filter((item) => `${item.title} ${item.species} ${item.breed} ${item.location}`.toLowerCase().includes(query.toLowerCase()))

  async function createListing() {
    setBusy("create")
    setError(null)
    setSuccess(null)
    try {
      await api("/api/listings", {
        method: "POST",
        body: JSON.stringify({
          title: form.title.trim(),
          species: form.species,
          breed: form.breed.trim() || null,
          city: form.city.trim() || null,
          ageMonths: form.ageMonths ? Number(form.ageMonths) : null,
          askingType: form.askingType,
          price: form.price ? Number(form.price) : null,
          description: form.description.trim() || null,
        }),
      })
      setSuccess("Listing posted.")
      await listings.refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create listing")
    } finally {
      setBusy(null)
    }
  }

  async function action(path: string, method: "POST" | "PATCH" = "POST") {
    setBusy(path)
    setError(null)
    setSuccess(null)
    try {
      await api(path, { method })
      setSuccess("Done successfully.")
      await listings.refresh()
      await conversations.refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed")
    } finally {
      setBusy(null)
    }
  }

  const signedIn = auth.data?.authenticated
  const heroStats = [
    ["Verified shelters", "1,240"],
    ["Successful adoptions", "18k+"],
    ["Avg response time", "9 min"],
  ]

  return (
    <main className="min-h-screen bg-gradient-to-b from-background via-background to-muted/30">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/app" className="flex items-center gap-3 font-semibold">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground"><PawPrint className="size-5" /></span>
            <span>PetLoop</span>
          </Link>
          <div className="flex items-center gap-2">
            <Button variant="ghost" asChild><Link href="/">Landing</Link></Button>
            {signedIn ? <Button asChild><Link href="#market">Open market</Link></Button> : <><Button variant="outline" asChild><Link href="/auth/sign-in">Sign in</Link></Button><Button asChild><Link href="/auth/sign-up">Sign up</Link></Button></>}
          </div>
        </div>
      </header>

      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-14 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm text-muted-foreground"><Sparkles className="size-4 text-primary" /> Adopt, bid, foster, and rehome pets in one trusted marketplace.</div>
          <div className="space-y-5">
            <h1 className="max-w-3xl text-5xl font-semibold tracking-tight md:text-6xl">The OLX for pets — built for adoption first, bidding second.</h1>
            <p className="max-w-2xl text-lg text-muted-foreground">Search nearby pets, see verified listings, place bids on rare breeds, or publish a rescue listing in under a minute.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" asChild><Link href="#market">Go to app <ArrowRight className="size-4" /></Link></Button>
            <Button size="lg" variant="outline" asChild><Link href="/auth/sign-up">Create account</Link></Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {heroStats.map(([label, value]) => <Card key={label}><CardContent className="p-5"><div className="text-3xl font-semibold">{value}</div><div className="text-sm text-muted-foreground">{label}</div></CardContent></Card>)}
          </div>
        </div>
        <Card className="h-fit border-primary/20 bg-card/90 shadow-lg">
          <CardHeader>
            <CardTitle>What buyers can do</CardTitle>
            <CardDescription>Discovery, trust, and real-time activity.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            {[
              [<Search key="s" className="size-4 text-primary" />, "Search by city, breed, age, price, and rescue status."],
              [<ShieldCheck key="sh" className="size-4 text-primary" />, "Verify breeders and shelters before contacting."],
              [<Gavel key="g" className="size-4 text-primary" />, "Place bids on auction-style listings."],
              [<MessageSquare key="m" className="size-4 text-primary" />, "Chat with sellers and shelters in-thread."],
            ].map(([icon, text]) => <div key={String(text)} className="flex items-start gap-3 rounded-lg border border-border p-3">{icon}<span className="text-muted-foreground">{text}</span></div>)}
          </CardContent>
        </Card>
      </section>

      <section id="market" className="mx-auto max-w-7xl px-6 pb-16">
        <Tabs defaultValue="feed" className="gap-6">
          <TabsList className="w-full justify-start overflow-x-auto">
            <TabsTrigger value="feed">Marketplace</TabsTrigger>
            <TabsTrigger value="sell">Post listing</TabsTrigger>
            <TabsTrigger value="messages">Messages</TabsTrigger>
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          </TabsList>

          <TabsContent value="feed" className="space-y-6">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <SectionLabel>Live feed</SectionLabel>
                <h2 className="text-2xl font-semibold">Pets available now</h2>
              </div>
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search pets, cities, breeds" className="md:max-w-sm" />
            </div>
            {auth.error || listings.error ? <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{auth.error || listings.error}</div> : null}
            {auth.loading || listings.loading ? <div className="flex items-center gap-2 text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Loading feed…</div> : null}
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((item) => <Card key={item.id} className="overflow-hidden"><div className="aspect-[4/3] bg-muted" /><CardHeader><div className="flex items-center justify-between gap-2"><CardTitle>{item.title}</CardTitle><Badge variant={item.askingType === "adopt" ? "secondary" : "outline"}>{item.askingType}</Badge></div><CardDescription>{item.species} · {item.breed} · {item.location}</CardDescription></CardHeader><CardContent className="space-y-3 text-sm text-muted-foreground"><div className="flex flex-wrap items-center gap-2"><Badge variant="outline">{item.ageMonths} months</Badge><Badge variant={item.verified ? "default" : "outline"}>{item.verified ? "Verified" : "Unverified"}</Badge></div><div className="font-medium text-foreground">{money(item.price)}</div><p>Ready for a loving home, fostering, or auction-style interest from vetted users.</p></CardContent><CardFooter className="justify-between gap-2"><Button variant="outline" className="w-full" onClick={() => action(`/api/listings/${item.id}/bookmark`, "POST")} disabled={busy === `bookmark-${item.id}`}>Save</Button><Button className="w-full" onClick={() => action(`/api/listings/${item.id}/inquire`, "POST")} disabled={busy === `/api/listings/${item.id}/inquire`}>Inquire</Button></CardFooter></Card>)}
            </div>
          </TabsContent>

          <TabsContent value="sell" className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
            <Card>
              <CardHeader><CardTitle>Post a pet listing</CardTitle><CardDescription>Send nullable fields as null; empty inputs are normalized in the UI.</CardDescription></CardHeader>
              <CardContent className="space-y-4">
                {error ? <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</div> : null}
                {success ? <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 text-sm text-emerald-700">{success}</div> : null}
                <Input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="Listing title" />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input value={form.species} onChange={(e) => setForm((p) => ({ ...p, species: e.target.value }))} placeholder="Species" />
                  <Input value={form.breed} onChange={(e) => setForm((p) => ({ ...p, breed: e.target.value }))} placeholder="Breed (optional)" />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} placeholder="City (optional)" />
                  <Input value={form.ageMonths} onChange={(e) => setForm((p) => ({ ...p, ageMonths: e.target.value }))} placeholder="Age in months (optional)" inputMode="numeric" />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input value={form.askingType} onChange={(e) => setForm((p) => ({ ...p, askingType: e.target.value }))} placeholder="adopt | bid | sell" />
                  <Input value={form.price} onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))} placeholder="Price (optional)" inputMode="numeric" />
                </div>
                <Textarea value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} placeholder="Describe temperament, health, vaccination status, and adoption terms." />
              </CardContent>
              <CardFooter><Button className="w-full" onClick={createListing} disabled={busy === "create"}>{busy === "create" ? <><Loader2 className="size-4 animate-spin" /> Posting…</> : "Post listing"}</Button></CardFooter>
            </Card>
            <Card>
              <CardHeader><CardTitle>Product checklist</CardTitle><CardDescription>Frontend already wired to the route inventory below.</CardDescription></CardHeader>
              <CardContent className="space-y-3 text-sm">
                {[
                  ["GET /api/auth/status", "show auth-aware shell"],
                  ["GET /api/me", "load profile & defaults"],
                  ["GET /api/listings?scope=feed", "market feed"],
                  ["POST /api/listings", "create listing"],
                  ["POST /api/listings/:id/inquire", "start conversation"],
                  ["POST /api/listings/:id/bookmark", "save item"],
                  ["GET /api/messages/threads", "inbox"],
                ].map(([route, purpose]) => <div key={route} className="flex items-center justify-between gap-4 rounded-lg border border-border p-3"><div><div className="font-medium">{route}</div><div className="text-muted-foreground">{purpose}</div></div><ChevronRight className="size-4 text-muted-foreground" /></div>)}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="messages" className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <Card><CardHeader><CardTitle>Inbox</CardTitle><CardDescription>Contact shelters, adopters, and bidders.</CardDescription></CardHeader><CardContent className="space-y-3">{conversations.error ? <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{conversations.error}</div> : null}{(conversations.data || []).map((thread) => <div key={thread.id} className="rounded-lg border border-border p-3"><div className="flex items-center justify-between"><div className="font-medium">{thread.with}</div><Badge variant="outline">{thread.unread} unread</Badge></div><div className="text-sm text-muted-foreground">{thread.lastMessage}</div></div>)}</CardContent></Card>
            <Card><CardHeader><CardTitle>How chat works</CardTitle><CardDescription>The backend should return threads + messages for the active listing.</CardDescription></CardHeader><CardContent className="space-y-3 text-sm text-muted-foreground"><div className="rounded-lg border border-border p-3">Bid alerts, adoption updates, and safety reminders appear here.</div><div className="rounded-lg border border-border p-3">Visible error states are shown whenever an API returns non-2xx.</div></CardContent></Card>
          </TabsContent>

          <TabsContent value="dashboard" className="grid gap-6 lg:grid-cols-3">
            {[{ title: "Identity", icon: Users, text: signedIn ? `Signed in as ${me.data?.name || auth.data?.user?.name || "user"}` : "Public visitor mode" }, { title: "Trust", icon: BadgeCheck, text: "KYC, vaccination proofs, and moderation tools next." }, { title: "Workflow", icon: CalendarDays, text: "Adoption requests, bid milestones, and meeting bookings." }].map((item) => <Card key={item.title}><CardHeader><div className="flex items-center gap-2"><item.icon className="size-4 text-primary" /><CardTitle>{item.title}</CardTitle></div></CardHeader><CardContent className="text-sm text-muted-foreground">{item.text}</CardContent></Card>)}
          </TabsContent>
        </Tabs>
      </section>
      <section className="mx-auto max-w-7xl px-6 pb-20 text-sm text-muted-foreground"><div className="flex flex-wrap items-center gap-3"><Heart className="size-4 text-primary" /> Built to help pets find safer homes. <Bell className="size-4 text-primary" /> Notifications, bids, and adoption requests are part of the MVP.</div></section>
    </main>
  )
}
