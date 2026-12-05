export const money=c=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(c/100);
export const button='inline-flex items-center justify-center rounded-xl bg-amber-400 px-5 py-3 font-bold text-zinc-950 disabled:opacity-50';
export const field='w-full rounded-lg border border-zinc-700 bg-zinc-900 p-3 text-white';
export function Shell({title,children}){return <main className="min-h-screen bg-zinc-950 px-4 py-12 text-white"><div className="mx-auto max-w-3xl space-y-6"><h1 className="text-3xl font-black">{title}</h1>{children}</div></main>}
export function ErrorText({message}){return message?<p role="alert" className="rounded-lg border border-red-500/50 p-3 text-red-300">{message}</p>:null;}
