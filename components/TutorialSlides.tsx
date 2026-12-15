import { LinearGradient } from 'expo-linear-gradient';
import { BellRing, CalendarClock, Lock, TrendingUp, Users, Wallet } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { theme, type as t_ } from '@/constants/theme';
import { useSubTrack } from '@/context/SubTrackContext';
import { Strings } from '@/i18n/strings';
import { formatMoney, CurrencyCode } from '@/utils/currency';

type Props = {
  onDone: () => void;
  /** 'full' on first launch and from Settings; 'whatsNew' shows only the newer features. */
  mode?: 'full' | 'whatsNew';
  /** The last button's label; on first launch it leads into adding the first subscription. */
  finishLabel?: string;
};

type SlideId = 'overview' | 'reminders' | 'remaining' | 'split' | 'hike' | 'privacy';
type Slide = {
  id: SlideId;
  title: string;
  body: string;
  Icon: typeof Wallet;
  steps?: string[];
};

/**
 * The onboarding/tutorial slides — shown on first launch, re-viewable from Settings, and (in
 * 'whatsNew' mode) once to existing users after an update. Each slide pairs the explanation with
 * a small mock of the actual screen, so people know what to look for and where.
 */
export function TutorialSlides({ onDone, mode = 'full', finishLabel }: Props) {
  const { t, currency, locale } = useSubTrack();
  const [step, setStep] = useState(0);
  const all: Record<SlideId, Slide> = {
    overview: {
      id: 'overview',
      title: t.onboarding1Title,
      body: t.onboarding1Body,
      Icon: Wallet,
    },
    reminders: {
      id: 'reminders',
      title: t.onboarding2Title,
      body: t.onboarding2Body,
      Icon: BellRing,
    },
    remaining: {
      id: 'remaining',
      title: t.tourRemainingTitle,
      body: t.tourRemainingBody,
      Icon: CalendarClock,
    },
    split: {
      id: 'split',
      title: t.tourSplitTitle,
      body: t.tourSplitBody,
      Icon: Users,
      steps: [t.tourSplitStep1, t.tourSplitStep2, t.tourSplitStep3],
    },
    hike: {
      id: 'hike',
      title: t.tourHikeTitle,
      body: t.tourHikeBody,
      Icon: TrendingUp,
    },
    privacy: {
      id: 'privacy',
      title: t.onboarding3Title,
      body: t.onboarding3Body,
      Icon: Lock,
    },
  };
  const order: SlideId[] =
    mode === 'whatsNew' ? ['remaining', 'split', 'hike'] : ['overview', 'reminders', 'remaining', 'split', 'privacy'];
  const slides = order.map((id) => all[id]);
  const slide = slides[step];
  const isLast = step === slides.length - 1;

  return (
    <View style={styles.wrap}>
      <LinearGradient colors={['#100C09', '#1D140E']} style={styles.card}>
        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.topRow}>
            {mode === 'whatsNew' ? <Text style={styles.badge}>{t.whatsNewBadge}</Text> : <View />}
            {!isLast && (
              <Pressable onPress={onDone} hitSlop={12} accessibilityRole="button" style={styles.skipBtn}>
                <Text style={styles.skip}>{t.tutorialSkip}</Text>
              </Pressable>
            )}
          </View>
          <View style={styles.iconBadge}>
            <slide.Icon size={26} color={theme.accent} strokeWidth={1.75} />
          </View>
          <Text style={styles.title}>{slide.title}</Text>
          <Text style={styles.body}>{slide.body}</Text>
          {slide.steps && (
            <View style={styles.steps}>
              {slide.steps.map((s, i) => (
                <View key={i} style={styles.stepRow}>
                  <View style={styles.stepNum}>
                    <Text style={styles.stepNumText}>{i + 1}</Text>
                  </View>
                  <Text style={styles.stepText}>{s}</Text>
                </View>
              ))}
            </View>
          )}
          <Illustration id={slide.id} t={t} currency={currency} locale={locale} />
          <View style={styles.dots}>
            {slides.map((_, i) => (
              <View key={i} style={[styles.dot, i === step && styles.dotActive]} />
            ))}
          </View>
        </ScrollView>
      </LinearGradient>
      <View style={styles.ctaRow}>
        {step > 0 && (
          <Pressable
            style={styles.back}
            onPress={() => setStep((s) => s - 1)}
            accessibilityRole="button"
            accessibilityLabel={t.back}
          >
            <Text style={styles.backText}>←</Text>
          </Pressable>
        )}
        <Pressable
          style={styles.cta}
          onPress={() => (isLast ? onDone() : setStep((s) => s + 1))}
          accessibilityRole="button"
        >
          <Text style={styles.ctaText}>{isLast ? (finishLabel ?? t.start) : t.tutorialNext}</Text>
        </Pressable>
      </View>
    </View>
  );
}

