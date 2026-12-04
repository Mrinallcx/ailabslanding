import { NextResponse } from "next/server";
import { auth } from "@/auth";

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isTwoFactorPage = pathname.startsWith("/sign-in/two-factor");
  const isAccount = pathname.startsWith("/account");
  const twoFactorRequired = req.auth?.twoFactorRequired === true;

  if (!req.auth && (isAccount || isTwoFactorPage)) {
    const signInUrl = new URL("/sign-in", req.nextUrl.origin);
    if (isAccount) {
      signInUrl.searchParams.set("callbackUrl", pathname);
    }
    return NextResponse.redirect(signInUrl);
  }

  if (req.auth && twoFactorRequired && isAccount) {
    return NextResponse.redirect(
      new URL("/sign-in/two-factor", req.nextUrl.origin),
    );
  }

  if (req.auth && !twoFactorRequired && isTwoFactorPage) {
    return NextResponse.redirect(new URL("/account", req.nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/account", "/account/:path*", "/sign-in/two-factor"],
};