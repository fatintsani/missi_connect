import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useI18n } from '@/i18n';

interface QuoteEntry {
    id: string;
    textId: string;
    textEn: string;
    authorId: string;
    authorEn: string;
    sourceId: string;
    sourceEn: string;
    badgeImage: string;
}

const QUOTES_AND_VERSES: QuoteEntry[] = [
    {
        id: 'baqarah-261',
        textId: 'Perumpamaan orang yang menginfakkan hartanya di jalan Allah seperti sebutir biji yang menumbuhkan tujuh tangkai, pada setiap tangkai ada seratus biji.',
        textEn: 'The example of those who spend their wealth in the way of Allah is like a seed which grows seven spikes; in each spike is a hundred grains.',
        authorId: 'QS. Al-Baqarah: 261',
        authorEn: 'Surah Al-Baqarah: 261',
        sourceId: 'Al-Qur\'an Al-Karim',
        sourceEn: 'The Noble Qur\'an',
        badgeImage: '/images/icon/DonasidanWakaf.png',
    },
    {
        id: 'rad-28',
        textId: 'Ingatlah, hanya dengan mengingat Allah hati menjadi tenteram.',
        textEn: 'Unquestionably, by the remembrance of Allah hearts are assured.',
        authorId: 'QS. Ar-Ra\'d: 28',
        authorEn: 'Surah Ar-Ra\'d: 28',
        sourceId: 'Al-Qur\'an Al-Karim',
        sourceEn: 'The Noble Qur\'an',
        badgeImage: '/images/icon/MissiWorship.png',
    },
    {
        id: 'insyirah-5-6',
        textId: 'Karena sesungguhnya sesudah kesulitan itu ada kemudahan, sesungguhnya sesudah kesulitan itu ada kemudahan.',
        textEn: 'For indeed, with hardship will be ease. Indeed, with hardship will be ease.',
        authorId: 'QS. Al-Insyirah: 5–6',
        authorEn: 'Surah Ash-Sharh: 5–6',
        sourceId: 'Al-Qur\'an Al-Karim',
        sourceEn: 'The Noble Qur\'an',
        badgeImage: '/images/icon/MissiGrow.png',
    },
    {
        id: 'imran-139',
        textId: 'Janganlah kamu bersikap lemah, dan janganlah pula kamu bersedih hati, padahal kamulah orang-orang yang paling tinggi derajatnya, jika kamu orang-orang yang beriman.',
        textEn: 'So do not weaken and do not grieve, and you will be superior if you are true believers.',
        authorId: 'QS. Ali \'Imran: 139',
        authorEn: 'Surah Ali \'Imran: 139',
        sourceId: 'Al-Qur\'an Al-Karim',
        sourceEn: 'The Noble Qur\'an',
        badgeImage: '/images/icon/MissiWorship.png',
    },
    {
        id: 'ibrahim-7',
        textId: 'Sesungguhnya jika kamu bersyukur, niscaya Aku akan menambah nikmat kepadamu.',
        textEn: 'If you are grateful, I will surely increase you in favor.',
        authorId: 'QS. Ibrahim: 7',
        authorEn: 'Surah Ibrahim: 7',
        sourceId: 'Al-Qur\'an Al-Karim',
        sourceEn: 'The Noble Qur\'an',
        badgeImage: '/images/icon/MissiCare.png',
    },
    {
        id: 'hasyr-18',
        textId: 'Wahai orang-orang yang beriman! Bertakwalah kepada Allah dan hendaklah setiap orang memperhatikan apa yang telah diperbuatnya untuk hari esok.',
        textEn: 'O you who have believed, fear Allah. And let every soul look to what it has put forth for tomorrow.',
        authorId: 'QS. Al-Hasyr: 18',
        authorEn: 'Surah Al-Hashr: 18',
        sourceId: 'Al-Qur\'an Al-Karim',
        sourceEn: 'The Noble Qur\'an',
        badgeImage: '/images/icon/MissiLearn.png',
    },
    {
        id: 'hadith-bermanfaat',
        textId: 'Sebaik-baik manusia adalah yang paling bermanfaat bagi manusia lainnya.',
        textEn: 'The best of people are those who are most beneficial to other people.',
        authorId: 'Rasulullah ﷺ',
        authorEn: 'Prophet Muhammad ﷺ',
        sourceId: 'HR. Ahmad & Ath-Thabrani',
        sourceEn: 'Narrated by Ahmad & At-Tabarani',
        badgeImage: '/images/icon/KomunitasdanRelawan.png',
    },
    {
        id: 'hadith-sedekah',
        textId: 'Sedekah tidak akan mengurangi harta sedikit pun.',
        textEn: 'Charity does not decrease wealth in the slightest.',
        authorId: 'Rasulullah ﷺ',
        authorEn: 'Prophet Muhammad ﷺ',
        sourceId: 'HR. Muslim No. 2588',
        sourceEn: 'Sahih Muslim 2588',
        badgeImage: '/images/icon/DonasidanWakaf.png',
    },
    {
        id: 'hadith-niat',
        textId: 'Sesungguhnya setiap amal tergantung pada niatnya, dan setiap orang akan memperoleh sesuai apa yang diniatkannya.',
        textEn: 'Actions are judged by intentions, and every person will get what they intended.',
        authorId: 'Rasulullah ﷺ',
        authorEn: 'Prophet Muhammad ﷺ',
        sourceId: 'HR. Bukhari & Muslim',
        sourceEn: 'Sahih Al-Bukhari & Muslim',
        badgeImage: '/images/icon/TPQMissiIslam.png',
    },
    {
        id: 'imam-syafii-ilmu',
        textId: 'Ilmu adalah buruan dan tulisan adalah ikatannya. Ikatlah buruanmu dengan tali yang kuat.',
        textEn: 'Knowledge is game, and writing is its tether. Tie down your game with strong ropes.',
        authorId: 'Imam Asy-Syafi\'i',
        authorEn: 'Imam Ash-Shafi\'i',
        sourceId: 'Diwan Al-Imam Asy-Syafi\'i',
        sourceEn: 'Diwan Al-Imam Ash-Shafi\'i',
        badgeImage: '/images/icon/MissiLearn.png',
    },
];

