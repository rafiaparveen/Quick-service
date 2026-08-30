import type {
  AppUser,
  Booking,
  BookingInput,
  BookingStatus,
  Category,
  Provider,
  Review,
  Role,
} from './types'
import { SEED_PROVIDERS } from './seed'
import {
  assertCanReview,
  assertRating,
  assertTransition,
  generateBookingId,
  validateBooking,
} from './rules'
import { auth, db, isFirebaseConfigured } from './firebase'

export interface SignUpInput {
  name: string
  email: string
  password: string
  role: Role
  category?: Category // providers only
  location?: string // providers only
  pricePerHour?: number // providers only
  experienceYears?: number // providers only
  /** Link this account to an existing provider profile (used by the demo provider → seed p1). */
  providerId?: string
}

export interface DataStore {
  readonly mode: 'firebase' | 'local'
  onAuth(cb: (user: AppUser | null) => void): () => void
  signUp(input: SignUpInput): Promise<AppUser>
  signIn(email: string, password: string): Promise<AppUser>
  signOut(): Promise<void>

  getProviders(): Promise<Provider[]>
  getProvider(id: string): Promise<Provider | undefined>

  createBooking(user: AppUser, input: BookingInput): Promise<Booking>
  subscribeBookings(filter: { customerId?: string; providerId?: string }, cb: (b: Booking[]) => void): () => void
  updateBookingStatus(user: AppUser, bookingId: string, next: BookingStatus): Promise<void>

  addReview(user: AppUser, bookingId: string, rating: number, comment: string): Promise<void>
  getReviewsForProvider(providerId: string): Promise<Review[]>
}

/* ---------------------------------------------------------------------------------------------- */
/* Local (demo) implementation — localStorage. Used automatically when no Firebase env is present. */
/* ---------------------------------------------------------------------------------------------- */

const LS = {
  users: 'qs_users',
  session: 'qs_session',
  providers: 'qs_providers',
  bookings: 'qs_bookings',
  reviews: 'qs_reviews',
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
function write(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value))
  window.dispatchEvent(new CustomEvent('qs:change', { detail: key }))
}

type LocalUser = AppUser & { password: string }

function buildProviderProfile(id: string, input: SignUpInput): Provider {
  return {
    id,
    name: input.name,
    category: input.category ?? 'Electrician',
    location: input.location ?? 'Karachi',
    experienceYears: input.experienceYears ?? 1,
    pricePerHour: input.pricePerHour ?? 1000,
    rating: 0,
    reviewCount: 0,
    bio: `${input.name} is a ${input.category ?? 'service'} professional serving ${input.location ?? 'your area'}.`,
    photo: `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(input.name)}`,
    available: true,
  }
}

class LocalStore implements DataStore {
  readonly mode = 'local' as const

  constructor() {
    if (!localStorage.getItem(LS.providers)) write(LS.providers, SEED_PROVIDERS)
  }

  private users(): LocalUser[] {
    return read<LocalUser[]>(LS.users, [])
  }
  private strip(u: LocalUser): AppUser {
    const { password: _p, ...rest } = u
    void _p
    return rest
  }

  onAuth(cb: (user: AppUser | null) => void) {
    const emit = () => cb(read<AppUser | null>(LS.session, null))
    emit()
    const handler = (e: Event) => {
      if ((e as CustomEvent).detail === LS.session) emit()
    }
    window.addEventListener('qs:change', handler)
    return () => window.removeEventListener('qs:change', handler)
  }

