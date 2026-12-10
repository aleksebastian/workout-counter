<script lang="ts">
	import { onDestroy } from 'svelte';
	import { fade } from 'svelte/transition';
	import { user } from '$lib/data';
	import { session } from '$lib/session.svelte';
	import { setPageNav } from '$lib/nav.svelte';
	import { applyTheme } from '$lib/logic/theme';
	import { pwa } from '$lib/logic/pwa.svelte';
	import type { Duration, Preferences } from '$lib/types';
	import { deleteAccount } from '$lib/logic/auth';
	import { toaster } from '$lib/toast.svelte';
	import ConfirmationDialog from '$lib/components/ConfirmationDialog.svelte';

	/**
	 * Plain settings — no longer an onboarding gate. New accounts get sensible
	 * defaults written at username-claim time and land straight in the app, so
	 * this page only ever edits an existing set of preferences.
	 */

	setPageNav(
		() => 'Preferences',
		() => '/'
	);

	// Local copy, seeded once. Re-syncing from Firestore on every snapshot would
	// fight the user mid-edit, since our own debounced write echoes back.
	let draft = $state<Preferences>({ ...session.prefs });
	let seeded = false;
	$effect(() => {
		if (seeded || !session.data) return;
		seeded = true;
		draft = { ...session.prefs };
	});

	// Theme previews live as you tap; everything else only matters once saved.
	$effect(() => applyTheme(draft.theme));

	let timerPreview = $derived(
		`${draft.timer.minutes}:${draft.timer.seconds < 10 ? '0' : ''}${draft.timer.seconds}`
	);

	// Rest ranges by training goal. Tapping one sets a sensible midpoint; a
	// custom time that falls between ranges simply highlights none of them.
	const GOALS = [
		{
			label: 'Endurance',
			range: '30–60s',
			blurb: 'Short rests keep your heart rate up and build stamina',
			minutes: 0,
			seconds: 45,
			min: 30,
			max: 60
		},
		{
			label: 'Hypertrophy',
			range: '1–2 min',
			blurb: 'Enough recovery to push near failure again — best for muscle growth',
			minutes: 1,
			seconds: 30,
			min: 61,
			max: 120
		},
		{
			label: 'Strength',
			range: '3–5 min',
			blurb: 'Full recovery so heavy lifts stay heavy',
			minutes: 3,
			seconds: 0,
			min: 180,
			max: 300
		}
	] as const;

	let timerTotal = $derived((draft.timer.minutes || 0) * 60 + (draft.timer.seconds || 0));

	let saveState = $state<'idle' | 'saved'>('idle');
	let debounce: ReturnType<typeof setTimeout> | undefined;
	let savedFade: ReturnType<typeof setTimeout> | undefined;

	// A cleared number input binds as null, not NaN — which used to slip through
	// as 0 and could silently save a 0:00 timer.
	function clamp(n: unknown, min: number, max: number, fallback: number): number {
		return typeof n === 'number' && Number.isFinite(n)
			? Math.min(max, Math.max(min, Math.round(n)))
			: fallback;
	}

	/** The typed duration, or the saved one when it's blank or 0:00 — the switch turns it off. */
	function cleanTimer(): Duration {
		const saved = session.prefs.timer;
		const minutes = clamp(draft.timer.minutes, 0, 59, saved.minutes);
		const seconds = clamp(draft.timer.seconds, 0, 59, saved.seconds);
		return minutes * 60 + seconds > 0 ? { minutes, seconds } : saved;
	}

	/** Puts the saved value back into a field left blank, so it never shows empty. */
	function fillBlanks() {
		const saved = session.prefs.timer;
		draft.timer = {
			minutes: clamp(draft.timer.minutes, 0, 59, saved.minutes),
			seconds: clamp(draft.timer.seconds, 0, 59, saved.seconds)
		};
	}

	/**
	 * Sends the draft. Not awaited by anyone: the change applies locally at
	 * once, but offline the write only settles once back online. A failure
	 * shows its own toast.
	 */
	function writeDraft() {
		debounce = undefined;
		return user.setPreferences({
			timer: cleanTimer(),
			timerEnabled: draft.timerEnabled,
			theme: draft.theme,
			weightUnit: draft.weightUnit,
			distanceUnit: draft.distanceUnit,
			weekStart: draft.weekStart,
			weeklyGoal: clamp(draft.weeklyGoal, 1, 7, 3),
			streaksEnabled: draft.streaksEnabled
		});
	}

	function save() {
		const write = writeDraft();
		saveState = 'saved';
		clearTimeout(savedFade);
		savedFade = setTimeout(() => (saveState = 'idle'), 1000);
		write.then((ok) => {
			if (!ok) saveState = 'idle';
		});
	}

	// Leaving within the debounce still saves the last change; there's no
	// "Saved" left to show.
	onDestroy(() => {
		clearTimeout(savedFade);
		if (debounce === undefined) return;
		clearTimeout(debounce);
		void writeDraft();
	});

	/** Every control calls this; writes coalesce while the user is still tapping. */
	function autoSave() {
		clearTimeout(debounce);
		debounce = setTimeout(save, 600);
	}

	// ── Notifications ──────────────────────────────────────────────────────────
	// Shared with the home checklist, so both always show the same state.
	let notifStatus = $derived(pwa.notifStatus);

	// ── Account ─────────────────────────────────────────────────────────────────
	let deleteDialog = $state<HTMLDialogElement>()!;
	let deleting = $state(false);

	async function confirmDelete() {
		deleting = true;
		try {
			await deleteAccount();
		} catch (e) {
			const msg = e instanceof Error ? e.message : '';
			// Closing Google's sheet is a change of mind, not an error.
			if (!msg.includes('popup-closed-by-user') && !msg.includes('cancelled')) {
				toaster.error(msg || "Couldn't delete your account");
			}
		} finally {
			deleting = false;
		}
	}
