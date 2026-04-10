import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const token = req.nextauth.token;

    if (!token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    const role = token.role as string;

    if (pathname.startsWith("/admin") && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    if (pathname.startsWith("/leader") && !["ADMIN", "LEADER"].includes(role)) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    if (pathname.startsWith("/technician") && role !== "TECHNICIAN") {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    if (pathname.startsWith("/booking") && role !== "CUSTOMER") {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: ["/admin/:path*", "/leader/:path*", "/technician/:path*", "/booking/:path*"],
};
