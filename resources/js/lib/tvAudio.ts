export type TvAudioPreset = 'soft-chime' | 'iqamah-beep' | 'custom';

let sharedAudioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;

    if (!sharedAudioContext) {
        sharedAudioContext = new Ctx();
    }

    if (sharedAudioContext.state === 'suspended') {
        void sharedAudioContext.resume().catch(() => {});
    }

    return sharedAudioContext;
}

export function unlockTvAudio(): void {
    getAudioContext();
}

export function playTvNotificationSound(
    preset: TvAudioPreset,
    volumePercent: number,
    customUrl?: string | null,
): void {
    const vol = Math.max(0, Math.min(1, volumePercent / 100));
    if (vol <= 0) return;

    if (preset === 'custom' && customUrl) {
        try {
            const audio = new Audio(customUrl);
            audio.volume = vol;
            void audio.play().catch(() => {});
            return;
        } catch {
            // Fall back to synthesized chime if custom URL fails
        }
    }

    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    if (preset === 'iqamah-beep') {
        // 3 clear harmonic beeps for Iqamah
        const offsets = [0, 0.35, 0.7];
        offsets.forEach((offset, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(idx === 2 ? 1046.5 : 880, now + offset);

            gain.gain.setValueAtTime(0.0001, now + offset);
            gain.gain.exponentialRampToValueAtTime(vol * 0.45, now + offset + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + (idx === 2 ? 0.55 : 0.24));

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + offset);
            osc.stop(now + offset + 0.6);
        });
        return;
    }

    // Gentle 2-tone mosque bell ('soft-chime')
    const notes = [
        { freq: 523.25, start: 0, duration: 1.1 }, // C5
        { freq: 783.99, start: 0.28, duration: 1.4 }, // G5
    ];

    notes.forEach(({ freq, start, duration }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + start);

        gain.gain.setValueAtTime(0.0001, now + start);
        gain.gain.exponentialRampToValueAtTime(vol * 0.4, now + start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + start);
        osc.stop(now + start + duration + 0.05);
    });
}
