import type {Note, Property, PrivacyLevel} from '../types/index.js';

interface DemoNoteInput {
    id: string;
    title: string;
    content: string;
    tags: string[];
    properties: Property[];
    privacy?: PrivacyLevel;
    offsetHours: number;
    geo?: {lat: number; lng: number};
    pinned?: boolean;
    // Relative date offsets (days from now) for date-like properties
    startOffsetDays?: number;
    deadlineOffsetDays?: number;
}

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

const property = (key: string, values: string[], operator = 'is', role?: 'constraint' | 'fact' | 'marker', unit?: string): Property => ({key, operator, values, role, unit});

const formatDate = (date: Date): string => date.toISOString().split('T')[0]!;
const formatDateTime = (date: Date): string => date.toISOString().slice(0, 16);

const buildNote = (
    input: DemoNoteInput,
    now: number
): Note => {
    const updatedAt = new Date(now - input.offsetHours * HOUR).toISOString();
    const properties = [...input.properties];

    // Add relative dates if specified
    if (input.startOffsetDays !== undefined) {
        const startDate = new Date(now + input.startOffsetDays * DAY);
        properties.push(property('start', [formatDateTime(startDate)], 'is', 'constraint'));
    }
    if (input.deadlineOffsetDays !== undefined) {
        const deadlineDate = new Date(now + input.deadlineOffsetDays * DAY);
        properties.push(property('deadline', [formatDate(deadlineDate)], 'is', 'constraint'));
    }

    if (input.geo) {
        properties.push(property('location', [`${input.geo.lat.toFixed(5)},${input.geo.lng.toFixed(5)}`]));
    }
    return {
        id: input.id,
        title: input.title,
        content: input.content,
        tags: input.tags,
        properties,
        createdAt: updatedAt,
        updatedAt,
        source: {type: 'import', identifier: 'sample-workspace', timestamp: now},
        privacy: input.privacy ?? 'private',
        priority: input.pinned ? 1 : 0.8,
        pinned: input.pinned,
    };
};

const BERLIN = {lat: 52.52, lng: 13.405};

