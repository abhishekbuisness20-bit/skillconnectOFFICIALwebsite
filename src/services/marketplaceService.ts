import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import {
  CATEGORY_THUMBNAIL_MAP,
  MARKETPLACE_SERVICES,
  SERVICE_CATEGORIES,
  type MarketplaceCategoryId,
  type MarketplaceService,
} from '../data/marketplaceData';

const GUEST_FAVORITES_KEY = 'skillconnect-favorite-services-v1';

export interface PublishServiceInput {
  title: string;
  categoryId: MarketplaceCategoryId;
  shortDescription: string;
  fullDescription: string;
  startingPriceInr: number;
  deliveryDays: number;
  city: string;
  state: string;
  sellerDisplayName: string;
  sellerUsername: string;
  tags: string[];
  deliverables: string[];
}

function generateServiceId(): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 9);
  return `svc_${ts}_${rand}`;
}

export function getGuestFavoriteIds(): string[] {
  try {
    const raw = window.localStorage.getItem(GUEST_FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveGuestFavoriteIds(ids: string[]): void {
  try {
    window.localStorage.setItem(GUEST_FAVORITES_KEY, JSON.stringify(ids.slice(0, 100)));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Fetches published user-created services from Firestore (`marketplace_services`)
 * with a bounded query (`limit(40)`) and merges them seamlessly with the verified
 * SkillConnect marketplace catalog.
 */
export async function fetchMarketplaceServices(): Promise<MarketplaceService[]> {
  try {
    const q = query(
      collection(db, 'marketplace_services'),
      where('status', '==', 'published'),
      limit(40)
    );
    const snap = await getDocs(q);
    const firestoreListings: MarketplaceService[] = [];

    snap.forEach((docSnap) => {
      const d = docSnap.data() as Record<string, any>;
      const categoryId = (d.categoryId as MarketplaceCategoryId) || 'other-creative';
      const matchedCategory =
        SERVICE_CATEGORIES.find((c) => c.id === categoryId) || SERVICE_CATEGORIES[0];
      const basePrice = Math.max(199, Number(d.startingPriceInr) || 999);
      const delivery = Math.max(1, Number(d.deliveryDays) || 3);
      const sellerName = String(d.sellerDisplayName || 'SkillConnect Seller');
      const initials = sellerName
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 2) || 'SC';

      firestoreListings.push({
        id: docSnap.id,
        title: String(d.title || 'Verified SkillConnect Service'),
        categoryId: matchedCategory.id,
        categoryName: matchedCategory.name,
        thumbnail:
          typeof d.thumbnailUrl === 'string' && d.thumbnailUrl.startsWith('/')
            ? d.thumbnailUrl
            : CATEGORY_THUMBNAIL_MAP[matchedCategory.id],
        shortDescription: String(d.shortDescription || ''),
        fullDescription: String(d.fullDescription || d.shortDescription || ''),
        startingPriceInr: basePrice,
        deliveryDays: delivery,
        rating: Number(d.rating) || 5.0,
        reviewCount: Number(d.reviewCount) || 1,
        reviewCountLabel: Number(d.reviewCount) > 0 ? String(d.reviewCount) : 'New',
        isPopular: Boolean(d.isPopular),
        createdAtTimestamp: Number(d.createdAtTimestamp) || Date.now(),
        tags: Array.isArray(d.tags) ? d.tags.map(String).slice(0, 8) : [matchedCategory.shortName],
        deliverables:
          Array.isArray(d.deliverables) && d.deliverables.length > 0
            ? d.deliverables.map(String).slice(0, 6)
            : ['Verified project scope', 'Direct seller communication', 'Quality-checked delivery'],
        seller: {
          id: String(d.sellerUid || docSnap.id),
          username: String(d.sellerUsername || sellerName.replace(/\s+/g, '_')),
          displayName: sellerName,
          title: `${matchedCategory.shortName} Specialist`,
          avatarInitials: initials,
          avatarBg: 'bg-emerald-600',
          verified: Boolean(d.sellerVerified),
          city: String(d.city || 'India'),
          state: String(d.state || 'India'),
          memberSince: '2026',
          responseTime: 'Within 3 hours',
          completedProjects: Number(d.completedProjects) || 1,
          languages: ['English', 'Hindi'],
          bio: String(d.shortDescription || `Verified SkillConnect professional specializing in ${matchedCategory.name}.`),
          skills: Array.isArray(d.tags) ? d.tags.map(String).slice(0, 5) : [matchedCategory.shortName],
        },
        packages: [
          {
            name: 'Basic',
            priceInr: basePrice,
            deliveryDays: delivery,
            revisions: '2 Revisions',
            summary: 'Starter deliverable package tailored to your project brief.',
            deliverables:
              Array.isArray(d.deliverables) && d.deliverables.length > 0
                ? d.deliverables.map(String).slice(0, 3)
                : ['Core Deliverable', 'Direct Seller Support'],
          },
          {
            name: 'Standard',
            priceInr: Math.round(basePrice * 2),
            deliveryDays: delivery + 2,
            revisions: '4 Revisions',
            summary: 'Expanded scope with priority turnaround and source files.',
            deliverables: ['Complete Production Package', 'Editable Source Files', 'Priority Communication'],
          },
          {
            name: 'Premium',
            priceInr: Math.round(basePrice * 3.5),
            deliveryDays: delivery + 5,
            revisions: 'Unlimited Revisions',
            summary: 'End-to-end commercial delivery with post-handover assistance.',
            deliverables: ['Full Commercial Suite', 'Dedicated Strategy Sync', '14-Day Support Window'],
          },
        ],
        source: 'firestore',
      });
    });

    firestoreListings.sort((a, b) => b.createdAtTimestamp - a.createdAtTimestamp);
    const seen = new Set(firestoreListings.map((s) => s.id));
    return [
      ...firestoreListings,
      ...MARKETPLACE_SERVICES.filter((s) => !seen.has(s.id)),
    ];
  } catch {
    // Graceful fallback if Firestore index or network is unavailable
    return MARKETPLACE_SERVICES;
  }
}

/**
 * Publishes a real service listing to Cloud Firestore (`marketplace_services`)
 * for an authenticated SkillConnect user.
 */
export async function publishMarketplaceService(
  input: PublishServiceInput
): Promise<{ id: string }> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in to your SkillConnect account before publishing a service.');
  }

  const matchedCategory = SERVICE_CATEGORIES.find((c) => c.id === input.categoryId);
  if (!matchedCategory) {
    throw new Error('Please choose a valid SkillConnect service category.');
  }

  const serviceId = generateServiceId();
  const nowMs = Date.now();
  const payload = {
    sellerUid: user.uid,
    sellerDisplayName: input.sellerDisplayName.trim().slice(0, 80),
    sellerUsername: input.sellerUsername
      .trim()
      .replace(/[^a-zA-Z0-9_.-]/g, '_')
      .slice(0, 40),
    sellerVerified: Boolean(user.emailVerified),
    title: input.title.trim().slice(0, 120),
    categoryId: matchedCategory.id,
    categoryName: matchedCategory.name,
    shortDescription: input.shortDescription.trim().slice(0, 260),
    fullDescription: input.fullDescription.trim().slice(0, 1800),
    startingPriceInr: Math.min(500000, Math.max(199, Math.round(input.startingPriceInr))),
    deliveryDays: Math.min(90, Math.max(1, Math.round(input.deliveryDays))),
    city: input.city.trim().slice(0, 60),
    state: input.state.trim().slice(0, 60),
    tags: input.tags.map((t) => t.trim().slice(0, 32)).filter(Boolean).slice(0, 6),
    deliverables: input.deliverables
      .map((d) => d.trim().slice(0, 120))
      .filter(Boolean)
      .slice(0, 6),
    rating: 5.0,
    reviewCount: 0,
    isPopular: false,
    status: 'published',
    createdAtTimestamp: nowMs,
    createdAt: serverTimestamp(),
  };

  await setDoc(doc(db, 'marketplace_services', serviceId), payload);
  return { id: serviceId };
}

/**
 * Fetches authenticated user's saved favorite service IDs from Firestore,
 * falling back cleanly to localStorage if guest or offline.
 */
export async function fetchUserFavorites(uid?: string | null): Promise<string[]> {
  if (!uid) {
    return getGuestFavoriteIds();
  }
  try {
    const snap = await getDocs(query(collection(db, 'users', uid, 'favorites'), limit(100)));
    const ids: string[] = [];
    snap.forEach((d) => ids.push(d.id));
    const merged = Array.from(new Set([...ids, ...getGuestFavoriteIds()]));
    saveGuestFavoriteIds(merged);
    return merged;
  } catch {
    return getGuestFavoriteIds();
  }
}

/**
 * Toggles a service favorite in both localStorage and (when signed in) Firestore.
 */
export async function toggleServiceFavorite(
  serviceId: string,
  currentlyFavorited: boolean,
  uid?: string | null
): Promise<boolean> {
  const nextState = !currentlyFavorited;
  const currentLocal = getGuestFavoriteIds();
  const nextLocal = nextState
    ? Array.from(new Set([serviceId, ...currentLocal]))
    : currentLocal.filter((id) => id !== serviceId);
  saveGuestFavoriteIds(nextLocal);

  if (uid) {
    try {
      const favRef = doc(db, 'users', uid, 'favorites', serviceId);
      if (nextState) {
        await setDoc(favRef, {
          serviceId,
          userId: uid,
          savedAt: serverTimestamp(),
        });
      } else {
        await deleteDoc(favRef);
      }
    } catch {
      // Local state still updates smoothly
    }
  }

  return nextState;
}