  async signUp(input: SignUpInput): Promise<AppUser> {
    const users = this.users()
    if (users.some((u) => u.email.toLowerCase() === input.email.toLowerCase()))
      throw new Error('An account with this email already exists.')
    const uid = 'u_' + Math.random().toString(36).slice(2, 10)
    const user: LocalUser = {
      uid,
      name: input.name,
      email: input.email,
      role: input.role,
      password: input.password,
    }
    if (input.role === 'provider') {
      const existing = input.providerId && (await this.getProvider(input.providerId))
      if (existing) {
        user.providerId = existing.id
      } else {
        const providerId = 'p_' + uid
        user.providerId = providerId
        write(LS.providers, [...read<Provider[]>(LS.providers, []), buildProviderProfile(providerId, input)])
      }
    }
    write(LS.users, [...users, user])
    write(LS.session, this.strip(user))
    return this.strip(user)
  }

  async signIn(email: string, password: string): Promise<AppUser> {
    const u = this.users().find((x) => x.email.toLowerCase() === email.toLowerCase() && x.password === password)
    if (!u) throw new Error('Invalid email or password.')
    write(LS.session, this.strip(u))
    return this.strip(u)
  }

  async signOut() {
    write(LS.session, null)
  }

  async getProviders() {
    return read<Provider[]>(LS.providers, SEED_PROVIDERS)
  }
  async getProvider(id: string) {
    return (await this.getProviders()).find((p) => p.id === id)
  }

  async createBooking(user: AppUser, input: BookingInput): Promise<Booking> {
    if (user.role !== 'customer') throw new Error('Only customers can create bookings.')
    const errors = validateBooking(input)
    if (Object.keys(errors).length) throw new Error(Object.values(errors)[0])
    const provider = await this.getProvider(input.providerId)
    if (!provider) throw new Error('Provider not found.')
    const now = Date.now()
    const booking: Booking = {
      id: generateBookingId(),
      customerId: user.uid,
      customerName: user.name,
      providerId: provider.id,
      providerName: provider.name,
      service: input.service,
      date: input.date,
      time: input.time,
      location: input.location.trim(),
      description: input.description.trim(),
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
      reviewed: false,
    }
    write(LS.bookings, [booking, ...read<Booking[]>(LS.bookings, [])])
    return booking
  }

  subscribeBookings(filter: { customerId?: string; providerId?: string }, cb: (b: Booking[]) => void) {
    const emit = () => {
      let list = read<Booking[]>(LS.bookings, [])
      if (filter.customerId) list = list.filter((b) => b.customerId === filter.customerId)
      if (filter.providerId) list = list.filter((b) => b.providerId === filter.providerId)
      cb(list.sort((a, b) => b.createdAt - a.createdAt))
    }
    emit()
    const handler = (e: Event) => {
      if ((e as CustomEvent).detail === LS.bookings) emit()
    }
    window.addEventListener('qs:change', handler)
    window.addEventListener('storage', emit) // cross-tab sync
    return () => {
      window.removeEventListener('qs:change', handler)
      window.removeEventListener('storage', emit)
    }
  }

  async updateBookingStatus(user: AppUser, bookingId: string, next: BookingStatus) {
    const list = read<Booking[]>(LS.bookings, [])
    const b = list.find((x) => x.id === bookingId)
    if (!b) throw new Error('Booking not found.')
    if (b.providerId !== user.providerId) throw new Error('You can only manage your own bookings.')
    assertTransition(b, next, user.role)
    b.status = next
    b.updatedAt = Date.now()
    write(LS.bookings, list)
  }

  async addReview(user: AppUser, bookingId: string, rating: number, comment: string) {
    const list = read<Booking[]>(LS.bookings, [])
    const b = list.find((x) => x.id === bookingId)
    if (!b) throw new Error('Booking not found.')
    assertCanReview(b, user.uid)
    assertRating(rating)
    const review: Review = {
      id: 'r_' + Math.random().toString(36).slice(2, 10),
      bookingId,
      providerId: b.providerId,
      customerId: user.uid,
      customerName: user.name,
      rating,
      comment: comment.trim(),
      createdAt: Date.now(),
    }
    b.reviewed = true
    b.updatedAt = Date.now()
    write(LS.reviews, [review, ...read<Review[]>(LS.reviews, [])])
    write(LS.bookings, list)
    // update provider aggregate rating
    const providers = read<Provider[]>(LS.providers, [])
    const p = providers.find((x) => x.id === b.providerId)
    if (p) {
      const total = p.rating * p.reviewCount + rating
      p.reviewCount += 1
      p.rating = Math.round((total / p.reviewCount) * 10) / 10
      write(LS.providers, providers)
    }
  }

