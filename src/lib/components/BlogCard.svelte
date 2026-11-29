<script lang="ts">
	import type { PostAPIResponse } from '$lib/types'
	export let post: PostAPIResponse
</script>

<div class="card rounded-lg shadow-lg">
	{#if post.metadata.cover}
		<img src={post.metadata.cover} alt={post.metadata.title} class="w-full rounded-t-lg" />
	{/if}
	<div class="px-8 py-6 pt-6">
		<h2 class="mb-0">{post.metadata.title}</h2>
		<p class="font-bold mb-2">{post.metadata.time}</p>
		<p>{post.metadata.description}</p>
		{#each post.metadata.tags as tag}
			<span class="tag text-sm inline-block mr-2 px-2 py-1 rounded-md mb-1 {tag.styling}">{tag.text}</span>
		{/each}
		<p class="mt-3 mb-0"><a href={post.path} target={post.path.startsWith("/") ? "_self" : "_blank"} aria-label="{post.metadata.title} Blog Post">Read More ></a></p>
	</div>
</div>
