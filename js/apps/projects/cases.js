/* ─────────────────────────────────────────
   Projects: the words
   What each case study says. Pictures and clips live in assets/projects.
   ───────────────────────────────────────── */

// ✏️ Jeevan: edit the words here. Each key is the GitHub repo name.
// Add `learned: ['…', '…']` to a project and a "What I learned" section appears.
// `lead: true` gives a project the banner and the longer page (numbers, layers, flows).
const CASES = {
  On_Book: {
    kind: 'phone',
    lead: true,
    tint: ['#06b6a0', '#064e48'],
    line: 'Hotel booking for both sides of the desk: the guest and the hotel.',
    meta: [['Platform', 'Flutter, BLoC, GetIt'], ['Backend', 'Supabase: Postgres, Auth, Realtime'], ['Payments', 'eSewa (test mode), cash'], ['Media and maps', 'Cloudinary, MapTiler']],
    numbers: [['46,000', 'lines of Dart'], ['468', 'commits in a year'], ['28', 'routes'], ['5', 'user roles']],
    problem: 'A room booking has two sides. A guest wants to find a place nearby, check it and book it. The hotel has to list its rooms, answer questions and decide on every request. OnBook does both in one app, and what you see depends on your role.',
    flows: [
      { clip: 'onbook-owner', poster: 'onbook-8', title: 'The hotel decides', text: 'A new booking reaches the hotel as pending. The owner confirms or rejects it from the list, and the status changes on the spot.' },
      { clip: 'onbook-chat', poster: 'onbook-11', title: 'They can talk first', text: 'Guests message the owner or the whole hotel. Each thread is a live stream, so a reply appears as soon as it is sent.' },
    ],
    does: [
      'Rooms near you, on a map, with amenities, tags and directions',
      'Search across rooms, hotels and people, with a feed to browse before you type',
      'Star ratings and written reviews, which other guests can mark as helpful',
      'Hotels post rooms with photos and videos, and have their own page',
      'Notifications for bookings, payments, reviews and messages',
      'Saved rooms, and bookings sorted into upcoming, ongoing and past',
    ],
    layers: [['Screens', 'Draw the state, send events'], ['BLoC', 'Turns events into states'], ['Use cases', '64 of them, one job each'], ['Repositories', 'Return data or a typed failure'], ['Supabase', 'Queries, streams, functions']],
    decisions: [
      ['Every feature has the same shape', 'Booking, chat, search and the rest are each split into data, domain and presentation, so once you know one feature you can find your way around the others.'],
      ['A booking keeps its own copy of the room', 'The title, price, photos and amenities are saved with the booking. If the hotel changes the price later, the guest still sees what they agreed to.'],
      ['Distance first, then taste', 'The home feed scores each room 60% on how close it is and 40% on what the guest has saved, rated and booked before. With no location, it goes by taste alone.'],
      ['Nights or hours', 'A stay of less than 24 hours is priced by the hour and anything longer by the night, using the same form.'],
      ['Failures are part of the answer', 'Repositories return either a result or a named failure, such as network, sign-in or permission, so each screen always has something to show.'],
    ],
    clip: 'onbook-booking',
    shots: [['onbook-1', 'Home: rooms near you, ranked for you'], ['onbook-2', 'A room, with its photos and price'], ['onbook-3', 'Map, reviews and amenities'], ['onbook-4', 'Choosing how to pay'], ['onbook-5', 'The booking, waiting for the hotel'], ['onbook-6', 'Search, before you type anything'], ['onbook-7', 'The guest’s bookings'], ['onbook-9', 'The hotel’s own rooms'], ['onbook-10', 'A hotel’s page, with its team']],
    note: 'Recorded in the iOS Simulator with sample hotels and guests. Room photos from Unsplash, map © OpenStreetMap contributors.',
  },
  Expense_Tracker: {
    kind: 'phone',
    tint: ['#ec4899', '#9d174d'],
    line: 'Personal spending and shared trip costs, in one app.',
    meta: [['Platform', 'Flutter'], ['State', 'Riverpod'], ['Backend', 'Firebase Auth, Cloud Firestore'], ['Made for', 'A hackathon']],
    problem: 'Your own spending and the money you split with friends usually live in different places. This app keeps both: a personal ledger, and groups where everyone adds what they paid.',
    does: [
      'Total, category chart and list update as soon as an expense is saved',
      '18 categories, each with its own icon and colour',
      'Groups: add people by email and see what each person has spent',
      'Filter by month or year, edit, delete, and a saved dark mode',
    ],
    decisions: [
      ['Firestore streams drive the screen', 'The total, the chart and the list listen to live data, so nothing needs a refresh button, and a group stays the same on every phone.'],
      ['Members are added by email', 'A group has one admin, and members are stored on the group itself, so one query finds every group you belong to.'],
      ['Dialogs follow the platform', 'Confirmations use the iOS style on an iPhone and Material everywhere else.'],
    ],
    clip: 'expense',
    shots: [['expense-1', 'Home: total, chart by category and latest expenses'], ['expense-2', 'A group, with what each person spent'], ['expense-3', 'The same home screen in dark mode'], ['expense-4', 'Categories']],
  },
  'chat-app': {
    kind: 'phone',
    tint: ['#7c3aed', '#3b0764'],
    line: 'One-to-one messages that arrive as they are sent.',
    meta: [['Platform', 'Flutter'], ['Sign in', 'Firebase Auth'], ['Backend', 'Cloud Firestore']],
    problem: 'A chat only feels right when messages show up on their own. The job here was a small, complete messenger: sign up, pick a person, talk, with no refreshing.',
    does: [
      'Email sign up with a profile picture',
      'A list of people to start a chat with',
      'Live one-to-one threads, newest message always in view',
      'Asks before logging you out',
    ],
    decisions: [
      ['Listening instead of asking', 'Each thread subscribes to Firestore snapshots, so a new message is pushed to both phones and drawn straight away.'],
      ['One collection for messages', 'A thread is a query on sender and receiver, sorted by time, so there are no separate chat rooms to create first.'],
      ['The list is built from the bottom', 'A reversed list keeps the latest message next to the text field, without scrolling code.'],
    ],
    clip: 'chat',
    shots: [['chat-1', 'A conversation, with the reply arriving live'], ['chat-2', 'People'], ['chat-3', 'Sign in']],
  },
  MusicPlayer: {
    kind: 'phone',
    tint: ['#22c55e', '#14532d'],
    line: 'Plays the music already on your phone.',
    meta: [['Platform', 'Flutter'], ['State', 'Riverpod, GetX'], ['Audio', 'just_audio, on_audio_query']],
    problem: 'Songs saved on a phone end up spread across downloads and storage folders. This player finds them, puts them in one list, and stays out of the way while they play.',
    does: [
      'Finds songs on the device, downloads included',
      'A floating mini player that stays while you browse',
      'Play in order, shuffle, or repeat one song',
      'Sharing, a sleep timer, and saved light and dark themes',
    ],
    decisions: [
      ['Two sizes of player', 'The mini player handles pause and skip from the list. Tapping it opens the full screen, so browsing never stops the music.'],
      ['A circular seek bar', 'The progress ring wraps around the artwork and can be dragged or tapped to jump through the song.'],
      ['Playback in its own service', 'The list, the mini player and the full screen all control the same audio service, so they always agree on what is playing.'],
    ],
    clip: 'music',
    shots: [['music-1', 'The full player, with its circular seek bar'], ['music-2', 'The mini player over the song list'], ['music-3', 'The song list in the light theme']],
    note: 'Recorded in the iOS Simulator with a sample song list.',
  },
  Flutter_Todo: {
    kind: 'phone',
    tint: ['#14b8a6', '#134e4a'],
    line: 'A todo list built in layers, that still opens offline.',
    meta: [['Platform', 'Flutter'], ['State', 'BLoC'], ['Backend', 'Supabase'], ['On device', 'Hive']],
    problem: 'A todo list is simple until it needs accounts, long lists and a bad connection. This one was built to handle those three properly.',
    does: [
      'Search titles and descriptions, or filter by completed and in progress',
      'Undo after deleting',
      'Loads ten at a time as you scroll, with placeholder rows while it waits',
      'Accounts, profile pictures and a saved dark mode',
    ],
    decisions: [
      ['Screens never touch the database', 'The code is split into data, business logic and presentation. Screens send events to a BLoC and draw whatever state comes back.'],
      ['A copy on the phone', 'Todos are cached with Hive. When loading from Supabase fails, the cached list is shown instead of an error.'],
      ['Ten at a time', 'Paging keeps the first load small, however long the list gets.'],
    ],
    clip: 'todo',
    shots: [['todo-1', 'All todos'], ['todo-2', 'The same list in dark mode']],
  },
  'shop-circuit': {
    kind: 'web',
    tint: ['#2563eb', '#172554'],
    line: 'A marketplace with three sides: buyers, sellers and an admin.',
    meta: [['Client', 'React, Redux Toolkit, Tailwind'], ['Server', 'Node, Express'], ['Database', 'MongoDB'], ['Sign in', 'JWT cookies, bcrypt']],
    problem: 'Most shops only work when the thing you want is already listed. Shop Circuit also works the other way round: buyers can post what they need, and sellers see those posts.',
    does: [
      'Browse, search, add to a cart and order',
      'Post a requirement when nothing matches',
      'Sellers manage products and accept orders from their own dashboard',
      'Admins review sellers, products and posts',
    ],
    decisions: [
      ['Sellers need approval', 'A new shop waits in the admin panel until someone approves it, so listings only come from checked sellers.'],
      ['The cart lives in the browser', 'It is kept in local storage, so visitors can fill a cart before signing in and find it there after a reload.'],
      ['One app, separate roles', 'Buyers, sellers and admins share the same storefront, and each role gets its own dashboard.'],
    ],
    shots: [['shop-1', 'The storefront'], ['shop-2', 'The cart'], ['shop-3', 'A seller’s dashboard'], ['shop-4', 'An admin approving a new seller']],
    note: 'Captured from the app running on a laptop, with sample products and accounts.',
  },
  recipe: {
    kind: 'web',
    tint: ['#f97316', '#7c2d12'],
    line: 'Easy Meal: find a recipe, or add your own.',
    meta: [['Client', 'React, React Router, Tailwind'], ['Server', 'Node, Express'], ['Database', 'MongoDB'], ['Also uses', 'TheMealDB API']],
    problem: 'Recipes are easy to find and hard to follow. Easy Meal puts the ingredients and the numbered steps on one page with nothing in between, and lets people add their own.',
    does: [
      'Search by name, meal type, ingredient or even a cooking step',
      'Browse by cuisine',
      'Upload a recipe with as many steps as it needs',
      'Edit or delete the recipes you added',
    ],
    decisions: [
      ['Two sources of recipes', 'Recipes from users come from MongoDB. The cuisine pages come from TheMealDB, so there is plenty to browse from day one.'],
      ['Search looks inside recipes', 'It checks ingredients and steps too, so you can start from what is in the kitchen.'],
      ['Steps are separate fields', 'The upload form adds and removes steps one by one, which is why every recipe page can number them cleanly.'],
    ],
    shots: [['recipe-1', 'Home'], ['recipe-2', 'A recipe, with ingredients and steps'], ['recipe-3', 'Italian recipes, from TheMealDB'], ['recipe-4', 'Adding a recipe']],
    note: 'Captured from the app running on a laptop, with sample recipes.',
  },
};
