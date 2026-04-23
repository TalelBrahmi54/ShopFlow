import { NextResponse } from 'next/server';

// Routes protégées et leurs rôles requis
const PROTECTED_ROUTES = {
    '/admin': ['ADMIN'],
    '/seller': ['SELLER', 'ADMIN'],
    '/commandes': ['CUSTOMER', 'SELLER', 'ADMIN'],
    '/commande': ['CUSTOMER', 'SELLER', 'ADMIN'],
};

export function middleware(request) {
    const { pathname } = request.nextUrl;

    // Trouver si la route est protégée
    const matchedRoute = Object.keys(PROTECTED_ROUTES).find((route) =>
        pathname.startsWith(route)
    );

    if (!matchedRoute) return NextResponse.next();

    // Lire le token et le rôle depuis les cookies
    const accessToken = request.cookies.get('accessToken')?.value;
    const userRole = request.cookies.get('userRole')?.value;

    // Non authentifié → rediriger vers login
    if (!accessToken) {
        const loginUrl = new URL('/auth/login', request.url);
        loginUrl.searchParams.set('redirect', pathname);
        return NextResponse.redirect(loginUrl);
    }

    // Rôle insuffisant → rediriger vers catalogue
    const allowedRoles = PROTECTED_ROUTES[matchedRoute];
    if (!allowedRoles.includes(userRole)) {
        return NextResponse.redirect(new URL('/catalogue', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/admin/:path*', '/seller/:path*', '/commandes/:path*', '/commande/:path*'],
};
