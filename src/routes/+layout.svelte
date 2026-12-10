<script lang="ts">
	import { onNavigate, goto } from '$app/navigation';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { fade, fly } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import Navbar from './Navbar.svelte';
	import BottomNav from './BottomNav.svelte';
	import Toasts from '$lib/components/Toasts.svelte';
	import RestTimerBar from '$lib/components/RestTimerBar.svelte';
	import WorkoutBar from '$lib/components/WorkoutBar.svelte';
	import AccountScreen from '$lib/components/AccountScreen.svelte';
	import WhatsNewSheet from '$lib/components/WhatsNewSheet.svelte';
	import { handleSignOut, isSigningOut, renewSession } from '$lib/logic/auth';
	import { restTimer } from '$lib/logic/restTimer.svelte';
	import { training } from '$lib/logic/training.svelte';
	import { bottomSlot } from '$lib/logic/bottomSlot.svelte';
	import { pwa } from '$lib/logic/pwa.svelte';
	import { applyTheme, rememberTheme } from '$lib/logic/theme';
	import { session } from '$lib/session.svelte';
	import { toaster } from '$lib/toast.svelte';
	import { TAB_ROUTES, isRunPath } from '$lib/routes';
	import { pageTitle } from '$lib/nav.svelte';

	let { children } = $props();

	let hasUser = $derived(session.ready);

	/**
	 * The run screen brings its own header and a pinned footer, so the navbar
	 * and tabs step aside. Hidden rather than unmounted: remounting the navbar
	 * would replay its launch animation every time you leave a workout.
	 */
	let immersive = $derived(isRunPath(page.url.pathname));
	// "History · SetCount": each screen has its own name in the app switcher and to screen readers.
	let docTitle = $derived.by(() => {
		// The run screen has no header title of its own: it's named for the workout.
		const title = !hasUser ? '' : immersive ? training.name : pageTitle(page.url.pathname);
		return title ? `${title} · SetCount` : 'SetCount';
	});

	/**
	 * Height of the banner stacked above the bottom bars (0 when none shows).
	 * Page padding includes it, or the end of a page — End workout, for one —
	 * sits behind the banner with no way to scroll it into view.
	 */
	let bannerHeight = $state(0);
	let bannerShown = $derived(
		pwa.updateReady || pwa.showWhatsNew || pwa.showNotifPrompt || pwa.showInstall
	);
	/**
	 * Toasts stack above the bottom nav, plus the workout/rest bar and any banner
	 * above it, rather than covering them. The run screen hides the nav, and its
	 * footer takes over `--bottom-nav-height`, so they clear the Log set button.
	 */
	let toastBottom = $derived(
		!hasUser
			? undefined
			: immersive
				? 'calc(var(--bottom-nav-height) + 0.5rem + env(safe-area-inset-bottom, 0px))'
				: `calc(var(--bottom-nav-height) + ${bottomSlot.occupied ? '5.75rem' : '0.75rem'} + ${bannerShown ? bannerHeight + 8 : 0}px + env(safe-area-inset-bottom, 0px))`
	);
	/** Opened from the post-update banner; the account screen has its own. */
	let whatsNewOpen = $state(false);

	// The skeleton stands in for app content while auth resolves. Login and
	// username setup must render regardless: a brand-new account has no user
	// document yet, which is indistinguishable from "still loading" — gating
	// those pages on it would leave them stuck behind a permanent skeleton.
	let isAuthLoading = $derived(
		session.status === 'loading' && !page.url.pathname.startsWith('/login')
	);

	// The login flow is reachable without data, so a dead listener shouldn't
	// replace it with an error panel the user can't act on.
	let showLoadError = $derived(
		session.status === 'error' && !page.url.pathname.startsWith('/login')
	);

	// Client-side routing guard. Runs alongside the server guard because
	// Firebase's offline persistence resolves a write against the local cache
	// before the server has it — the server load would still see the old doc.
	//
	// It deliberately only pushes an under-onboarded user *towards* username
	// setup. It must never send a signed-in user from /login to /, because this
	// state is client-only: the cached profile snapshot lands milliseconds after
	// sign-in while the server session cookie is still being minted, so that
	// navigation would hit the server guard cookie-less and bounce straight back
	// to /login — with neither of this effect's dependencies changed, so it would
	// never retry. finishSignIn owns that redirect; it knows the cookie is set.
	$effect(() => {
		const status = session.status;
		const path = page.url.pathname;
		if (status === 'loading' || status === 'error') return;

		if (status === 'signed-out') {
			// A deliberate sign-out also empties this store, and does so before its
			// navigation commits — isSigningOut() tells the two apart so we don't
			// report the user's own action back to them as an expiry.
			if (!path.startsWith('/login') && !isSigningOut()) {
				toaster.show({
					id: 'session-ended',
					type: 'info',
					message: 'Your session ended — please sign in again'
				});
				handleSignOut();
			}
			return;
		}

		// Deleting an account also empties the profile; that's not a new account.
		if (status === 'onboarding' && !path.startsWith('/login') && !isSigningOut()) {
			goto('/login/username');
		}
	});

	// Only once the profile has loaded: before that, `prefs` is the defaults,
	// and applying their `system` would undo the remembered theme app.html set.
	$effect(() => {
		if (!session.data) return;
		applyTheme(session.prefs.theme);
		rememberTheme(session.prefs.theme);
	});

	// Close a workout left idle too long, once the data needed to judge it (its
	// sets count as activity) has loaded. `training.init` re-checks on return
	// to the foreground.
	$effect(() => {
		if (session.ready && session.library && training.session) training.sweep();
	});

	// Keep the server session alive while the app is in use, so an update
	// reload (the first page load to reach the server in a while) doesn't land
	// on /login.
	$effect(() => {
		if (session.ready) renewSession();
	});

	onMount(() => {
		const onVisible = () => {
			if (document.visibilityState === 'visible') renewSession();
		};
		document.addEventListener('visibilitychange', onVisible);
		const teardownPwa = pwa.init();
		const teardownTimer = restTimer.restore();
		const teardownTraining = training.init();
		return () => {
			document.removeEventListener('visibilitychange', onVisible);
			teardownPwa();
			teardownTimer();
			teardownTraining();
		};
	});

	onNavigate((navigation) => {
		if (!document.startViewTransition) return;
		if (navigation.from?.url.pathname === navigation.to?.url.pathname) return;
		// Skip view transitions for back/forward gestures — the browser provides its own native animation
		// But allow it if the user clicked the back button (not a swipe)
		if (navigation.type === 'popstate' && !window.__backButtonClicked) return;
		window.__backButtonClicked = false;

		// Tab navigation — skip view transition entirely to avoid compositing artifacts
		// (even animation:none still freezes/captures/composites, causing fixed elements to shift)
		const isTabSwitch =
			navigation.from &&
			navigation.to?.route.id &&
			TAB_ROUTES.has(navigation.to.route.id) &&
			TAB_ROUTES.has(navigation.from.route.id || '');
		if (isTabSwitch) {
			document.documentElement.dataset.navDirection = 'tab';
			return;
		}

		// The run screen comes and goes like the full-screen modals: up from the
		// bottom, and back down over the page it returns to.
		const fromRun = isRunPath(navigation.from?.url.pathname ?? '');
		const toRun = isRunPath(navigation.to?.url.pathname ?? '');
		document.documentElement.dataset.navDirection =
			toRun && !fromRun ? 'sheet-up' : fromRun && !toRun ? 'sheet-down' : 'forward';

		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});
