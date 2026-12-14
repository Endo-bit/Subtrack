import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as Notifications from 'expo-notifications';
import { Href, router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { PostHogProvider } from 'posthog-react-native';
import React, { useEffect } from 'react';
import { AppState } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { LaunchOverlay } from '@/components/LaunchOverlay';
import { SubTrackProvider } from '@/context/SubTrackContext';
import { posthog, track } from '@/utils/analytics';
import { ensureReminderRefreshRegistered } from '@/utils/backgroundReminders';
import { installGlobalErrorHandler } from '@/utils/crashReporting';
import { clearBadge, parseReminderPayload } from '@/utils/notifications';

SplashScreen.preventAutoHideAsync();
installGlobalErrorHandler();
const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="subscription/[id]" options={{ presentation: 'card' }} />
      <Stack.Screen name="service/[id]" options={{ presentation: 'card' }} />
      <Stack.Screen name="paywall" options={{ presentation: 'modal' }} />
      <Stack.Screen name="settlement" options={{ presentation: 'card' }} />
    </Stack>
  );
}

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
    track.appOpened();
    ensureReminderRefreshRegistered().catch(() => {});
    // Opening the app answers whatever the red badge was pointing at.
    clearBadge();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') clearBadge();
    });
    return () => sub.remove();
  }, []);

  // Tapping a billing reminder should land on the subscription it's about, not just the
  // dashboard. The post-trial notification is the exception: TrialFollowUpModal asks its
  // question from wherever the user ends up, so that one only needs to open the app. The
  // monthly digest is about everything, so it opens on the dashboard's totals.
  useEffect(() => {
    const listener = Notifications.addNotificationResponseReceivedListener((response) => {
      const payload = parseReminderPayload(response.notification.request.content.data);
      track.notificationOpened(payload?.kind ?? 'other');
      if (!payload || payload.kind === 'trialFollowUp') return;
      // The evening-before summary is about tomorrow's charges: the calendar shows them by day.
      if (payload.kind === 'weekAhead' || payload.kind === 'tomorrow') {
        router.push('/calendar');
        return;
      }
      if (payload.kind === 'monthlyDigest') {
        router.push('/');
        return;
      }
      // A billing alert or price hike for a subscription deleted since lands on the dashboard.
      if (!payload.subscriptionId) {
        router.push('/');
        return;
      }
      router.push(`/subscription/${payload.subscriptionId}` as Href);
    });
    return () => listener.remove();
  }, []);

  return (
    <ErrorBoundary>
      <PostHogProvider client={posthog}>
        <QueryClientProvider client={queryClient}>
          <SubTrackProvider>
            <GestureHandlerRootView style={{ flex: 1 }}>
              <RootLayoutNav />
              <LaunchOverlay />
            </GestureHandlerRootView>
          </SubTrackProvider>
        </QueryClientProvider>
      </PostHogProvider>
    </ErrorBoundary>
  );
}