const DEMO_NOTES: DemoNoteInput[] = [
    {
        id: 'demo-request-react',
        title: 'Looking for a React developer',
        content: '<p>We are building a small community tool and need help with the interface. Two weeks of work, flexible hours.</p>',
        tags: ['request', 'work'],
        properties: [
            property('intent', ['request'], 'is', 'marker'),
            property('skill', ['React'], 'is', 'constraint'),
            property('rate', ['900', '1200'], 'between', 'constraint', 'USD/project'),
            property('status', ['open'], 'is', 'marker'),
        ],
        privacy: 'public',
        offsetHours: 2,
        geo: BERLIN,
        pinned: true,
    },
    {
        id: 'demo-offer-react',
        title: 'React developer available',
        content: '<p>Frontend developer in Berlin. I can take on a focused two-week project and help shape the interface.</p>',
        tags: ['offer', 'work'],
        properties: [
            property('intent', ['offer'], 'is', 'marker'),
            property('skill', ['React'], 'is', 'constraint'),
            property('rate', ['900'], 'is', 'constraint', 'USD/project'),
            property('status', ['available'], 'is', 'marker'),
        ],
        privacy: 'public',
        offsetHours: 5,
        geo: BERLIN,
    },
    {
        id: 'demo-offer-garden',
        title: 'Garden help on Saturdays',
        content: '<p>Happy to help with small garden projects around the neighbourhood. Tools included.</p>',
        tags: ['offer', 'neighbourhood'],
        properties: [
            property('intent', ['offer'], 'is', 'marker'),
            property('skill', ['Gardening'], 'is', 'constraint'),
            property('rate', ['25'], 'is', 'constraint', 'USD/hour'),
            property('status', ['available'], 'is', 'marker'),
        ],
        offsetHours: 9,
        geo: {lat: 52.531, lng: 13.384},
    },
    {
        id: 'demo-event-meetup',
        title: 'Community meetup',
        content: '<p>Monthly meetup at the community hall. Bring something you are working on and meet your neighbours.</p>',
        tags: ['event', 'community'],
        properties: [
            property('type', ['event'], 'is', 'marker'),
            property('location', ['Community Hall, Berlin'], 'is', 'constraint'),
        ],
        privacy: 'public',
        offsetHours: 14,
        geo: {lat: 52.512, lng: 13.421},
        startOffsetDays: 10,
    },
    {
        id: 'demo-task-flyers',
        title: 'Print flyers for the meetup',
        content: '<p>Design is ready. Print 100 copies and bring them to the hall on Friday.</p>',
        tags: ['task'],
        properties: [
            property('status', ['todo'], 'is', 'marker'),
            property('type', ['task'], 'is', 'marker'),
        ],
        offsetHours: 20,
        deadlineOffsetDays: 9,
    },
    {
        id: 'demo-person-john',
        title: 'John — neighbourhood gardener',
        content: '<p>John looks after the shared garden and knows everyone on the street. Reach out for plant swaps.</p>',
        tags: ['person', 'community'],
        properties: [
            property('type', ['person'], 'is', 'marker'),
            property('skill', ['Gardening'], 'is', 'constraint'),
            property('status', ['available'], 'is', 'marker'),
        ],
        offsetHours: 26,
        geo: {lat: 52.525, lng: 13.393},
    },
    {
        id: 'demo-item-bike',
        title: 'City bike for sale',
        content: '<p>Three-speed city bike, recently serviced. Pick up in Kreuzberg.</p>',
        tags: ['marketplace'],
        properties: [
            property('type', ['item'], 'is', 'marker'),
            property('price', ['120'], 'is', 'constraint'),
            property('condition', ['good'], 'is', 'constraint'),
        ],
        privacy: 'public',
        offsetHours: 32,
        geo: {lat: 52.497, lng: 13.418},
    },
    {
        id: 'demo-request-tools',
        title: 'Borrow a ladder this weekend',
        content: '<p>Need a stepladder for an hour on Saturday to reach a high shelf. Can pick it up and return it the same day.</p>',
        tags: ['request', 'neighbourhood'],
        properties: [
            property('intent', ['request'], 'is', 'marker'),
            property('item', ['ladder'], 'is', 'constraint'),
            property('status', ['open'], 'is', 'marker'),
        ],
        offsetHours: 38,
        geo: {lat: 52.536, lng: 13.401},
    },
    {
        id: 'demo-journal-week',
        title: 'This week in the neighbourhood',
        content: '<p>Quiet week. Fixed the garden gate, met two new neighbours, and started planning the winter repair day.</p>',
        tags: ['journal'],
        properties: [property('type', ['journal'], 'is', 'marker')],
        offsetHours: 50,
    },
    {
        id: 'demo-note-repair-day',
        title: 'Winter repair day ideas',
        content: '<p>Collect tools, list small repairs, ask who can bring soup. Keep it simple and local.</p>',
        tags: ['idea', 'community'],
        properties: [property('type', ['idea'], 'is', 'marker'), property('status', ['open'], 'is', 'marker')],
        offsetHours: 60,
    },

    // Additional demo events to populate Timeline calendar across current month
    {
        id: 'demo-event-workshop',
        title: 'Community workshop: Home repair basics',
        content: '<p>Learn basic home repair skills. Tools provided. Saturday 10am-2pm at community hall.</p>',
        tags: ['event', 'community', 'workshop'],
        properties: [
            property('type', ['event'], 'is', 'marker'),
            property('location', ['Community Hall, Berlin'], 'is', 'constraint'),
        ],
        privacy: 'public',
        offsetHours: 72,
        geo: {lat: 52.512, lng: 13.421},
        startOffsetDays: 5,
    },
    {
        id: 'demo-event-potluck',
        title: 'Neighbourhood potluck dinner',
        content: '<p>Bring a dish to share. Sunday 6pm at the community garden. All welcome.</p>',
        tags: ['event', 'community', 'social'],
        properties: [
            property('type', ['event'], 'is', 'marker'),
            property('location', ['Community Garden, Berlin'], 'is', 'constraint'),
        ],
        privacy: 'public',
        offsetHours: 96,
        geo: {lat: 52.531, lng: 13.384},
        startOffsetDays: 7,
    },
    {
        id: 'demo-event-tool-share',
        title: 'Tool sharing meetup',
        content: '<p>Bring tools to share or borrow. Wednesday 7pm at the library community room.</p>',
        tags: ['event', 'community', 'sharing'],
        properties: [
            property('type', ['event'], 'is', 'marker'),
            property('location', ['Library Community Room, Berlin'], 'is', 'constraint'),
        ],
        privacy: 'public',
        offsetHours: 120,
        geo: {lat: 52.52, lng: 13.405},
        startOffsetDays: 3,
    },
    {
        id: 'demo-event-cleanup',
        title: 'Street cleanup day',
        content: '<p>Join neighbours for spring street cleanup. Gloves and bags provided. Saturday 9am.</p>',
        tags: ['event', 'community', 'cleanup'],
        properties: [
            property('type', ['event'], 'is', 'marker'),
            property('location', ['Main Street, Berlin'], 'is', 'constraint'),
        ],
        privacy: 'public',
        offsetHours: 144,
        geo: {lat: 52.5, lng: 13.39},
        startOffsetDays: 12,
    },
    {
        id: 'demo-event-seed-swap',
        title: 'Seed and plant swap',
        content: '<p>Trade seeds, seedlings, and gardening tips. Sunday 2pm at the community center.</p>',
        tags: ['event', 'community', 'gardening'],
        properties: [
            property('type', ['event'], 'is', 'marker'),
            property('location', ['Community Center, Berlin'], 'is', 'constraint'),
        ],
        privacy: 'public',
        offsetHours: 168,
        geo: {lat: 52.515, lng: 13.41},
        startOffsetDays: 14,
    },
    {
        id: 'demo-event-bike-repair',
        title: 'Bike repair workshop',
        content: '<p>Learn to fix flats, adjust brakes, and maintain your bike. Thursday 6pm at the bike co-op.</p>',
        tags: ['event', 'community', 'workshop', 'bike'],
        properties: [
            property('type', ['event'], 'is', 'marker'),
            property('location', ['Bike Co-op, Berlin'], 'is', 'constraint'),
        ],
        privacy: 'public',
        offsetHours: 192,
        geo: {lat: 52.49, lng: 13.42},
        startOffsetDays: 10,
    },
    {
        id: 'demo-event-coffee',
        title: 'Neighbourhood coffee morning',
        content: '<p>Casual coffee and chat. Every Tuesday 9am at the corner cafe. No agenda.</p>',
        tags: ['event', 'community', 'social', 'recurring'],
        properties: [
            property('type', ['event'], 'is', 'marker'),
            property('location', ['Corner Cafe, Berlin'], 'is', 'constraint'),
            property('frequency', ['weekly'], 'is', 'constraint'),
        ],
        privacy: 'public',
        offsetHours: 216,
        geo: {lat: 52.525, lng: 13.395},
        startOffsetDays: 2,
    },
    {
        id: 'demo-event-book-club',
        title: 'Community book club',
        content: '<p>Discussing "The Art of Community". First Monday 7pm at the library.</p>',
        tags: ['event', 'community', 'book-club'],
        properties: [
            property('type', ['event'], 'is', 'marker'),
            property('location', ['Library, Berlin'], 'is', 'constraint'),
        ],
        privacy: 'public',
        offsetHours: 240,
        geo: {lat: 52.52, lng: 13.405},
        startOffsetDays: 8,
    },
    {
        id: 'demo-event-repair-cafe',
        title: 'Repair cafe',
        content: '<p>Bring broken items for free repair help. Volunteers welcome. Saturday 10am-4pm.</p>',
        tags: ['event', 'community', 'repair', 'sustainability'],
        properties: [
            property('type', ['event'], 'is', 'marker'),
            property('location', ['Community Workshop, Berlin'], 'is', 'constraint'),
        ],
        privacy: 'public',
        offsetHours: 264,
        geo: {lat: 52.53, lng: 13.39},
        startOffsetDays: 16,
    },
    {
        id: 'demo-event-yoga',
        title: 'Free outdoor yoga',
        content: '<p>All levels welcome. Bring a mat. Monday 7am at the park meadow.</p>',
        tags: ['event', 'community', 'wellness', 'yoga'],
        properties: [
            property('type', ['event'], 'is', 'marker'),
            property('location', ['Park Meadow, Berlin'], 'is', 'constraint'),
            property('frequency', ['weekly'], 'is', 'constraint'),
        ],
        privacy: 'public',
        offsetHours: 288,
        geo: {lat: 52.51, lng: 13.42},
        startOffsetDays: 1,
    },

    // ========================================================================
    // MEETUP PLANNING DOMAIN
    // ========================================================================
    {
        id: 'meetup-planning-kickoff',
        title: 'Monthly Community Meetup — Planning Kickoff',
        content: '<p>Time to plan our next monthly meetup! We need: venue, speakers, food sponsors, and volunteers for setup/cleanup.</p>',
        tags: ['meetup', 'planning', 'community'],
        properties: [
            property('type', ['meetup-plan'], 'is', 'marker'),
            property('status', ['planning'], 'is', 'marker'),
            property('venue', ['TBD'], 'is', 'constraint'),
            property('expectedAttendees', ['30', '50'], 'between', 'constraint'),
            property('budget', ['200', '500'], 'between', 'constraint', 'USD'),
        ],
        privacy: 'public',
        offsetHours: 4,
        geo: BERLIN,
        startOffsetDays: 14,
        deadlineOffsetDays: 7,
        pinned: true,
    },
    {
        id: 'meetup-venue-offer-community-hall',
        title: 'Offer: Community Hall Available',
        content: '<p>Our community hall is available for the monthly meetup. Seats 50, has projector, kitchen access. Free for community groups.</p>',
        tags: ['offer', 'venue', 'meetup'],
        properties: [
            property('intent', ['offer'], 'is', 'marker'),
            property('type', ['venue'], 'is', 'constraint'),
            property('capacity', ['50'], 'is', 'constraint'),
            property('amenities', ['projector', 'kitchen', 'wifi'], 'contains', 'constraint'),
            property('cost', ['0'], 'is', 'constraint', 'USD'),
            property('status', ['available'], 'is', 'marker'),
        ],
        privacy: 'public',
        offsetHours: 3,
        geo: {lat: 52.512, lng: 13.421},
    },
    {
        id: 'meetup-speaker-request',
        title: 'Request: Speaker for "Local-First Software"',
        content: '<p>Looking for a 20-min talk on local-first software, CRDTs, or offline-capable apps. Can offer speaking slot + dinner.</p>',
        tags: ['request', 'speaker', 'meetup'],
        properties: [
            property('intent', ['request'], 'is', 'marker'),
            property('role', ['speaker'], 'is', 'constraint'),
            property('topic', ['local-first', 'CRDT', 'offline-first'], 'contains', 'constraint'),
            property('duration', ['20'], 'is', 'constraint', 'minutes'),
            property('compensation', ['dinner', 'exposure'], 'contains', 'constraint'),
            property('status', ['open'], 'is', 'marker'),
        ],
        privacy: 'public',
        offsetHours: 2,
        geo: BERLIN,
    },
    {
        id: 'meetup-food-sponsor-offer',
        title: 'Offer: Pizza Sponsorship from Local Pizzeria',
        content: '<p>Mario\'s Pizzeria offering 10 large pizzas for the meetup. Vegetarian options available. Just need headcount 3 days before.</p>',
        tags: ['offer', 'food', 'sponsor', 'meetup'],
        properties: [
            property('intent', ['offer'], 'is', 'marker'),
            property('type', ['food-sponsor'], 'is', 'constraint'),
            property('item', ['pizza'], 'is', 'constraint'),
            property('quantity', ['10'], 'is', 'constraint', 'large pizzas'),
            property('dietaryOptions', ['vegetarian'], 'contains', 'constraint'),
            property('confirmBy', ['3-days-before'], 'is', 'constraint'),
            property('status', ['available'], 'is', 'marker'),
        ],
        privacy: 'public',
        offsetHours: 1,
        geo: {lat: 52.497, lng: 13.418},
    },

    // ========================================================================
    // PROJECT TRACKING DOMAIN
    // ========================================================================
    {
        id: 'project-notention-v2',
        title: 'Project: Notention v2 — Semantic Matching Engine',
        content: '<p>Building the next-gen semantic matching engine with CRDT-based sync, local-first architecture, and Nostr relay integration.</p>',
        tags: ['project', 'notention', 'core', 'tracking'],
        properties: [
            property('type', ['project'], 'is', 'marker'),
            property('name', ['Notention v2'], 'is', 'constraint'),
            property('phase', ['development'], 'is', 'constraint'),
            property('priority', ['high'], 'is', 'constraint'),
            property('repo', ['github.com/notention/notention'], 'is', 'constraint'),
        ],
        privacy: 'private',
        offsetHours: 6,
        geo: BERLIN,
        pinned: true,
    },
    {
        id: 'project-task-matching-engine',
        title: 'Task: Implement MatchEngine with Property Operators',
        content: '<p>Core matching logic supporting: is, contains, between, greater than, less than, regex operators. Must handle 10k+ notes efficiently.</p>',
        tags: ['task', 'engine', 'matching', 'backend'],
        properties: [
            property('type', ['task'], 'is', 'marker'),
            property('project', ['Notention v2'], 'is', 'constraint'),
            property('status', ['in-progress'], 'is', 'marker'),
            property('assignee', ['core-team'], 'is', 'constraint'),
            property('skill', ['TypeScript', 'algorithms', 'CRDT'], 'contains', 'constraint'),
            property('estimate', ['8'], 'is', 'constraint', 'story-points'),
            property('priority', ['critical'], 'is', 'constraint'),
        ],
        privacy: 'private',
        offsetHours: 5,
        geo: BERLIN,
        deadlineOffsetDays: 10,
    },
    {
        id: 'project-task-nostr-relay',
        title: 'Task: Nostr Relay Integration for P2P Sync',
        content: '<p>Integrate Nostr relay for peer-to-peer note synchronization. Support E2E encryption for private notes via NIP-04/NIP-44.</p>',
        tags: ['task', 'nostr', 'sync', 'p2p', 'encryption'],
        properties: [
            property('type', ['task'], 'is', 'marker'),
            property('project', ['Notention v2'], 'is', 'constraint'),
            property('status', ['todo'], 'is', 'marker'),
            property('skill', ['Nostr', 'WebSocket', 'cryptography'], 'contains', 'constraint'),
            property('estimate', ['13'], 'is', 'constraint', 'story-points'),
            property('priority', ['high'], 'is', 'constraint'),
            property('dependsOn', ['matching-engine'], 'is', 'constraint'),
        ],
        privacy: 'private',
        offsetHours: 4,
        geo: BERLIN,
        deadlineOffsetDays: 21,
    },
    {
        id: 'project-contributor-frontend',
        title: 'Offer: Frontend Developer Available',
        content: '<p>React/TypeScript developer with 5 years experience. Can contribute to UI components, state management, and editor experience. 10 hrs/week.</p>',
        tags: ['offer', 'contributor', 'frontend', 'react'],
        properties: [
            property('intent', ['offer'], 'is', 'marker'),
            property('role', ['contributor'], 'is', 'constraint'),
            property('skills', ['React', 'TypeScript', 'Tailwind', 'Vite'], 'contains', 'constraint'),
            property('availability', ['10'], 'is', 'constraint', 'hours/week'),
            property('experience', ['5'], 'is', 'constraint', 'years'),
            property('status', ['available'], 'is', 'marker'),
            property('project', ['Notention v2'], 'is', 'constraint'),
        ],
        privacy: 'public',
        offsetHours: 3,
        geo: {lat: 52.531, lng: 13.384},
    },

    // ========================================================================
    // FREELANCE MARKETPLACE DOMAIN
    // ========================================================================
    {
        id: 'freelance-request-dashboard',
        title: 'Request: Build Analytics Dashboard',
        content: '<p>Need a real-time analytics dashboard for our SaaS. React + Recharts. Must handle 100k data points with virtualization. 3-week contract.</p>',
        tags: ['request', 'freelance', 'dashboard', 'analytics', 'react'],
        properties: [
            property('intent', ['request'], 'is', 'marker'),
            property('role', ['frontend-developer'], 'is', 'constraint'),
            property('skill', ['React', 'Recharts', 'TypeScript', 'virtualization'], 'contains', 'constraint'),
            property('duration', ['3'], 'is', 'constraint', 'weeks'),
            property('budget', ['3000', '5000'], 'between', 'constraint', 'USD'),
            property('remote', ['true'], 'is', 'constraint'),
            property('status', ['open'], 'is', 'marker'),
        ],
        privacy: 'public',
        offsetHours: 8,
        geo: {lat: 52.52, lng: 13.405},
    },
    {
        id: 'freelance-offer-fullstack',
        title: 'Offer: Fullstack Developer — React/Node/PostgreSQL',
        content: '<p>Available for contract work. 7 years building SaaS products. Strong in React, Node.js, PostgreSQL, AWS. Rate: $120/hr or project-based.</p>',
        tags: ['offer', 'freelance', 'fullstack', 'react', 'node'],
        properties: [
            property('intent', ['offer'], 'is', 'marker'),
            property('role', ['fullstack-developer'], 'is', 'constraint'),
            property('skill', ['React', 'Node.js', 'PostgreSQL', 'AWS', 'TypeScript'], 'contains', 'constraint'),
            property('experience', ['7'], 'is', 'constraint', 'years'),
            property('rate', ['120'], 'is', 'constraint', 'USD/hour'),
            property('availability', ['20'], 'is', 'constraint', 'hours/week'),
            property('remote', ['true'], 'is', 'constraint'),
            property('status', ['available'], 'is', 'marker'),
        ],
        privacy: 'public',
        offsetHours: 7,
        geo: {lat: 52.49, lng: 13.42},
    },

    // ========================================================================
    // NEIGHBORHOOD MUTUAL AID DOMAIN
    // ========================================================================
    {
        id: 'neighbor-tool-library',
        title: 'Community Tool Library — Borrow Tools',
        content: '<p>Neighborhood tool sharing library. We have: drills, saws, ladders, pressure washer, lawn mower. Free for residents. Pick up at 42 Main St.</p>',
        tags: ['community', 'tools', 'sharing', 'mutual-aid'],
        properties: [
            property('type', ['tool-library'], 'is', 'marker'),
            property('items', ['drill', 'saw', 'ladder', 'pressure-washer', 'lawn-mower'], 'contains', 'constraint'),
            property('location', ['42 Main St, Berlin'], 'is', 'constraint'),
            property('cost', ['free'], 'is', 'constraint', 'USD'),
            property('membership', ['resident'], 'is', 'constraint'),
            property('hours', ['sat-10-14', 'wed-17-19'], 'contains', 'constraint'),
        ],
        privacy: 'public',
        offsetHours: 12,
        geo: {lat: 52.525, lng: 13.393},
        pinned: true,
    },
    {
        id: 'neighbor-skill-share-cooking',
        title: 'Offer: Cooking Classes — Traditional German Cuisine',
        content: '<p>Oma Greta teaching traditional German cooking. Weekly classes, max 8 people. Learn: Sauerbraten, Spätzle, Apfelstrudel. 25€/class or 80€/month.</p>',
        tags: ['offer', 'skill-share', 'cooking', 'classes', 'community'],
        properties: [
            property('intent', ['offer'], 'is', 'marker'),
            property('type', ['class'], 'is', 'constraint'),
            property('topic', ['german-cuisine', 'cooking'], 'contains', 'constraint'),
            property('instructor', ['Greta'], 'is', 'constraint'),
            property('maxParticipants', ['8'], 'is', 'constraint'),
            property('price', ['25'], 'is', 'constraint', 'EUR/class'),
            property('subscription', ['80'], 'is', 'constraint', 'EUR/month'),
            property('schedule', ['weekly'], 'is', 'constraint'),
            property('status', ['available'], 'is', 'marker'),
        ],
        privacy: 'public',
        offsetHours: 10,
        geo: {lat: 52.536, lng: 13.401},
    },
    {
        id: 'neighbor-request-elderly-help',
        title: 'Request: Grocery Shopping for Elderly Neighbor',
        content: '<p>Mrs. Weber (82) needs help with weekly grocery shopping. Looking for someone reliable, 1-2 hrs every Saturday. Can pay 15€/hr.</p>',
        tags: ['request', 'elderly-care', 'shopping', 'mutual-aid'],
        properties: [
            property('intent', ['request'], 'is', 'marker'),
            property('task', ['grocery-shopping'], 'is', 'constraint'),
            property('for', ['elderly-neighbor'], 'is', 'constraint'),
            property('schedule', ['saturday'], 'is', 'constraint'),
            property('duration', ['1', '2'], 'between', 'constraint', 'hours'),
            property('rate', ['15'], 'is', 'constraint', 'EUR/hour'),
            property('requirements', ['reliable', 'patient'], 'contains', 'constraint'),
            property('status', ['open'], 'is', 'marker'),
        ],
        privacy: 'public',
        offsetHours: 9,
        geo: {lat: 52.515, lng: 13.41},
    },
];

export const buildDemoWorkspace = (now: number | Date = Date.now()): Note[] => {
    const timestamp = typeof now === 'number' ? now : now.getTime();
    return DEMO_NOTES.map(input => buildNote(input, timestamp));
};

export const DEMO_NOTE_IDS: readonly string[] = DEMO_NOTES.map(note => note.id);