/** A small, static mock of the screen each slide talks about. */
/** The 25th of this month, in the user's date format — just a sample payday. */
const paydayLabel = (locale: string) => {
  const d = new Date();
  d.setDate(25);
  return d.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
};

function Illustration({
  id,
  t,
  currency,
  locale,
}: {
  id: SlideId;
  t: Strings;
  currency: CurrencyCode;
  locale: string;
}) {
  const m = (n: number) => formatMoney(n, currency);
  const zero = currency === 'JPY' || currency === 'KRW';
  const price = (eur: number, jpy: number) => (zero ? jpy * (currency === 'KRW' ? 9 : 1) : eur);
  if (id === 'remaining') {
    return (
      <View style={styles.mock}>
        <Text style={styles.mockLabel}>{t.remainingTitle}</Text>
        <Text style={styles.mockBig}>{m(price(24.97, 3770))}</Text>
        <Text style={styles.mockSmall}>
          {t.untilPaydayLine.replace('{date}', paydayLabel(locale)).replace('{amount}', m(price(17.98, 3370)))}
        </Text>
      </View>
    );
  }
  if (id === 'split') {
    const each = m(price(5.99, 763));
    return (
      <View style={styles.mock}>
        <View style={styles.chipRow}>
          {[t.tourSampleName, t.tourSampleName2].map((n) => (
            <View key={n} style={styles.mockChip}>
              <Text style={styles.mockChipText}>✓ {n}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.mockSmall}>
          {t.settlementPaysLine
            .replace('{from}', t.tourSampleName)
            .replace('{to}', t.shareYou)
            .replace('{amount}', each)}
        </Text>
      </View>
    );
  }
  if (id === 'hike') {
    return (
      <View style={styles.mock}>
        <Text style={styles.mockLabel}>{t.hikeNotificationTitle.replace('{name}', 'Netflix')}</Text>
        <Text style={styles.mockSmall}>
          {t.hikeNotificationBody
            .replace('{old}', m(price(13.99, 1490)))
            .replace('{new}', m(price(15.99, 1590)))
            .replace('{pct}', zero ? '7' : '14')}
        </Text>
      </View>
    );
  }
  if (id === 'reminders') {
    return (
      <View style={styles.mock}>
        <Text style={styles.mockLabel}>{t.tomorrowNotificationTitle.replace('{total}', m(price(17.98, 2670)))}</Text>
        <Text style={styles.mockSmall}>Netflix, Spotify</Text>
      </View>
    );
  }
  return null;
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#08080F' },
  card: { flex: 1 },
  scroll: { flexGrow: 1, padding: 28, paddingTop: 64, gap: 12 },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 28,
  },
  badge: {
    color: '#FFFFFF',
    backgroundColor: theme.accent,
    borderRadius: 9999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    fontSize: 12,
    fontWeight: '800',
    overflow: 'hidden',
  },
  // Clear of the close button TutorialModal puts in the top-right corner.
  skipBtn: { marginRight: 52 },
  skip: { color: 'rgba(255,255,255,0.6)', fontSize: 15, fontWeight: '600' },
  iconBadge: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: 'rgba(255,92,53,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: '600',
    letterSpacing: -0.5,
    color: '#FFFFFF',
    lineHeight: 38,
  },
  body: {
    fontSize: 17,
    fontWeight: '400',
    letterSpacing: -0.1,
    color: 'rgba(255,255,255,0.68)',
    lineHeight: 26,
  },
  steps: { gap: 10, marginTop: 4 },
  stepRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  stepText: { flex: 1, color: '#FFFFFF', fontSize: 15, lineHeight: 21 },
  mock: {
    marginTop: 10,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderRadius: 18,
    padding: 16,
    gap: 6,
  },
  mockLabel: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 13,
    fontWeight: '700',
  },
  mockBig: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  mockSmall: { color: 'rgba(255,255,255,0.7)', fontSize: 14, lineHeight: 20 },
  chipRow: { flexDirection: 'row', gap: 8 },
  mockChip: {
    backgroundColor: theme.accent,
    borderRadius: 9999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  mockChipText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  dots: { flexDirection: 'row', gap: 6, marginTop: 'auto' },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  dotActive: { width: 22, backgroundColor: '#FFFFFF' },
  ctaRow: { flexDirection: 'row', gap: 10, margin: 24 },
  back: {
    width: 56,
    borderRadius: 9999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  cta: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 9999,
    padding: 17,
    alignItems: 'center',
  },
  ctaText: { ...t_.button, color: '#000000', fontSize: 17 },
});
