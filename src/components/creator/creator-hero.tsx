import Link from "next/link";
import { AtSign, Crown, MessageCircle, Send, Sparkles } from "lucide-react";
import type { CreatorProfile } from "@/lib/supabase/types";
import { Button } from "@/components/ui/button";
import { currencyCLP } from "@/lib/utils";

type CreatorHeroProps = {
  creator: CreatorProfile;
  subtitle?: string | null;
  showMetrics?: {
    posts: number;
    videos: number;
    subscribers: number;
    likes: number;
  };
};

const fallbackCover =
  "radial-gradient(circle at 10% 20%, rgba(255,255,255,.42), transparent 30%), radial-gradient(circle at 90% 25%, rgba(255,228,239,.75), transparent 34%), linear-gradient(130deg, #f9c3d8, #f0a6bf 48%, #e9c39d)";

const fallbackAvatar = "linear-gradient(145deg, #f6bed3, #e8b892)";

export function CreatorHero({ creator, subtitle, showMetrics }: CreatorHeroProps) {
  const coverStyle = creator.cover_image_url
    ? {
        backgroundImage: `linear-gradient(180deg, rgba(27,16,22,.08), rgba(27,16,22,.4)), url(${creator.cover_image_url})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : { backgroundImage: fallbackCover };

  const avatarStyle = creator.avatar_url
    ? {
        backgroundImage: `url(${creator.avatar_url})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : { backgroundImage: fallbackAvatar };

  const instagramUrl =
    typeof creator.social_links?.instagram === "string"
      ? creator.social_links.instagram
      : "https://instagram.com";
  const telegramUrl =
    typeof creator.social_links?.telegram === "string"
      ? creator.social_links.telegram
      : "https://t.me";
  const whatsappUrl =
    typeof creator.social_links?.whatsapp === "string"
      ? creator.social_links.whatsapp
      : "https://wa.me";

  return (
    <section className="overflow-hidden rounded-[2rem] border border-white/70 bg-white/85 shadow-[0_30px_60px_-34px_rgba(132,74,98,.5)] backdrop-blur">
      <div className="relative h-[210px] md:h-[280px]" style={coverStyle}>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(31,17,24,.08),rgba(31,17,24,.38))]" />
        <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/18 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white backdrop-blur">
          <Sparkles className="h-3.5 w-3.5" />
          Private Premium Club
        </div>
      </div>

      <div className="relative px-5 pb-6 pt-16 md:px-8">
        <div
          className="absolute -top-14 h-28 w-28 rounded-full border-[5px] border-white shadow-[0_18px_26px_-18px_rgba(0,0,0,.5)] md:h-32 md:w-32"
          style={avatarStyle}
        />

        <div className="grid gap-6 md:grid-cols-[1.3fr_1fr] md:items-end">
          <div className="space-y-3">
            <div>
              <h1 className="text-3xl leading-tight text-[var(--text-strong)] md:text-4xl">{creator.display_name}</h1>
              <p className="mt-1 text-sm text-[var(--text-soft)]">{creator.username}</p>
            </div>

            <p className="max-w-2xl text-[15px] leading-7 text-[var(--text-soft)]">{subtitle ?? creator.bio}</p>

            <div className="flex flex-wrap gap-2">
              <Link href="/subscribe">
                <Button>
                  <Crown className="h-4 w-4" />
                  Suscribirme {currencyCLP(creator.subscription_price)} / mes
                </Button>
              </Link>
              <a href={whatsappUrl} target="_blank" rel="noreferrer">
                <Button variant="outline" size="icon" aria-label="WhatsApp">
                  <MessageCircle className="h-4 w-4" />
                </Button>
              </a>
              <a href={telegramUrl} target="_blank" rel="noreferrer">
                <Button variant="outline" size="icon" aria-label="Telegram">
                  <Send className="h-4 w-4" />
                </Button>
              </a>
              <a href={instagramUrl} target="_blank" rel="noreferrer">
                <Button variant="outline" size="icon" aria-label="Instagram">
                  <AtSign className="h-4 w-4" />
                </Button>
              </a>
            </div>
          </div>

          {showMetrics ? (
            <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/70 bg-white/85 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,.6)]">
              <MetricCard label="Posts" value={showMetrics.posts} />
              <MetricCard label="Videos" value={showMetrics.videos} />
              <MetricCard label="Suscriptores" value={showMetrics.subscribers} />
              <MetricCard label="Likes" value={showMetrics.likes} />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function MetricCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-[linear-gradient(150deg,#fff7fa,#fff2e8)] px-2 py-1">
      <p className="text-[9px] uppercase tracking-[0.08em] text-[var(--text-soft)]">{label}</p>
      <p className="text-xs font-medium leading-tight text-[var(--text-soft)]">{value}</p>
    </div>
  );
}
