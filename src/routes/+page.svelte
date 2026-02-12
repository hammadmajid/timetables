<script lang="ts">
	import { SECTIONS_DATA, SECTIONS, buildNormalizedData, findValidVariations, getConflictPairs, getUniqueDays, type NormalizedSlot, type ConflictPair } from '$lib/data';
	import Card from '$lib/components/ui/card/card.svelte';
	import CardHeader from '$lib/components/ui/card/card-header.svelte';
	import CardContent from '$lib/components/ui/card/card-content.svelte';
	import Badge from '$lib/components/ui/badge/badge.svelte';
	import TimetableGrid from '$lib/components/TimetableGrid.svelte';
	import { AlertCircle, CheckCircle2 } from 'lucide-svelte';

	// Reactive state using $state rune
	let selectedSections = $state({
		DE: '5A',
		OS: '5A',
		GT: '5A',
		SE: '5A',
		CC: '5A',
		LAB: '5A'
	});

	let dayFilter = $state<number | null>(null);

	// Build normalized data for all sections
	let normalizedSectionsData = $state(
		(() => ({
			'5A': buildNormalizedData('5A'),
			'5B': buildNormalizedData('5B'),
			'5C': buildNormalizedData('5C')
		}))()
	);

	// Compute variations whenever selected sections change (using $derived)
	let variations = $derived.by(() => {
		return findValidVariations(normalizedSectionsData);
	});

	// Filter current selection's schedule
	let currentSchedule = $derived.by(() => {
		const allSlots: NormalizedSlot[] = [];
		const subjs = ['DE', 'OS', 'GT', 'SE', 'CC', 'LAB'];
		
		for (const subj of subjs) {
			const sec = selectedSections[subj as keyof typeof selectedSections];
			const slots = normalizedSectionsData[sec as keyof typeof normalizedSectionsData].filter((s: NormalizedSlot) => s.subj === subj);
			allSlots.push(...slots);
		}
		return allSlots;
	});

	// Check if current selection has clash and get conflict details
	let conflictPairs = $derived.by(() => {
		return getConflictPairs(currentSchedule);
	});

	let hasClashInSelection = $derived.by(() => {
		return conflictPairs.length > 0;
	});

	// Compute stats
	let stats = $derived.by(() => ({
		total: variations.length,
		hasClash: hasClashInSelection,
		selectionSignature: `${selectedSections.DE}${selectedSections.OS}${selectedSections.GT}${selectedSections.SE}${selectedSections.CC}${selectedSections.LAB}`
	}));

	// Filter variations by days per week
	let filteredVariations = $derived.by(() => {
		if (!dayFilter) return variations;
		return variations.filter(v => v.daysPerWeek === dayFilter);
	});

	// Get available day counts for filter buttons
	let availableDayCounts = $derived.by(() => {
		const counts = new Set(variations.map(v => v.daysPerWeek));
		return Array.from(counts).sort((a, b) => a - b);
	});

	// Reference timetables
	let ref5A = $derived(normalizedSectionsData['5A']);
	let ref5B = $derived(normalizedSectionsData['5B']);
	let ref5C = $derived(normalizedSectionsData['5C']);

	function changeSection(subject: string, section: string) {
		selectedSections[subject as keyof typeof selectedSections] = section;
	}
</script>

