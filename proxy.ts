import { auth } from "@/auth";

export const proxy = auth((request) => {
  const isLoggedIn = !!request.auth;
  const isOnAdminPage = request.nextUrl.pathname.startsWith("/admin");

  if (isOnAdminPage && !isLoggedIn) {
    return Response.redirect(new URL("/login", request.nextUrl));
  }
});

export const config = {
  matcher: ["/admin/:path*"],
};
