"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createBrowserSupabase } from "@/lib/supabase/browser";

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const supabase = createBrowserSupabase();
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    if (signInError) {
      /* Hangi alanin yanlis oldugu SOYLENMIYOR: "boyle bir kullanici yok"
         demek, hesap sayimina (enumeration) kapi acar. */
      setError("E-posta veya parola hatalı.");
      return;
    }

    startTransition(() => {
      router.replace(next && next.startsWith("/admin") ? next : "/admin");
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="mt-6 flex flex-col gap-3">
      <label className="flex flex-col gap-1.5">
        <span className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-steel">
          E-posta
        </span>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="username"
          className="rounded-lg border border-ash bg-black/60 px-3 py-2.5 text-[0.875rem] text-paper
                     outline-none transition-colors focus:border-brand/60 focus-visible:ring-2 focus-visible:ring-brand"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-steel">
          Parola
        </span>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
          className="rounded-lg border border-ash bg-black/60 px-3 py-2.5 text-[0.875rem] text-paper
                     outline-none transition-colors focus:border-brand/60 focus-visible:ring-2 focus-visible:ring-brand"
        />
      </label>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-[0.8125rem] text-red-300"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 rounded-lg bg-brand px-4 py-2.5 font-display text-[0.75rem] font-bold uppercase
                   tracking-[0.14em] text-void transition-colors hover:bg-brand-bright
                   disabled:cursor-not-allowed disabled:opacity-60
                   outline-none focus-visible:ring-2 focus-visible:ring-paper"
      >
        {pending ? "Giriş yapılıyor…" : "Giriş yap"}
      </button>
    </form>
  );
}
