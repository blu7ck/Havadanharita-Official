import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured } from "@/lib/supabase/env";

/**
 * Next 16'da `middleware.ts` yerine `proxy.ts`.
 *
 * Iki isi var:
 *
 * 1) Supabase oturum cerezini tazelemek. Sunucu bilesenleri cerez
 *    yazamadigi icin bu is buraya dusuyor; yapilmazsa oturum sessizce
 *    dusuyor ve kullanici rastgele cikis yemis gibi hissediyor.
 *
 * 2) Oturumsuz ziyaretciyi giris sayfasina yollamak. Bu YALNIZCA
 *    optimistik bir kontrol - yetki karari burada verilmiyor (bkz.
 *    lib/auth/session.ts). Proxy tam bir yetkilendirme cozumu degildir;
 *    Next dokumantasyonu da bunu acikca soyluyor.
 *
 * matcher yalnizca /admin altini kapsiyor: site sayfalari proxy'den hic
 * gecmiyor, dolayisiyla statik uretim ve hiz etkilenmiyor.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLoginPage = pathname.startsWith("/admin/giris");

  if (!isSupabaseConfigured) {
    /* Kurulum yapilmadan panel acilamaz; kullaniciya bos ekran yerine
       giris sayfasindaki kurulum uyarisi gosteriliyor. */
    return isLoginPage ? NextResponse.next() : NextResponse.redirect(new URL("/admin/giris", request.url));
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list, headers) => {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
        /* Oturum cerezi yazan yanit CDN'de onbelleklenmemeli - aksi halde
           bir kullanicinin jetonu baskasina servis edilebilir. */
        for (const [key, value] of Object.entries(headers ?? {})) response.headers.set(key, value);
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !isLoginPage) {
    const target = new URL("/admin/giris", request.url);
    target.searchParams.set("next", pathname);
    return NextResponse.redirect(target);
  }

  /* Oturum acmis kullaniciyi giris sayfasindan ITMIYORUZ. Auth'a kayitli
     ama `admins` tablosunda olmayan biri panele giremez; proxy onu /admin'e
     yollasa, /admin de onu giris sayfasina geri yollar ve sonsuz donguye
     girerdi. Karari giris sayfasi kendisi veriyor. */
  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
