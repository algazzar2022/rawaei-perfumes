'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Layers,
  Sparkles,
  Sliders,
  ShoppingBag,
  Users,
  Archive,
  TicketPercent,
  FileText,
  Search,
  Truck,
  UserCheck,
  Palette,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Compass,
  Video,
  Droplets,
  Shield,
} from 'lucide-react';

const MANAGER_ALLOWED_HREFS = [
  '/dbadminrawaei',
  '/dbadminrawaei/products',
  '/dbadminrawaei/fragrance-notes',
  '/dbadminrawaei/banners',
  '/dbadminrawaei/reviews',
  '/dbadminrawaei/featured',
  '/dbadminrawaei/orders',
  '/dbadminrawaei/customers',
  '/dbadminrawaei/inventory',
  '/dbadminrawaei/coupons',
];

const isRouteAllowed = (path: string, role?: string): boolean => {
  if (role === 'ADMIN') return true;
  if (path === '/dbadminrawaei') return true;
  return MANAGER_ALLOWED_HREFS.some(
    (allowed) => allowed !== '/dbadminrawaei' && (path === allowed || path.startsWith(allowed + '/'))
  );
};

const NAV_ITEMS = [
  { label: 'لوحة الإحصائيات (Dashboard)', href: '/dbadminrawaei', icon: LayoutDashboard },
  { label: 'إدارة المنتجات (Products)', href: '/dbadminrawaei/products', icon: Package },
  { label: 'مكتبة النوتات العطرية (Notes)', href: '/dbadminrawaei/fragrance-notes', icon: Droplets },
  { label: 'إدارة التصنيفات (Categories)', href: '/dbadminrawaei/categories', icon: Layers },
  { label: 'أقسام العطور (Him/Her/Unisex)', href: '/dbadminrawaei/gender-sections', icon: Compass },
  { label: 'البانرات والسلايدر والفيديو', href: '/dbadminrawaei/banners', icon: Sliders },
  { label: 'فيديوهات المؤثرين والعملاء', href: '/dbadminrawaei/reviews', icon: Video },
  { label: 'المنتجات المميزة (Featured)', href: '/dbadminrawaei/featured', icon: Sparkles },
  { label: 'إدارة الطلبات (Orders)', href: '/dbadminrawaei/orders', icon: ShoppingBag },
  { label: 'إدارة العملاء (Customers)', href: '/dbadminrawaei/customers', icon: Users },
  { label: 'إدارة المخزون (Inventory)', href: '/dbadminrawaei/inventory', icon: Archive },
  { label: 'الكوبونات والخصومات (Coupons)', href: '/dbadminrawaei/coupons', icon: TicketPercent },
  { label: 'صفحات الموقع (CMS Pages)', href: '/dbadminrawaei/pages', icon: FileText },
  { label: 'إعدادات SEO والأرشفة', href: '/dbadminrawaei/seo', icon: Search },
  { label: 'وسائل الشحن والدفع', href: '/dbadminrawaei/shipping-payment', icon: Truck },
  { label: 'المستخدمين والصلاحيات', href: '/dbadminrawaei/users', icon: UserCheck },
  { label: 'الهوية البصرية والألوان', href: '/dbadminrawaei/visual-identity', icon: Palette },
  { label: 'إعدادات الموقع العامة', href: '/dbadminrawaei/settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; role: string } | null>(null);
  const [authChecking, setAuthChecking] = useState(true);

  // Authenticate session on client
  useEffect(() => {
    if (pathname === '/dbadminrawaei/login') {
      setAuthChecking(false);
      return;
    }

    const checkAuth = async () => {
      try {
        const headers: Record<string, string> = {};
        if (typeof window !== 'undefined') {
          const token = localStorage.getItem('rawaei_admin_token');
          if (token) headers['Authorization'] = `Bearer ${token}`;
        }

        const res = await fetch('/api/auth/me', { headers });
        const data = await res.json();
        if (data.user) {
          setCurrentUser(data.user);
        } else {
          router.push('/dbadminrawaei/login');
        }
      } catch (err) {
        console.error('Auth verification error:', err);
        router.push('/dbadminrawaei/login');
      } finally {
        setAuthChecking(false);
      }
    };

    checkAuth();
  }, [pathname, router]);

  // Skip layout styling on /dbadminrawaei/login
  if (pathname === '/dbadminrawaei/login') {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('rawaei_admin_token');
      }
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/dbadminrawaei/login');
    } catch {
      router.push('/dbadminrawaei/login');
    }
  };

  // Route access protection: redirect unauthorized manager attempts back to dashboard
  useEffect(() => {
    if (!authChecking && currentUser) {
      if (!isRouteAllowed(pathname, currentUser.role)) {
        router.replace('/dbadminrawaei');
      }
    }
  }, [pathname, currentUser, authChecking, router]);

  // Loading state while checking auth
  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center gap-3 text-black" dir="rtl">
        <div className="w-10 h-10 border-4 border-[#C49A45]/30 border-t-[#C49A45] rounded-full animate-spin" />
        <span className="text-xs font-black tracking-wide text-black">جاري التحقق من الصلاحيات الإدارية...</span>
      </div>
    );
  }

  const isSuperAdmin = currentUser?.role === 'ADMIN';
  const displayedNavItems = isSuperAdmin
    ? NAV_ITEMS
    : NAV_ITEMS.filter((item) => MANAGER_ALLOWED_HREFS.includes(item.href));
  const hasAccess = isSuperAdmin || isRouteAllowed(pathname, currentUser?.role);

  return (
    <div className="admin-light min-h-screen flex bg-[#FAF8F5] text-black" dir="rtl">
      {/* 1. Sidebar for Desktop (Light Luxury Design) */}
      <aside className="hidden lg:flex w-72 flex-col justify-between bg-white border-l border-[#C49A45]/20 shadow-md z-30 flex-shrink-0">
        <div>
          {/* Logo / Brand Header */}
          <div className="p-6 border-b border-[#C49A45]/20 flex items-center gap-3.5 bg-gradient-to-r from-white to-[#FAF7F2]">
            <div className="relative w-14 h-14 flex-shrink-0">
              <Image
                src="/logo.png"
                alt="روائع للعطور"
                fill
                sizes="56px"
                className="object-contain"
                priority
              />
            </div>
            <div>
              <h2 className="text-lg font-black text-black">روائع للعطور</h2>
              <p className="text-[11px] tracking-wider text-black uppercase font-black">
                لوحة التحكم الإدارية
              </p>
            </div>
          </div>

          {/* Nav Items List (Natural flow without internal scrolling) */}
          <nav className="p-4 space-y-1">
            {displayedNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-[#DFC27A] via-[#C49A45] to-[#98702B] text-black shadow-md'
                      : 'text-black hover:bg-[#FAF7F2] hover:text-black'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-black' : 'text-black'}`} />
                  <span className="text-black">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer controls */}
        <div className="p-4 border-t border-[#C49A45]/20 space-y-2 bg-[#FAF7F2]">
          <Link
            href="/"
            target="_blank"
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white hover:bg-[#C49A45]/10 border border-[#C49A45]/30 text-xs font-bold text-black transition-colors shadow-sm"
          >
            <ExternalLink className="w-4 h-4 text-black" />
            <span className="text-black">معاينة المتجر المباشر</span>
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* 2. Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 px-4 sm:px-8 border-b border-[#C49A45]/20 bg-white/95 backdrop-blur-md flex items-center justify-between sticky top-0 z-20 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-black hover:bg-neutral-100 rounded-lg"
            >
              <Menu className="w-6 h-6" />
            </button>
            <span className="text-xs font-bold text-black px-3 py-1 rounded-full bg-[#C49A45]/15 border border-[#C49A45]/30">
              نظام إدارة التجارة الإلكترونية الملكية
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-black font-semibold">المسؤول:</span>
              <span className="font-bold text-black">{currentUser?.name || currentUser?.email || 'المسؤول الحالي'}</span>
              <span
                className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border shadow-xs ${
                  isSuperAdmin
                    ? 'bg-amber-100 text-amber-950 border-amber-300'
                    : 'bg-blue-100 text-blue-950 border-blue-300'
                }`}
              >
                {isSuperAdmin ? '👑 سوبر أدمن' : '👔 مدير متجر'}
              </span>
            </div>

            <Link
              href="/"
              target="_blank"
              className="gold-button px-4 py-1.5 rounded-xl text-xs font-black text-black flex items-center gap-1.5 shadow-sm"
            >
              <ExternalLink className="w-3.5 h-3.5 text-black" />
              <span className="hidden sm:inline text-black">زيارة المتجر</span>
            </Link>
          </div>
        </header>

        {/* Content Container (Unified full page scrolling) */}
        <main className="flex-1 p-4 sm:p-8 bg-[#FAF8F5]">
          {hasAccess ? (
            children
          ) : (
            <div className="max-w-xl mx-auto my-12 bg-white rounded-3xl p-8 border border-red-200 text-center shadow-lg">
              <div className="w-14 h-14 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-red-200">
                <Shield className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-black text-black mb-2">صلاحية وصول مقيدة</h3>
              <p className="text-xs text-neutral-600 font-bold mb-6">
                هذا القسم مخصص للمسؤول العام (Super Admin) فقط. يتم تحويلك الآن إلى الأقسام المتاحة...
              </p>
              <Link
                href="/dbadminrawaei"
                className="gold-button inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black text-black shadow-md"
              >
                العودة إلى لوحة الإحصائيات
              </Link>
            </div>
          )}
        </main>
      </div>

      {/* 3. Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
          />
          <div className="fixed top-0 bottom-0 right-0 w-4/5 max-w-xs bg-white border-l border-[#C49A45]/30 p-6 flex flex-col justify-between overflow-y-auto shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#C49A45]/20 mb-4">
                <span className="font-black text-black text-sm">لوحة التحكم</span>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 text-black hover:bg-neutral-100 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-1">
                {displayedNavItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block px-3 py-2 rounded-xl text-xs font-bold ${
                      pathname === item.href
                        ? 'bg-gradient-to-r from-[#DFC27A] via-[#C49A45] to-[#98702B] text-black shadow-sm'
                        : 'text-black hover:bg-[#FAF7F2]'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="pt-6 border-t border-[#C49A45]/20">
              <button
                onClick={handleLogout}
                className="w-full py-2.5 rounded-xl bg-red-50 text-red-600 border border-red-200 text-xs font-bold text-center hover:bg-red-100 transition-colors"
              >
                تسجيل الخروج
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
