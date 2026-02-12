<script lang="ts">
	import { DAYS, type NormalizedSlot, type ConflictPair, SUBJECTS } from '$lib/data';
	import { cn } from '$lib/utils';

	interface Props {
		classEvents: NormalizedSlot[];
		conflicts?: ConflictPair[];
	}

	let { classEvents, conflicts = [] }: Props = $props();

	const START_HOUR = 8;
	const END_HOUR = 21;
	const ROWS = (END_HOUR - START_HOUR) * 2;

	const SUBJECT_STYLES: Record<string, string> = {
		DE: 'bg-blue-50 border-l-blue-600 text-blue-900',
		OS: 'bg-purple-50 border-l-purple-600 text-purple-900',
		GT: 'bg-green-50 border-l-green-600 text-green-900',
		SE: 'bg-orange-50 border-l-orange-600 text-orange-900',
		CC: 'bg-pink-50 border-l-pink-600 text-pink-900',
		LAB: 'bg-slate-100 border-l-slate-600 text-slate-900'
	};

	function formatTime(hour: number, minute: number): string {
		const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
		const period = hour >= 12 ? 'PM' : 'AM';
		return `${displayHour}:${minute.toString().padStart(2, '0')} ${period}`;
	}

	function getEventsAtTime(dayIndex: number, min: number): NormalizedSlot[] {
		const dayName = DAYS[dayIndex];
		return classEvents.filter(e => e.day === dayName && Math.abs(e.startMin - min) < 1);
	}

	function getSpanRows(duration: number): number {
		return Math.ceil(duration / 30);
	}

	function isEventInConflict(event: NormalizedSlot): boolean {
		return conflicts.some(
			c => (c.slot1 === event || c.slot2 === event) || 
				 (c.slot1.subj === event.subj && c.slot1.startMin === event.startMin && c.slot1.day === event.day) ||
				 (c.slot2.subj === event.subj && c.slot2.startMin === event.startMin && c.slot2.day === event.day)
		);
	}
</script>

<div class="overflow-x-auto border rounded-lg">
	<div class="grid gap-0 min-w-fit text-xs" style="grid-template-columns: 70px repeat(6, minmax(100px, 1fr));">
		<!-- Header row -->
		<div class="bg-muted/50 border-b border-r sticky left-0 z-30"></div>
		{#each ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as day (day)}
			<div class="bg-muted/50 border-b border-r p-2 font-semibold text-center text-muted-foreground sticky top-0 z-20">
				{day}
			</div>
		{/each}

		<!-- Time rows -->
		{#each Array.from({ length: ROWS }) as _, i (i)}
			{@const min = START_HOUR * 60 + i * 30}
			{@const h = Math.floor(min / 60)}
			{@const m = min % 60}

			<!-- Time label -->
			<div class="bg-muted/30 border-b border-r p-2 text-right text-muted-foreground text-xs sticky left-0 z-20 font-mono">
				{#if m === 0}
					<span>{formatTime(h, m)}</span>
				{/if}
			</div>

			<!-- Day cells -->
			{#each Array.from({ length: 6 }) as _, dayIndex (dayIndex)}
				<div class="border-b border-r relative min-h-8 bg-white">
					{#each getEventsAtTime(dayIndex, min) as event (event.subj + event.section + event.startMin)}
						{@const duration = event.endMin - event.startMin}
						{@const spanRows = getSpanRows(duration)}
						{@const style = `grid-row: span ${spanRows}`}
						{@const hasConflict = isEventInConflict(event)}

						<div
							class={cn(
								'absolute inset-x-0 mx-0.5 top-0 z-10 p-1 border-l-4 rounded-sm text-xs leading-tight overflow-hidden',
								hasConflict ? 'border-2 border-red-500 ring-2 ring-red-300' : 'border-l-4',
								SUBJECT_STYLES[event.subj],
								hasConflict && 'opacity-75'
							)}
							style="height: calc({spanRows * 2}rem - 2px);"
							title={hasConflict ? 'This class has a conflict' : ''}
						>
							<div class="font-semibold truncate">{event.subj}</div>
							<div class="text-xs opacity-75">{event.section}</div>
							<div class="text-[10px] opacity-60">{event.start}</div>
							{#if hasConflict}
								<div class="text-[10px] font-semibold text-red-600">⚠ Conflict</div>
							{/if}
						</div>
					{/each}
				</div>
			{/each}
		{/each}
	</div>
</div>

<style>
	:global(.bg-muted\/50) {
		background-color: hsl(var(--muted) / 0.5);
	}
	:global(.bg-muted\/30) {
		background-color: hsl(var(--muted) / 0.3);
	}
</style>