const LAST_QUOTE_STORAGE_KEY = 'missi_last_quote_id';
const SPLASH_DURATION_MS = 3800;

let hasShownIntroSplash = false;

function pickDifferentQuote(): QuoteEntry {
    if (typeof window === 'undefined') {
        return QUOTES_AND_VERSES[0];
    }

    try {
        const lastId = window.sessionStorage.getItem(LAST_QUOTE_STORAGE_KEY);
        const candidates = lastId
            ? QUOTES_AND_VERSES.filter((item) => item.id !== lastId)
            : QUOTES_AND_VERSES;
        const picked = candidates[Math.floor(Math.random() * candidates.length)] ?? QUOTES_AND_VERSES[0];
        window.sessionStorage.setItem(LAST_QUOTE_STORAGE_KEY, picked.id);
        return picked;
    } catch {
        return QUOTES_AND_VERSES[Math.floor(Math.random() * QUOTES_AND_VERSES.length)] ?? QUOTES_AND_VERSES[0];
    }
}

export function QuoteShowcaseSection() {
    const { locale } = useI18n();
    const shouldReduceMotion = useReducedMotion();
    const [visible, setVisible] = useState<boolean>(() => !hasShownIntroSplash);
    const [entry] = useState<QuoteEntry>(() => pickDifferentQuote());

    useEffect(() => {
        if (!visible) return;
        hasShownIntroSplash = true;

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const timer = window.setTimeout(() => {
            setVisible(false);
        }, shouldReduceMotion ? 1600 : SPLASH_DURATION_MS);

        return () => {
            window.clearTimeout(timer);
            document.body.style.overflow = prevOverflow;
        };
    }, [visible, shouldReduceMotion]);

    const text = locale === 'en' ? entry.textEn : entry.textId;
    const author = locale === 'en' ? entry.authorEn : entry.authorId;
    const source = locale === 'en' ? entry.sourceEn : entry.sourceId;

    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    key="intro-quote-splash"
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: shouldReduceMotion ? 0.2 : 0.6, ease: 'easeInOut' } }}
                    className="missi-ambient-canvas fixed inset-0 z-[100] flex flex-col items-center justify-center px-6 text-center"
                    role="dialog"
                    aria-modal="true"
                    aria-label={locale === 'en' ? 'Daily Verse and Quote' : 'Ayat & Kutipan Pembuka'}
                >
                    <div className="mx-auto flex w-full max-w-3xl flex-col items-center">
                        <motion.img
                            src="/images/logo/logo_name.png"
                            alt="MissiConnect"
                            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.45, ease: 'easeOut' }}
                            className="missi-logo-name mb-8 h-7 w-auto object-contain opacity-95 sm:h-8"
                        />

                        <motion.blockquote
                            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.55, delay: 0.12, ease: 'easeOut' }}
                            className="max-w-2xl text-xl font-semibold leading-relaxed tracking-tight text-dark-green sm:text-2xl md:text-3xl md:leading-snug"
                        >
                            &ldquo;{text}&rdquo;
                        </motion.blockquote>

                        <motion.div
                            initial={shouldReduceMotion ? false : { opacity: 0, scaleX: 0.4 }}
                            animate={{ opacity: 1, scaleX: 1 }}
                            transition={{ duration: 0.5, delay: 0.28, ease: 'easeOut' }}
                            className="my-7 h-px w-48 bg-gradient-to-r from-transparent via-grey-border to-transparent"
                        />

                        <motion.div
                            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.45, delay: 0.36, ease: 'easeOut' }}
                            className="space-y-0.5"
                        >
                            <p className="text-sm font-semibold text-dark-green sm:text-base">
                                {author}
                            </p>
                            <p className="text-xs text-grey sm:text-sm">
                                {source}
                            </p>
                        </motion.div>

                        {/* Subtle auto-advance progress bar */}
                        <div className="mt-8 h-0.5 w-36 overflow-hidden rounded-full bg-grey-border/60">
                            <motion.div
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{
                                    duration: (shouldReduceMotion ? 1600 : SPLASH_DURATION_MS) / 1000,
                                    ease: 'linear',
                                }}
                                style={{ transformOrigin: 'left' }}
                                className="h-full w-full bg-terracotta"
                            />
                        </div>

                        <button
                            type="button"
                            onClick={() => setVisible(false)}
                            className="mt-5 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-grey transition-colors hover:text-dark-green"
                        >
                            <span>{locale === 'en' ? 'Enter Website' : 'Masuk ke Beranda'}</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
