'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import {
  SlidersHorizontal,
  ArrowUpDown,
  RotateCcw,
  Sparkles,
  X,
  Check,
} from 'lucide-react';
import ProductCard from './ProductCard';
import { ProductDto } from '@/lib/types';
import { useLanguage } from '@/context/LanguageContext';

interface CatalogProps {
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  badgeAr?: string;
  badgeEn?: string;
  image?: string;
  initialProducts: ProductDto[];
  fixedGender?: 'HIM' | 'HER' | 'UNISEX';
}

export default function ProductCatalogView({
  titleAr,
  titleEn,
  subtitleAr,
  subtitleEn,
  badgeAr,
  badgeEn,
  image,
  initialProducts,
  fixedGender,
}: CatalogProps) {
  const { t } = useLanguage();

  // Filter States
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<number | 'ALL'>('ALL');
  const [selectedSort, setSelectedSort] = useState<string>('latest');
  const [selectedGender, setSelectedGender] = useState<string>(fixedGender || 'ALL');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Bottle sizes available
  const availableSizes = [50, 75, 100, 150, 200];

  // Filtering & Sorting Logic
  const filteredProducts = useMemo(() => {
    let result = [...initialProducts];

    // Filter by Gender if not fixed
    if (fixedGender) {
      result = result.filter((p) => p.gender === fixedGender);
    } else if (selectedGender !== 'ALL') {
      result = result.filter((p) => p.gender === selectedGender);
    }

    // Filter by Price
    if (minPrice !== '') {
      const min = parseFloat(minPrice);
      if (!isNaN(min)) {
        result = result.filter((p) => p.price >= min);
      }
    }
    if (maxPrice !== '') {
      const max = parseFloat(maxPrice);
      if (!isNaN(max)) {
        result = result.filter((p) => p.price <= max);
      }
    }

    // Filter by Size (ml)
    if (selectedSize !== 'ALL') {
      result = result.filter((p) => {
        const hasSize = p.sizes?.some((s) => s.sizeMl === selectedSize);
        return hasSize || p.volumeMl === selectedSize;
      });
    }

    // Sort
    if (selectedSort === 'price_asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (selectedSort === 'price_desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (selectedSort === 'best_seller') {
      result.sort((a, b) => b.rating - a.rating);
    } else {
      result.sort(
        (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
    }

    return result;
  }, [initialProducts, fixedGender, selectedGender, minPrice, maxPrice, selectedSize, selectedSort]);

  const resetFilters = () => {
    setMinPrice('');
    setMaxPrice('');
    setSelectedSize('ALL');
    setSelectedSort('latest');
    if (!fixedGender) setSelectedGender('ALL');
  };

  const activeFilterCount =
    (minPrice !== '' || maxPrice !== '' ? 1 : 0) +
    (selectedSize !== 'ALL' ? 1 : 0) +
    (!fixedGender && selectedGender !== 'ALL' ? 1 : 0);

  const isFiltered = activeFilterCount > 0 || selectedSort !== 'latest';

  const renderFilterControls = () => (
    <div className="space-y-5">
      {/* 1. Sort By */}
      <div className="space-y-2">
        <label className="text-[11px] font-black text-[#171717] flex items-center gap-1.5">
          <ArrowUpDown className="w-3.5 h-3.5 text-[#C49A45]" />
          <span>{t('ترتيب حسب', 'Sort By')}</span>
        </label>
        <select
          value={selectedSort}
          onChange={(e) => setSelectedSort(e.target.value)}
          className="w-full bg-[#FAF7F2] border border-[#DFC27A]/50 rounded-xl px-3 py-2 text-xs font-bold text-[#171717] focus:outline-none focus:border-[#C49A45] transition-colors cursor-pointer"
        >
          <option value="latest">{t('الأحدث أولاً', 'Latest')}</option>
          <option value="price_asc">{t('السعر: من الأقل للأعلى', 'Price: Low to High')}</option>
          <option value="price_desc">{t('السعر: من الأعلى للأقل', 'Price: High to Low')}</option>
          <option value="best_seller">{t('الأعلى تقييماً / الأكثر طلباً', 'Best Sellers')}</option>
        </select>
      </div>

      {/* 2. Gender Filter (only when not on a fixed gender page) */}
      {!fixedGender && (
        <div className="space-y-2 pt-3 border-t border-[#DFC27A]/25">
          <span className="text-[11px] font-black text-[#171717] block">
            {t('الفئة', 'Category')}
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { key: 'ALL', ar: 'الكل', en: 'All' },
              { key: 'HIM', ar: 'رجالي', en: 'For Him' },
              { key: 'HER', ar: 'نسائي', en: 'For Her' },
              { key: 'UNISEX', ar: 'للجنسين', en: 'Unisex' },
            ].map((g) => {
              const active = selectedGender === g.key;
              return (
                <button
                  key={g.key}
                  type="button"
                  onClick={() => setSelectedGender(g.key)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#171717] text-[#DFC27A] border-[#171717] shadow-xs'
                      : 'bg-[#FAF7F2] text-neutral-700 border-[#DFC27A]/35 hover:border-[#C49A45]'
                  }`}
                >
                  {t(g.ar, g.en)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Bottle Size Filter (Compact Chips) */}
      <div className="space-y-2 pt-3 border-t border-[#DFC27A]/25">
        <span className="text-[11px] font-black text-[#171717] block">
          {t('حجم الزجاجة (مل)', 'Bottle Size (ml)')}
        </span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedSize('ALL')}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
              selectedSize === 'ALL'
                ? 'bg-[#C49A45] text-white border-[#C49A45] shadow-xs'
                : 'bg-[#FAF7F2] text-neutral-700 border-[#DFC27A]/35 hover:border-[#C49A45]'
            }`}
          >
            {t('الكل', 'All')}
          </button>
          {availableSizes.map((s) => {
            const active = selectedSize === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setSelectedSize(s)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#C49A45] text-white border-[#C49A45] shadow-xs'
                    : 'bg-[#FAF7F2] text-neutral-700 border-[#DFC27A]/35 hover:border-[#C49A45]'
                }`}
              >
                {s} {t('مل', 'ml')}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Price Range (Compact From - To) */}
      <div className="space-y-2 pt-3 border-t border-[#DFC27A]/25">
        <span className="text-[11px] font-black text-[#171717] block">
          {t('نطاق السعر (ج.م)', 'Price Range (EGP)')}
        </span>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            placeholder={t('من', 'Min')}
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-1/2 bg-[#FAF7F2] border border-[#DFC27A]/50 rounded-xl px-2.5 py-2 text-xs font-bold text-[#171717] placeholder-neutral-400 focus:outline-none focus:border-[#C49A45]"
          />
          <span className="text-neutral-400 text-xs font-bold">-</span>
          <input
            type="number"
            min={0}
            placeholder={t('إلى', 'Max')}
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-1/2 bg-[#FAF7F2] border border-[#DFC27A]/50 rounded-xl px-2.5 py-2 text-xs font-bold text-[#171717] placeholder-neutral-400 focus:outline-none focus:border-[#C49A45]"
          />
        </div>
      </div>

      {/* Reset Button */}
      {isFiltered && (
        <button
          type="button"
          onClick={resetFilters}
          className="w-full py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t('إعادة تعيين الفلاتر', 'Reset Filters')}</span>
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen py-5 sm:py-10 bg-[#F8F5EF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact Luxury Page Header */}
        <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden p-5 sm:p-8 mb-6 sm:mb-8 bg-white/95 border border-[#C49A45]/30 text-center shadow-xs">
          {image && (
            <div className="absolute inset-0 opacity-20 pointer-events-none">
              <Image
                src={image}
                alt={titleAr}
                fill
                className="object-cover object-center"
                sizes="100vw"
                unoptimized={Boolean(image?.startsWith('data:'))}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white via-white/75 to-white/55" />
            </div>
          )}
          <div className="relative z-10 max-w-2xl mx-auto space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C49A45]/12 border border-[#C49A45]/30 text-[11px] font-bold text-[#98702B]">
              <Sparkles className="w-3.5 h-3.5 text-[#C49A45]" />
              <span>{t(badgeAr || 'مجموعة روائع الحصرية', badgeEn || 'Exclusive Collection')}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#171717]">
              {t(titleAr, titleEn)}
            </h1>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              {t(subtitleAr, subtitleEn)}
            </p>
          </div>
        </div>

        {/* Mobile Compact Filter Toolbar (Hidden on Desktop) */}
        <div className="lg:hidden flex items-center justify-between gap-2.5 mb-5 bg-white p-2.5 rounded-2xl border border-[#DFC27A]/40 shadow-xs">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#171717] text-[#DFC27A] text-xs font-black cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{t('تصفية', 'Filter')}</span>
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-[#C49A45] text-black text-[10px] font-black flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>

          <span className="text-xs font-bold text-neutral-600">
            {filteredProducts.length} {t('منتج', 'products')}
          </span>

          <select
            value={selectedSort}
            onChange={(e) => setSelectedSort(e.target.value)}
            className="bg-[#FAF7F2] border border-[#DFC27A]/50 rounded-xl px-2.5 py-2 text-[11px] font-bold text-[#171717] focus:outline-none focus:border-[#C49A45]"
          >
            <option value="latest">{t('الأحدث', 'Latest')}</option>
            <option value="price_asc">{t('الأقل سعراً', 'Price ↑')}</option>
            <option value="price_desc">{t('الأعلى سعراً', 'Price ↓')}</option>
            <option value="best_seller">{t('الأكثر طلباً', 'Top Rated')}</option>
          </select>
        </div>

        {/* Mobile Collapsible Filter Drawer */}
        {mobileFiltersOpen && (
          <div className="lg:hidden mb-6 bg-white rounded-2xl border border-[#C49A45]/35 p-4 shadow-md space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-[#DFC27A]/25">
              <span className="text-xs font-black text-[#171717] flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#C49A45]" />
                <span>{t('تصفية النتائج', 'Filter Results')}</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1 rounded-lg bg-[#FAF7F2] text-neutral-600 hover:text-black cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {renderFilterControls()}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="w-full gold-button py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>
                {t(`عرض النتائج (${filteredProducts.length})`, `Show Results (${filteredProducts.length})`)}
              </span>
            </button>
          </div>
        )}

        {/* Main Content Layout: Compact Side Filter (Desktop) + 3-Column Products Grid */}
        <div className="flex flex-col lg:flex-row items-start gap-6 xl:gap-8">
          {/* Desktop Compact Side Filter */}
          <aside className="hidden lg:block w-[260px] xl:w-[275px] shrink-0 sticky top-24">
            <div className="bg-white/95 rounded-2xl border border-[#DFC27A]/40 p-5 shadow-xs space-y-4">
              {/* Sidebar Header */}
              <div className="flex items-center justify-between pb-3 border-b border-[#DFC27A]/25">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#C49A45]/12 border border-[#C49A45]/30 flex items-center justify-center text-[#98702B]">
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                  </div>
                  <h2 className="text-xs font-black text-[#171717]">
                    {t('تصفية النتائج', 'Filter')}
                  </h2>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-[#FAF7F2] border border-[#DFC27A]/40 text-[10px] font-black text-[#98702B]">
                  {filteredProducts.length} {t('منتج', 'items')}
                </span>
              </div>

              {renderFilterControls()}
            </div>
          </aside>

          {/* Products Area (3 Columns on Desktop, 2 on Mobile) */}
          <div className="flex-1 min-w-0 w-full">
            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center max-w-md mx-auto my-8 space-y-4 border border-[#C49A45]/30 shadow-xs">
                <div className="w-14 h-14 rounded-full bg-[#C49A45]/10 border border-[#C49A45]/30 mx-auto flex items-center justify-center text-[#C49A45]">
                  <SlidersHorizontal className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold text-[#171717]">
                  {t('لا توجد منتجات مطابقة للفلاتر', 'No products matched your filters')}
                </h3>
                <p className="text-xs text-neutral-500">
                  {t(
                    'يرجى تجربة تعديل معايير البحث أو إعادة تعيين الفلاتر لعرض كافة المنتجات.',
                    'Try adjusting your filters or reset them to view all products.'
                  )}
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="gold-button px-6 py-2 rounded-full text-xs font-bold shadow-md cursor-pointer"
                >
                  {t('إعادة تعيين الفلاتر', 'Reset filters')}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5 lg:gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