<div class="min-h-screen bg-background p-4 md:p-8">
	<div class="max-w-7xl mx-auto space-y-8">
		<!-- Header -->
		<div class="space-y-2">
			<h1 class="text-4xl font-bold tracking-tight">BSCS 5th Semester Scheduler</h1>
			<p class="text-lg text-muted-foreground">
				Explore clash-free schedule combinations for sections 5A, 5B, and 5C
			</p>
		</div>

		<!-- Section Selector -->
		<Card>
			<CardHeader>
				<h2 class="text-xl font-semibold">Choose Your Schedule</h2>
			</CardHeader>
			<CardContent class="space-y-6">
				<div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
					{#each ['DE', 'OS', 'GT', 'SE', 'CC', 'LAB'] as subject (subject)}
						<fieldset class="space-y-2">
							<legend class="text-sm font-medium">{subject}</legend>
							<div class="flex flex-col gap-2">
								{#each SECTIONS as section (section)}
									<button
										onclick={() => changeSection(subject, section)}
										class={`px-3 py-2 rounded text-sm font-medium transition-colors ${
											selectedSections[subject as keyof typeof selectedSections] === section
												? 'bg-primary text-primary-foreground'
												: 'border border-input bg-background hover:bg-accent'
										}`}
									>
										{section}
									</button>
								{/each}
							</div>
						</fieldset>
					{/each}
				</div>

				<!-- Status -->
				<div class="pt-4 border-t space-y-3">
					{#if stats.hasClash}
						<div class="flex items-start gap-3 p-3 bg-destructive/10 rounded-lg border border-destructive/20">
							<AlertCircle class="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" />
							<div>
								<p class="font-medium text-sm text-destructive">Schedule Conflict</p>
								<p class="text-xs text-destructive/80 mt-1">This selection has overlapping classes. Choose a different combination.</p>
							</div>
						</div>
					{:else}
						<div class="flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
							<CheckCircle2 class="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
							<div>
								<p class="font-medium text-sm text-green-900">No Conflicts</p>
								<p class="text-xs text-green-800 mt-1">This schedule combination is valid!</p>
							</div>
						</div>
					{/if}

					<!-- Days per Week Filter -->
					<div class="space-y-2">
						<p class="text-sm font-medium">Filter by days per week:</p>
						<div class="flex gap-2 flex-wrap">
							{#each availableDayCounts as dayCount (dayCount)}
								<button
									onclick={() => dayFilter = dayCount === dayFilter ? null : dayCount}
									class={`px-3 py-1 rounded text-sm font-medium transition-colors ${
										dayFilter === dayCount
											? 'bg-blue-600 text-white'
											: 'border border-input bg-background hover:bg-accent'
									}`}
								>
									{dayCount} days ({variations.filter(v => v.daysPerWeek === dayCount).length})
								</button>
							{/each}
						</div>
					</div>
				</div>
			</CardContent>
		</Card>

		<!-- Current Selection Schedule -->
		<Card>
			<CardHeader>
				<div class="flex items-center justify-between">
					<h2 class="text-xl font-semibold">Your Schedule</h2>
					<div class="flex gap-1 flex-wrap">
						{#each ['DE', 'OS', 'GT', 'SE', 'CC', 'LAB'] as subject (subject)}
							<Badge variant="outline">
								{subject}: {selectedSections[subject as keyof typeof selectedSections]}
							</Badge>
						{/each}
					</div>
				</div>
			</CardHeader>
			<CardContent>
				<TimetableGrid classEvents={currentSchedule} conflicts={conflictPairs} />
				
				{#if conflictPairs.length > 0}
					<div class="mt-4 p-4 bg-red-50 rounded-lg border border-red-200">
						<h4 class="font-semibold text-red-900 text-sm mb-2">Conflicts detected:</h4>
						<ul class="space-y-1 text-sm text-red-800">
							{#each conflictPairs as pair (pair.slot1.subj + pair.slot2.subj + pair.slot1.startMin)}
								<li>
									<strong>{pair.slot1.subj}</strong> ({pair.slot1.start}-{pair.slot1.end}) 
									conflicts with 
									<strong>{pair.slot2.subj}</strong> ({pair.slot2.start}-{pair.slot2.end}) 
									on {pair.slot1.day}
								</li>
							{/each}
						</ul>
					</div>
				{/if}
			</CardContent>
		</Card>

		<!-- Reference Timetables -->
		<div class="space-y-4">
			<h2 class="text-xl font-bold">Reference Timetables</h2>
			<div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{#each [['5A', ref5A], ['5B', ref5B], ['5C', ref5C]] as [section, schedule] (section)}
					<Card>
						<CardHeader>
							<h3 class="font-semibold">Section {section}</h3>
						</CardHeader>
						<CardContent>
							<TimetableGrid classEvents={schedule} />
						</CardContent>
					</Card>
				{/each}
			</div>
		</div>

		<!-- Valid Variations -->
		<div class="space-y-4">
			<div class="flex items-center justify-between">
				<h2 class="text-xl font-bold">Valid Schedule Combinations</h2>
				<div class="flex gap-2">
					<Badge variant={stats.total > 0 ? 'default' : 'destructive'}>
						{filteredVariations.length} shown
					</Badge>
					{#if dayFilter}
						<Badge variant="secondary">
							{dayFilter} days filter active
						</Badge>
					{/if}
				</div>
			</div>

			{#if stats.total === 0}
				<Card>
					<CardContent class="pt-8 pb-8 text-center">
						<AlertCircle class="h-12 w-12 text-muted-foreground mx-auto mb-4" />
						<p class="text-muted-foreground">No clash-free combinations found.</p>
						<p class="text-sm text-muted-foreground mt-2">
							The Saturday lab schedule creates conflicts with all other possible combinations.
						</p>
					</CardContent>
				</Card>
			{:else if filteredVariations.length === 0}
				<Card>
					<CardContent class="pt-8 pb-8 text-center">
						<AlertCircle class="h-12 w-12 text-muted-foreground mx-auto mb-4" />
						<p class="text-muted-foreground">No combinations with {dayFilter} days.</p>
						<p class="text-sm text-muted-foreground mt-2">
							Try selecting a different day count filter.
						</p>
					</CardContent>
				</Card>
			{:else}
				<div class="grid gap-6">
					{#each filteredVariations as variation, idx (idx)}
						<Card>
							<CardHeader>
								<div class="flex items-center justify-between gap-4 flex-wrap">
									<div class="flex items-center gap-4">
										<h3 class="font-semibold">Option {idx + 1}</h3>
										<Badge variant="outline">
											{variation.daysPerWeek} days: {variation.uniqueDays.join(', ')}
										</Badge>
									</div>
									<div class="flex gap-2 flex-wrap">
										{#each ['DE', 'OS', 'GT', 'SE', 'CC', 'LAB'] as subject (subject)}
											<Badge variant="secondary">
												{subject}: {variation.selection[subject]}
											</Badge>
										{/each}
									</div>
								</div>
							</CardHeader>
							<CardContent>
								<TimetableGrid classEvents={variation.allSlots} />
							</CardContent>
						</Card>
					{/each}
				</div>
			{/if}
		</div>
	</div>
</div>
