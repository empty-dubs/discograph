<script lang="ts">
    interface Props {
        message: string;
    }

    let { message }: Props = $props();
</script>

<div class="flex min-h-0 flex-1 flex-col items-center justify-center px-4 text-center">
	<p class="text-muted m-0 text-sm">{message}</p>
</div>