</script>

{#snippet row(title: string, blurb: string)}
	<div>
		<p class="font-medium">{title}</p>
		<p class="text-base-content/65 text-xs">{blurb}</p>
	</div>
{/snippet}

<div class="mx-auto flex w-full max-w-lg flex-col gap-6">
	<section class="flex flex-col gap-3">
		<!-- "Saved" shares the first heading's line rather than reserving an
		     empty row of its own above everything. -->
		<div class="flex h-5 items-center justify-between">
			<p class="text-base-content/65 text-xs font-semibold tracking-widest uppercase">Appearance</p>
			{#if saveState === 'saved'}
				<span
					class="text-success-strong text-sm font-semibold whitespace-nowrap"
					in:fade={{ duration: 200 }}
					out:fade={{ duration: 150 }}
				>
					✓ Saved
				</span>
			{/if}
		</div>
		<div class="bg-base-200 flex items-center justify-between gap-4 rounded-2xl px-4 py-4">
			{@render row('Theme', 'App colour scheme')}
			<div class="join">
				{#each [['light', 'Light'], ['system', 'System'], ['dark', 'Dark']] as const as [value, label] (value)}
					<button
						type="button"
						class="btn btn-sm join-item tap-target"
						class:btn-primary={draft.theme === value}
						aria-pressed={draft.theme === value}
						onclick={() => {
							draft.theme = value;
							autoSave();
						}}
					>
						{label}
					</button>
				{/each}
			</div>
		</div>
	</section>

	<section class="flex flex-col gap-3">
		<p class="text-base-content/65 text-xs font-semibold tracking-widest uppercase">Training</p>

		<div class="bg-base-200 flex items-center justify-between gap-4 rounded-2xl px-4 py-4">
			{@render row('Weight unit', 'Used across all exercises')}
			<div class="join">
				{#each ['lbs', 'kg'] as const as value (value)}
					<button
						type="button"
						class="btn btn-sm join-item tap-target px-6"
						class:btn-primary={draft.weightUnit === value}
						aria-pressed={draft.weightUnit === value}
						onclick={() => {
							draft.weightUnit = value;
							autoSave();
						}}
					>
						{value === 'lbs' ? 'lb' : value}
					</button>
				{/each}
			</div>
		</div>

		<div class="bg-base-200 flex items-center justify-between gap-4 rounded-2xl px-4 py-4">
			{@render row('Distance unit', 'For runs, rides and rows')}
			<div class="join">
				{#each ['km', 'mi'] as const as value (value)}
					<button
						type="button"
						class="btn btn-sm join-item tap-target px-6"
						class:btn-primary={draft.distanceUnit === value}
						aria-pressed={draft.distanceUnit === value}
						onclick={() => {
							draft.distanceUnit = value;
							autoSave();
						}}
					>
						{value}
					</button>
				{/each}
			</div>
		</div>

		<div class="bg-base-200 flex flex-col gap-4 rounded-2xl px-4 py-4">
			<div class="flex items-center justify-between gap-3">
				{@render row('Global rest timer', 'Counts down after each set you record')}
				<div class="flex shrink-0 items-center gap-3">
					{#if draft.timerEnabled}
						<span class="text-primary-strong text-2xl font-black tabular-nums">{timerPreview}</span>
					{/if}
					<!-- The label pads the 24pt toggle out to a 44pt touch area. -->
					<label class="-m-2.5 flex shrink-0 p-2.5">
						<input
							type="checkbox"
							class="toggle toggle-primary"
							aria-label="Global rest timer"
							bind:checked={draft.timerEnabled}
							onchange={autoSave}
						/>
					</label>
				</div>
			</div>
			<p class="text-base-content/65 -mt-2 text-xs">
				Routines with their own rest timer use that instead.
			</p>
			{#if draft.timerEnabled}
				<div class="flex flex-col gap-2">
					{#each GOALS as goal (goal.label)}
						{@const active = timerTotal >= goal.min && timerTotal <= goal.max}
						<button
							type="button"
							class={[
								'flex flex-col gap-0.5 rounded-xl border px-3 py-2.5 text-left transition-colors',
								active ? 'border-primary bg-primary/10' : 'border-base-content/10'
							]}
							aria-pressed={active}
							onclick={() => {
								draft.timer = { minutes: goal.minutes, seconds: goal.seconds };
								autoSave();
							}}
						>
							<span class="flex items-baseline justify-between gap-3">
								<span class="text-sm font-medium" class:text-primary-strong={active}>
									{goal.label}
								</span>
								<span class="text-primary-strong text-sm font-semibold tabular-nums">
									{goal.range}
								</span>
							</span>
							<span class="text-base-content/65 text-xs">{goal.blurb}</span>
						</button>
					{/each}
				</div>
				<p class="text-base-content/65 -mb-2 text-xs">Or set your own</p>
				<div class="flex items-center gap-3">
					<div class="flex flex-1 items-center gap-2">
						<input
							type="number"
							aria-label="Rest minutes"
							class="input input-bordered w-full text-center"
							bind:value={draft.timer.minutes}
							min="0"
							max="59"
							oninput={autoSave}
							onblur={fillBlanks}
							onfocus={(e) => (e.currentTarget as HTMLInputElement).select()}
						/>
						<span class="text-base-content/65 text-sm">min</span>
					</div>
					<span class="text-base-content/30 text-xl font-bold">:</span>
					<div class="flex flex-1 items-center gap-2">
						<input
							type="number"
							aria-label="Rest seconds"
							class="input input-bordered w-full text-center"
							bind:value={draft.timer.seconds}
							min={draft.timer.minutes === 0 ? 1 : 0}
							max="59"
							oninput={autoSave}
							onblur={fillBlanks}
							onfocus={(e) => (e.currentTarget as HTMLInputElement).select()}
						/>
						<span class="text-base-content/65 text-sm">sec</span>
					</div>
				</div>
			{/if}
		</div>
	</section>

	<section class="flex flex-col gap-3">
		<p class="text-base-content/65 text-xs font-semibold tracking-widest uppercase">Streaks</p>

		<div class="bg-base-200 flex items-center justify-between gap-4 rounded-2xl px-4 py-4">
			{@render row('Week starts on', 'Defines the start of each streak week')}
			<div class="join">
				{#each [[0, 'Sun'], [1, 'Mon']] as const as [value, label] (value)}
					<button
						type="button"
						class="btn btn-sm join-item tap-target px-5"
						class:btn-primary={draft.weekStart === value}
						aria-pressed={draft.weekStart === value}
						onclick={() => {
							draft.weekStart = value;
							autoSave();
						}}
					>
						{label}
					</button>
				{/each}
			</div>
		</div>

		<div class="bg-base-200 flex items-center justify-between gap-4 rounded-2xl px-4 py-4">
			{@render row('Streak tracking', 'Show streak stats on your dashboard')}
			<label class="-m-2.5 flex shrink-0 p-2.5">
				<input
					type="checkbox"
					class="toggle toggle-primary"
					aria-label="Streak tracking"
					bind:checked={draft.streaksEnabled}
					onchange={autoSave}
				/>
			</label>
		</div>

		<!-- The day counts get a row of their own under the label, so each is a
		     full 44pt target; beside the label they had room for 24pt. -->
		<div
			class="bg-base-200 flex flex-col gap-3 rounded-2xl px-4 py-4 transition-opacity"
			class:opacity-40={!draft.streaksEnabled}
		>
			{@render row('Weekly goal', 'Days/week needed to earn a streak')}
			<div class="join grid grid-cols-7">
				{#each [1, 2, 3, 4, 5, 6, 7] as n (n)}
					<button
						type="button"
						class={[
							'btn join-item h-11 px-0',
							// Still shown while streaks are off: the card fades, the choice stays visible.
							draft.weeklyGoal === n &&
								'btn-primary disabled:bg-primary disabled:text-primary-content'
						]}
						aria-pressed={draft.weeklyGoal === n}
						disabled={!draft.streaksEnabled}
						onclick={() => {
							draft.weeklyGoal = n;
							autoSave();
						}}
					>
						{n}
					</button>
				{/each}
			</div>
		</div>
	</section>

	{#if notifStatus && notifStatus !== 'unsupported'}
		<section class="flex flex-col gap-3">
			<p class="text-base-content/65 text-xs font-semibold tracking-widest uppercase">
				Notifications
			</p>
			<div class="bg-base-200 flex items-center justify-between gap-4 rounded-2xl px-4 py-4">
				{@render row('Rest Timer Alerts', 'Notify you when rest ends, even if you leave the app')}
				{#if notifStatus === 'granted'}
					<span class="badge badge-success badge-lg">On</span>
				{:else if notifStatus === 'needs-install'}
					<p class="text-base-content/65 max-w-36 text-right text-xs">
						Add SetCount to your Home Screen to turn this on
					</p>
				{:else if notifStatus === 'denied'}
					<div class="text-right">
						<span class="badge badge-ghost badge-lg">Blocked</span>
						<p class="text-base-content/65 mt-1 text-xs">Allow in Settings</p>
					</div>
				{:else}
					<button class="btn btn-primary btn-sm" onclick={() => pwa.requestNotifications()}>
						Enable
					</button>
				{/if}
			</div>
		</section>
	{/if}

	<section class="flex flex-col gap-3 pb-4">
		<p class="text-base-content/65 text-xs font-semibold tracking-widest uppercase">Account</p>
		<div class="bg-base-200 flex items-center justify-between gap-4 rounded-2xl px-4 py-4">
			{@render row('Delete account', 'Removes your exercises, history and username for good')}
			<button
				class="btn btn-error btn-outline btn-sm"
				disabled={deleting}
				onclick={() => deleteDialog?.showModal()}
			>
				{#if deleting}<span class="loading loading-spinner loading-xs"></span>{/if}
				Delete
			</button>
		</div>
	</section>
</div>

<ConfirmationDialog
	bind:dialog={deleteDialog}
	header="Delete your account?"
	content="You'll confirm with Google, then every exercise, routine, program and logged set is deleted and @{session
		.data?.username ?? 'your username'} is released. This can't be undone."
	actionLabel="Delete account"
	destructive
	onclose={(e) => {
		if ((e.target as HTMLDialogElement).returnValue === 'default') confirmDelete();
	}}
/>