</script>

<svelte:head>
	<title>{docTitle}</title>
	<meta name="description" content="The best way to keep track of your workouts" />
</svelte:head>

{#if !pwa.online}
	<div
		class="bg-warning text-warning-content fixed top-0 right-0 left-0 z-200 pb-1 text-center text-sm font-medium"
		style="padding-top: var(--app-inset-top)"
	>
		You're offline — changes will sync when reconnected
	</div>
{/if}

<div style={!pwa.online ? 'margin-top: 1.75rem' : ''} class:hidden={immersive}>
	<Navbar {hasUser} ready={hasUser} />
</div>

<!-- Outside the navbar: its launch animation leaves a transform that would trap a fixed overlay. -->
{#if hasUser}
	<AccountScreen user={session.user} username={session.data?.username} onSignOut={handleSignOut} />
	<WhatsNewSheet bind:open={whatsNewOpen} />
{/if}

{#snippet banner(
	title: string,
	body: string,
	primaryLabel: string,
	primary: () => void,
	dismiss?: () => void,
	busyLabel?: string
)}
	<div
		bind:clientHeight={bannerHeight}
		class="bg-base-200 fixed right-4 left-4 z-600 flex items-center justify-between gap-3 rounded-2xl px-4 py-3 shadow-xl"
		style="bottom: calc(var(--bottom-nav-height) + {bottomSlot.occupied
			? '5.75rem'
			: '0.75rem'} + env(safe-area-inset-bottom, 0px)); transition: bottom 300ms ease-out"
		transition:fly={{ y: 80, duration: 350, easing: cubicOut }}
	>
		<div class="min-w-0">
			<p class="text-sm font-semibold">{title}</p>
			<p class="text-base-content/70 text-xs">{body}</p>
		</div>
		<div class="flex shrink-0 gap-2">
			{#if dismiss}
				<button class="btn btn-ghost btn-sm" onclick={dismiss}>Not now</button>
			{/if}
			<button class="btn btn-primary btn-sm" onclick={primary} disabled={!!busyLabel}>
				{#if busyLabel}
					<span class="loading loading-spinner loading-xs" aria-hidden="true"></span>
					{busyLabel}
				{:else}
					{primaryLabel}
				{/if}
			</button>
		</div>
	</div>
{/snippet}

{#if pwa.updateReady}
	{@render banner(
		'Update available',
		pwa.updating ? 'Restarting SetCount…' : 'A new version of SetCount is ready',
		'Reload',
		() => pwa.applyUpdate(),
		undefined,
		pwa.updating ? 'Updating…' : undefined
	)}
{:else if pwa.showWhatsNew && hasUser}
	{@render banner(
		`What's new in v${__APP_VERSION__}`,
		'See what changed in this update',
		'See',
		() => (whatsNewOpen = true),
		() => pwa.markWhatsNewSeen()
	)}
{:else if pwa.showNotifPrompt}
	{@render banner(
		'Get notified when rest ends',
		'Even when you leave the app',
		'Enable',
		() => pwa.requestNotifications(),
		() => pwa.dismissNotifPrompt()
	)}
{:else if pwa.showInstall}
	{@render banner(
		'Add SetCount to your home screen',
		'For the best experience',
		'Install',
		() => pwa.install(),
		() => pwa.dismissInstall()
	)}
{/if}

<div
	class="mx-auto p-4 transition-[padding] duration-200"
	style={hasUser
		? `padding-bottom: calc(var(--bottom-nav-height) + ${bottomSlot.occupied ? '7rem' : '2rem'} + ${bannerShown ? bannerHeight : 0}px + env(safe-area-inset-bottom, 0px))`
		: 'padding-bottom: 2rem;'}
>
	{#if showLoadError}
		<!-- Firestore stops a listener once it errors and never retries it, so a
		     reload is the only honest recovery we can offer. -->
		<div class="mx-auto flex max-w-lg flex-col items-center gap-4 py-16 text-center">
			<div class="bg-error/10 text-error-strong rounded-full p-5">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="h-8 w-8"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
					stroke-width="1.5"
					aria-hidden="true"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
					/>
				</svg>
			</div>
			<div>
				<p class="font-semibold">Couldn't load your data</p>
				<p class="text-base-content/65 mt-1 max-w-xs text-sm">{session.error}</p>
			</div>
			<button class="btn btn-primary btn-sm" onclick={() => window.location.reload()}>
				Reload
			</button>
		</div>
	{:else if isAuthLoading}
		<div class="mx-auto flex w-full max-w-lg flex-col gap-4">
			<div class="skeleton h-8 w-44 rounded-lg"></div>
			<div class="skeleton h-28 w-full rounded-2xl"></div>
			<div class="skeleton h-28 w-full rounded-2xl"></div>
			<div class="skeleton h-28 w-full rounded-2xl"></div>
		</div>
	{:else}
		{@render children?.()}
	{/if}
	<Toasts bottom={toastBottom} />
</div>

{#if pwa.updating}
	<!-- Covers the seconds between the Reload tap and the new page painting.
	     It stays up until unload, so the update reads as one continuous step
	     rather than a frozen app followed by a blank flash. -->
	<div
		class="bg-base-100/90 fixed inset-0 z-1100 flex flex-col items-center justify-center gap-3"
		role="status"
		aria-live="polite"
		transition:fade={{ duration: 150 }}
	>
		<span class="loading loading-spinner loading-lg text-primary-strong" aria-hidden="true"></span>
		<p class="text-sm font-medium">Updating SetCount</p>
	</div>
{/if}

{#if hasUser}
	<RestTimerBar />
	<WorkoutBar />
	<div class:hidden={immersive}>
		<BottomNav />
	</div>
{/if}

<style>
	/* Kept out of the sliding root, except when the run screen opens or closes:
	   then it belongs to the page being covered or uncovered and moves with it. */
	:global(html:not([data-nav-direction^='sheet']) .bottom-nav) {
		view-transition-name: bottom-nav;
	}

	:global(html[data-nav-direction^='sheet'] .rest-timer-bar) {
		view-transition-name: none !important;
	}

	@keyframes fade-in {
		from {
			opacity: 0;
		}
	}

	@keyframes fade-out {
		to {
			opacity: 0;
		}
	}

	@keyframes slide-from-right {
		from {
			transform: translateX(30px);
		}
	}

	@keyframes slide-to-left {
		to {
			transform: translateX(-30px);
		}
	}

	@keyframes slide-from-left {
		from {
			transform: translateX(-30px);
		}
	}

	@keyframes slide-to-right {
		to {
			transform: translateX(30px);
		}
	}

	/*
	 * During forward/back navigation the bottom-nav has view-transition-name:bottom-nav
	 * so it's excluded from the sliding root. Kill every animation on it so it stays frozen.
	 */
	:global(::view-transition-group(bottom-nav)) {
		animation: none;
	}
	:global(::view-transition-old(bottom-nav)),
	:global(::view-transition-new(bottom-nav)) {
		animation: none;
	}

	/* Forward navigation — slide left */
	:global(
		html:not([data-nav-direction='back']):not([data-nav-direction='tab']):not(
				[data-nav-direction^='sheet']
			)
	)::view-transition-old(root) {
		animation:
			90ms cubic-bezier(0.4, 0, 1, 1) both fade-out,
			300ms cubic-bezier(0.4, 0, 0.2, 1) both slide-to-left;
	}

	:global(
		html:not([data-nav-direction='back']):not([data-nav-direction='tab']):not(
				[data-nav-direction^='sheet']
			)
	)::view-transition-new(root) {
		animation:
			210ms cubic-bezier(0, 0, 0.2, 1) 90ms both fade-in,
			300ms cubic-bezier(0.4, 0, 0.2, 1) both slide-from-right;
	}

	/* Back navigation — slide right */
	:global(html[data-nav-direction='back'])::view-transition-old(root) {
		animation:
			90ms cubic-bezier(0.4, 0, 1, 1) both fade-out,
			300ms cubic-bezier(0.4, 0, 0.2, 1) both slide-to-right;
	}

	:global(html[data-nav-direction='back'])::view-transition-new(root) {
		animation:
			210ms cubic-bezier(0, 0, 0.2, 1) 90ms both fade-in,
			300ms cubic-bezier(0.4, 0, 0.2, 1) both slide-from-left;
	}

	/*
	 * Into and out of the run screen. It's a route, but it moves like the
	 * account screen's overlay (AccountScreen.svelte: fly 350ms cubicOut in,
	 * 300ms cubicIn out) so the app's full-screen views all open and close
	 * the same way. The page underneath holds still.
	 */
	@keyframes sheet-in {
		from {
			transform: translateY(100%);
		}
	}

	@keyframes sheet-out {
		to {
			transform: translateY(100%);
		}
	}

	:global(html[data-nav-direction^='sheet'])::view-transition-old(root),
	:global(html[data-nav-direction^='sheet'])::view-transition-new(root) {
		/* Both pages are opaque; the default blend for a cross-fade lightens the overlap. */
		mix-blend-mode: normal;
		animation: none;
	}

	:global(html[data-nav-direction='sheet-up'])::view-transition-new(root) {
		animation: 350ms cubic-bezier(0.33, 1, 0.68, 1) both sheet-in;
	}

	:global(html[data-nav-direction='sheet-down'])::view-transition-old(root) {
		z-index: 1;
		animation: 300ms cubic-bezier(0.32, 0, 0.67, 0) both sheet-out;
	}
</style>
