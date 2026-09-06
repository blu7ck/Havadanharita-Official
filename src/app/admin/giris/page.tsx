import { redirect } from "next/navigation";
import { LogoLockup } from "@/components/brand/Logo";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getAdminSession } from "@/lib/auth/session";
import { createSessionClient } from "@/lib/supabase/server";
import { signOut } from "../actions";
import { LoginForm } from "./LoginForm";

/**
 * Giris ekrani.
 *
 * Uc durumu ayirt ediyor:
 *  - Kurulum yapilmamis (Supabase anahtarlari yok)
 *  - Oturum acilmis ama kullanici yonetici degil
 *  - Giris bekleniyor
 *
 * Ikinci durum onemli: Auth'a kayitli olmak panele girmeye yetmiyor.
 * Proxy bu sayfada yonlendirme yapmiyor, karar burada veriliyor - aksi
 * halde yonetici olmayan kullanici /admin ile /admin/giris arasinda
 * sonsuz donguye giriyordu.
 */
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  if (!isSupabaseConfigured) {
    return (
      <Shell>
        <SetupNotice />
      </Shell>
    );
  }

  const session = await getAdminSession();
  if (session) redirect(next && next.startsWith("/admin") ? next : "/admin");

  const supabase = await createSessionClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    return (
      <Shell>
        <h1 className="font-display text-lg font-bold text-paper">Bu hesabın panel yetkisi yok</h1>
        <p className="mt-2 text-[0.875rem] leading-relaxed text-smoke">
          <span className="text-mist">{user.email}</span> ile giriş yapıldı, ancak bu hesap yönetici
          listesinde değil. Yetki, Supabase panelindeki <code className="text-brand">admins</code>{" "}
          tablosuna kayıt eklenerek verilir.
        </p>
        <form action={signOut} className="mt-6">
          <button
            type="submit"
            className="w-full rounded-lg border border-ash bg-graphite px-4 py-2.5 text-[0.875rem]
                       text-mist transition-colors hover:border-brand/50 hover:text-paper
                       outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            Çıkış yap
          </button>
        </form>
      </Shell>
    );
  }

  return (
    <Shell>
      <h1 className="font-display text-lg font-bold text-paper">Yönetim paneli</h1>
      <p className="mt-1.5 text-[0.8125rem] text-smoke">Devam etmek için giriş yapın.</p>
      <LoginForm next={next} />
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh place-items-center px-6 py-16">
      <div className="w-full max-w-sm">
        <LogoLockup markClass="h-12 w-auto" />
        <div className="mt-8 rounded-2xl border border-ash/70 bg-carbon/70 p-6">{children}</div>
      </div>
    </div>
  );
}

const ENV_SAMPLE = "NEXT_PUBLIC_SUPABASE_URL=...\nNEXT_PUBLIC_SUPABASE_ANON_KEY=...";

function SetupNotice() {
  return (
    <>
      <h1 className="font-display text-lg font-bold text-paper">Kurulum tamamlanmamış</h1>
      <p className="mt-2 text-[0.875rem] leading-relaxed text-smoke">
        Supabase bağlantı bilgileri tanımlı değil. Panelin açılabilmesi için proje kökünde{" "}
        <code className="text-brand">.env.local</code> dosyası oluşturulup şu iki değer girilmeli:
      </p>
      <pre className="mt-3 overflow-x-auto rounded-lg border border-ash/60 bg-black/60 p-3 text-[0.6875rem] leading-relaxed text-mist">
        {ENV_SAMPLE}
      </pre>
      <p className="mt-3 text-[0.75rem] leading-relaxed text-steel">
        Değerler Supabase panelinde Project Settings &rsaquo; API altında. Site bu bilgiler olmadan
        da çalışır; içeriği <code>src/data</code> altındaki dosyalardan okur.
      </p>
    </>
  );
}