  async getReviewsForProvider(providerId: string) {
    return read<Review[]>(LS.reviews, [])
      .filter((r) => r.providerId === providerId)
      .sort((a, b) => b.createdAt - a.createdAt)
  }
}

/* ---------------------------------------------------------------------------------------------- */
/* Firebase implementation — Firebase Auth + Firestore.                                            */
/* ---------------------------------------------------------------------------------------------- */

class FirebaseStore implements DataStore {
  readonly mode = 'firebase' as const
  private seeded = false

  private async ensureSeed() {
    if (this.seeded) return
    const { collection, getDocs, doc, setDoc } = await import('firebase/firestore')
    const snap = await getDocs(collection(db!, 'providers'))
    if (snap.empty) {
      await Promise.all(SEED_PROVIDERS.map((p) => setDoc(doc(db!, 'providers', p.id), p)))
    }
    this.seeded = true
  }

  onAuth(cb: (user: AppUser | null) => void) {
    let unsubAuth: (() => void) | undefined
    import('firebase/auth').then(({ onAuthStateChanged }) => {
      unsubAuth = onAuthStateChanged(auth!, async (fbUser) => {
        if (!fbUser) return cb(null)
        const { doc, getDoc } = await import('firebase/firestore')
        const snap = await getDoc(doc(db!, 'users', fbUser.uid))
        cb(snap.exists() ? (snap.data() as AppUser) : null)
      })
    })
    return () => unsubAuth?.()
  }

  async signUp(input: SignUpInput): Promise<AppUser> {
    const { createUserWithEmailAndPassword, updateProfile } = await import('firebase/auth')
    const { doc, setDoc } = await import('firebase/firestore')
    const cred = await createUserWithEmailAndPassword(auth!, input.email, input.password)
    await updateProfile(cred.user, { displayName: input.name })
    const user: AppUser = { uid: cred.user.uid, name: input.name, email: input.email, role: input.role }
    if (input.role === 'provider') {
      const existing = input.providerId && (await this.getProvider(input.providerId))
      if (existing) {
        user.providerId = existing.id
      } else {
        const providerId = 'p_' + cred.user.uid
        user.providerId = providerId
        await setDoc(doc(db!, 'providers', providerId), buildProviderProfile(providerId, input))
      }
    }
    await setDoc(doc(db!, 'users', user.uid), user)
    return user
  }

  async signIn(email: string, password: string): Promise<AppUser> {
    const { signInWithEmailAndPassword } = await import('firebase/auth')
    const { doc, getDoc } = await import('firebase/firestore')
    const cred = await signInWithEmailAndPassword(auth!, email, password)
    const snap = await getDoc(doc(db!, 'users', cred.user.uid))
    if (!snap.exists()) throw new Error('User profile missing. Please sign up again.')
    return snap.data() as AppUser
  }

  async signOut() {
    const { signOut } = await import('firebase/auth')
    await signOut(auth!)
  }

  async getProviders(): Promise<Provider[]> {
    await this.ensureSeed()
    const { collection, getDocs } = await import('firebase/firestore')
    const snap = await getDocs(collection(db!, 'providers'))
    return snap.docs.map((d) => d.data() as Provider)
  }

  async getProvider(id: string) {
    await this.ensureSeed()
    const { doc, getDoc } = await import('firebase/firestore')
    const snap = await getDoc(doc(db!, 'providers', id))
    return snap.exists() ? (snap.data() as Provider) : undefined
  }

