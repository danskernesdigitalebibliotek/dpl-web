// PubHub is shut down, so this route no longer calls it. Browsers still
// running a bundle from before that would otherwise reach it through here.
export const POST = () => new Response("Gone", { status: 410 })
