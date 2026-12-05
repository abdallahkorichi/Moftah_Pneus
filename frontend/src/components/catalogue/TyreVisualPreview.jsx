import React from 'react';
import { useTranslation } from 'react-i18next';

export default function TyreVisualPreview({ width, aspectRatio, rimDiameter, rimType }) {
  const { t } = useTranslation();

  const hasSelection = Boolean(width || aspectRatio || rimDiameter || rimType);
  const rimLabel = `R${rimDiameter || '--'}${rimType === 'C' ? ' C' : ''}`;

  return (
    <div className="bg-gradient-to-b from-[#182234] to-[#0f172a] rounded-2xl p-6 text-white shadow-xl border border-slate-800 flex flex-col items-center justify-between min-h-[380px]">
      {/* Header */}
      <div className="text-center space-y-1 mb-4">
        <h3 className="font-bold text-base text-gray-100">{t('catalogue.previewTitle')}</h3>
        <p className="text-xs text-slate-400">{t('catalogue.previewDesc')}</p>
      </div>

      {/* Wheel Graphic Container */}
      <div className="relative w-52 h-52 flex items-center justify-center my-2">
        {/* Outer Tyre Tread */}
        <div className="absolute inset-0 rounded-full border-8 border-dashed border-zinc-700 bg-zinc-900 shadow-2xl flex items-center justify-center">
          {/* Sidewall */}
          <div className="w-44 h-44 rounded-full border-4 border-zinc-800 bg-gradient-to-tr from-zinc-950 via-zinc-900 to-zinc-800 flex items-center justify-center relative">
            {/* Tyre marking text along the arc */}
            <div className="absolute top-2 text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
              {hasSelection ? `${width || '---'} / ${aspectRatio || '--'} ${rimLabel}` : 'RADIAL • ALL SEASON'}
            </div>

            {/* Rim Wheel */}
            <div className="w-28 h-28 rounded-full bg-gradient-to-br from-zinc-300 via-zinc-400 to-zinc-600 border-4 border-zinc-500 shadow-inner flex items-center justify-center relative">
              {/* Rim Spokes / Hub slots */}
              <div className="absolute inset-2 rounded-full border border-zinc-400/50 flex items-center justify-center">
                <div className="w-3.5 h-3.5 rounded-full bg-zinc-800 shadow-md"></div>
                {/* 5 lug holes around */}
                {[0, 72, 144, 216, 288].map((deg) => (
                  <div
                    key={deg}
                    className="absolute w-2.5 h-2.5 rounded-full bg-zinc-800 shadow-sm"
                    style={{
                      transform: `rotate(${deg}deg) translate(22px) rotate(-${deg}deg)`,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Center overlay pill if no dimensions are fully chosen */}
        {!hasSelection && (
          <div className="absolute z-10 px-4 py-2 bg-white/95 text-zinc-900 text-xs font-semibold rounded-xl shadow-lg border border-gray-200 text-center max-w-[180px] backdrop-blur-xs">
            {t('catalogue.previewPlaceholder')}
          </div>
        )}
      </div>

      {/* 3 Parameter Boxes at the bottom matching the image */}
      <div className="grid grid-cols-3 gap-3 w-full mt-4">
        <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-2.5 text-center">
          <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">{t('catalogue.width')}</p>
          <p className="text-base font-extrabold text-white mt-0.5">{width || '--'}</p>
        </div>
        <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-2.5 text-center">
          <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">{t('catalogue.aspectRatio')}</p>
          <p className="text-base font-extrabold text-white mt-0.5">{aspectRatio || '--'}</p>
        </div>
        <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl p-2.5 text-center">
          <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">{t('catalogue.rimDiameter')}</p>
          <p className="text-base font-extrabold text-white mt-0.5">{rimDiameter || rimType ? rimLabel : '--'}</p>
        </div>
      </div>
    </div>
  );
}
