const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const categories = [
    {
      slug: 'perfumes',
      nameAr: 'العطور',
      nameEn: 'Perfumes',
      descriptionAr: 'تشكيلة فاخرة من أرقى العطور الشرقية والفرنسية بتركيز استثنائي يدوم طويلاً.',
      descriptionEn: 'Exclusive collection of fine oriental and french fragrances with exceptional longevity.',
      image: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?q=80&w=1000&auto=format&fit=crop',
      icon: 'Sparkles',
      sortOrder: 1,
      isActive: true,
    },
    {
      slug: 'sets-gifts',
      nameAr: 'المجموعات والهدايا',
      nameEn: 'Sets & Gifts',
      descriptionAr: 'بوكسات إهداء مصممة بلمسات ذهبية ملكية تليق بأرقى المناسبات والإهداءات.',
      descriptionEn: 'Luxury gift boxes crafted with royal gold accents for your most prestigious moments.',
      image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=1000&auto=format&fit=crop',
      icon: 'Gift',
      sortOrder: 2,
      isActive: true,
    },
    {
      slug: 'personal-care',
      nameAr: 'العناية الشخصية',
      nameEn: 'Personal Care',
      descriptionAr: 'رذاذ الجسم المنعش ومخمرية الشعر ومستحضرات العناية الفاخرة المفعمة برائحة النقاء.',
      descriptionEn: 'Refreshing body mists, hair makhmariyat and luxury personal care essences.',
      image: 'https://images.unsplash.com/photo-1528740561666-dc2479dc08ab?q=80&w=1000&auto=format&fit=crop',
      icon: 'HeartHandshake',
      sortOrder: 3,
      isActive: true,
    },
    {
      slug: 'home-care',
      nameAr: 'العناية المنزلية',
      nameEn: 'Home Care',
      descriptionAr: 'معطرات المفارش وأجواء المنزل وأعواد البخور لتعطير مساحتك بالسكينة والبهجة.',
      descriptionEn: 'Linen mists, room diffusers and home incense to infuse your living spaces with tranquility.',
      image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?q=80&w=1000&auto=format&fit=crop',
      icon: 'Home',
      sortOrder: 4,
      isActive: true,
    },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
  }

  const validSlugs = categories.map((c) => c.slug);
  const oldCats = await prisma.category.findMany({
    where: { slug: { notIn: validSlugs } },
  });
  console.log('Old categories found:', oldCats.map((c) => c.slug));
  if (oldCats.length > 0) {
    await prisma.category.deleteMany({
      where: { slug: { notIn: validSlugs } },
    });
    console.log('Deleted old categories.');
  }

  const allCats = await prisma.category.findMany({ orderBy: { sortOrder: 'asc' } });
  console.log('Final categories count:', allCats.length);
  console.log('Final categories:', allCats.map((c) => ({ order: c.sortOrder, nameAr: c.nameAr, slug: c.slug, icon: c.icon })));
}

run()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