  async createBooking(user: AppUser, input: BookingInput): Promise<Booking> {
    if (user.role !== 'customer') throw new Error('Only customers can create bookings.')
    const errors = validateBooking(input)
    if (Object.keys(errors).length) throw new Error(Object.values(errors)[0])
    const provider = await this.getProvider(input.providerId)
    if (!provider) throw new Error('Provider not found.')
    const { doc, setDoc } = await import('firebase/firestore')
    const now = Date.now()
    const booking: Booking = {
      id: generateBookingId(),
      customerId: user.uid,
      customerName: user.name,
      providerId: provider.id,
      providerName: provider.name,
      service: input.service,
      date: input.date,
      time: input.time,
      location: input.location.trim(),
      description: input.description.trim(),
      status: 'Pending',
      createdAt: now,
      updatedAt: now,
      reviewed: false,
    }
    await setDoc(doc(db!, 'bookings', booking.id), booking)
    return booking
  }

  subscribeBookings(filter: { customerId?: string; providerId?: string }, cb: (b: Booking[]) => void) {
    let unsub: (() => void) | undefined
    import('firebase/firestore').then(({ collection, query, where, onSnapshot }) => {
      const field = filter.customerId ? 'customerId' : 'providerId'
      const value = filter.customerId ?? filter.providerId ?? ''
      const q = query(collection(db!, 'bookings'), where(field, '==', value))
      unsub = onSnapshot(q, (snap) => {
        cb(snap.docs.map((d) => d.data() as Booking).sort((a, b) => b.createdAt - a.createdAt))
      })
    })
    return () => unsub?.()
  }

  async updateBookingStatus(user: AppUser, bookingId: string, next: BookingStatus) {
    const { doc, runTransaction } = await import('firebase/firestore')
    await runTransaction(db!, async (tx) => {
      const ref = doc(db!, 'bookings', bookingId)
      const snap = await tx.get(ref)
      if (!snap.exists()) throw new Error('Booking not found.')
      const b = snap.data() as Booking
      if (b.providerId !== user.providerId) throw new Error('You can only manage your own bookings.')
      assertTransition(b, next, user.role)
      tx.update(ref, { status: next, updatedAt: Date.now() })
    })
  }

  async addReview(user: AppUser, bookingId: string, rating: number, comment: string) {
    const { doc, runTransaction, collection } = await import('firebase/firestore')
    await runTransaction(db!, async (tx) => {
      const bRef = doc(db!, 'bookings', bookingId)
      const snap = await tx.get(bRef)
      if (!snap.exists()) throw new Error('Booking not found.')
      const b = snap.data() as Booking
      assertCanReview(b, user.uid)
      assertRating(rating)
      const pRef = doc(db!, 'providers', b.providerId)
      const pSnap = await tx.get(pRef)
      const rRef = doc(collection(db!, 'reviews'))
      const review: Review = {
        id: rRef.id,
        bookingId,
        providerId: b.providerId,
        customerId: user.uid,
        customerName: user.name,
        rating,
        comment: comment.trim(),
        createdAt: Date.now(),
      }
      tx.set(rRef, review)
      tx.update(bRef, { reviewed: true, updatedAt: Date.now() })
      if (pSnap.exists()) {
        const p = pSnap.data() as Provider
        const total = p.rating * p.reviewCount + rating
        const reviewCount = p.reviewCount + 1
        tx.update(pRef, { reviewCount, rating: Math.round((total / reviewCount) * 10) / 10 })
      }
    })
  }

  async getReviewsForProvider(providerId: string) {
    const { collection, getDocs, query, where } = await import('firebase/firestore')
    const snap = await getDocs(query(collection(db!, 'reviews'), where('providerId', '==', providerId)))
    return snap.docs.map((d) => d.data() as Review).sort((a, b) => b.createdAt - a.createdAt)
  }
}

export const store: DataStore = isFirebaseConfigured ? new FirebaseStore() : new LocalStore()
