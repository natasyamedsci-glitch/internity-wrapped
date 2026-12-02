import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import type {
  AssetRecord,
  BPMateProfile,
  Category,
  CategoryEntry,
  RevealStyle,
  SlideDescriptor,
  WrappedProject,
} from '../../types/wrapped';
import {
  DefaultBPMateAvatar,
  OrnateWoodFrame,
  SheriffStarBadge,
  StickerLabel,
  ToyBlockLetter,
  ToyRocketSticker,
  ToyRoomEnvironment,
  ToyScreenFrame,
  WarmSpotlight,
  WoodenNameplate,
} from '../toy/ToyDecorations';
import { AnimatedNumber } from './AnimatedNumber';

export interface SlideRendererProps {
  slide: SlideDescriptor;
  project: WrappedProject;
  assets: Record<string, AssetRecord>;
  composition: 'landscape' | 'portrait';
  isExport?: boolean;
  reduceMotion?: boolean;
}

interface ResolvedEntry {
  entry: CategoryEntry;
  profile?: BPMateProfile;
  title: string;
  subtitle?: string;
  imageUrl?: string;
  rankNumber: number;
  rankLabel: string;
}

function resolveCategoryEntries(
  category: Category,
  profiles: BPMateProfile[],
  assets: Record<string, AssetRecord>,
): ResolvedEntry[] {
  const targetLimit = Math.max(1, category.displayLimit);
  const sorted = [...category.entries].sort((a, b) => a.sortOrder - b.sortOrder);
  const limited = sorted.slice(0, targetLimit);

  const resolved: ResolvedEntry[] = limited.map((entry, idx) => {
    const profile = entry.profileId
      ? profiles.find((p) => p.id === entry.profileId)
      : undefined;

    const title =
      entry.customTitle?.trim() ||
      profile?.displayName?.trim() ||
      profile?.fullName ||
      `Nominasi #${idx + 1}`;

    const subtitle = profile?.division || entry.caption;
    const assetId = entry.customImageAssetId || profile?.photoAssetId;
    const imageUrl = assetId ? assets[assetId]?.dataUrl : undefined;

    return {
      entry,
      profile,
      title,
      subtitle,
      imageUrl,
      rankNumber: idx + 1,
      rankLabel: entry.rankLabel?.trim() || `#${idx + 1}`,
    };
  });

  const isMultiItemTemplate =
    category.template !== 'hero_winner' &&
    category.template !== 'memory_card' &&
    category.template !== 'big_number';

  if (isMultiItemTemplate && resolved.length > 0 && resolved.length < targetLimit) {
    for (let idx = resolved.length; idx < targetLimit; idx++) {
      resolved.push({
        entry: {
          id: `placeholder_${category.id}_${idx}`,
          sortOrder: idx,
        },
        title: `Nominasi #${idx + 1}`,
        rankNumber: idx + 1,
        rankLabel: `#${idx + 1}`,
      });
    }
  }

  return resolved;
}

const EntryPhoto: React.FC<{
  item: ResolvedEntry;
  accentColor: string;
  className?: string;
  rounded?: string;
}> = ({ item, accentColor, className = 'w-20 h-20', rounded = 'rounded-2xl' }) => {
  if (item.imageUrl) {
    return (
      <img
        src={item.imageUrl}
        alt={item.title}
        className={`object-cover bg-slate-100 ${rounded} ${className}`}
      />
    );
  }
  return (
    <DefaultBPMateAvatar
      name={item.title}
      accentColor={accentColor}
      className={`${rounded} ${className}`}
    />
  );
};

function getRevealMotion(
  revealStyle: RevealStyle,
  delay = 0,
  instant = false,
) {
  if (instant) return {};

  switch (revealStyle) {
    case 'curtain':
      return {
        initial: { opacity: 0, clipPath: 'inset(0 45% 0 45%)', scale: 0.97 },
        animate: { opacity: 1, clipPath: 'inset(0 0% 0 0%)', scale: 1 },
        transition: {
          duration: 0.55,
          ease: [0.22, 1, 0.36, 1] as const,
          delay,
        },
      };
    case 'card_flip':
      return {
        initial: { opacity: 0, rotateY: 82, scale: 0.9 },
        animate: { opacity: 1, rotateY: 0, scale: 1 },
        transition: {
          duration: 0.55,
          ease: [0.22, 1, 0.36, 1] as const,
          delay,
        },
        style: { transformPerspective: 900 },
      };
    case 'bounce':
      return {
        initial: { opacity: 0, y: -36, scale: 0.78 },
        animate: { opacity: 1, y: 0, scale: 1 },
        transition: {
          type: 'spring' as const,
          stiffness: 420,
          damping: 14,
          mass: 0.9,
          delay,
        },
      };
    case 'slide':
      return {
        initial: { opacity: 0, x: 42 },
        animate: { opacity: 1, x: 0 },
        transition: {
          duration: 0.45,
          ease: [0.22, 1, 0.36, 1] as const,
          delay,
        },
      };
    case 'toy_box':
    default:
      return {
        initial: { opacity: 0, y: 40, scale: 0.86, rotate: -1.5 },
        animate: { opacity: 1, y: 0, scale: 1, rotate: 0 },
        transition: {
          type: 'spring' as const,
          stiffness: 260,
          damping: 19,
          delay,
        },
      };
  }
}

