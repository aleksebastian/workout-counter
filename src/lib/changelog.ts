/**
 * The in-app changelog behind "What's new" — written for the people using
 * SetCount, not for us. Say what changed for them, in their words: no PR
 * numbers, file names or library upgrades. Bug fixes and behind-the-scenes
 * work go under `fixed`, summarised in plain language.
 *
 * Bumping the version in package.json needs an entry here first; the unit test
 * fails until the newest entry matches it.
 */

export interface ChangelogEntry {
	/** Matches package.json, e.g. '0.12.0'. */
	version: string;
	/** Release day, 'YYYY-MM-DD'. */
	date: string;
	new?: string[];
	improved?: string[];
	fixed?: string[];
}

/** Newest first. */
export const CHANGELOG: ChangelogEntry[] = [
	{
		version: '0.21.8',
		date: '2026-12-25',
		fixed: [
			'More behind-the-scenes updates to how the app checks your sign-in. Nothing should look or work any differently'
		]
	},
	{
		version: '0.21.7',
		date: '2026-12-10',
		fixed: [
			'Updated the building blocks the app runs on, with their latest security fixes. Nothing should look or work any differently'
		]
	},
	{
		version: '0.21.5',
		date: '2026-11-20',
		improved: [
			'Easier to read in light mode: grey and green text is darker and clearer, and so are the tab labels at the bottom',
			'Small buttons like the ⋮ menus, sort chips and Preferences toggles are easier to hit, without looking any bigger',
			'Preferences shows the option you picked in green, so it’s clear which unit or theme is on',
			'Each screen has its own name for VoiceOver and the app switcher'
		],
		fixed: [
			'The end-of-workout summary now shows holds, times and distances properly, instead of “2 × 1” for two 10-second holds'
		]
	},
	{
		version: '0.21.4',
		date: '2026-11-19',
		fixed: [
			'The + and − buttons on the set sheets now work from a keyboard and with VoiceOver, not just by tapping',
			'A deleted account can no longer be left with a device signed up for rest notifications'
		]
	},
	{
		version: '0.21.3',
		date: '2026-11-19',
		fixed: [
			'Tidied up behind the scenes on the workout screen, program pages and the edit sheets, so they’re easier to keep working well. Nothing should look or work any differently'
		]
	},
	{
		version: '0.21.2',
		date: '2026-11-19',
		improved: ['The app is a little smaller to download, after a tidy-up behind the scenes'],
		fixed: [
			'The global rest timer is on only if you switched it on in Preferences; if it went quiet after this update, switch it on there again'
		]
	},
	{
		version: '0.21.1',
		date: '2026-11-19',
		improved: [
			'Moving between tabs is quicker: it no longer checks in with the server each time',
			'Discover and your Library open faster, and Today works out what to suggest with less effort'
		]
	},
	{
		version: '0.21.0',
		date: '2026-11-19',
		improved: [
			'History now goes back past your latest 100 workouts: tap Load older workouts at the bottom'
		],
		fixed: [
			'With no signal, creating or deleting an exercise, routine or program, saving a routine from a photo, adding from Discover and changing Preferences no longer get stuck: they carry on and sync when you’re back online',
			'Copying a set from an exercise’s history starts the rest timer straight away',
			'The app starts properly even when your browser blocks site storage',
			'A rest notification still shows if its message arrives garbled'
		]
	},
	{
		version: '0.20.2',
		date: '2026-11-19',
		fixed: [
			'Tightened security across the app: your account can only be set up with the details sign-up asks for, and pages can no longer be shown inside other sites',
			'Rest-timer notifications only come from SetCount, and a deleted account no longer gets them on a device that was still signed in'
		]
	},
	{
		version: '0.20.1',
		date: '2026-11-19',
		improved: [
			'Recording or editing a set from an exercise’s page now uses the same reps and weight buttons as a workout, with − and + beside each number and weight steps of 2.5 and 10'
		],
		fixed: [
			'Reps and weight buttons no longer spill off the edge on smaller phones or with a long weight like 102.5 lb',
			'Editing a set no longer highlights the reps number as soon as it opens',
			'Holding a + or − button to count up fast no longer pops up the Copy menu'
		]
	},
	{
		version: '0.20.0',
		date: '2026-10-25',
		improved: [
			'A program now opens as your week to read and start from: each day lists its sessions with their exercises, sets and about how long they take, and only what’s next today is in green',
			'Tap Edit to change a day: set its time, drag exercises into order, add or remove sets right in the list, and add more sessions',
			'The program’s week uses the same rings as Today, a finished session folds down to one line, and a day off shows as a rest day with what’s next',
			'Your program’s notes now show on its page'
		],
		fixed: ['Other days of a program no longer show today’s sets as their progress']
	},
	{
		version: '0.19.1',
		date: '2026-10-25',
		improved: [
			'Importing from a photo can put a routine on several days at once: say “Mon, Wed and Fri mornings” and it lands on all three, or pick the days yourself before saving'
		]
	},
	{
		version: '0.19.0',
		date: '2026-10-25',
		new: [
			'Import a workout from a photo: snap a screenshot, notebook page or whiteboard, say what to do with it (“add this to my program on Monday morning”), and check the routine before it’s saved',
			'Exercises from your photo use the ones already in your library, so their history carries on',
			'Find it under New routine in your Library, or Upload your own in Discover'
		]
	},
	{
		version: '0.18.0',
		date: '2026-10-24',
		new: [
			'More than one workout a day: give each session in your program a time (Morning, Midday, Afternoon, Evening or Night) and Today lists them as your plan, with the next one up front',
			'Measure an exercise by time (planks, cardio), distance and time (runs, rows, with your pace), or reps with a hold (PT and isometric work)',
			'A stopwatch for timed sets that keeps counting with your phone locked, and asks which time to log if you come back past your target',
			'A hold timer that counts each rep’s hold and buzzes as it ends',
			'New in Discover: plank, side plank, wall sit, dead hang, glute bridge hold, outdoor and treadmill runs, stationary bike and rowing machine'
		],
		improved: [
			'The week strip splits a day’s ring into one part per session and fills each as you finish it',
			'Program workouts are named for what you do, like “PT homework + Full Body A”, and History shows when in the day you did them',
			'History adds up your distance for the week, and a personal record can be your longest time, best pace or longest hold',
			'Choose kilometres or miles in Preferences'
		]
	},
	{
		version: '0.17.0',
		date: '2026-10-21',
		new: [
			'Today: one tab for training. It shows what to do now (today’s workout, the one in progress, how it went, or a rest day) with everything else below',
			'History: every workout you’ve done, with this week’s streak, volume and time, a calendar, and personal records',
			'Open any past workout to see each exercise, how it compares with last time, and fix a set',
			'Log a single set of any exercise from Today, including ones from Discover you haven’t added yet'
		],
		improved: [
			'Home and Train are now Today; the old Train link takes you there',
			'Today’s workout shows about how long it takes, and learns from your past runs'
		],
		fixed: ['A set logged on its own no longer makes a routine look done']
	},
	{
		version: '0.16.0',
		date: '2026-10-20',
		new: [
			'Undo a set right after logging it, from the message that confirms it',
			'Add 30 seconds to a rest with one tap'
		],
		improved: [
			'Bigger + and − buttons for reps and weight, easier to hit mid-workout',
			'While you rest, the timer says what’s next: the next set or the next exercise',
			'The button to move on names the next exercise',
			'A first set of a new exercise says the weight isn’t set yet, instead of calling it bodyweight',
			'The workout summary lists each exercise with its sets and top weight, and its Done button sits under your thumb',
			'On a rest day, Home, Train and Library say when your program picks up again',
			'Home’s Last session card shows your last workout, not just your last set',
			'Only one green button on Home and Train, so today’s workout stands out',
			'Clearer notes icon, and tidier labels throughout'
		],
		fixed: ['A copy of a routine no longer shows progress or a “last done” time from the original']
	},
	{
		version: '0.15.1',
		date: '2026-10-20',
		fixed: [
			'Updating the app no longer leaves you stuck on the sign-in screen with “Couldn’t start your session”',
			'You stay signed in as long as you keep using the app, instead of being asked again every few days'
		]
	},
	{
		version: '0.15.0',
		date: '2026-10-20',
		improved: [
			'Signing out now clears your workout data from this device',
			'If something you logged hasn’t synced yet, signing out asks before it’s lost'
		],
		fixed: ['Editing a set during a workout no longer drops it from that workout']
	},
	{
		version: '0.14.0',
		date: '2026-10-19',
		new: ['Use SetCount on more than one device — each one gets its own rest alerts'],
		improved: [
			'Rest-end alerts go to the device you started the rest on, not every device you use',
			'Preferences shows alerts as off when this device can’t receive them, so you can turn them back on'
		]
	},
	{
		version: '0.13.2',
		date: '2026-10-19',
		fixed: [
			'Rest-end notifications no longer arrive after you skip a rest, close the app mid-rest, or sign out',
			'Deleting a set you just edited works again',
			'General reliability and security improvements'
		]
	},
	{
		version: '0.13.1',
		date: '2026-10-12',
		fixed: ['Pop-up messages no longer cover the tab bar']
	},
	{
		version: '0.13.0',
		date: '2026-10-12',
		new: [
			"What's new: see what changed in each update from your account screen",
			'After an update, a quick note lets you know there’s something new to see'
		]
	},
	{
		version: '0.12.0',
		date: '2026-10-12',
		new: ['Report a bug or send a suggestion straight from your account screen']
	},
	{
		version: '0.11.0',
		date: '2026-10-11',
		improved: [
			'Rest timer preferences now explain which rest ranges suit strength, muscle and endurance goals'
		]
	},
	{
		version: '0.10.0',
		date: '2026-10-11',
		new: [
			'A redesigned workout screen built around logging your next set',
			'Add a note to any set with one tap',
			'Resume a workout you ended early today',
			'Discard a workout you started by mistake',
			'See an exercise’s past sets without leaving your workout'
		],
		improved: [
			'Reps and weight sit side by side, with their own +/− buttons',
			'Tap reps or weight to type a new value straight away',
			'The workout opens full screen and can be minimised while you browse the app',
			'Switch between what’s up next and your rest countdown'
		],
		fixed: [
			'Your light or dark theme shows from the very first moment the app opens',
			'Today no longer looks cut off in the program day picker',
			'An exercise stays done after you log an extra set'
		]
	},
	{
		version: '0.9.2',
		date: '2026-10-09',
		fixed: [
			'Signing in no longer gets stuck after you pick your Google account',
			'An out-of-date app updates itself before finishing sign-in'
		]
	},
	{
		version: '0.9.1',
		date: '2026-10-08',
		improved: ['The app downloads less when it updates, so updates are quicker'],
		fixed: ['Behind-the-scenes fixes to keep things running smoothly']
	},
	{
		version: '0.9.0',
		date: '2026-10-08',
		new: ['Tapping your avatar opens a full-screen account screen']
	},
	{
		version: '0.8.0',
		date: '2026-10-08',
		new: [
			'Delete your account and all your data from Preferences',
			'Your username now shows in the account menu',
			'The getting-started checklist ends with a “you’re set up” card'
		],
		improved: [
			'Clearer controls while a workout is running',
			'Your first set starts at the routine’s rep target',
			'You’re warned before adding a program that would duplicate one of your routines',
			'The Library reopens on the tab you used last',
			'A tidier Preferences screen'
		],
		fixed: [
			'Sign-in no longer times out while you’re still choosing your Google account',
			'Sign-in works again after closing Google’s sheet without signing in',
			'Train can log a set for an exercise you haven’t done yet',
			'Banners no longer cover the end of a page',
			'Holding a drag handle reorders instead of selecting text',
			'Username rules match their message, and checking never hangs',
			'“1 set” instead of “1 sets”',
			'A workout is only called complete when it is'
		]
	},
	{
		version: '0.7.0',
		date: '2026-10-07',
		new: [
			'Your workout in progress is saved, so closing the app doesn’t lose it',
			'A bar shows your workout in progress from anywhere in the app',
			'Finished workouts are kept as history'
		]
	},
	{
		version: '0.6.0',
		date: '2026-10-04',
		new: [
			'Discover: browse ready-made exercises, routines and programs and add them to your Library'
		],
		improved: [
			'Adding exercises to a routine is now a simple pick-and-confirm list',
			'The getting-started checklist starts with setting up your rest timer'
		],
		fixed: [
			'Rest timers set on a routine only apply to that routine',
			'Programs added while offline activate straight away',
			'Every option in action sheets is visible, and sheets scroll back up',
			'iOS no longer suggests contacts when naming a new exercise'
		]
	},
	{
		version: '0.5.4',
		date: '2026-10-03',
		fixed: ['Icons display correctly again']
	},
	{
		version: '0.5.3',
		date: '2026-10-03',
		improved: ['Routine targets are easier to type, with a clear rep range'],
		fixed: ['Swipeable rows no longer hide under their actions']
	},
	{
		version: '0.5.2',
		date: '2026-10-03',
		improved: ['Shows progress while an update is being installed'],
		fixed: ['Only asks you to update when there’s actually something new']
	},
	{
		version: '0.5.1',
		date: '2026-10-03',
		improved: [
			'Looks and feels more at home on iPhone: native-height tab bar and a cleaner header'
		],
		fixed: [
			'Sheets stay lined up with the iPhone keyboard',
			'You can always choose which Google account to sign in with'
		]
	},
	{
		version: '0.5.0',
		date: '2026-10-03',
		new: ['Turn on rest alerts from the getting-started checklist'],
		fixed: [
			'Rest alerts work when you allow them from your phone’s settings',
			'The app is reachable again after an outage'
		]
	},
	{
		version: '0.4.0',
		date: '2026-10-03',
		new: [
			'A new home: Home, Train and Library tabs',
			'Exercises, routines and programs now live together in the Library',
			'A getting-started checklist for new accounts'
		],
		improved: ['You’re told when something fails to save instead of it silently going missing'],
		fixed: [
			'Sign-in, sign-out and first-time setup are much more reliable',
			'Your data is better protected'
		]
	},
	{
		version: '0.3.0',
		date: '2026-05-01',
		new: [
			'Routines and programs to plan your training week',
			'Rest alerts that notify you when rest ends, even outside the app',
			'Add notes to sets, exercises and programs',
			'Swipe a set to duplicate it',
			'Works offline — changes sync when you reconnect'
		],
		improved: [
			'Sort options right in the header',
			'More rest timer presets',
			'Smoother sheets, transitions and loading screens'
		]
	},
	{
		version: '0.2.0',
		date: '2026-03-21',
		new: ['Choose a light or dark theme'],
		improved: ['A refreshed look throughout', 'Simpler Google sign-in']
	},
	{
		version: '0.1.3',
		date: '2025-06-18',
		new: ['Install SetCount on your home screen like an app']
	},
	{
		version: '0.1.2',
		date: '2025-02-04',
		fixed: ['The menu no longer appears after your session has expired']
	},
	{
		version: '0.1.1',
		date: '2025-02-03',
		improved: ['New sets start with the reps from your last set'],
		fixed: ['Dialogs behave better on phones', 'No more layout jump while the app loads']
	},
	{
		version: '0.1.0',
		date: '2025-01-14',
		new: [
			'Log sets for your exercises, newest first',
			'A rest timer that keeps counting even if you leave the app',
			'Sign in with Google to keep your workouts in sync',
			'Pick a username and set your preferences'
		]
	}
];

/** Compares 'x.y.z' versions: negative when a is older than b. */
export function compareVersions(a: string, b: string): number {
	const pa = a.split('.').map(Number);
	const pb = b.split('.').map(Number);
	for (let i = 0; i < 3; i++) {
		const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
		if (diff) return diff;
	}
	return 0;
}

/** Entries released after `lastSeen`, newest first. All of them when nothing was seen. */
export function unseenEntries(lastSeen: string | null): ChangelogEntry[] {
	if (!lastSeen) return CHANGELOG;
	return CHANGELOG.filter((e) => compareVersions(e.version, lastSeen) > 0);
}
