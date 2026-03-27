import { NextResponse, type NextRequest } from "next/server";

/**
 * Next.js 16 request proxy entrypoint.
 *
 * Keep this as a pass-through to guarantee request handling never fails at the
 * edge/runtime layer. Auth/session checks are handled in server components and
 * actions (guards + server Supabase client).
 */
export function proxy(_request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