export const SlideRenderer: React.FC<SlideRendererProps> = ({
  slide,
  project,
  assets,
  composition,
  isExport = false,
  reduceMotion = false,
}) => {
  const isLandscape = composition === 'landscape';
  const instant = isExport || reduceMotion;
  const rankingScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (rankingScrollRef.current) {
      rankingScrollRef.current.scrollTop = 0;
    }
  }, [slide.id]);

  const anim = (delay = 0, y = 18) =>
    instant
      ? {}
      : {
        initial: { opacity: 0, y, scale: 0.96 },
        animate: { opacity: 1, y: 0, scale: 1 },
        transition: {
          type: 'spring' as const,
          stiffness: 240,
          damping: 22,
          delay,
        },
      };

  const bgPreset = project.themeSettings.backgroundPreset;
  const logoUrl = project.logoAssetId ? assets[project.logoAssetId]?.dataUrl : undefined;
  const groupPhotoUrl = project.groupPhotoAssetId
    ? assets[project.groupPhotoAssetId]?.dataUrl
    : undefined;

  const renderBackground = (options?: { cinema?: boolean; showWindow?: boolean }) => {
    if (options?.cinema && bgPreset !== 'checkerboard') {
      return <ToyRoomEnvironment variant="cinema_night" isLandscape={isLandscape} />;
    }
    if (bgPreset === 'checkerboard') {
      return <ToyRoomEnvironment variant="scrapbook" isLandscape={isLandscape} />;
    }
    if (bgPreset === 'toy_box_sky') {
      return (
        <>
          <ToyRoomEnvironment
            variant="golden_hour"
            isLandscape={isLandscape}
            showWindow={false}
            showShelf
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-checkerboard border-t-4 border-[#F6B45F]"
            aria-hidden="true"
          />
        </>
      );
    }
    return (
      <ToyRoomEnvironment
        variant="golden_hour"
        isLandscape={isLandscape}
        showWindow={options?.showWindow ?? true}
        showShelf
      />
    );
  };

  // Header Badge (Organization + Period)
  const renderTopBrand = (darkSurface = false) => (
    <div className="flex items-center justify-between gap-2 sm:gap-3 w-full z-10 min-w-0 pt-2 sm:pt-0">
      <div
        className={`inline-flex items-center gap-2 backdrop-blur-sm px-3 sm:px-3.5 py-1.5 rounded-full shadow-md border-2 min-w-0 max-w-[60%] ${darkSurface
            ? 'bg-[#17264F]/90 border-[#78BCEB]/60 text-[#FFF2DC]'
            : 'bg-[#FFF2DC]/95 border-[#F6B45F] text-[#17264F]'
          }`}
      >
        {logoUrl ? (
          <img src={logoUrl} alt={project.organizationName} className="w-5 h-5 sm:w-6 sm:h-6 rounded-full object-cover shrink-0" />
        ) : (
          <SheriffStarBadge size={20} className="shrink-0" />
        )}
        <span className="font-display font-bold text-xs sm:text-sm tracking-wide truncate">
          {project.organizationName}
        </span>
      </div>
      <div className="shrink-0 inline-flex items-center gap-1.5 bg-[#D92B2B] text-[#FFF2DC] px-3 sm:px-3.5 py-1.5 rounded-full shadow-md border-2 border-[#FFF2DC] font-display font-bold text-xs sm:text-sm">
        <span className="whitespace-nowrap">{project.internshipPeriod}</span>
      </div>
    </div>
  );

  // 1. INTRO SLIDE — Arrival into the Golden-Hour Toy Room + Toy Screen Welcome
  if (slide.kind === 'intro') {
    return (
      <div className="relative w-full h-full overflow-hidden flex flex-col justify-between p-5 sm:p-8 md:p-10 select-none">
        {renderBackground({ showWindow: true })}
        <WarmSpotlight variant="golden" />
        {renderTopBrand()}

        <div
          className={`relative z-10 flex-1 flex ${isLandscape
              ? 'flex-row items-center justify-between gap-8 max-w-6xl mx-auto w-full'
              : 'flex-col items-center justify-center gap-5 text-center'
            }`}
        >
          {/* Title Side */}
          <motion.div
            {...anim(0.05)}
            className={`${isLandscape ? 'flex-1 text-left' : 'w-full flex flex-col items-center'}`}
          >
            <div className="inline-flex items-center gap-2 mb-3">
              <ToyBlockLetter letter="B" color="red" className="w-10 h-10 text-xl -rotate-6" />
              <ToyBlockLetter letter="P" color="yellow" className="w-10 h-10 text-xl rotate-3" />
              <ToyBlockLetter letter="M" color="blue" className="w-10 h-10 text-xl -rotate-3" />
            </div>

            <h1
              className={`font-display font-bold text-[#FFD23F] toy-title-shadow leading-[1.02] ${isLandscape ? 'text-5xl lg:text-7xl' : 'text-4xl sm:text-5xl'
                }`}
            >
              {project.title}
            </h1>
            <div className="mt-3">
              <StickerLabel tone="sunset" tilt="left" className={isLandscape ? 'text-lg lg:text-xl px-4 py-1.5' : 'text-base'}>
                {project.subtitle}
              </StickerLabel>
            </div>
          </motion.div>

          {/* Opening Message inside Tactile Green Toy Screen Frame */}
          <motion.div
            {...anim(0.2)}
            className={`${isLandscape ? 'w-[45%] max-w-lg' : 'w-full max-w-sm'}`}
          >
            <ToyScreenFrame mode="daylight">
              <div className="bg-checkerboard-soft p-5 sm:p-6 text-center flex flex-col items-center justify-center gap-3">
                <ToyRocketSticker className="w-11 h-14 sm:w-12 sm:h-16 sticker-cutout" />
                <p className="font-display font-semibold text-[#17264F] text-sm sm:text-base md:text-lg leading-relaxed">
                  {project.openingMessage}
                </p>
                <WoodenNameplate className="text-xs px-3.5 py-1.5">
                  ⭐ Kotak Kenangan Dibuka
                </WoodenNameplate>
              </div>
            </ToyScreenFrame>
          </motion.div>
        </div>

        <div className="h-6 sm:h-10" />
      </div>
    );
  }

  // 2. STATS SLIDE — Warm Toy-Room Collection Board
  if (slide.kind === 'stats') {
    const stats = project.presentationSettings.statsItems;
    return (
      <div className="relative w-full h-full overflow-hidden flex flex-col justify-between p-5 sm:p-8 md:p-10 select-none">
        {renderBackground({ showWindow: false })}
        <WarmSpotlight variant="golden" />
        {renderTopBrand()}

        <div className="relative z-10 flex-1 flex flex-col items-center justify-center max-w-6xl mx-auto w-full gap-5 sm:gap-7">
          <motion.div {...anim(0.05)} className="text-center flex flex-col items-center">
            <StickerLabel tone="cream" className="mb-2">
              ANGKA & CERITA
            </StickerLabel>
            <h2
              className={`font-display font-bold text-[#FFF2DC] toy-title-shadow ${isLandscape ? 'text-4xl lg:text-5xl' : 'text-3xl sm:text-4xl'
                }`}
            >
              {project.presentationSettings.statsTitle}
            </h2>
          </motion.div>

          <div
            className={`w-full grid gap-3 sm:gap-5 ${isLandscape
                ? stats.length <= 2
                  ? 'grid-cols-2 max-w-3xl'
                  : stats.length === 3
                    ? 'grid-cols-3'
                    : 'grid-cols-4'
                : 'grid-cols-2'
              }`}
          >
            {stats.map((st, idx) => (
              <motion.div
                key={st.id}
                {...anim(0.12 + idx * 0.08)}
                className="toy-paper-label rounded-3xl p-4 sm:p-6 flex flex-col items-center justify-center text-center relative overflow-hidden"
              >
                <span
                  className="pointer-events-none absolute top-2.5 right-3 w-2.5 h-2.5 rounded-full bg-[#F28C62]/60"
                  aria-hidden="true"
                />
                <div className="text-3xl sm:text-4xl mb-1.5">{st.icon}</div>
                <div
                  className={`font-display font-bold text-[#D92B2B] leading-none ${isLandscape ? 'text-4xl lg:text-5xl' : 'text-3xl sm:text-4xl'
                    }`}
                >
                  <AnimatedNumber value={st.value} immediate={instant} />
                  {st.suffix && <span className="text-2xl sm:text-3xl">{st.suffix}</span>}
                </div>
                <div className="mt-2 font-bold text-[#17264F] text-xs sm:text-sm md:text-base">
                  {st.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="h-6 sm:h-10" />
      </div>
    );
  }

  // 3. CLOSING SLIDE — Warm Golden-Hour Farewell
  if (slide.kind === 'closing') {
    return (
      <div className="relative w-full h-full overflow-hidden flex flex-col justify-between p-5 sm:p-8 md:p-10 select-none">
        {renderBackground({ showWindow: true })}
        <WarmSpotlight variant="golden" />
        {renderTopBrand()}

        <div
          className={`relative z-10 flex-1 flex ${isLandscape
              ? 'flex-row items-center justify-center gap-10 max-w-6xl mx-auto w-full'
              : 'flex-col items-center justify-center gap-5 text-center'
            }`}
        >
          <motion.div
            {...anim(0.08)}
            className={`${isLandscape ? 'w-[46%] max-w-lg' : 'w-full max-w-xs sm:max-w-sm'}`}
          >
            <OrnateWoodFrame>
              {groupPhotoUrl ? (
                <img
                  src={groupPhotoUrl}
                  alt="Foto Bersama BPMates"
                  className="w-full object-cover aspect-[4/3]"
                />
              ) : (
                <div className="bg-checkerboard-soft aspect-[4/3] flex flex-col items-center justify-center p-6 text-center">
                  <SheriffStarBadge size={60} className="mb-2" />
                  <p className="font-display font-bold text-lg text-[#17264F]">
                    {project.organizationName}
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    Tambahkan foto bersama di Pengaturan Proyek
                  </p>
                </div>
              )}
            </OrnateWoodFrame>
          </motion.div>

          <motion.div
            {...anim(0.2)}
            className={`${isLandscape ? 'flex-1 text-left' : 'w-full max-w-md text-center'}`}
          >
            <StickerLabel tone="green" tilt="left" className="mb-3">
              <span>🎉</span>
              <span>TERIMA KASIH BPMATES</span>
            </StickerLabel>
            <h2
              className={`font-display font-bold text-[#FFF2DC] toy-title-shadow leading-tight ${isLandscape ? 'text-5xl lg:text-6xl' : 'text-3xl sm:text-4xl'
                }`}
            >
              {project.closingTitle}
            </h2>
            <div className="mt-4 toy-paper-label rounded-2xl p-4 sm:p-6">
              <p className="text-[#17264F] font-medium text-sm sm:text-base md:text-lg leading-relaxed">
                {project.closingMessage}
              </p>
            </div>
          </motion.div>
        </div>

        <div className="h-6 sm:h-10" />
      </div>
    );
  }

  // 4. CATEGORY SLIDES
  const category = slide.category;
  const items = resolveCategoryEntries(category, project.profiles, assets);
  const reveal = (delay = 0) => getRevealMotion(category.revealStyle, delay, instant);

  const renderCategoryHeader = (align: 'center' | 'left' = 'center', darkSurface = false) => (
    <motion.div
      {...anim(0.04)}
      className={`${align === 'left' ? 'text-left' : 'text-center'} relative z-10`}
    >
      <div
        className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full shadow-md border-2 mb-2 ${darkSurface ? 'bg-[#17264F]/95 text-[#FFF2DC]' : 'bg-[#FFF2DC]/95 text-[#17264F]'
          } ${align === 'center' ? 'mx-auto' : ''}`}
        style={{ borderColor: category.accentColor }}
      >
        <span className="text-lg">{category.icon}</span>
        <span className="font-display font-bold text-xs uppercase tracking-wider">
          {category.displayLimit === 1
            ? 'Spotlight Winner'
            : `Top ${category.displayLimit}`}
        </span>
      </div>
      <h2
        className={`font-display font-bold text-[#FFF2DC] toy-title-shadow leading-tight ${isLandscape ? 'text-3xl lg:text-5xl' : 'text-2xl sm:text-3xl'
          }`}
      >
        {category.title}
      </h2>
      {category.subtitle && (
        <p className="mt-1.5 text-[#FFF2DC]/95 font-medium text-xs sm:text-sm md:text-base drop-shadow-sm max-w-2xl mx-auto">
          {category.subtitle}
        </p>
      )}
    </motion.div>
  );

  // Empty Category Fallback
  if (items.length === 0) {
    return (
      <div className="relative w-full h-full overflow-hidden flex flex-col justify-between p-5 sm:p-8 md:p-10 select-none">
        {renderBackground()}
        {renderTopBrand()}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center gap-4">
          {renderCategoryHeader('center')}
          <div className="toy-paper-label rounded-3xl p-6 max-w-md">
            <p className="font-display font-bold text-[#17264F]">Belum ada nominasi di kategori ini.</p>
            <p className="text-xs text-slate-600 mt-1">Tambahkan pemenang atau item di Mode Editor.</p>
          </div>
        </div>
        <div className="h-6 sm:h-10" />
      </div>
    );
  }

  // TEMPLATE A: HERO WINNER — Golden-Hour Spotlight Stage + Ornate Frame + Wooden Nameplate
  if (category.template === 'hero_winner') {
    const winner = items[0];
    return (
      <div className="relative w-full h-full overflow-hidden flex flex-col justify-between p-5 sm:p-8 md:p-10 select-none">
        {renderBackground({ showWindow: true })}
        <WarmSpotlight variant="golden" />
        {renderTopBrand()}

        <div
          className={`relative z-10 flex-1 flex ${isLandscape
              ? 'flex-row items-center justify-center gap-10 max-w-6xl mx-auto w-full'
              : 'flex-col items-center justify-center gap-4 text-center'
            }`}
        >
          {/* Ornate Wood Frame with Winner Photo */}
          <motion.div
            {...reveal(0.1)}
            className={`${isLandscape ? 'w-[38%] max-w-sm' : 'w-52 sm:w-64'}`}
          >
            <OrnateWoodFrame>
              <div className="relative aspect-[3/4] w-full bg-checkerboard-soft">
                <EntryPhoto
                  item={winner}
                  accentColor={category.accentColor}
                  className="w-full h-full text-5xl"
                  rounded="rounded-none"
                />
                {category.showRanks && (
                  <div className="absolute top-3 left-3 bg-[#FFD23F] text-[#17264F] font-display font-bold px-3 py-1 rounded-full shadow-md border-2 border-[#FFF2DC] text-sm">
                    {winner.rankLabel}
                  </div>
                )}
              </div>
            </OrnateWoodFrame>
          </motion.div>

          {/* Details Side */}
          <div className={`${isLandscape ? 'flex-1 max-w-xl text-left' : 'w-full max-w-md text-center'}`}>
            {renderCategoryHeader(isLandscape ? 'left' : 'center')}

            <motion.div {...reveal(0.22)} className="mt-4 toy-paper-label rounded-3xl p-5 sm:p-7">
              <WoodenNameplate className="text-lg sm:text-xl md:text-2xl mb-2">
                {winner.title}
              </WoodenNameplate>
              {winner.subtitle && (
                <div className="mt-1">
                  <StickerLabel tone="sky" className="text-xs sm:text-sm">
                    {winner.subtitle}
                  </StickerLabel>
                </div>
              )}
              {category.showDescriptions && (winner.entry.caption || winner.entry.description) && (
                <div className="mt-3 space-y-1.5 text-[#17264F] text-xs sm:text-sm md:text-base">
                  {winner.entry.caption && (
                    <p className="font-bold italic">{winner.entry.caption}</p>
                  )}
                  {winner.entry.description && <p className="text-slate-700">{winner.entry.description}</p>}
                </div>
              )}
            </motion.div>
          </div>
        </div>

        <div className="h-6 sm:h-10" />
      </div>
    );
  }

  // TEMPLATE B: MEMORY CARD (Quote / Moment) — Instant Photo Frame + Scrapbook Note
  if (category.template === 'memory_card') {
    const item = items[0];
    return (
      <div className="relative w-full h-full overflow-hidden flex flex-col justify-between p-5 sm:p-8 md:p-10 select-none">
        {renderBackground({ showWindow: true })}
        <WarmSpotlight variant="golden" />
        {renderTopBrand()}

        <div
          className={`relative z-10 flex-1 flex ${isLandscape
              ? 'flex-row items-center justify-center gap-8 max-w-6xl mx-auto w-full'
              : 'flex-col items-center justify-center gap-4'
            }`}
        >
          <motion.div
            {...reveal(0.08)}
            className={`${isLandscape ? 'w-[44%] max-w-md' : 'w-full max-w-xs sm:max-w-sm'}`}
          >
            <OrnateWoodFrame>
              {item.imageUrl ? (
                <img src={item.imageUrl} alt={item.title} className="w-full aspect-[4/3] object-cover" />
              ) : (
                <div className="bg-checkerboard-soft aspect-[4/3] flex flex-col items-center justify-center p-6 text-center">
                  <span className="text-5xl mb-2">{category.icon}</span>
                  <span className="font-display font-bold text-[#17264F] text-lg">
                    {item.entry.caption || category.title}
                  </span>
                </div>
              )}
            </OrnateWoodFrame>
          </motion.div>

          <div className={`${isLandscape ? 'flex-1 text-left' : 'w-full max-w-md text-center'}`}>
            {renderCategoryHeader(isLandscape ? 'left' : 'center')}
            <motion.div {...reveal(0.2)} className="mt-4 toy-paper-label rounded-3xl p-5 sm:p-7 relative">
              <span
                className="pointer-events-none absolute -top-4 left-5 font-display text-5xl text-[#F28C62]/70 leading-none"
                aria-hidden="true"
              >
                &ldquo;
              </span>
              <p className="font-display font-bold text-xl sm:text-2xl md:text-3xl text-[#17264F] leading-snug pt-1">
                {item.title}
              </p>
              {category.showDescriptions && item.entry.description && (
                <p className="mt-3 text-slate-700 text-xs sm:text-sm md:text-base leading-relaxed">
                  {item.entry.description}
                </p>
              )}
              {item.entry.extraData?.quoteAuthor && (
                <div className="mt-3">
                  <StickerLabel tone="sunset" tilt="left" className="text-xs uppercase tracking-wider">
                    — {item.entry.extraData.quoteAuthor}
                  </StickerLabel>
                </div>
              )}
            </motion.div>
          </div>
        </div>

        <div className="h-6 sm:h-10" />
      </div>
    );
  }

  // TEMPLATE C: BIG NUMBER — Moodboard 3 Dark-Room Cinema Toy-Screen Reveal
  if (category.template === 'big_number') {
    const item = items[0];
    const rawStatValue = item.entry.extraData?.statValue;
    const statVal =
      rawStatValue !== undefined && rawStatValue !== null && String(rawStatValue).trim() !== ''
        ? String(rawStatValue)
        : item.title;
    const numeric = Number(statVal);
    const isNum = !Number.isNaN(numeric) && statVal.trim() !== '';
    const isCinema = bgPreset !== 'checkerboard';

    return (
      <div className="relative w-full h-full overflow-hidden flex flex-col justify-between p-5 sm:p-8 md:p-10 select-none">
        {renderBackground({ cinema: true })}
        {renderTopBrand(isCinema)}

        <div
          className={`relative z-10 flex-1 flex ${isLandscape
              ? 'flex-row items-center justify-center gap-10 max-w-5xl mx-auto w-full'
              : 'flex-col items-center justify-center gap-5 text-center'
            }`}
        >
          <motion.div {...reveal(0.1)} className={isLandscape ? 'w-[46%] max-w-md' : 'w-full max-w-xs sm:max-w-sm'}>
            <ToyScreenFrame mode={isCinema ? 'cinema' : 'daylight'} showStatusBar={isCinema}>
              <div
                className={`px-7 py-7 sm:px-10 sm:py-10 flex flex-col items-center justify-center text-center ${isCinema
                    ? 'bg-gradient-to-b from-[#17264F] via-[#243D78] to-[#17264F]'
                    : 'bg-[#FFF2DC]'
                  }`}
              >
                <div
                  className={`font-display font-bold text-6xl sm:text-7xl md:text-8xl leading-none ${isCinema ? 'text-[#78BCEB] drop-shadow-[0_0_24px_rgba(120,188,235,0.65)]' : 'text-[#D92B2B]'
                    }`}
                >
                  {isNum ? <AnimatedNumber value={numeric} immediate={instant} /> : statVal}
                  {item.entry.extraData?.statUnit && (
                    <span
                      className={`text-3xl sm:text-4xl ml-1 ${isCinema ? 'text-[#F6B45F]' : 'text-slate-700'
                        }`}
                    >
                      {item.entry.extraData.statUnit}
                    </span>
                  )}
                </div>
                {item.entry.caption && (
                  <div
                    className={`mt-3 font-display font-bold text-sm sm:text-base ${isCinema ? 'text-[#FFF2DC]' : 'text-[#17264F]'
                      }`}
                  >
                    {item.entry.caption}
                  </div>
                )}
              </div>
            </ToyScreenFrame>
          </motion.div>

          <div className={`${isLandscape ? 'flex-1 text-left' : 'w-full max-w-md text-center'}`}>
            {renderCategoryHeader(isLandscape ? 'left' : 'center', isCinema)}
            {category.showDescriptions && item.entry.description && (
              <motion.div
                {...reveal(0.22)}
                className={`mt-4 rounded-2xl p-4 sm:p-6 ${isCinema
                    ? 'bg-[#17264F]/90 border-2 border-[#78BCEB]/45 text-[#FFF2DC] shadow-xl'
                    : 'toy-paper-label text-[#17264F]'
                  }`}
              >
                <p className="text-sm sm:text-base leading-relaxed">{item.entry.description}</p>
              </motion.div>
            )}
          </div>
        </div>

        <div className="h-6 sm:h-10" />
      </div>
    );
  }

  // TEMPLATE D: STICKER BOARD — Tactile Scrapbook Pinboard
  if (category.template === 'sticker_board') {
    const tilts = ['-rotate-3', 'rotate-2', '-rotate-2', 'rotate-3', '-rotate-1', 'rotate-1'];
    const ultraStickers = items.length > 14;
    const megaStickers = items.length > 24;
    const stickerWidthClass =
      items.length <= 3
        ? isLandscape
          ? 'w-48'
          : 'w-32 sm:w-36'
        : items.length <= 8
          ? isLandscape
            ? 'w-40'
            : 'w-28 sm:w-32'
          : items.length <= 14
            ? isLandscape
              ? 'w-32'
              : 'w-24 sm:w-28'
            : items.length <= 24
              ? isLandscape
                ? 'w-24 lg:w-28'
                : 'w-20 sm:w-24'
              : isLandscape
                ? isExport
                  ? 'w-20'
                  : 'w-20 lg:w-24'
                : isExport
                  ? 'w-20'
                  : 'w-16 sm:w-20';

    const stickerContainerMaxW =
      isExport && megaStickers
        ? isLandscape
          ? 'max-w-[1760px]'
          : 'max-w-4xl'
        : isExport && ultraStickers && isLandscape
          ? 'max-w-[1520px]'
          : 'max-w-6xl';

    return (
      <div className="relative w-full h-full overflow-hidden flex flex-col justify-between p-5 sm:p-8 md:p-10 select-none">
        {renderBackground({ showWindow: false })}
        <WarmSpotlight variant="golden" />
        {renderTopBrand()}

        <div
          className={`relative z-10 flex-1 flex flex-col items-center justify-center ${megaStickers ? 'gap-2.5 sm:gap-3' : 'gap-4 sm:gap-5'
            } ${stickerContainerMaxW} mx-auto w-full min-h-0`}
        >
          {renderCategoryHeader('center')}

          <div
            className={`w-full flex flex-wrap items-center justify-center ${megaStickers
                ? 'gap-1.5 sm:gap-2'
                : items.length > 8
                  ? isLandscape
                    ? 'gap-2.5 lg:gap-3.5'
                    : 'gap-2'
                  : isLandscape
                    ? 'gap-4 lg:gap-6'
                    : 'gap-3'
              } ${!isExport ? 'max-h-[66vh] overflow-y-auto py-1' : ''}`}
          >
            {items.map((item, idx) => (
              <motion.div
                key={item.entry.id}
                {...reveal(0.06 + Math.min(idx, 12) * 0.04)}
                className={`bg-[#FFF2DC] ${megaStickers
                    ? 'p-1 rounded-xl border-2'
                    : items.length > 8
                      ? 'p-1.5 sm:p-2 rounded-2xl border-4'
                      : 'p-2 sm:p-2.5 rounded-2xl border-4'
                  } shadow-xl border-white sticker-cutout flex flex-col items-center text-center ${tilts[idx % tilts.length]
                  } ${stickerWidthClass}`}
              >
                <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-slate-100">
                  <EntryPhoto
                    item={item}
                    accentColor={category.accentColor}
                    className={`w-full h-full ${megaStickers ? 'text-base' : 'text-2xl'}`}
                    rounded="rounded-lg"
                  />
                  {category.showRanks && (
                    <span
                      className={`absolute top-1 left-1 bg-[#FFD23F] text-[#17264F] font-display font-bold rounded-full shadow ${megaStickers ? 'text-[9px] px-1.5 py-0' : 'text-xs px-2 py-0.5'
                        }`}
                    >
                      {item.rankLabel}
                    </span>
                  )}
                </div>
                <div
                  className={`${megaStickers ? 'mt-1 text-[10px]' : 'mt-2 text-xs sm:text-sm'
                    } font-display font-bold text-[#17264F] leading-tight line-clamp-1`}
                >
                  {item.title}
                </div>
                {item.subtitle && (
                  <div
                    className={`${megaStickers ? 'text-[9px]' : 'text-[11px]'
                      } text-slate-600 font-semibold line-clamp-1`}
                  >
                    {item.subtitle}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        <div className={megaStickers && isExport ? 'h-2' : 'h-6 sm:h-10'} />
      </div>
    );
  }

  // TEMPLATE E: TEAM SPOTLIGHT — Ensemble Toy-Room Cards
  if (category.template === 'team_spotlight') {
    const compactTeam = items.length > 4;
    const ultraCompactTeam = items.length > 15;
    const megaCompactTeam = items.length > 24;
    const teamContainerMaxW =
      isExport && megaCompactTeam
        ? isLandscape
          ? 'max-w-[1760px]'
          : 'max-w-4xl'
        : isExport && ultraCompactTeam && isLandscape
          ? 'max-w-[1620px]'
          : 'max-w-6xl';

    return (
      <div className="relative w-full h-full overflow-hidden flex flex-col justify-between p-5 sm:p-8 md:p-10 select-none">
        {renderBackground({ showWindow: true })}
        <WarmSpotlight variant="golden" />
        {renderTopBrand()}

        <div
          className={`relative z-10 flex-1 flex flex-col items-center justify-center ${megaCompactTeam ? 'gap-2.5 sm:gap-3' : 'gap-4 sm:gap-5'
            } ${teamContainerMaxW} mx-auto w-full min-h-0`}
        >
          {renderCategoryHeader('center')}

          <div
            className={`w-full grid ${megaCompactTeam
                ? 'gap-1.5 sm:gap-2'
                : compactTeam
                  ? 'gap-2.5 sm:gap-3'
                  : 'gap-4'
              } ${isLandscape
                ? items.length === 1
                  ? 'grid-cols-1 max-w-2xl'
                  : megaCompactTeam
                    ? 'grid-cols-5'
                    : ultraCompactTeam
                      ? 'grid-cols-4'
                      : items.length > 6
                        ? 'grid-cols-3'
                        : 'grid-cols-2'
                : megaCompactTeam
                  ? 'grid-cols-3'
                  : items.length > 4
                    ? 'grid-cols-2 max-w-lg'
                    : 'grid-cols-1 max-w-md'
              } ${!isExport ? 'max-h-[66vh] overflow-y-auto pr-1' : ''}`}
          >
            {items.map((item, idx) => (
              <motion.div
                key={item.entry.id}
                {...reveal(0.08 + Math.min(idx, 10) * 0.05)}
                className={`toy-paper-label ${megaCompactTeam
                    ? 'rounded-2xl p-2 gap-2'
                    : compactTeam
                      ? 'rounded-3xl p-3 sm:p-3.5 gap-3'
                      : 'rounded-3xl p-4 sm:p-6 gap-4'
                  } flex items-center`}
              >
                <div
                  className={`shrink-0 ${megaCompactTeam
                      ? 'w-10 h-10'
                      : compactTeam
                        ? 'w-14 h-14 sm:w-16 sm:h-16'
                        : 'w-20 h-20 sm:w-24 sm:h-24'
                    }`}
                >
                  <EntryPhoto
                    item={item}
                    accentColor={category.accentColor}
                    className={`w-full h-full border-2 border-[#F6B45F] ${megaCompactTeam ? 'text-xs' : 'text-2xl'
                      }`}
                    rounded={megaCompactTeam ? 'rounded-xl' : 'rounded-2xl'}
                  />
                </div>
                <div className="min-w-0 flex-1 text-left">
                  {category.showRanks && (
                    <span
                      className={`inline-block bg-[#FFD23F] text-[#17264F] font-display font-bold rounded-full mb-0.5 ${megaCompactTeam ? 'text-[10px] px-1.5 py-0' : 'text-xs px-2.5 py-0.5 mb-1'
                        }`}
                    >
                      {item.rankLabel}
                    </span>
                  )}
                  <h3
                    className={`font-display font-bold text-[#17264F] truncate ${megaCompactTeam ? 'text-xs sm:text-sm' : 'text-lg sm:text-xl'
                      }`}
                  >
                    {item.title}
                  </h3>
                  {item.entry.caption && (
                    <p
                      className={`font-bold text-[#D92B2B] truncate ${megaCompactTeam ? 'text-[10px]' : 'text-xs sm:text-sm mt-0.5'
                        }`}
                    >
                      {item.entry.caption}
                    </p>
                  )}
                  {category.showDescriptions && !megaCompactTeam && item.entry.description && (
                    <p className="text-xs sm:text-sm text-slate-700 mt-1 line-clamp-2">
                      {item.entry.description}
                    </p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className={megaCompactTeam && isExport ? 'h-2' : 'h-6 sm:h-10'} />
      </div>
    );
  }

  // TEMPLATE F: TOP RANKING — Hybrid Featured + Manual Scroll (Interactive) / Complete Static (Export)
  if (!isExport) {
    const featuredCount =
      items.length <= 2
        ? items.length
        : category.displayLimit === 5
        ? Math.min(5, items.length)
        : Math.min(3, items.length);

    const featuredItems = items.slice(0, featuredCount);
    const topOne = featuredItems[0];
    const featuredRunners = featuredItems.slice(1);
    const remainingItems = items.slice(featuredCount);
    const hasScrollList = remainingItems.length > 0;

    const runnerBadgeTone = (rankNumber: number) => {
      if (rankNumber === 2) return 'bg-[#E2E8F0] text-[#17264F] border border-white';
      if (rankNumber === 3) return 'bg-[#F28C62] text-white border border-[#FFF2DC]';
      return 'bg-[#F6B45F] text-[#17264F] border border-[#FFF2DC]';
    };

    return (
      <div className="relative w-full h-full overflow-hidden flex flex-col justify-between p-5 sm:p-8 md:p-10 select-none">
        {renderBackground({ showWindow: false })}
        <WarmSpotlight variant="golden" />
        {renderTopBrand()}

        <div
          className={`relative z-10 flex-1 flex min-h-0 ${
            isLandscape
              ? 'flex-row items-stretch justify-center gap-6 lg:gap-8 max-w-6xl mx-auto w-full py-2'
              : `flex-col items-center ${
                  hasScrollList ? 'justify-start' : 'justify-center'
                } gap-2.5 max-w-lg mx-auto w-full pt-1 pb-2`
          }`}
        >
          {/* Featured Winners Area (#1 + #2-#3 or #2-#5) */}
          <div
            className={`flex flex-col justify-center ${
              isLandscape
                ? `${hasScrollList ? 'w-[46%]' : featuredRunners.length > 0 ? 'w-[44%]' : 'w-full max-w-xl'} items-start text-left gap-3`
                : 'shrink-0 w-full items-center text-center gap-2'
            }`}
          >
            {renderCategoryHeader(isLandscape ? 'left' : 'center')}

            {/* #1 Winner — Strongest Visual Emphasis */}
            <motion.div {...reveal(0.1)} className="w-full">
              <OrnateWoodFrame className="w-full">
                <div
                  className={`bg-checkerboard-soft flex items-center ${
                    hasScrollList && !isLandscape ? 'p-2.5 sm:p-3 gap-3' : 'p-3 sm:p-4 gap-3.5'
                  }`}
                >
                  <div className="relative shrink-0">
                    <EntryPhoto
                      item={topOne}
                      accentColor={category.accentColor}
                      className={`${
                        isLandscape
                          ? 'w-16 h-16 lg:w-20 lg:h-20'
                          : hasScrollList
                          ? 'w-12 h-12 sm:w-14 sm:h-14'
                          : 'w-16 h-16'
                      } text-2xl`}
                      rounded="rounded-2xl"
                    />
                    {category.showRanks && (
                      <span className="absolute -top-2 -left-2 bg-[#FFD23F] text-[#17264F] font-display font-bold text-xs px-2 py-0.5 rounded-full border-2 border-[#FFF2DC] shadow">
                        {topOne.rankLabel}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1 text-left">
                    <div
                      className={`font-display font-bold text-[#17264F] truncate ${
                        hasScrollList && !isLandscape ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'
                      }`}
                    >
                      {topOne.title}
                    </div>
                    {topOne.subtitle && (
                      <div className="text-xs font-bold text-[#D92B2B] truncate">{topOne.subtitle}</div>
                    )}
                    {category.showDescriptions && topOne.entry.description && (
                      <p className="text-xs text-slate-700 mt-0.5 line-clamp-2">{topOne.entry.description}</p>
                    )}
                  </div>
                </div>
              </OrnateWoodFrame>
            </motion.div>

            {/* Runner-up Highlights (#2-#3, or #2-#5 when Top 5) */}
            {featuredRunners.length > 0 && (hasScrollList || !isLandscape) && (
              <div
                className={`w-full grid gap-2 ${
                  featuredRunners.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
                }`}
              >
                {featuredRunners.map((item, idx) => (
                  <motion.div
                    key={item.entry.id}
                    {...reveal(0.16 + idx * 0.05)}
                    className="toy-paper-label rounded-2xl p-2 sm:p-2.5 flex items-center gap-2.5 min-w-0"
                  >
                    <div className="relative shrink-0">
                      <EntryPhoto
                        item={item}
                        accentColor={category.accentColor}
                        className="w-9 h-9 sm:w-10 sm:h-10 text-xs"
                        rounded="rounded-xl"
                      />
                      {category.showRanks && (
                        <span
                          className={`absolute -top-1.5 -left-1.5 font-display font-bold text-[10px] px-1.5 py-0 rounded-full shadow ${runnerBadgeTone(
                            item.rankNumber,
                          )}`}
                        >
                          {item.rankLabel}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1 text-left">
                      <div className="font-display font-bold text-xs sm:text-sm text-[#17264F] truncate">
                        {item.title}
                      </div>
                      {item.subtitle && (
                        <div className="text-[10px] sm:text-[11px] font-semibold text-slate-600 truncate">
                          {item.subtitle}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* When no scroll list is needed (<= 3 or Top 5 with <= 5 entries) in Landscape, render runners cleanly on the right */}
          {!hasScrollList && featuredRunners.length > 0 && isLandscape && (
            <div className="flex-1 flex flex-col justify-center gap-3 min-w-0">
              {featuredRunners.map((item, idx) => (
                <motion.div
                  key={item.entry.id}
                  {...reveal(0.16 + idx * 0.06)}
                  className="toy-paper-label rounded-2xl p-3 sm:p-3.5 flex items-center gap-3.5"
                >
                  {category.showRanks && (
                    <div
                      className={`w-9 h-9 shrink-0 rounded-xl font-display font-bold text-sm flex items-center justify-center shadow-sm ${runnerBadgeTone(
                        item.rankNumber,
                      )}`}
                    >
                      {item.rankLabel}
                    </div>
                  )}
                  <EntryPhoto
                    item={item}
                    accentColor={category.accentColor}
                    className="w-12 h-12 shrink-0 text-sm"
                    rounded="rounded-xl"
                  />
                  <div className="min-w-0 flex-1 text-left">
                    <div className="font-display font-bold text-base sm:text-lg text-[#17264F] truncate">
                      {item.title}
                    </div>
                    {item.subtitle && (
                      <div className="text-xs font-semibold text-slate-600 truncate">{item.subtitle}</div>
                    )}
                    {category.showDescriptions && item.entry.description && (
                      <div className="text-xs text-slate-700 line-clamp-1 mt-0.5">
                        {item.entry.description}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Remaining Rankings — Dedicated Manual Scroll Container */}
          {hasScrollList && (
            <div
              className={`relative z-20 min-h-0 flex flex-col bg-[#17264F]/28 backdrop-blur-xs rounded-3xl border-2 border-[#FFF2DC]/35 shadow-inner ${
                isLandscape ? 'flex-1 p-3.5 sm:p-4 my-1' : 'w-full flex-1 p-2.5 sm:p-3'
              }`}
              onWheel={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
            >
              <div className="shrink-0 flex items-center justify-between gap-2 px-1 pb-2 text-[#FFF2DC]">
                <span className="font-display font-bold text-xs sm:text-sm tracking-wide">
                  Peringkat #{featuredCount + 1} – #{items.length}
                </span>
                <span className="text-[11px] font-semibold text-[#F6B45F]">
                  Gulir manual ({remainingItems.length})
                </span>
              </div>

              <div
                ref={rankingScrollRef}
                className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-1.5 space-y-2"
              >
                {remainingItems.map((item) => (
                  <div
                    key={item.entry.id}
                    className="toy-paper-label rounded-2xl p-2 sm:p-2.5 flex items-center gap-2.5 sm:gap-3"
                  >
                    {category.showRanks && (
                      <div className="w-8 h-8 shrink-0 rounded-xl bg-[#FFD23F] text-[#17264F] font-display font-bold text-xs sm:text-sm flex items-center justify-center shadow-sm">
                        {item.rankLabel}
                      </div>
                    )}
                    <EntryPhoto
                      item={item}
                      accentColor={category.accentColor}
                      className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 text-xs"
                      rounded="rounded-xl"
                    />
                    <div className="min-w-0 flex-1 text-left">
                      <div className="font-display font-bold text-sm sm:text-base text-[#17264F] truncate">
                        {item.title}
                      </div>
                      {item.subtitle && (
                        <div className="text-[11px] font-semibold text-slate-600 truncate">
                          {item.subtitle}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="h-6 sm:h-10 shrink-0" />
      </div>
    );
  }

  // TEMPLATE F (EXPORT MODE): Static Complete Composition (1..N items without clipping)
  const topOne = items[0];
  const restItems = items.slice(1);
  const denseList = items.length > 5;
  const ultraDense = items.length >= 11;
  const megaDense = items.length >= 16;
  const superDense = items.length >= 21;
  const maxDense = items.length >= 33;

  const rankingContainerClass = isLandscape
    ? `flex-row items-center justify-center ${superDense ? 'gap-5' : megaDense ? 'gap-6' : 'gap-8'
    } ${isExport && superDense ? 'max-w-[1760px]' : isExport && megaDense ? 'max-w-[1520px]' : 'max-w-6xl'
    } mx-auto w-full`
    : `flex-col items-center justify-center ${superDense ? 'gap-2.5' : 'gap-3'} w-full ${isExport && superDense
      ? 'max-w-4xl'
      : items.length >= 9
        ? 'max-w-lg'
        : 'max-w-md'
    } mx-auto`;

  return (
    <div className="relative w-full h-full overflow-hidden flex flex-col justify-between p-5 sm:p-8 md:p-10 select-none">
      {renderBackground({ showWindow: false })}
      <WarmSpotlight variant="golden" />
      {renderTopBrand()}

      <div className={`relative z-10 flex-1 flex min-h-0 ${rankingContainerClass}`}>
        {/* Left / Top: Category Header + #1 Winner Frame */}
        <div
          className={`flex flex-col ${isLandscape
              ? `${superDense ? 'w-[25%]' : megaDense ? 'w-[33%]' : 'w-[42%]'
              } items-start text-left gap-3`
              : 'w-full items-center text-center gap-2'
            }`}
        >
          {renderCategoryHeader(isLandscape ? 'left' : 'center')}

          <motion.div {...reveal(0.1)} className="w-full">
            <OrnateWoodFrame className="w-full">
              <div className={`bg-checkerboard-soft ${superDense ? 'p-2.5 sm:p-3 gap-2.5' : 'p-3 sm:p-4 gap-3.5'} flex items-center`}>
                <div className="relative shrink-0">
                  <EntryPhoto
                    item={topOne}
                    accentColor={category.accentColor}
                    className={`${superDense
                        ? isLandscape
                          ? 'w-14 h-14 lg:w-16 lg:h-16'
                          : 'w-12 h-12'
                        : isLandscape
                          ? 'w-20 h-20 lg:w-24 lg:h-24'
                          : 'w-16 h-16'
                      } text-2xl`}
                    rounded="rounded-2xl"
                  />
                  {category.showRanks && (
                    <span className="absolute -top-2 -left-2 bg-[#FFD23F] text-[#17264F] font-display font-bold text-xs px-2 py-0.5 rounded-full border-2 border-[#FFF2DC] shadow">
                      {topOne.rankLabel}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1 text-left">
                  <div
                    className={`font-display font-bold text-[#17264F] truncate ${superDense ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'
                      }`}
                  >
                    {topOne.title}
                  </div>
                  {topOne.subtitle && (
                    <div className="text-xs font-bold text-[#D92B2B] truncate">{topOne.subtitle}</div>
                  )}
                  {category.showDescriptions && !superDense && topOne.entry.description && (
                    <p className="text-xs text-slate-700 mt-1 line-clamp-2">{topOne.entry.description}</p>
                  )}
                </div>
              </div>
            </OrnateWoodFrame>
          </motion.div>
        </div>

        {/* Right / Bottom: Remaining Ranked Entries */}
        {restItems.length > 0 && (
          <div
            className={`${isLandscape ? 'flex-1' : 'w-full'} ${isExport
                ? ''
                : isLandscape
                  ? 'max-h-[68vh] overflow-y-auto pr-1'
                  : 'max-h-[48vh] overflow-y-auto pr-1'
              }`}
          >
            <div
              className={`grid ${superDense ? 'gap-1.5' : ultraDense ? 'gap-1.5 sm:gap-2' : 'gap-2.5'
                } ${isLandscape
                  ? maxDense
                    ? 'grid-cols-5'
                    : superDense
                      ? 'grid-cols-4'
                      : megaDense
                        ? 'grid-cols-3'
                        : denseList
                          ? 'grid-cols-2'
                          : 'grid-cols-1'
                  : superDense
                    ? 'grid-cols-3'
                    : items.length >= 9
                      ? 'grid-cols-2'
                      : 'grid-cols-1'
                }`}
            >
              {restItems.map((item, idx) => (
                <motion.div
                  key={item.entry.id}
                  {...reveal(0.14 + Math.min(idx, 12) * 0.035)}
                  className={`toy-paper-label flex items-center ${superDense
                      ? 'rounded-xl p-1.5 gap-1.5'
                      : ultraDense
                        ? 'rounded-2xl p-1.5 sm:p-2 gap-2'
                        : 'rounded-2xl p-2.5 sm:p-3 gap-3'
                    }`}
                >
                  {category.showRanks && (
                    <div
                      className={`shrink-0 bg-[#FFD23F] text-[#17264F] font-display font-bold flex items-center justify-center shadow-sm ${superDense
                          ? 'w-6 h-6 rounded-md text-[10px]'
                          : ultraDense
                            ? 'w-7 h-7 rounded-lg text-xs'
                            : 'w-8 h-8 rounded-xl text-sm'
                        }`}
                    >
                      {item.rankLabel}
                    </div>
                  )}
                  <EntryPhoto
                    item={item}
                    accentColor={category.accentColor}
                    className={`shrink-0 ${superDense
                        ? 'w-7 h-7 text-[10px]'
                        : ultraDense
                          ? 'w-8 h-8 sm:w-9 sm:h-9 text-xs'
                          : 'w-11 h-11 text-sm'
                      }`}
                    rounded={superDense ? 'rounded-md' : ultraDense ? 'rounded-lg' : 'rounded-xl'}
                  />
                  <div className="min-w-0 flex-1 text-left">
                    <div
                      className={`font-display font-bold text-[#17264F] truncate ${superDense
                          ? 'text-[11px] leading-tight'
                          : ultraDense
                            ? 'text-xs sm:text-sm'
                            : 'text-sm sm:text-base'
                        }`}
                    >
                      {item.title}
                    </div>
                    {item.subtitle && (
                      <div
                        className={`font-semibold text-slate-600 truncate ${superDense
                            ? 'text-[9px] leading-tight'
                            : ultraDense
                              ? 'text-[10px]'
                              : 'text-[11px]'
                          }`}
                      >
                        {item.subtitle}
                      </div>
                    )}
                    {category.showDescriptions && !denseList && item.entry.description && (
                      <div className="text-xs text-slate-700 line-clamp-1 mt-0.5">
                        {item.entry.description}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className={superDense && isExport ? 'h-2' : 'h-6 sm:h-10'} />
    </div>
  );
};
