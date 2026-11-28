import React from 'react';
import { motion } from 'framer-motion';
import type {
  AssetRecord,
  BPMateProfile,
  Category,
  CategoryEntry,
  SlideDescriptor,
  WrappedProject,
} from '../../types/wrapped';
import {
  DefaultBPMateAvatar,
  FluffyCloudsLayer,
  OrnateWoodFrame,
  SheriffStarBadge,
  ToyBlockLetter,
  ToyRocketSticker,
  ToyRoomFloor,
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
  const sorted = [...category.entries].sort((a, b) => a.sortOrder - b.sortOrder);
  const limited = sorted.slice(0, Math.max(1, category.displayLimit));

  return limited.map((entry, idx) => {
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

  const renderBackground = () => {
    if (bgPreset === 'checkerboard') {
      return (
        <>
          <div className="absolute inset-0 bg-checkerboard" />
          <div className="absolute inset-0 bg-white/10" />
          <div className="absolute inset-x-0 bottom-0 h-10 bg-yellow-gingham border-t-4 border-[#D92B2B]" />
        </>
      );
    }
    if (bgPreset === 'toy_box_sky') {
      return (
        <>
          <div className="absolute inset-0 bg-andys-sky" />
          <FluffyCloudsLayer compact={!isLandscape} />
          <div className="absolute inset-x-0 bottom-0 h-14 bg-checkerboard border-t-4 border-[#FFD23F]" />
        </>
      );
    }
    return (
      <>
        <div className="absolute inset-0 bg-andys-sky" />
        <FluffyCloudsLayer compact={!isLandscape} />
        <ToyRoomFloor isLandscape={isLandscape} />
      </>
    );
  };

  // Header Badge (Organization + Period)
  const renderTopBrand = () => (
    <div className="flex items-center justify-between gap-3 w-full z-10">
      <div className="inline-flex items-center gap-2 bg-white/95 backdrop-blur-sm px-3.5 py-1.5 rounded-full shadow-md border-2 border-[#FFD23F]">
        {logoUrl ? (
          <img src={logoUrl} alt={project.organizationName} className="w-6 h-6 rounded-full object-cover" />
        ) : (
          <SheriffStarBadge size={22} />
        )}
        <span className="font-display font-bold text-xs sm:text-sm text-slate-800 tracking-wide">
          {project.organizationName}
        </span>
      </div>
      <div className="inline-flex items-center gap-1.5 bg-[#D92B2B] text-white px-3.5 py-1.5 rounded-full shadow-md border-2 border-white font-display font-bold text-xs sm:text-sm">
        <span>{project.internshipPeriod}</span>
      </div>
    </div>
  );

  // 1. INTRO SLIDE
  if (slide.kind === 'intro') {
    return (
      <div className="relative w-full h-full overflow-hidden flex flex-col justify-between p-5 sm:p-8 md:p-10 select-none">
        {renderBackground()}
        {renderTopBrand()}

        <div
          className={`relative z-10 flex-1 flex ${
            isLandscape
              ? 'flex-row items-center justify-between gap-8 max-w-6xl mx-auto w-full'
              : 'flex-col items-center justify-center gap-6 text-center'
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
              className={`font-display font-bold text-[#FFD23F] toy-title-shadow leading-[1.02] ${
                isLandscape ? 'text-5xl lg:text-7xl' : 'text-4xl sm:text-5xl'
              }`}
            >
              {project.title}
            </h1>
            <p
              className={`mt-2 inline-block bg-[#D92B2B] text-white font-display font-bold px-4 py-1.5 rounded-xl shadow-md border-2 border-white -rotate-1 ${
                isLandscape ? 'text-xl lg:text-2xl' : 'text-lg'
              }`}
            >
              {project.subtitle}
            </p>
          </motion.div>

          {/* Opening Message Wooden Frame */}
          <motion.div
            {...anim(0.2)}
            className={`${isLandscape ? 'w-[44%] max-w-lg' : 'w-full max-w-sm'}`}
          >
            <OrnateWoodFrame>
              <div className="bg-checkerboard-soft p-5 sm:p-7 text-center flex flex-col items-center justify-center gap-3">
                <ToyRocketSticker className="w-12 h-16 sticker-cutout" />
                <p className="font-display font-semibold text-slate-800 text-base sm:text-lg leading-relaxed">
                  {project.openingMessage}
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#D92B2B] bg-white px-3 py-1 rounded-full border border-red-200 shadow-sm">
                  ⭐ Kotak Kenangan Dibuka
                </span>
              </div>
            </OrnateWoodFrame>
          </motion.div>
        </div>

        <div className="h-6 sm:h-10" />
      </div>
    );
  }

  // 2. STATS SLIDE
  if (slide.kind === 'stats') {
    const stats = project.presentationSettings.statsItems;
    return (
      <div className="relative w-full h-full overflow-hidden flex flex-col justify-between p-5 sm:p-8 md:p-10 select-none">
        {renderBackground()}
        {renderTopBrand()}

        <div className="relative z-10 flex-1 flex flex-col items-center justify-center max-w-6xl mx-auto w-full gap-5 sm:gap-7">
          <motion.div {...anim(0.05)} className="text-center">
            <span className="inline-block bg-white/90 text-[#2D7EC4] font-display font-bold text-xs sm:text-sm px-4 py-1 rounded-full shadow-sm mb-2">
              ANGKA & CERITA
            </span>
            <h2
              className={`font-display font-bold text-white toy-title-shadow ${
                isLandscape ? 'text-4xl lg:text-5xl' : 'text-3xl sm:text-4xl'
              }`}
            >
              {project.presentationSettings.statsTitle}
            </h2>
          </motion.div>

          <div
            className={`w-full grid gap-3 sm:gap-5 ${
              isLandscape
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
                className="paper-card rounded-3xl p-4 sm:p-6 flex flex-col items-center justify-center text-center relative overflow-hidden"
              >
                <div className="text-3xl sm:text-4xl mb-1.5">{st.icon}</div>
                <div
                  className={`font-display font-bold text-[#D92B2B] leading-none ${
                    isLandscape ? 'text-4xl lg:text-5xl' : 'text-3xl sm:text-4xl'
                  }`}
                >
                  <AnimatedNumber value={st.value} immediate={instant} />
                  {st.suffix && <span className="text-2xl sm:text-3xl">{st.suffix}</span>}
                </div>
                <div className="mt-2 font-bold text-slate-700 text-xs sm:text-sm md:text-base">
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

  // 3. CLOSING SLIDE
  if (slide.kind === 'closing') {
    return (
      <div className="relative w-full h-full overflow-hidden flex flex-col justify-between p-5 sm:p-8 md:p-10 select-none">
        {renderBackground()}
        {renderTopBrand()}

        <div
          className={`relative z-10 flex-1 flex ${
            isLandscape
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
                  className={`w-full object-cover ${isLandscape ? 'aspect-[4/3]' : 'aspect-[4/3]'}`}
                />
              ) : (
                <div className="bg-checkerboard-soft aspect-[4/3] flex flex-col items-center justify-center p-6 text-center">
                  <SheriffStarBadge size={60} className="mb-2" />
                  <p className="font-display font-bold text-lg text-slate-800">
                    {project.organizationName}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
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
            <div className="inline-flex items-center gap-2 bg-[#FFD23F] text-slate-900 font-display font-bold text-xs sm:text-sm px-4 py-1.5 rounded-full shadow-md mb-3">
              <span>🎉</span>
              <span>TERIMA KASIH BPMATES</span>
            </div>
            <h2
              className={`font-display font-bold text-white toy-title-shadow leading-tight ${
                isLandscape ? 'text-5xl lg:text-6xl' : 'text-3xl sm:text-4xl'
              }`}
            >
              {project.closingTitle}
            </h2>
            <div className="mt-4 paper-card rounded-2xl p-4 sm:p-6">
              <p className="text-slate-700 font-medium text-sm sm:text-base md:text-lg leading-relaxed">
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

  const renderCategoryHeader = (align: 'center' | 'left' = 'center') => (
    <motion.div
      {...anim(0.04)}
      className={`${align === 'left' ? 'text-left' : 'text-center'} relative z-10`}
    >
      <div
        className={`inline-flex items-center gap-2 bg-white/95 px-3.5 py-1 rounded-full shadow-md border-2 mb-2 ${
          align === 'center' ? 'mx-auto' : ''
        }`}
        style={{ borderColor: category.accentColor }}
      >
        <span className="text-lg">{category.icon}</span>
        <span className="font-display font-bold text-xs uppercase tracking-wider text-slate-700">
          {category.displayLimit === 1
            ? 'Spotlight Winner'
            : `Top ${Math.min(category.displayLimit, items.length || category.displayLimit)}`}
        </span>
      </div>
      <h2
        className={`font-display font-bold text-white toy-title-shadow leading-tight ${
          isLandscape ? 'text-3xl lg:text-5xl' : 'text-2xl sm:text-3xl'
        }`}
      >
        {category.title}
      </h2>
      {category.subtitle && (
        <p className="mt-1.5 text-white/95 font-medium text-xs sm:text-sm md:text-base drop-shadow-sm max-w-2xl mx-auto">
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
          <div className="paper-card rounded-3xl p-6 max-w-md">
            <p className="font-display font-bold text-slate-700">Belum ada nominasi di kategori ini.</p>
            <p className="text-xs text-slate-500 mt-1">Tambahkan pemenang atau item di Mode Editor.</p>
          </div>
        </div>
        <div className="h-6 sm:h-10" />
      </div>
    );
  }

  // TEMPLATE A: HERO WINNER
  if (category.template === 'hero_winner') {
    const winner = items[0];
    return (
      <div className="relative w-full h-full overflow-hidden flex flex-col justify-between p-5 sm:p-8 md:p-10 select-none">
        {renderBackground()}
        {renderTopBrand()}

        <div
          className={`relative z-10 flex-1 flex ${
            isLandscape
              ? 'flex-row items-center justify-center gap-10 max-w-6xl mx-auto w-full'
              : 'flex-col items-center justify-center gap-4 text-center'
          }`}
        >
          {/* Ornate Wood Frame with Winner Photo */}
          <motion.div
            {...anim(0.12)}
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
                  <div className="absolute top-3 left-3 bg-[#FFD23F] text-slate-900 font-display font-bold px-3 py-1 rounded-full shadow-md border-2 border-white text-sm">
                    {winner.rankLabel}
                  </div>
                )}
              </div>
            </OrnateWoodFrame>
          </motion.div>

          {/* Details Side */}
          <div className={`${isLandscape ? 'flex-1 max-w-xl text-left' : 'w-full max-w-md text-center'}`}>
            {renderCategoryHeader(isLandscape ? 'left' : 'center')}

            <motion.div {...anim(0.24)} className="mt-4 paper-card rounded-3xl p-5 sm:p-7">
              <div className="font-display font-bold text-2xl sm:text-3xl md:text-4xl text-[#D92B2B]">
                {winner.title}
              </div>
              {winner.subtitle && (
                <div className="mt-1 inline-block bg-sky-100 text-sky-800 font-bold text-xs sm:text-sm px-3 py-1 rounded-full">
                  {winner.subtitle}
                </div>
              )}
              {category.showDescriptions && (winner.entry.caption || winner.entry.description) && (
                <div className="mt-3 space-y-1.5 text-slate-700 text-xs sm:text-sm md:text-base">
                  {winner.entry.caption && (
                    <p className="font-bold text-slate-900 italic">{winner.entry.caption}</p>
                  )}
                  {winner.entry.description && <p>{winner.entry.description}</p>}
                </div>
              )}
            </motion.div>
          </div>
        </div>

        <div className="h-6 sm:h-10" />
      </div>
    );
  }

  // TEMPLATE B: MEMORY CARD (Quote / Moment)
  if (category.template === 'memory_card') {
    const item = items[0];
    return (
      <div className="relative w-full h-full overflow-hidden flex flex-col justify-between p-5 sm:p-8 md:p-10 select-none">
        {renderBackground()}
        {renderTopBrand()}

        <div
          className={`relative z-10 flex-1 flex ${
            isLandscape
              ? 'flex-row items-center justify-center gap-8 max-w-6xl mx-auto w-full'
              : 'flex-col items-center justify-center gap-4'
          }`}
        >
          <motion.div
            {...anim(0.1)}
            className={`${isLandscape ? 'w-[44%] max-w-md' : 'w-full max-w-xs sm:max-w-sm'}`}
          >
            <OrnateWoodFrame>
              {item.imageUrl ? (
                <img src={item.imageUrl} alt={item.title} className="w-full aspect-[4/3] object-cover" />
              ) : (
                <div className="bg-checkerboard-soft aspect-[4/3] flex flex-col items-center justify-center p-6 text-center">
                  <span className="text-5xl mb-2">{category.icon}</span>
                  <span className="font-display font-bold text-slate-700 text-lg">
                    {item.entry.caption || category.title}
                  </span>
                </div>
              )}
            </OrnateWoodFrame>
          </motion.div>

          <div className={`${isLandscape ? 'flex-1 text-left' : 'w-full max-w-md text-center'}`}>
            {renderCategoryHeader(isLandscape ? 'left' : 'center')}
            <motion.div {...anim(0.22)} className="mt-4 paper-card rounded-3xl p-5 sm:p-7 relative">
              <p className="font-display font-bold text-xl sm:text-2xl md:text-3xl text-slate-900 leading-snug">
                {item.title}
              </p>
              {category.showDescriptions && item.entry.description && (
                <p className="mt-3 text-slate-600 text-xs sm:text-sm md:text-base leading-relaxed">
                  {item.entry.description}
                </p>
              )}
              {item.entry.extraData?.quoteAuthor && (
                <div className="mt-3 text-xs font-bold uppercase tracking-wider text-[#D92B2B]">
                  — {item.entry.extraData.quoteAuthor}
                </div>
              )}
            </motion.div>
          </div>
        </div>

        <div className="h-6 sm:h-10" />
      </div>
    );
  }

  // TEMPLATE C: BIG NUMBER
  if (category.template === 'big_number') {
    const item = items[0];
    const statVal = item.entry.extraData?.statValue || item.title;
    const numeric = Number(statVal);
    const isNum = !Number.isNaN(numeric) && statVal.trim() !== '';

    return (
      <div className="relative w-full h-full overflow-hidden flex flex-col justify-between p-5 sm:p-8 md:p-10 select-none">
        {renderBackground()}
        {renderTopBrand()}

        <div
          className={`relative z-10 flex-1 flex ${
            isLandscape
              ? 'flex-row items-center justify-center gap-10 max-w-5xl mx-auto w-full'
              : 'flex-col items-center justify-center gap-5 text-center'
          }`}
        >
          <motion.div
            {...anim(0.1)}
            className="paper-card rounded-[2rem] px-8 py-7 sm:px-12 sm:py-10 flex flex-col items-center justify-center border-4 border-[#FFD23F]"
          >
            <div className="font-display font-bold text-6xl sm:text-7xl md:text-8xl text-[#D92B2B] leading-none">
              {isNum ? <AnimatedNumber value={numeric} immediate={instant} /> : statVal}
              {item.entry.extraData?.statUnit && (
                <span className="text-3xl sm:text-4xl ml-1 text-slate-700">
                  {item.entry.extraData.statUnit}
                </span>
              )}
            </div>
            {item.entry.caption && (
              <div className="mt-2 font-display font-bold text-base sm:text-lg text-slate-700">
                {item.entry.caption}
              </div>
            )}
          </motion.div>

          <div className={`${isLandscape ? 'flex-1 text-left' : 'w-full max-w-md text-center'}`}>
            {renderCategoryHeader(isLandscape ? 'left' : 'center')}
            {category.showDescriptions && item.entry.description && (
              <motion.div {...anim(0.24)} className="mt-4 paper-card rounded-2xl p-4 sm:p-6">
                <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                  {item.entry.description}
                </p>
              </motion.div>
            )}
          </div>
        </div>

        <div className="h-6 sm:h-10" />
      </div>
    );
  }

  // TEMPLATE D: STICKER BOARD
  if (category.template === 'sticker_board') {
    const tilts = ['-rotate-3', 'rotate-2', '-rotate-2', 'rotate-3', '-rotate-1', 'rotate-1'];
    return (
      <div className="relative w-full h-full overflow-hidden flex flex-col justify-between p-5 sm:p-8 md:p-10 select-none">
        {renderBackground()}
        {renderTopBrand()}

        <div className="relative z-10 flex-1 flex flex-col items-center justify-center gap-4 sm:gap-6 max-w-6xl mx-auto w-full">
          {renderCategoryHeader('center')}

          <div
            className={`w-full flex flex-wrap items-center justify-center ${
              isLandscape ? 'gap-4 lg:gap-6' : 'gap-3'
            }`}
          >
            {items.map((item, idx) => (
              <motion.div
                key={item.entry.id}
                {...anim(0.1 + idx * 0.08)}
                className={`bg-white p-2 sm:p-2.5 rounded-2xl shadow-xl border-4 border-white sticker-cutout flex flex-col items-center text-center ${
                  tilts[idx % tilts.length]
                } ${
                  items.length <= 3
                    ? isLandscape
                      ? 'w-48'
                      : 'w-32 sm:w-36'
                    : isLandscape
                    ? 'w-40'
                    : 'w-28 sm:w-32'
                }`}
              >
                <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-slate-100">
                  <EntryPhoto
                    item={item}
                    accentColor={category.accentColor}
                    className="w-full h-full text-2xl"
                    rounded="rounded-xl"
                  />
                  {category.showRanks && (
                    <span className="absolute top-1.5 left-1.5 bg-[#FFD23F] text-slate-900 font-display font-bold text-xs px-2 py-0.5 rounded-full shadow">
                      {item.rankLabel}
                    </span>
                  )}
                </div>
                <div className="mt-2 font-display font-bold text-slate-900 text-xs sm:text-sm leading-tight line-clamp-1">
                  {item.title}
                </div>
                {item.subtitle && (
                  <div className="text-[11px] text-slate-500 font-semibold line-clamp-1">
                    {item.subtitle}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        <div className="h-6 sm:h-10" />
      </div>
    );
  }

  // TEMPLATE E: TEAM SPOTLIGHT
  if (category.template === 'team_spotlight') {
    return (
      <div className="relative w-full h-full overflow-hidden flex flex-col justify-between p-5 sm:p-8 md:p-10 select-none">
        {renderBackground()}
        {renderTopBrand()}

        <div className="relative z-10 flex-1 flex flex-col items-center justify-center gap-4 sm:gap-6 max-w-6xl mx-auto w-full">
          {renderCategoryHeader('center')}

          <div
            className={`w-full grid gap-4 ${
              isLandscape
                ? items.length === 1
                  ? 'grid-cols-1 max-w-2xl'
                  : 'grid-cols-2'
                : 'grid-cols-1 max-w-md'
            }`}
          >
            {items.map((item, idx) => (
              <motion.div
                key={item.entry.id}
                {...anim(0.12 + idx * 0.1)}
                className="paper-card rounded-3xl p-4 sm:p-6 flex items-center gap-4"
              >
                <div className="shrink-0 w-20 h-20 sm:w-24 sm:h-24">
                  <EntryPhoto
                    item={item}
                    accentColor={category.accentColor}
                    className="w-full h-full text-2xl border-2 border-[#FFD23F]"
                    rounded="rounded-2xl"
                  />
                </div>
                <div className="min-w-0 flex-1 text-left">
                  {category.showRanks && (
                    <span className="inline-block bg-[#FFD23F] text-slate-900 font-display font-bold text-xs px-2.5 py-0.5 rounded-full mb-1">
                      {item.rankLabel}
                    </span>
                  )}
                  <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900 truncate">
                    {item.title}
                  </h3>
                  {item.entry.caption && (
                    <p className="text-xs sm:text-sm font-bold text-[#D92B2B] mt-0.5">
                      {item.entry.caption}
                    </p>
                  )}
                  {category.showDescriptions && item.entry.description && (
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 line-clamp-3">
                      {item.entry.description}
                    </p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="h-6 sm:h-10" />
      </div>
    );
  }

  // TEMPLATE F: TOP RANKING (Default & Flexible for 1..N items)
  const topOne = items[0];
  const restItems = items.slice(1);
  const denseList = items.length > 5;

  return (
    <div className="relative w-full h-full overflow-hidden flex flex-col justify-between p-5 sm:p-8 md:p-10 select-none">
      {renderBackground()}
      {renderTopBrand()}

      <div
        className={`relative z-10 flex-1 flex ${
          isLandscape
            ? 'flex-row items-center justify-center gap-8 max-w-6xl mx-auto w-full'
            : 'flex-col items-center justify-center gap-3.5 w-full max-w-md mx-auto'
        }`}
      >
        {/* Left / Top: Category Header + #1 Winner Frame */}
        <div
          className={`flex flex-col ${
            isLandscape ? 'w-[42%] items-start text-left gap-4' : 'w-full items-center text-center gap-2.5'
          }`}
        >
          {renderCategoryHeader(isLandscape ? 'left' : 'center')}

          <motion.div {...anim(0.14)} className="w-full">
            <OrnateWoodFrame className="w-full">
              <div className="bg-checkerboard-soft p-3 sm:p-4 flex items-center gap-3.5">
                <div className="relative shrink-0">
                  <EntryPhoto
                    item={topOne}
                    accentColor={category.accentColor}
                    className={`${isLandscape ? 'w-20 h-20 lg:w-24 lg:h-24' : 'w-16 h-16'} text-2xl`}
                    rounded="rounded-2xl"
                  />
                  {category.showRanks && (
                    <span className="absolute -top-2 -left-2 bg-[#FFD23F] text-slate-900 font-display font-bold text-xs px-2 py-0.5 rounded-full border-2 border-white shadow">
                      {topOne.rankLabel}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1 text-left">
                  <div className="font-display font-bold text-lg sm:text-xl text-slate-900 truncate">
                    {topOne.title}
                  </div>
                  {topOne.subtitle && (
                    <div className="text-xs font-bold text-[#D92B2B] truncate">{topOne.subtitle}</div>
                  )}
                  {category.showDescriptions && topOne.entry.description && (
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{topOne.entry.description}</p>
                  )}
                </div>
              </div>
            </OrnateWoodFrame>
          </motion.div>
        </div>

        {/* Right / Bottom: Remaining Ranked Entries */}
        {restItems.length > 0 && (
          <div
            className={`${
              isLandscape ? 'flex-1 max-h-[68vh] overflow-y-auto pr-1' : 'w-full max-h-[42vh] overflow-y-auto'
            }`}
          >
            <div
              className={`grid gap-2.5 ${
                denseList && isLandscape ? 'grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {restItems.map((item, idx) => (
                <motion.div
                  key={item.entry.id}
                  {...anim(0.2 + idx * 0.07)}
                  className="paper-card rounded-2xl p-2.5 sm:p-3 flex items-center gap-3"
                >
                  {category.showRanks && (
                    <div className="w-8 h-8 shrink-0 rounded-xl bg-[#FFD23F] text-slate-900 font-display font-bold text-sm flex items-center justify-center shadow-sm">
                      {item.rankLabel}
                    </div>
                  )}
                  <EntryPhoto
                    item={item}
                    accentColor={category.accentColor}
                    className="w-11 h-11 shrink-0 text-sm"
                    rounded="rounded-xl"
                  />
                  <div className="min-w-0 flex-1 text-left">
                    <div className="font-display font-bold text-sm sm:text-base text-slate-900 truncate">
                      {item.title}
                    </div>
                    {item.subtitle && (
                      <div className="text-[11px] font-semibold text-slate-500 truncate">
                        {item.subtitle}
                      </div>
                    )}
                    {category.showDescriptions && !denseList && item.entry.description && (
                      <div className="text-xs text-slate-600 line-clamp-1 mt-0.5">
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

      <div className="h-6 sm:h-10" />
    </div>
  );
};
