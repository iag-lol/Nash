import { createClient } from "@supabase/supabase-js";

const required = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
];

for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing env var: ${key}`);
  }
}

if (process.env.NEXT_PUBLIC_SUPABASE_URL.includes("example.supabase.co")) {
  throw new Error(
    "NEXT_PUBLIC_SUPABASE_URL apunta a example.supabase.co. Configura tu URL real de Supabase en .env.local",
  );
}

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  },
);

const credentials = {
  admin: {
    email: "admin@maisonprivee.local",
    password: "AdminPro123!",
    fullName: "Admin Maison",
  },
  premium: {
    email: "premium@maisonprivee.local",
    password: "Premium123!",
    fullName: "Premium Viewer",
  },
};

async function findUserByEmail(email) {
  let page = 1;
  const perPage = 200;

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });
    if (error) throw error;

    const users = data?.users ?? [];
    const found = users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
    if (found) return found;

    if (users.length < perPage) {
      return null;
    }

    page += 1;
  }
}

async function ensureUser({ email, password, fullName }) {
  const existing = await findUserByEmail(email);
  if (existing) {
    await supabase.auth.admin.updateUserById(existing.id, {
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
      },
    });
    return existing;
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      full_name: fullName,
    },
  });

  if (error) throw error;
  return data.user;
}

async function upsertProfileRole(userId, role, fullName) {
  await supabase
    .from("profiles")
    .upsert(
      {
        user_id: userId,
        full_name: fullName,
        username: fullName.toLowerCase().replace(/\s+/g, "_"),
        role,
      },
      { onConflict: "user_id" },
    );
}

async function seed() {
  const adminUser = await ensureUser(credentials.admin);
  const premiumUser = await ensureUser(credentials.premium);

  await upsertProfileRole(adminUser.id, "admin", credentials.admin.fullName);
  await upsertProfileRole(premiumUser.id, "subscriber", credentials.premium.fullName);

  await supabase
    .from("creator_profile")
    .upsert(
      {
        user_id: adminUser.id,
        display_name: "Valentina Maison",
        username: "@valentinamaison",
        bio: "Contenido editorial premium, lifestyle y sesiones privadas.",
        presentation:
          "Bienvenida a mi espacio privado. Aquí encontrarás fotos y videos exclusivos publicados directamente desde Supabase.",
        cover_image_url:
          "https://images.pexels.com/photos/22042361/pexels-photo-22042361.jpeg?auto=compress&cs=tinysrgb&w=1800",
        avatar_url:
          "https://images.pexels.com/photos/15256629/pexels-photo-15256629.jpeg?auto=compress&cs=tinysrgb&w=600",
        subscription_price: 9990,
        social_links: {
          instagram: "https://instagram.com",
          tiktok: "https://tiktok.com",
        },
      },
      { onConflict: "user_id" },
    );

  const demoPosts = [
    {
      title: "Retrato editorial privado",
      description: "Serie premium con dirección de arte suave y elegante.",
      content_type: "image",
      visibility: "public",
      price: null,
      teaser_duration: null,
      media_path:
        "https://images.pexels.com/photos/22042361/pexels-photo-22042361.jpeg?auto=compress&cs=tinysrgb&w=1400",
      thumbnail_path:
        "https://images.pexels.com/photos/22042361/pexels-photo-22042361.jpeg?auto=compress&cs=tinysrgb&w=900",
    },
    {
      title: "Sesión exclusiva backstage",
      description: "Material completo para suscriptoras activas.",
      content_type: "image",
      visibility: "subscribers",
      price: null,
      teaser_duration: null,
      media_path:
        "https://images.pexels.com/photos/15256629/pexels-photo-15256629.jpeg?auto=compress&cs=tinysrgb&w=1400",
      thumbnail_path:
        "https://images.pexels.com/photos/15256629/pexels-photo-15256629.jpeg?auto=compress&cs=tinysrgb&w=900",
    },
    {
      title: "Colección gala desbloqueable",
      description: "Compra individual para desbloquear esta publicación.",
      content_type: "image",
      visibility: "paid",
      price: 12990,
      teaser_duration: null,
      media_path:
        "https://images.pexels.com/photos/15302315/pexels-photo-15302315.jpeg?auto=compress&cs=tinysrgb&w=1400",
      thumbnail_path:
        "https://images.pexels.com/photos/15302315/pexels-photo-15302315.jpeg?auto=compress&cs=tinysrgb&w=900",
    },
    {
      title: "Video teaser premium",
      description: "Video demo para probar reproducción fullscreen.",
      content_type: "video",
      visibility: "teaser",
      price: null,
      teaser_duration: 5,
      media_path: "https://samplelib.com/preview/mp4/sample-5s.mp4",
      thumbnail_path:
        "https://images.pexels.com/photos/16245933/pexels-photo-16245933.jpeg?auto=compress&cs=tinysrgb&w=900",
    },
  ];

  const { data: existingPosts } = await supabase
    .from("posts")
    .select("id, title")
    .eq("creator_id", adminUser.id);

  const existingTitles = new Set((existingPosts ?? []).map((post) => post.title));
  const rowsToInsert = demoPosts
    .filter((post) => !existingTitles.has(post.title))
    .map((post) => ({
      creator_id: adminUser.id,
      ...post,
      likes_count: 0,
      comments_count: 0,
    }));

  if (rowsToInsert.length > 0) {
    const { error } = await supabase.from("posts").insert(rowsToInsert);
    if (error) throw error;
  }

  const { data: activeSub } = await supabase
    .from("subscriptions")
    .select("id")
    .eq("user_id", premiumUser.id)
    .eq("status", "active")
    .gt("end_date", new Date().toISOString())
    .limit(1)
    .maybeSingle();

  if (!activeSub) {
    const start = new Date();
    const end = new Date(start.getTime() + 30 * 24 * 60 * 60 * 1000);

    const { error } = await supabase.from("subscriptions").insert({
      user_id: premiumUser.id,
      status: "active",
      start_date: start.toISOString(),
      end_date: end.toISOString(),
      amount: 9990,
      flow_payment_id: "manual-demo-seed",
    });

    if (error) throw error;
  }

  console.log("Demo seed completado.");
  console.log("ADMIN:", credentials.admin.email, credentials.admin.password);
  console.log("PREMIUM:", credentials.premium.email, credentials.premium.password);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
