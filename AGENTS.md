<!-- LOVABLE:BEGIN -->

> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

<!-- LOVABLE:END -->

- Keep the OpenSea tool as public, read-only TanStack server routes with a fixed NFT contract and bounded pagination; this adds external access without redesigning the gallery.
- Use the OpenSea SDK for development-time manifest validation and wallet registration only; keep signing and its CLI dependencies out of the app runtime.
- Do not serve a registrable manifest until a real owner wallet is configured; this prevents accidental registration to a placeholder address.
- Keep Router and Router Core deduplicated at the versions required by React Start; multiple copies break SSR context and server-route type augmentation.
