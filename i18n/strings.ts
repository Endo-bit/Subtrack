import { cs } from '@/i18n/locales/cs';
import { da } from '@/i18n/locales/da';
import { fi } from '@/i18n/locales/fi';
import { it } from '@/i18n/locales/it';
import { ja } from '@/i18n/locales/ja';
import { ko } from '@/i18n/locales/ko';
import { nb } from '@/i18n/locales/nb';
import { nl } from '@/i18n/locales/nl';
import { pl } from '@/i18n/locales/pl';
import { pt } from '@/i18n/locales/pt';
import { ru } from '@/i18n/locales/ru';
import { sv } from '@/i18n/locales/sv';
import { tr } from '@/i18n/locales/tr';
import { uk } from '@/i18n/locales/uk';
import { zhHans } from '@/i18n/locales/zhHans';
import { zhHant } from '@/i18n/locales/zhHant';
import { Language } from '@/types/subscription';

export type Strings = {
  overview: string;
  add: string;
  calendar: string;
  analysis: string;
  settings: string;
  monthly: string;
  yearly: string;
  active: string;
  addSub: string;
  search: string;
  manual: string;
  save: string;
  name: string;
  price: string;
  cycle: string;
  category: string;
  next: string;
  contractStart: string;
  note: string;
  addListSortLabel: string;
  sortGroupAlpha: string;
  sortGroupCategory: string;
  emptyHomeTitle: string;
  emptyHomeBody: string;
  emptyAddTitle: string;
  emptyAddBody: string;
  dailyCostLabel: string;
  monthlyCostLabel: string;
  yearlyCostLabel: string;
  cancelPageUnavailable: string;
  openCancelPage: string;
  selectPlan: string;
  customPrice: string;
  planEffectiveDate: string;
  editPlan: string;
  subscriptionDetail: string;
  pickMonth: string;
  pickYear: string;
  customPlan: string;
  currentPlanLabel: string;
  privacy: string;
  start: string;
  pro: string;
  limit: string;
  totalMonth: string;
  diagnosis: string;
  language: string;
  vat: string;
  reminders: string;
  export: string;
  version: string;
  vatDe: string;
  vatFr: string;
  vatNone: string;
  reminderOff: string;
  reminderDaysBefore: string;
  dataPrivacy: string;
  proBlurb: string;
  categoryBreakdown: string;
  thisMonth: string;
  lastMonth: string;
  topSubscriptions: string;
  spendingTrend: string;
  perDay: string;
  next30Days: string;
  sortDate: string;
  sortCost: string;
  sortAlpha: string;
  delete: string;
  deleteTitle: string;
  deleteMessage: string;
  cancel: string;
  back: string;
  tagline: string;
  privacyBadge: string;
  onboarding1Title: string;
  onboarding1Body: string;
  onboarding2Title: string;
  onboarding2Body: string;
  onboarding3Title: string;
  onboarding3Body: string;
  validationTitle: string;
  validationBody: string;
  cycleMonthly: string;
  cycleQuarterly: string;
  cycleAnnual: string;
  catStreaming: string;
  catMusic: string;
  catProductivity: string;
  catGaming: string;
  catHealth: string;
  catNews: string;
  catOther: string;
  proTrendHint: string;
  rankPosition: string;
  monthBreakdownTotal: string;
  monthBreakdownEmpty: string;
  dayBreakdownEmpty: string;
  daysUntilTemplate: string;
  billingPresetToday: string;
  billingPresetIn7: string;
  billingPreset1st: string;
  billingPreset15th: string;
  billingTapToPick: string;
  billingDone: string;
  diagnosisIntro: string;
  diagnosisEmpty: string;
  diagnosisStart: string;
  diagnosisProgress: string;
  diagnosisNext: string;
  diagnosisFinish: string;
  diagnosisQUsage: string;
  diagnosisUsageDaily: string;
  diagnosisUsageWeekly: string;
  diagnosisUsageRare: string;
  diagnosisQDuplicate: string;
  diagnosisQWorth: string;
  diagnosisWorthYes: string;
  diagnosisWorthMaybe: string;
  diagnosisWorthNo: string;
  diagnosisQForgot: string;
  diagnosisQMiss: string;
  diagnosisMissYes: string;
  diagnosisMissMaybe: string;
  diagnosisMissNo: string;
  diagnosisYes: string;
  diagnosisNo: string;
  diagnosisSummaryTitle: string;
  diagnosisScore: string;
  diagnosisResultKeep: string;
  diagnosisResultReview: string;
  diagnosisResultCancel: string;
  diagnosisOpen: string;
  trendTapHint: string;
  prevMonth: string;
  nextMonth: string;
  currency: string;
  currencyChangeFailedTitle: string;
  currencyChangeFailedBody: string;
  reminderNotificationTitle: string;
  reminderNotificationBody: string;
  reminderRefillTitle: string;
  reminderRefillBody: string;
  paywallTitle: string;
  paywallRestore: string;
  paywallRestoreSuccess: string;
  paywallRestoreNone: string;
  paywallUnavailable: string;
  paywallContinue: string;
  paywallActiveTitle: string;
  paywallActiveBody: string;
  paywallManage: string;
  paywallTerms: string;
  paywallPrivacy: string;
  paywallLegalNote: string;
  paywallLifetimeNote: string;
  paywallRecommended: string;
  paywallLoading: string;
  paywallDurationMonthly: string;
  paywallDurationYearly: string;
  paywallDurationLifetime: string;
  paywallFeatureBackup: string;
  diagnosisUnlimitedProOnly: string;
  customLogoProOnly: string;
  backupData: string;
  restoreData: string;
  resetData: string;
  resetConfirmTitle: string;
  resetConfirmMessage: string;
  restoreSuccess: string;
  restoreInvalid: string;
  trialEndingNotificationTitle: string;
  trialEndingNotificationBody: string;
  billingTodayNotificationTitle: string;
  billingTodayNotificationBody: string;
  trialEndsTodayNotificationTitle: string;
  trialEndsTodayNotificationBody: string;
  trialFollowUpNotificationTitle: string;
  trialFollowUpNotificationBody: string;
  trialFollowUpTitle: string;
  trialFollowUpBody: string;
  trialFollowUpCancelled: string;
  trialFollowUpContinue: string;
  trialFollowUpLater: string;
  dueToday: string;
  continuePlanTitle: string;
  continuePlanBody: string;
  continuePlanSave: string;
  share: string;
  shareTitle: string;
  shareSubtitle: string;
  shareSubsLabel: string;
  shareCheckupTitle: string;
  shareCta: string;
  shareDiagnosisPrompt: string;
  shareUnavailable: string;
  shareGeneratedBy: string;
  rateTitle: string;
  rateBody: string;
  rateNow: string;
  rateLater: string;
  widgetTitle: string;
  widgetBody: string;
  widgetDiagLabel: string;
  widgetDiagMissing: string;
  widgetDiagUnreachable: string;
  widgetDiagEmpty: string;
  widgetDiagOk: string;
  diagnosisAlreadyDoneTitle: string;
  diagnosisAlreadyDoneBody: string;
  diagnosisViewHistory: string;
  diagnosisHistoryTitle: string;
  diagnosisCancelButton: string;
  diagnosisCancelled: string;
  diagnosisCancelConfirmTitle: string;
  diagnosisCancelConfirmBody: string;
  diagnosisCancelConfirm: string;
  diagnosisSavingsTitle: string;
  diagnosisSavingsMonthly: string;
  diagnosisSavingsYearly: string;
  diagnosisSavingsBreakdown: string;
  diagnosisHistoryCount: string;
  diagnosisHistoryLowLabel: string;
  momVsLastMonth: string;
  freeTrial: string;
  freeTrialDuration: string;
  freeTrialDaysUnit: string;
  freeTrialBadge: string;
  freeTrialEndsLabel: string;
  prevYear: string;
  nextYear: string;
  photoPermissionDenied: string;
  choosePhoto: string;
  analyticsLockedTitle: string;
  analyticsLockedBody: string;
  filterAll: string;
  fxProOnly: string;
  viewTutorial: string;
  analyticsProOnly: string;
  notificationsLabel: string;
  notificationsOn: string;
  notificationsOff: string;
  enableNotificationsBtn: string;
  openSettingsBtn: string;
  manageSubscription: string;
  csvMonthlyEquivalent: string;
  csvStarted: string;
  csvNextBilling: string;
  errorBoundaryTitle: string;
  errorBoundaryBody: string;
  errorBoundaryRetry: string;
  scrollToTop: string;
  digestNotificationTitle: string;
  digestNotificationBody: string;
  primerTitle: string;
  primerBody: string;
  primerEnable: string;
  primerLater: string;
  remindersOffTitle: string;
  remindersOffBody: string;
  remindersOffCta: string;
  quickStartTitle: string;
  quickStartBody: string;
  quickStartBrowse: string;
  quickStartSkip: string;
  popularServicesTitle: string;
  widgetTipTitle: string;
  widgetTipDismiss: string;
  receiptButton: string;
  receiptHeading: string;
  receiptPerMonth: string;
  receiptPerYear: string;
  receiptLifetime: string;
  receiptWorkHours: string;
  receiptWageLabel: string;
  receiptShare: string;
  receiptFooter: string;
  lifetimeLabel: string;
  hikeCardTitle: string;
  hikeLine: string;
  hikeUpdate: string;
  hikeIgnore: string;
  rotationTitle: string;
  rotationBody: string;
  rotationHowTo: string;
  alternativesTitle: string;
  altFree: string;
  altFreeTier: string;
  altLibrary: string;
  altFamily: string;
  altCheaper: string;
  appearance: string;
  themeSystem: string;
  themeLight: string;
  themeDark: string;
  testNotificationBtn: string;
  testNotificationTitle: string;
  testNotificationBody: string;
  nextReminderLine: string;
  noRemindersScheduled: string;
  weekAheadTitle: string;
  weekAheadBody: string;
  remainingTitle: string;
  remainingDetail: string;
  remainingNone: string;
  widgetOpenToUpdate: string;
  untilPaydayLine: string;
  setPaydayCta: string;
  trialsExpectedLine: string;
  trialsExpectedTitle: string;
  byMethodTitle: string;
  methodNone: string;
  methodCard: string;
  methodBank: string;
  methodWallet: string;
  methodOther: string;
  paymentMethodTitle: string;
  paymentMethodPlaceholder: string;
  paymentMethodNeedsLabel: string;
  paydayTitle: string;
  paydayIntro: string;
  paydayNone: string;
  paydayMonthly: string;
  paydayLastDay: string;
  paydayLastBusinessDay: string;
  paydayTwice: string;
  paydayBiweekly: string;
  paydayWeekly: string;
  paydayDayLabel: string;
  paydayDaysLabel: string;
  paydayShortMonthHint: string;
  paydayWeekendLabel: string;
  weekendNone: string;
  weekendBefore: string;
  weekendAfter: string;
  paydayRecentLabel: string;
  paydayWeekdayLabel: string;
  paydayNextLine: string;
  paydaySummaryMonthly: string;
  paydaySummaryTwice: string;
  paydaySummaryBiweekly: string;
  paydaySummaryWeekly: string;
  tomorrowSummaryLabel: string;
  tomorrowSummaryHint: string;
  tomorrowNotificationTitle: string;
  tomorrowNotificationBodyMore: string;
  hikeNotificationTitle: string;
  hikeNotificationBody: string;
  priceListCheckedLine: string;
  viewBilled: string;
  viewMine: string;
  myShareMonthlyLabel: string;
  shareSectionTitle: string;
  shareNotShared: string;
  shareStart: string;
  shareEdit: string;
  shareSheetTitle: string;
  shareIntro: string;
  sharePeople: string;
  shareAddPersonPlaceholder: string;
  shareAdd: string;
  shareMethod: string;
  splitEqual: string;
  splitFixed: string;
  splitPercent: string;
  shareRestIsYours: string;
  sharePayer: string;
  sharePaysBill: string;
  shareYou: string;
  sharePreview: string;
  shareOver: string;
  shareSavingTip: string;
  shareStop: string;
  shareCollectOneBody: string;
  shareCollectEachBody: string;
  shareCollectTotalBody: string;
  shareOweBody: string;
  settlementTitle: string;
  settlementNothing: string;
  settlementNoShares: string;
  settlementAllSettled: string;
  settlementMarkSettled: string;
  settlementSettled: string;
  settlementOffsetNote: string;
  settlementShareText: string;
  settlementShareImage: string;
  settlementMessageHeader: string;
  settlementFooter: string;
  settlementPeople: string;
  settlementPeopleHint: string;
  settlementRename: string;
  settlementRemovePersonTitle: string;
  settlementRemovePersonBody: string;
  testNotificationSent: string;
  settlementPaysLine: string;
  settlementItemShare: string;
  settlementNetLabel: string;
  settlementExplain: string;
  splitHintTitle: string;
  splitHintBody: string;
  splitPickTitle: string;
  shareWithLine: string;
  splitOffShort: string;
  tourRemainingTitle: string;
  tourRemainingBody: string;
  tourSplitTitle: string;
  tourSplitBody: string;
  tourSplitStep1: string;
  tourSplitStep2: string;
  tourSplitStep3: string;
  tourHikeTitle: string;
  tourHikeBody: string;
  tourSampleName: string;
  tourSampleName2: string;
  whatsNewBadge: string;
  tutorialSkip: string;
  tutorialNext: string;
  firstAddStep1: string;
  firstAddStep2: string;
  firstAddStep2Body: string;
  firstAddSave: string;
  firstAddDoneTitle: string;
  firstAddDoneBody: string;
  firstAddCta: string;
  shareFamilyPlanTip: string;
  shareSwitchPlan: string;
  shareOverPlanLimit: string;
};

export const strings: Record<Language, Strings> = {
  de: {
    overview: 'Übersicht',
    add: 'Hinzufügen',
    calendar: 'Kalender',
    analysis: 'Analyse',
    settings: 'Einstellungen',
    monthly: 'Monatliche Kosten',
    yearly: 'Jährliche Kosten',
    active: 'aktive Abos',
    addSub: 'Abo hinzufügen',
    search: 'Dienst suchen…',
    manual: 'Manuell eingeben',
    save: 'Speichern',
    name: 'Name',
    price: 'Preis',
    cycle: 'Abrechnungszyklus',
    category: 'Kategorie',
    next: 'Vertragsbeginn',
    contractStart: 'Vertragsbeginn',
    note: 'Notiz',
    addListSortLabel: 'Anzeige',
    sortGroupAlpha: 'A–Z',
    sortGroupCategory: 'Nach Kategorie',
    emptyHomeTitle: 'Noch keine Abos',
    emptyHomeBody: 'Füge dein erstes Abo hinzu und behalte alle Kosten im Blick.',
    emptyAddTitle: 'Dienst wählen',
    emptyAddBody: 'Suche einen Anbieter oder tippe auf „Manuell eingeben“.',
    dailyCostLabel: 'Pro Tag',
    monthlyCostLabel: 'Pro Monat',
    yearlyCostLabel: 'Pro Jahr',
    cancelPageUnavailable: 'Für {name} liegt uns kein direkter Kündigungslink vor. Bitte kündige direkt in der {name}-App oder auf der Website.',
    openCancelPage: 'Kündigung öffnen',
    selectPlan: 'Tarif wählen',
    customPrice: 'Eigener Preis',
    planEffectiveDate: 'Gültig ab',
    editPlan: 'Tarif ändern',
    subscriptionDetail: 'Abo-Details',
    pickMonth: 'Monat',
    pickYear: 'Jahr',
    customPlan: 'Individuell',
    currentPlanLabel: 'aktuell',
    privacy:
      'Subslip speichert alles nur auf deinem Gerät. Kein Konto, kein Cloud-Sync — deine Abos bleiben bei dir.',
    start: 'Loslegen',
    pro: 'Pro freischalten',
    limit: 'Die Free-Version erlaubt bis zu 5 Abos. Mit Pro trackst du unbegrenzt.',
    totalMonth: 'Fällig diesen Monat',
    diagnosis: 'Abo-Check',
    language: 'Sprache',
    vat: 'MwSt.',
    reminders: 'Erinnerung',
    export: 'CSV exportieren',
    version: 'Version',
    vatDe: '19 % MwSt. (DE)',
    vatFr: '20 % TVA (FR)',
    vatNone: 'Ohne MwSt.',
    reminderOff: 'Aus',
    reminderDaysBefore: 'Tage vorher',
    dataPrivacy: 'Daten & Privatsphäre',
    proBlurb: 'Unbegrenzte Abos, unbegrenzte Diagnosen, Analyse, Echtzeit-Wechselkurse, CSV-Export, Datensicherung und eigene Logos.',
    categoryBreakdown: 'Nach Kategorie',
    thisMonth: 'Dieser Monat',
    lastMonth: 'Vormonat',
    topSubscriptions: 'Teuerste Abos',
    spendingTrend: 'Ausgaben im Verlauf',
    perDay: '/Tag',
    next30Days: 'Nächste 30 Tage',
    sortDate: 'Datum',
    sortCost: 'Kosten',
    sortAlpha: 'A–Z',
    delete: 'Entfernen',
    deleteTitle: 'Abo entfernen?',
    deleteMessage: '„{name}“ wird aus deiner Übersicht gelöscht.',
    cancel: 'Abbrechen',
    back: 'Zurück',
    tagline: 'Deine Abos, schön verpackt.',
    privacyBadge: '100 % lokal · DSGVO',
    onboarding1Title: 'Alles an einem Ort',
    onboarding1Body: 'Monatskosten, nächste Abbuchungen und Kategorien — übersichtlich wie eine Abo-Box.',
    onboarding2Title: 'Nichts verpassen',
    onboarding2Body: 'Kalender und Erinnerungen kurz vor der Abbuchung.',
    onboarding3Title: 'Deine Daten bleiben hier',
    onboarding3Body:
      'Subslip speichert alles nur auf deinem Gerät. Kein Konto, kein Cloud-Sync — deine Abos bleiben bei dir.',
    validationTitle: 'Bitte prüfen',
    validationBody: 'Name und Preis sind erforderlich.',
    cycleMonthly: 'Monatlich',
    cycleQuarterly: 'Vierteljährlich',
    cycleAnnual: 'Jährlich',
    catStreaming: 'Streaming',
    catMusic: 'Musik',
    catProductivity: 'Produktivität',
    catGaming: 'Gaming',
    catHealth: 'Gesundheit',
    catNews: 'Nachrichten',
    catOther: 'Sonstiges',
    proTrendHint: 'Verfolge unbegrenzt viele Abos und exportiere deine Daten mit Pro.',
    rankPosition: 'Platz',
    monthBreakdownTotal: 'gesamt',
    monthBreakdownEmpty: 'Keine Abbuchungen in diesem Monat.',
    dayBreakdownEmpty: 'Keine Abbuchung an diesem Tag.',
    daysUntilTemplate: 'in {n} Tagen',
    billingPresetToday: 'Heute',
    billingPresetIn7: 'In 7 Tagen',
    billingPreset1st: '1. des Monats',
    billingPreset15th: '15. des Monats',
    billingTapToPick: 'Tippen zum Auswählen',
    billingDone: 'Fertig',
    diagnosisIntro:
      'Kurzer Check pro Abo: Nutzung, Doppeltes, Preis — wir sagen dir, was sich lohnt und was zur Kündigung reift.',
    diagnosisEmpty: 'Füge zuerst ein Abo hinzu, dann starte den Abo-Check.',
    diagnosisStart: 'Abo-Check starten',
    diagnosisProgress: 'Abo {progress}',
    diagnosisNext: 'Nächstes Abo',
    diagnosisFinish: 'Auswertung anzeigen',
    diagnosisQUsage: 'Wie oft nutzt du es?',
    diagnosisUsageDaily: 'Täglich',
    diagnosisUsageWeekly: 'Wöchentlich',
    diagnosisUsageRare: 'Selten / kaum',
    diagnosisQDuplicate: 'Hast du ein ähnliches Abo?',
    diagnosisQWorth: 'Ist der Preis es wert?',
    diagnosisWorthYes: 'Ja, absolut',
    diagnosisWorthMaybe: 'Geht so',
    diagnosisWorthNo: 'Nein',
    diagnosisQForgot: 'Hattest du es fast vergessen?',
    diagnosisQMiss: 'Würdest du es vermissen?',
    diagnosisMissYes: 'Ja',
    diagnosisMissMaybe: 'Vielleicht',
    diagnosisMissNo: 'Nein',
    diagnosisYes: 'Ja',
    diagnosisNo: 'Nein',
    diagnosisSummaryTitle: 'Dein Abo-Check',
    diagnosisScore: 'Score',
    diagnosisResultKeep: 'Behalten — passt zu dir',
    diagnosisResultReview: 'Prüfen — vielleicht optimieren',
    diagnosisResultCancel: 'Kündigung empfohlen',
    diagnosisOpen: 'Abo-Check starten',
    trendTapHint: 'Tippe auf einen Balken für Details',
    prevMonth: 'Vormonat',
    nextMonth: 'Nächster Monat',
    currency: 'Währung',
    currencyChangeFailedTitle: 'Wechselkurs nicht verfügbar',
    currencyChangeFailedBody: 'Bitte Internetverbindung prüfen und erneut versuchen.',
    reminderNotificationTitle: '{name} – Zahlung in {days} Tagen',
    reminderNotificationBody: '{price} wird abgebucht.',
    reminderRefillTitle: 'Erinnerungen weiter erhalten',
    reminderRefillBody: 'Öffne Subslip, um deine nächsten Zahlungserinnerungen zu planen.',
    paywallTitle: 'Subslip Pro',
    paywallRestore: 'Käufe wiederherstellen',
    paywallRestoreSuccess: 'Käufe wiederhergestellt',
    paywallRestoreNone: 'Keine vorherigen Käufe gefunden',
    paywallUnavailable: 'Store gerade nicht erreichbar. Bitte später erneut versuchen.',
    paywallContinue: 'Weiter',
    paywallActiveTitle: 'Du hast Pro',
    paywallActiveBody: 'Danke, dass du Subslip unterstützt.',
    paywallManage: 'Abo verwalten',
    paywallTerms: 'Nutzungsbedingungen',
    paywallPrivacy: 'Datenschutz',
    paywallLegalNote:
      'Die Zahlung wird deinem Apple-ID-Konto belastet. Das Abo verlängert sich automatisch, sofern es nicht mindestens 24 Stunden vor Ende der aktuellen Periode gekündigt wird. Du kannst jederzeit in den App-Store-Einstellungen kündigen.',
    paywallLifetimeNote: 'Einmalige Zahlung. Kein Abo, keine automatische Verlängerung.',
    paywallRecommended: 'Empfohlen',
    paywallLoading: 'Lädt…',
    paywallDurationMonthly: 'Monatlich',
    paywallDurationYearly: 'Jährlich',
    paywallDurationLifetime: 'Einmalig',
    paywallFeatureBackup: 'Daten sichern und wiederherstellen',
    diagnosisUnlimitedProOnly: 'Unbegrenzte Abo-Diagnosen mit Pro',
    customLogoProOnly: 'Eigenes Logo/Bild für jedes Abo festlegen',
    backupData: 'Daten sichern',
    restoreData: 'Backup wiederherstellen',
    resetData: 'Alle Daten löschen',
    resetConfirmTitle: 'Alle Daten löschen?',
    resetConfirmMessage: 'Entfernt alle erfassten Abos von diesem Gerät. Das kann nicht rückgängig gemacht werden.',
    restoreSuccess: 'Backup wiederhergestellt',
    restoreInvalid: 'Diese Datei ist kein gültiges Subslip-Backup.',
    trialEndingNotificationTitle: '{name}: Testphase endet am {date}',
    trialEndingNotificationBody: 'Danach wird es kostenpflichtig ({price}).',
    billingTodayNotificationTitle: '{name} – heute fällig',
    billingTodayNotificationBody: '{price} wird heute abgebucht.',
    trialEndsTodayNotificationTitle: '{name}: Testphase endet heute',
    trialEndsTodayNotificationBody: 'Ab morgen kostenpflichtig ({price}).',
    trialFollowUpNotificationTitle: 'Hast du {name} gekündigt?',
    trialFollowUpNotificationBody: 'Die Testphase ist vorbei. Öffne Subslip und sag uns Bescheid.',
    trialFollowUpTitle: 'Testphase beendet',
    trialFollowUpBody: 'Die kostenlose Testphase von {name} ist vorbei. Hast du gekündigt oder läuft es weiter?',
    trialFollowUpCancelled: 'Ich habe gekündigt',
    trialFollowUpContinue: 'Läuft weiter',
    trialFollowUpLater: 'Später fragen',
    dueToday: 'Heute',
    continuePlanTitle: 'Tarif wählen',
    continuePlanBody: 'Die Testphase von {name} ist vorbei. Wähle den Tarif, den du jetzt zahlst.',
    continuePlanSave: 'Tarif aktualisieren',
    share: 'Teilen',
    shareTitle: 'Meine Abos',
    shareSubtitle: 'Übersicht aus Subslip',
    shareSubsLabel: 'Abos',
    shareCheckupTitle: 'Ergebnisse des Abo-Checks',
    shareCta: 'Übersicht teilen',
    shareDiagnosisPrompt: 'Ergebnisse teilen?',
    shareUnavailable: 'Teilen ist auf diesem Gerät nicht verfügbar.',
    shareGeneratedBy: 'Erstellt mit Subslip',
    rateTitle: 'Gefällt dir Subslip?',
    rateBody: 'Du hast schon 3 Abos angelegt. Eine kurze Bewertung im App Store hilft uns sehr.',
    rateNow: 'Subslip bewerten',
    rateLater: 'Jetzt nicht',
    widgetTitle: 'Home-Bildschirm-Widget',
    widgetBody: 'Home-Bildschirm gedrückt halten, auf + tippen und nach Subslip suchen.',
    widgetDiagLabel: 'Widget-Daten',
    widgetDiagMissing: 'In diesem Build nicht verfügbar',
    widgetDiagUnreachable: 'Gemeinsamer Speicher nicht erreichbar',
    widgetDiagEmpty: 'Noch nichts geschrieben',
    widgetDiagOk: '{total} · {n} anstehend',
    diagnosisAlreadyDoneTitle: 'Bereits geprüft',
    diagnosisAlreadyDoneBody: 'Du hast alle Abos schon einmal geprüft. Mit Pro kannst du sie erneut prüfen.',
    diagnosisViewHistory: 'Frühere Ergebnisse ansehen',
    diagnosisHistoryTitle: 'Frühere Ergebnisse',
    diagnosisCancelButton: 'Dieses Abo kündigen',
    diagnosisCancelled: 'Gekündigt',
    diagnosisCancelConfirmTitle: 'Abo kündigen?',
    diagnosisCancelConfirmBody: 'Markiere „{name}“ als gekündigt. Du kannst dies in den Details rückgängig machen.',
    diagnosisCancelConfirm: 'Kündigen',
    diagnosisSavingsTitle: 'Ersparnis durch Kündigungen',
    diagnosisSavingsMonthly: 'Pro Monat',
    diagnosisSavingsYearly: 'Pro Jahr',
    diagnosisSavingsBreakdown: 'Aufschlüsselung',
    diagnosisHistoryCount: '{n} geprüft',
    diagnosisHistoryLowLabel: 'unter 50',
    momVsLastMonth: 'ggü. Vormonat',
    freeTrial: 'Testphase',
    freeTrialDuration: 'Dauer der Testphase',
    freeTrialDaysUnit: 'Tage',
    freeTrialBadge: 'Test',
    freeTrialEndsLabel: 'Testphase endet',
    prevYear: 'Vorheriges Jahr',
    nextYear: 'Nächstes Jahr',
    photoPermissionDenied: 'Zugriff auf Fotos wurde nicht erlaubt.',
    choosePhoto: 'Foto wählen',
    analyticsLockedTitle: 'Analyse mit Pro freischalten',
    analyticsLockedBody: 'Kategorien, Ausgabenverlauf und Ranking siehst du mit Subslip Pro.',
    filterAll: 'Alle',
    fxProOnly: 'Echtzeit-Wechselkurse sind Teil von Pro.',
    viewTutorial: 'Einführung ansehen',
    analyticsProOnly: 'Kategorien, Trends und Ranking mit Pro',
    notificationsLabel: 'Benachrichtigungen',
    notificationsOn: 'Aktiviert',
    notificationsOff: 'Deaktiviert',
    enableNotificationsBtn: 'Aktivieren',
    openSettingsBtn: 'Einstellungen öffnen',
    manageSubscription: 'Abo verwalten/kündigen',
    csvMonthlyEquivalent: 'Monatlich (umgerechnet)',
    csvStarted: 'Beginn',
    csvNextBilling: 'Nächste Abbuchung',
    errorBoundaryTitle: 'Etwas ist schiefgelaufen',
    errorBoundaryBody: 'Subslip ist auf einen unerwarteten Fehler gestoßen. Deine Daten sind auf diesem Gerät sicher.',
    errorBoundaryRetry: 'Erneut versuchen',
    scrollToTop: 'Nach oben scrollen',
    digestNotificationTitle: '{month}: {total} für Abos',
    digestNotificationBody: '{n} Abos verlängern sich diesen Monat. Nutzt du noch alle?',
    primerTitle: 'Nie wieder überraschend abgebucht',
    primerBody: 'Wir erinnern dich {days} Tage, bevor sich {name} verlängert – plus eine kurze Monatsübersicht. Sonst nichts.',
    primerEnable: 'Erinnerungen aktivieren',
    primerLater: 'Nicht jetzt',
    remindersOffTitle: 'Erinnerungen sind aus',
    remindersOffBody: 'Vor deiner nächsten Abbuchung hörst du nichts von Subslip.',
    remindersOffCta: 'Aktivieren',
    quickStartTitle: 'Wofür zahlst du?',
    quickStartBody: 'Tippe auf einen Dienst, um ihn hinzuzufügen – dauert 10 Sekunden. Den Rest kannst du später ergänzen.',
    quickStartBrowse: 'Alle Dienste durchsuchen',
    quickStartSkip: 'Später',
    popularServicesTitle: 'Beliebt – zum Hinzufügen tippen',
    widgetTipTitle: 'Nächste Abbuchung sehen, ohne die App zu öffnen',
    widgetTipDismiss: 'Verstanden',
    receiptButton: 'Mein Kassenbon',
    receiptHeading: 'ABO-KASSENBON',
    receiptPerMonth: 'Pro Monat',
    receiptPerYear: 'Pro Jahr',
    receiptLifetime: 'Bisher bezahlt',
    receiptWorkHours: 'Das sind {hours} Arbeitsstunden im Jahr',
    receiptWageLabel: 'Dein Stundenlohn (optional, bleibt auf diesem Handy)',
    receiptShare: 'Kassenbon teilen',
    receiptFooter: 'Und wie sieht deiner aus? · Subslip',
    lifetimeLabel: 'Bisher bezahlt (ca.)',
    hikeCardTitle: 'Preis erhöht',
    hikeLine: '{name}: {old} → {new} (+{pct} %)',
    hikeUpdate: 'Aktualisieren',
    hikeIgnore: 'Ignorieren',
    rotationTitle: 'Rotieren statt stapeln',
    rotationBody: 'Behalte immer nur einen Streamingdienst und wechsle jeden Monat – spare rund {amount} im Jahr.',
    rotationHowTo: 'Vor der Verlängerung kündigen, dann den nächsten starten. Subslip erinnert dich.',
    alternativesTitle: 'Günstiger oder kostenlos',
    altFree: 'Kostenlos',
    altFreeTier: 'Gratis-Tarif',
    altLibrary: 'Gratis mit Bibliotheksausweis',
    altFamily: 'Familien-Abo teilen',
    altCheaper: 'Günstigerer Tarif',
    appearance: 'Erscheinungsbild',
    themeSystem: 'Automatisch',
    themeLight: 'Hell',
    themeDark: 'Dunkel',
    testNotificationBtn: "Test-Benachrichtigung senden",
    testNotificationTitle: "Subslip-Erinnerungen sind an",
    testNotificationBody: "So sieht eine Erinnerung vor einer Abbuchung aus.",
    nextReminderLine: "Nächste Erinnerung {date} · {n} geplant",
    noRemindersScheduled: "Noch keine Erinnerungen geplant",
    weekAheadTitle: "Diese Woche verlängert: {n}",
    weekAheadBody: "{total} in den nächsten 7 Tagen. Nutzt du noch alles?",
    remainingTitle: "Diesen Monat noch abzubuchen",
    remainingDetail: "Noch {n} · nächste am {date}",
    remainingNone: "Diesen Monat wird nichts mehr abgebucht",
    widgetOpenToUpdate: "Öffne Subslip zum Aktualisieren",
    untilPaydayLine: "Bis zum Zahltag ({date}): {amount}",
    setPaydayCta: "Lege deinen Zahltag fest, um zu sehen, was vorher abgeht",
    trialsExpectedLine: "+{amount} erwartet nach Ende der Testphasen",
    trialsExpectedTitle: "Erwartet nach Ende der Testphase",
    byMethodTitle: "Diesen Monat nach Zahlungsart",
    methodNone: "Keine Zahlungsart",
    methodCard: "Karte",
    methodBank: "Bankkonto",
    methodWallet: "Wallet",
    methodOther: "Sonstiges",
    paymentMethodTitle: "Zahlungsart",
    paymentMethodPlaceholder: "z. B. Visa 1234, PayPal",
    paymentMethodNeedsLabel: "Gib zuerst einen Namen für die Zahlungsart ein.",
    paydayTitle: "Zahltag",
    paydayIntro: "Sieh, was bis zum nächsten Zahltag abgebucht wird. Nur auf diesem Gerät gespeichert.",
    paydayNone: "Nicht festgelegt",
    paydayMonthly: "Monatlich an einem Tag",
    paydayLastDay: "Letzter Tag des Monats",
    paydayLastBusinessDay: "Letzter Werktag",
    paydayTwice: "Zweimal im Monat",
    paydayBiweekly: "Alle 2 Wochen",
    paydayWeekly: "Wöchentlich",
    paydayDayLabel: "Tag des Monats",
    paydayDaysLabel: "Tage des Monats",
    paydayShortMonthHint: "In kürzeren Monaten ist es der letzte Tag.",
    paydayWeekendLabel: "Fällt er aufs Wochenende",
    weekendNone: "Datum beibehalten",
    weekendBefore: "Werktag davor",
    weekendAfter: "Werktag danach",
    paydayRecentLabel: "Wähle einen kürzlichen Zahltag",
    paydayWeekdayLabel: "Wochentag",
    paydayNextLine: "Nächster Zahltag: {date}",
    paydaySummaryMonthly: "Jeden Monat am {day}.",
    paydaySummaryTwice: "Am {a}. und {b}. jedes Monats",
    paydaySummaryBiweekly: "Alle 2 Wochen (ab {date})",
    paydaySummaryWeekly: "Jede Woche: {weekday}",
    tomorrowSummaryLabel: "Zusammenfassung am Vorabend",
    tomorrowSummaryHint: "Am Abend vor einem Abbuchungstag nennt eine Mitteilung alles, was morgen fällig ist.",
    tomorrowNotificationTitle: "Morgen werden {total} abgebucht",
    tomorrowNotificationBodyMore: "{names} und {n} weitere",
    hikeNotificationTitle: "{name} hat den Preis erhöht",
    hikeNotificationBody: "{old} → {new} (+{pct} %). Tippe zum Aktualisieren oder Überprüfen.",
    priceListCheckedLine: "Katalogpreise zuletzt geprüft am {date}",
    viewBilled: "Abgerechnet",
    viewMine: "Mein Anteil",
    myShareMonthlyLabel: "Mein Anteil pro Monat",
    shareSectionTitle: "Kosten teilen",
    shareNotShared: "Nicht geteilt. Teile es mit Familie oder Freunden, um deinen Anteil zu sehen.",
    shareStart: "Dieses Abo teilen",
    shareEdit: "Aufteilung bearbeiten",
    shareSheetTitle: "Teilen",
    shareIntro: "Namen bleiben auf diesem Gerät. Die anderen brauchen die App nicht.",
    sharePeople: "Geteilt mit",
    shareAddPersonPlaceholder: "Namen hinzufügen",
    shareAdd: "Hinzufügen",
    shareMethod: "Aufteilung",
    splitEqual: "Gleichmäßig",
    splitFixed: "Feste Beträge",
    splitPercent: "Prozent",
    shareRestIsYours: "Der Rest ist dein Anteil.",
    sharePayer: "Wer die Rechnung zahlt",
    sharePaysBill: "zahlt",
    shareYou: "Du",
    sharePreview: "Anteile an der Rechnung",
    shareOver: "Das ist mehr als die Rechnung.",
    shareSavingTip: "In diesem Tarif ist Platz für {n} weitere → etwa {amount} pro Person",
    shareStop: "Nicht mehr teilen",
    shareCollectOneBody: "Sammle {amount} von {names} ein.",
    shareCollectEachBody: "Sammle je {amount} von {names} ein.",
    shareCollectTotalBody: "Sammle insgesamt {amount} von {names} ein.",
    shareOweBody: "Dein Anteil: {amount}, an {name}.",
    settlementTitle: "Abrechnen",
    settlementNothing: "Diesen Monat gibt es nichts abzurechnen.",
    settlementNoShares: "Wähle unten ein Abo und teile es – hier erscheint dann, wer wem etwas schuldet.",
    settlementAllSettled: "Diesen Monat alles abgerechnet",
    settlementMarkSettled: "Als erledigt markieren",
    settlementSettled: "Erledigt",
    settlementOffsetNote: "Gegenseitige Beträge werden verrechnet (mit − angezeigt).",
    settlementShareText: "Als Text senden",
    settlementShareImage: "Als Bild senden",
    settlementMessageHeader: "Kosten teilen · {month}",
    settlementFooter: "Geteilt mit Subslip",
    settlementPeople: "Personen",
    settlementPeopleHint: "Tippe auf einen Namen, um ihn zu ändern.",
    settlementRename: "Umbenennen",
    settlementRemovePersonTitle: "{name} entfernen?",
    settlementRemovePersonBody: "Die Person wird aus allen Aufteilungen entfernt.",
    testNotificationSent: "Gesendet! Sie kommt in etwa 5 Sekunden an",
    settlementPaysLine: "Von {from} an {to}: {amount}",
    settlementItemShare: "Für {name} · {payer} hat bezahlt",
    settlementNetLabel: "Saldo",
    settlementExplain: "Wer ein Abo bezahlt hat, bekommt die Anteile der anderen zurück. Anteile in die andere Richtung werden abgezogen, so zahlt jede Person nur einmal.",
    splitHintTitle: "Ein Abo teilen",
    splitHintBody: "Teilst du Netflix oder Spotify mit Familie oder Freunden? Sieh, was jede Person zahlt und wer wem etwas schuldet.",
    splitPickTitle: "Abo zum Teilen auswählen",
    shareWithLine: "Geteilt mit {names}",
    splitOffShort: "Nicht geteilt",
    tourRemainingTitle: "Was kommt noch?",
    tourRemainingBody: "Oben auf der Startseite steht, was diesen Monat noch abgebucht wird und wann. Mit deinem Zahltag siehst du, was vorher abgeht.",
    tourSplitTitle: "Mit Familie und Freunden teilen",
    tourSplitBody: "Die anderen brauchen die App nicht. Namen bleiben auf deinem Handy.",
    tourSplitStep1: "Tippe auf der Startseite auf „Ein Abo teilen“ oder öffne ein Abo",
    tourSplitStep2: "Tippe auf Teilen, füge Namen hinzu und wähle die Aufteilung",
    tourSplitStep3: "Schick am Monatsende als Text oder Bild, wer wem was schuldet",
    tourHikeTitle: "Preiserhöhungen im Blick",
    tourHikeBody: "Erhöht ein Dienst seinen Preis, sagt Subslip dir einmal Bescheid – mit altem und neuem Preis.",
    tourSampleName: "Alex",
    tourSampleName2: "Sam",
    whatsNewBadge: "Neu",
    tutorialSkip: "Überspringen",
    tutorialNext: "Weiter",
    firstAddStep1: "SCHRITT 1 VON 2",
    firstAddStep2: "Schritt 2 von 2: prüfen und hinzufügen",
    firstAddStep2Body: "Prüfe Tarif, Preis und das Datum, seit dem du zahlst, und tippe unten auf „Hinzufügen“. Du kannst es später ändern.",
    firstAddSave: "Hinzufügen",
    firstAddDoneTitle: "Dein erstes Abo ist drin!",
    firstAddDoneBody: "Vor jeder Abbuchung bekommst du eine Erinnerung. Weitere Abos fügst du mit „{add}“ hinzu.",
    firstAddCta: "Erstes Abo hinzufügen",
    shareFamilyPlanTip: "{plan} ({cycle} {price}) gilt für bis zu {max} Personen – durch {n} geteilt sind das {each} pro Person.",
    shareSwitchPlan: "Zu {plan} wechseln",
    shareOverPlanLimit: "{plan} gilt für höchstens {max} Personen.",
  },
  fr: {
    overview: 'Accueil',
    add: 'Ajouter',
    calendar: 'Calendrier',
    analysis: 'Analyse',
    settings: 'Réglages',
    monthly: 'Coût mensuel',
    yearly: 'Coût annuel',
    active: 'abonnements actifs',
    addSub: 'Ajouter un abonnement',
    search: 'Rechercher un service…',
    manual: 'Saisie manuelle',
    save: 'Enregistrer',
    name: 'Nom',
    price: 'Prix',
    cycle: 'Facturation',
    category: 'Catégorie',
    next: 'Début du contrat',
    contractStart: 'Début du contrat',
    note: 'Note',
    addListSortLabel: 'Affichage',
    sortGroupAlpha: 'A–Z',
    sortGroupCategory: 'Par catégorie',
    emptyHomeTitle: 'Aucun abonnement',
    emptyHomeBody: 'Ajoutez votre premier abonnement pour suivre vos dépenses.',
    emptyAddTitle: 'Choisir un service',
    emptyAddBody: 'Recherchez un fournisseur ou saisissez manuellement.',
    dailyCostLabel: 'Par jour',
    monthlyCostLabel: 'Par mois',
    yearlyCostLabel: 'Par an',
    cancelPageUnavailable: 'Nous n\'avons pas de lien de résiliation direct pour {name}. Merci de résilier directement depuis l\'application ou le site de {name}.',
    openCancelPage: 'Ouvrir la résiliation',
    selectPlan: 'Choisir une offre',
    customPrice: 'Prix personnalisé',
    planEffectiveDate: 'Valable à partir du',
    editPlan: 'Modifier l’offre',
    subscriptionDetail: 'Détails de l’abonnement',
    pickMonth: 'Mois',
    pickYear: 'Année',
    customPlan: 'Personnalisé',
    currentPlanLabel: 'actuel',
    privacy:
      'Subslip garde tout sur votre appareil. Pas de compte, pas de cloud — vos abonnements restent chez vous.',
    start: 'Commencer',
    pro: 'Passer à Pro',
    limit: 'La version gratuite permet 5 abonnements. Pro débloque le suivi illimité.',
    totalMonth: 'Dû ce mois-ci',
    diagnosis: 'Bilan abonnements',
    language: 'Langue',
    vat: 'TVA',
    reminders: 'Rappel',
    export: 'Exporter CSV',
    version: 'Version',
    vatDe: '19 % TVA (DE)',
    vatFr: '20 % TVA (FR)',
    vatNone: 'Sans TVA',
    reminderOff: 'Désactivé',
    reminderDaysBefore: 'jours avant',
    dataPrivacy: 'Données & confidentialité',
    proBlurb: 'Abonnements illimités, diagnostics illimités, analyse, taux de change en temps réel, export CSV, sauvegarde et logos personnalisés.',
    categoryBreakdown: 'Par catégorie',
    thisMonth: 'Ce mois-ci',
    lastMonth: 'Mois dernier',
    topSubscriptions: 'Abonnements les plus chers',
    spendingTrend: 'Évolution des dépenses',
    perDay: '/jour',
    next30Days: '30 prochains jours',
    sortDate: 'Date',
    sortCost: 'Coût',
    sortAlpha: 'A–Z',
    delete: 'Supprimer',
    deleteTitle: 'Supprimer l’abonnement ?',
    deleteMessage: '« {name} » sera retiré de votre liste.',
    cancel: 'Annuler',
    back: 'Retour',
    tagline: 'Vos abonnements, bien rangés.',
    privacyBadge: '100 % local · RGPD',
    onboarding1Title: 'Tout au même endroit',
    onboarding1Body: 'Coûts mensuels, prochains prélèvements et catégories — comme une box d’abonnements.',
    onboarding2Title: 'Ne rien oublier',
    onboarding2Body: 'Calendrier et rappels avant chaque prélèvement.',
    onboarding3Title: 'Vos données restent ici',
    onboarding3Body:
      'Subslip garde tout sur votre appareil. Pas de compte, pas de cloud — vos abonnements restent chez vous.',
    validationTitle: 'Vérification',
    validationBody: 'Le nom et le prix sont obligatoires.',
    cycleMonthly: 'Mensuel',
    cycleQuarterly: 'Trimestriel',
    cycleAnnual: 'Annuel',
    catStreaming: 'Streaming',
    catMusic: 'Musique',
    catProductivity: 'Productivité',
    catGaming: 'Jeux',
    catHealth: 'Santé',
    catNews: 'Actualités',
    catOther: 'Autre',
    proTrendHint: 'Suivez un nombre illimité d’abonnements et exportez vos données avec Pro.',
    rankPosition: 'Rang',
    monthBreakdownTotal: 'total',
    monthBreakdownEmpty: 'Aucun prélèvement ce mois-ci.',
    dayBreakdownEmpty: 'Aucun prélèvement ce jour-là.',
    daysUntilTemplate: 'dans {n} jours',
    billingPresetToday: "Aujourd'hui",
    billingPresetIn7: 'Dans 7 jours',
    billingPreset1st: '1er du mois',
    billingPreset15th: '15 du mois',
    billingTapToPick: 'Appuyer pour choisir',
    billingDone: 'Terminé',
    diagnosisIntro:
      'Un mini bilan par abonnement : usage, doublons, prix — pour savoir quoi garder et quoi résilier.',
    diagnosisEmpty: 'Ajoutez un abonnement pour lancer le bilan.',
    diagnosisStart: 'Lancer le bilan',
    diagnosisProgress: 'Abonnement {progress}',
    diagnosisNext: 'Suivant',
    diagnosisFinish: 'Voir les résultats',
    diagnosisQUsage: 'À quelle fréquence l’utilisez-vous ?',
    diagnosisUsageDaily: 'Tous les jours',
    diagnosisUsageWeekly: 'Chaque semaine',
    diagnosisUsageRare: 'Rarement',
    diagnosisQDuplicate: 'Avez-vous un service similaire ?',
    diagnosisQWorth: 'Le prix en vaut-il la peine ?',
    diagnosisWorthYes: 'Oui',
    diagnosisWorthMaybe: 'Bof',
    diagnosisWorthNo: 'Non',
    diagnosisQForgot: 'L’aviez-vous presque oublié ?',
    diagnosisQMiss: 'Le regretteriez-vous ?',
    diagnosisMissYes: 'Oui',
    diagnosisMissMaybe: 'Peut-être',
    diagnosisMissNo: 'Non',
    diagnosisYes: 'Oui',
    diagnosisNo: 'Non',
    diagnosisSummaryTitle: 'Résultats du bilan',
    diagnosisScore: 'Score',
    diagnosisResultKeep: 'À garder — bon rapport',
    diagnosisResultReview: 'À revoir — optimiser',
    diagnosisResultCancel: 'Résiliation conseillée',
    diagnosisOpen: 'Lancer le bilan',
    trendTapHint: 'Appuyez sur une barre pour le détail',
    prevMonth: 'Mois précédent',
    nextMonth: 'Mois suivant',
    currency: 'Devise',
    currencyChangeFailedTitle: 'Taux de change indisponible',
    currencyChangeFailedBody: 'Vérifiez votre connexion internet et réessayez.',
    reminderNotificationTitle: '{name} – Paiement dans {days} jours',
    reminderNotificationBody: '{price} sera prélevé.',
    reminderRefillTitle: 'Continuez à recevoir vos rappels',
    reminderRefillBody: 'Ouvrez Subslip pour programmer vos prochains rappels de paiement.',
    paywallTitle: 'Subslip Pro',
    paywallRestore: 'Restaurer les achats',
    paywallRestoreSuccess: 'Achats restaurés',
    paywallRestoreNone: 'Aucun achat précédent trouvé',
    paywallUnavailable: 'Boutique indisponible pour le moment. Réessayez plus tard.',
    paywallContinue: 'Continuer',
    paywallActiveTitle: 'Vous avez Pro',
    paywallActiveBody: 'Merci de soutenir Subslip.',
    paywallManage: 'Gérer l’abonnement',
    paywallTerms: 'Conditions d’utilisation',
    paywallPrivacy: 'Confidentialité',
    paywallLegalNote:
      'Le paiement sera prélevé sur votre compte Apple ID. L’abonnement se renouvelle automatiquement sauf annulation au moins 24 heures avant la fin de la période en cours. Vous pouvez annuler à tout moment dans les réglages de l’App Store.',
    paywallLifetimeNote: 'Paiement unique. Pas d’abonnement, pas de renouvellement.',
    paywallRecommended: 'Recommandé',
    paywallLoading: 'Chargement…',
    paywallDurationMonthly: 'Mensuel',
    paywallDurationYearly: 'Annuel',
    paywallDurationLifetime: 'À vie',
    paywallFeatureBackup: 'Sauvegardez et restaurez vos données',
    diagnosisUnlimitedProOnly: 'Diagnostics d’abonnement illimités avec Pro',
    customLogoProOnly: 'Définissez un logo personnalisé pour chaque abonnement',
    backupData: 'Sauvegarder les données',
    restoreData: 'Restaurer une sauvegarde',
    resetData: 'Supprimer toutes les données',
    resetConfirmTitle: 'Supprimer toutes les données ?',
    resetConfirmMessage: 'Supprime tous vos abonnements suivis sur cet appareil. Action irréversible.',
    restoreSuccess: 'Sauvegarde restaurée',
    restoreInvalid: 'Ce fichier n’est pas une sauvegarde Subslip valide.',
    trialEndingNotificationTitle: '{name} : essai gratuit jusqu’au {date}',
    trialEndingNotificationBody: 'Ensuite, l’abonnement devient payant ({price}).',
    billingTodayNotificationTitle: '{name} – prélèvement aujourd’hui',
    billingTodayNotificationBody: '{price} sera prélevé aujourd’hui.',
    trialEndsTodayNotificationTitle: '{name} : l’essai gratuit se termine aujourd’hui',
    trialEndsTodayNotificationBody: 'À partir de demain, c’est payant ({price}).',
    trialFollowUpNotificationTitle: 'Avez-vous résilié {name} ?',
    trialFollowUpNotificationBody: 'L’essai gratuit est terminé. Ouvrez Subslip pour nous le dire.',
    trialFollowUpTitle: 'Essai gratuit terminé',
    trialFollowUpBody: 'L’essai gratuit de {name} est terminé. L’avez-vous résilié ou continuez-vous ?',
    trialFollowUpCancelled: 'Je l’ai résilié',
    trialFollowUpContinue: 'Je continue',
    trialFollowUpLater: 'Plus tard',
    dueToday: 'Auj.',
    continuePlanTitle: 'Choisir la formule',
    continuePlanBody: 'L’essai gratuit de {name} est terminé. Choisissez la formule que vous payez maintenant.',
    continuePlanSave: 'Mettre à jour la formule',
    share: 'Partager',
    shareTitle: 'Mes abonnements',
    shareSubtitle: 'Résumé depuis Subslip',
    shareSubsLabel: 'Abonnements',
    shareCheckupTitle: 'Résultats du bilan',
    shareCta: 'Partager mon résumé',
    shareDiagnosisPrompt: 'Partager vos résultats ?',
    shareUnavailable: 'Le partage n’est pas disponible sur cet appareil.',
    shareGeneratedBy: 'Créé avec Subslip',
    rateTitle: 'Subslip vous plaît ?',
    rateBody: 'Vous avez ajouté 3 abonnements. Une note sur l’App Store nous aide beaucoup.',
    rateNow: 'Noter Subslip',
    rateLater: 'Pas maintenant',
    widgetTitle: 'Widget écran d’accueil',
    widgetBody: 'Appuyez longuement sur l’écran d’accueil, touchez +, puis cherchez Subslip.',
    widgetDiagLabel: 'Données du widget',
    widgetDiagMissing: 'Indisponible dans cette version',
    widgetDiagUnreachable: 'Stockage partagé inaccessible',
    widgetDiagEmpty: 'Rien encore écrit',
    widgetDiagOk: '{total} · {n} à venir',
    diagnosisAlreadyDoneTitle: 'Déjà vérifié',
    diagnosisAlreadyDoneBody: 'Vous avez déjà vérifié tous vos abonnements. Passez à Pro pour recommencer.',
    diagnosisViewHistory: 'Voir les résultats précédents',
    diagnosisHistoryTitle: 'Résultats précédents',
    diagnosisCancelButton: 'Résilier cet abonnement',
    diagnosisCancelled: 'Résilié',
    diagnosisCancelConfirmTitle: 'Résilier l’abonnement ?',
    diagnosisCancelConfirmBody: 'Marque « {name} » comme résilié. Vous pourrez annuler cela depuis ses détails.',
    diagnosisCancelConfirm: 'Résilier',
    diagnosisSavingsTitle: 'Économies grâce aux résiliations',
    diagnosisSavingsMonthly: 'Par mois',
    diagnosisSavingsYearly: 'Par an',
    diagnosisSavingsBreakdown: 'Détail',
    diagnosisHistoryCount: '{n} vérifié(s)',
    diagnosisHistoryLowLabel: 'sous 50',
    momVsLastMonth: 'vs mois dernier',
    freeTrial: 'Essai gratuit',
    freeTrialDuration: 'Durée de l’essai',
    freeTrialDaysUnit: 'jours',
    freeTrialBadge: 'Essai',
    freeTrialEndsLabel: 'Fin de l’essai',
    prevYear: 'Année précédente',
    nextYear: 'Année suivante',
    photoPermissionDenied: 'Accès aux photos refusé.',
    choosePhoto: 'Choisir une photo',
    analyticsLockedTitle: 'Débloquez l’analyse avec Pro',
    analyticsLockedBody: 'Catégories, évolution des dépenses et classement avec Subslip Pro.',
    filterAll: 'Tous',
    fxProOnly: 'Les taux de change en temps réel font partie de Pro.',
    viewTutorial: 'Revoir l’introduction',
    analyticsProOnly: 'Catégories, tendances et classement avec Pro',
    notificationsLabel: 'Notifications',
    notificationsOn: 'Activées',
    notificationsOff: 'Désactivées',
    enableNotificationsBtn: 'Activer',
    openSettingsBtn: 'Ouvrir les réglages',
    manageSubscription: 'Gérer/résilier l’abonnement',
    csvMonthlyEquivalent: 'Équivalent mensuel',
    csvStarted: 'Début',
    csvNextBilling: 'Prochain prélèvement',
    errorBoundaryTitle: 'Un problème est survenu',
    errorBoundaryBody: 'Subslip a rencontré une erreur inattendue. Vos données restent en sécurité sur cet appareil.',
    errorBoundaryRetry: 'Réessayer',
    scrollToTop: 'Remonter en haut',
    digestNotificationTitle: '{month} : {total} d’abonnements',
    digestNotificationBody: '{n} renouvellements ce mois-ci. Vous les utilisez tous ?',
    primerTitle: 'Plus jamais de prélèvement surprise',
    primerBody: 'Nous vous prévenons {days} jours avant le renouvellement de {name}, avec un court résumé mensuel. Rien d’autre.',
    primerEnable: 'Activer les rappels',
    primerLater: 'Plus tard',
    remindersOffTitle: 'Rappels désactivés',
    remindersOffBody: 'Subslip ne pourra pas vous prévenir avant votre prochain prélèvement.',
    remindersOffCta: 'Activer',
    quickStartTitle: 'Lesquels payez-vous ?',
    quickStartBody: 'Touchez un service pour l’ajouter — 10 secondes suffisent. Ajoutez les autres plus tard.',
    quickStartBrowse: 'Rechercher tous les services',
    quickStartSkip: 'Plus tard',
    popularServicesTitle: 'Populaires — touchez pour ajouter',
    widgetTipTitle: 'Votre prochain prélèvement, sans ouvrir l’app',
    widgetTipDismiss: 'Compris',
    receiptButton: 'Mon ticket',
    receiptHeading: 'TICKET D’ABONNEMENTS',
    receiptPerMonth: 'Par mois',
    receiptPerYear: 'Par an',
    receiptLifetime: 'Payé jusqu’ici',
    receiptWorkHours: 'Soit {hours} heures de travail par an',
    receiptWageLabel: 'Votre salaire horaire (facultatif, reste sur ce téléphone)',
    receiptShare: 'Partager mon ticket',
    receiptFooter: 'Et le vôtre ? · Subslip',
    lifetimeLabel: 'Payé jusqu’ici (env.)',
    hikeCardTitle: 'Hausse de prix',
    hikeLine: '{name} : {old} → {new} (+{pct} %)',
    hikeUpdate: 'Mettre à jour',
    hikeIgnore: 'Ignorer',
    rotationTitle: 'Alternez au lieu de cumuler',
    rotationBody: 'Gardez un seul service de streaming à la fois et changez chaque mois — environ {amount} d’économies par an.',
    rotationHowTo: 'Résiliez avant le renouvellement, puis passez au suivant. Subslip vous le rappelle.',
    alternativesTitle: 'Options moins chères ou gratuites',
    altFree: 'Gratuit',
    altFreeTier: 'Offre gratuite',
    altLibrary: 'Gratuit avec une carte de bibliothèque',
    altFamily: 'Partager une offre famille',
    altCheaper: 'Offre moins chère',
    appearance: 'Apparence',
    themeSystem: 'Automatique',
    themeLight: 'Clair',
    themeDark: 'Sombre',
    testNotificationBtn: "Envoyer une notification test",
    testNotificationTitle: "Les rappels Subslip sont activés",
    testNotificationBody: "Voici à quoi ressemblera un rappel avant un prélèvement.",
    nextReminderLine: "Prochain rappel {date} · {n} programmés",
    noRemindersScheduled: "Aucun rappel programmé",
    weekAheadTitle: "Renouvelés cette semaine : {n}",
    weekAheadBody: "{total} sur les 7 prochains jours. Tu utilises encore tout ?",
    remainingTitle: "Reste à prélever ce mois-ci",
    remainingDetail: "Encore {n} · prochain le {date}",
    remainingNone: "Plus rien à prélever ce mois-ci",
    widgetOpenToUpdate: "Ouvrez Subslip pour mettre à jour",
    untilPaydayLine: "Jusqu'au jour de paie ({date}) : {amount}",
    setPaydayCta: "Indiquez votre jour de paie pour voir ce qui part avant",
    trialsExpectedLine: "+{amount} prévus après la fin des essais gratuits",
    trialsExpectedTitle: "Prévu après la fin de l'essai gratuit",
    byMethodTitle: "Ce mois-ci par moyen de paiement",
    methodNone: "Aucun moyen de paiement",
    methodCard: "Carte",
    methodBank: "Compte bancaire",
    methodWallet: "Portefeuille",
    methodOther: "Autre",
    paymentMethodTitle: "Moyen de paiement",
    paymentMethodPlaceholder: "ex. Visa 1234, PayPal",
    paymentMethodNeedsLabel: "Saisissez d'abord un nom pour le moyen de paiement.",
    paydayTitle: "Jour de paie",
    paydayIntro: "Voyez ce qui sera prélevé avant votre prochaine paie. Enregistré uniquement sur cet appareil.",
    paydayNone: "Non défini",
    paydayMonthly: "Un jour fixe par mois",
    paydayLastDay: "Dernier jour du mois",
    paydayLastBusinessDay: "Dernier jour ouvré",
    paydayTwice: "Deux fois par mois",
    paydayBiweekly: "Toutes les 2 semaines",
    paydayWeekly: "Chaque semaine",
    paydayDayLabel: "Jour du mois",
    paydayDaysLabel: "Jours du mois",
    paydayShortMonthHint: "Les mois plus courts, c'est le dernier jour.",
    paydayWeekendLabel: "S'il tombe un week-end",
    weekendNone: "Garder la date",
    weekendBefore: "Jour ouvré avant",
    weekendAfter: "Jour ouvré après",
    paydayRecentLabel: "Choisissez une paie récente",
    paydayWeekdayLabel: "Jour de la semaine",
    paydayNextLine: "Prochaine paie : {date}",
    paydaySummaryMonthly: "Chaque mois le {day}",
    paydaySummaryTwice: "Le {a} et le {b} de chaque mois",
    paydaySummaryBiweekly: "Toutes les 2 semaines (depuis le {date})",
    paydaySummaryWeekly: "Chaque semaine : {weekday}",
    tomorrowSummaryLabel: "Récapitulatif la veille au soir",
    tomorrowSummaryHint: "La veille d'un prélèvement, une seule notification liste tout ce qui est dû le lendemain.",
    tomorrowNotificationTitle: "Demain : {total} seront prélevés",
    tomorrowNotificationBodyMore: "{names} et {n} de plus",
    hikeNotificationTitle: "{name} augmente son prix",
    hikeNotificationBody: "{old} → {new} (+{pct} %). Touchez pour mettre à jour ou revoir.",
    priceListCheckedLine: "Prix du catalogue vérifiés le {date}",
    viewBilled: "Facturé",
    viewMine: "Ma part",
    myShareMonthlyLabel: "Ma part par mois",
    shareSectionTitle: "Partage des frais",
    shareNotShared: "Non partagé. Partagez-le avec votre famille ou vos amis pour voir votre part.",
    shareStart: "Partager cet abonnement",
    shareEdit: "Modifier le partage",
    shareSheetTitle: "Partager",
    shareIntro: "Les noms restent sur cet appareil. Les autres n'ont pas besoin de l'app.",
    sharePeople: "Partagé avec",
    shareAddPersonPlaceholder: "Ajouter un nom",
    shareAdd: "Ajouter",
    shareMethod: "Répartition",
    splitEqual: "À parts égales",
    splitFixed: "Montants fixes",
    splitPercent: "Pourcentages",
    shareRestIsYours: "Le reste est votre part.",
    sharePayer: "Qui paie la facture",
    sharePaysBill: "payeur",
    shareYou: "Vous",
    sharePreview: "Part de chacun",
    shareOver: "Le total dépasse la facture.",
    shareSavingTip: "Cette formule a de la place pour {n} de plus → environ {amount} chacun",
    shareStop: "Arrêter le partage",
    shareCollectOneBody: "Récupérez {amount} auprès de {names}.",
    shareCollectEachBody: "Récupérez {amount} chacun auprès de {names}.",
    shareCollectTotalBody: "Récupérez {amount} au total auprès de {names}.",
    shareOweBody: "Votre part : {amount}, à {name}.",
    settlementTitle: "Régler les comptes",
    settlementNothing: "Rien à régler ce mois-ci.",
    settlementNoShares: "Choisissez un abonnement ci-dessous et partagez-le : qui doit quoi à qui s'affichera ici.",
    settlementAllSettled: "Tout est réglé ce mois-ci",
    settlementMarkSettled: "Marquer comme réglé",
    settlementSettled: "Réglé",
    settlementOffsetNote: "Les sommes dues dans les deux sens se compensent (affichées avec −).",
    settlementShareText: "Envoyer en texte",
    settlementShareImage: "Envoyer en image",
    settlementMessageHeader: "Frais partagés · {month}",
    settlementFooter: "Partagé avec Subslip",
    settlementPeople: "Personnes",
    settlementPeopleHint: "Touchez un nom pour le modifier.",
    settlementRename: "Renommer",
    settlementRemovePersonTitle: "Retirer {name} ?",
    settlementRemovePersonBody: "Cette personne sera retirée de tous les partages.",
    testNotificationSent: "Envoyée ! Elle arrive dans 5 secondes environ",
    settlementPaysLine: "De {from} à {to} : {amount}",
    settlementItemShare: "Pour {name} · {payer} a payé",
    settlementNetLabel: "Solde",
    settlementExplain: "Qui a payé un abonnement récupère la part des autres. Les parts dues dans l'autre sens sont déduites : chacun ne fait qu'un paiement.",
    splitHintTitle: "Partager un abonnement",
    splitHintBody: "Vous partagez Netflix ou Spotify en famille ou entre amis ? Voyez la part de chacun et qui doit quoi à qui.",
    splitPickTitle: "Choisir un abonnement à partager",
    shareWithLine: "Partagé avec {names}",
    splitOffShort: "Non partagé",
    tourRemainingTitle: "Combien reste-t-il à payer ?",
    tourRemainingBody: "En haut de l'accueil : ce qui sera encore prélevé ce mois-ci, et quand. Indiquez votre jour de paie pour voir ce qui part avant.",
    tourSplitTitle: "Partager en famille ou entre amis",
    tourSplitBody: "Les autres n'ont pas besoin de l'app. Les noms restent sur votre téléphone.",
    tourSplitStep1: "Touchez « Partager un abonnement » sur l'accueil, ou ouvrez un abonnement",
    tourSplitStep2: "Touchez Partager, ajoutez des noms et choisissez la répartition",
    tourSplitStep3: "En fin de mois, envoyez qui doit quoi en texte ou en image",
    tourHikeTitle: "Hausses de prix signalées",
    tourHikeBody: "Quand un service suivi augmente son prix, Subslip vous prévient une fois, avec l'ancien et le nouveau prix.",
    tourSampleName: "Alex",
    tourSampleName2: "Sam",
    whatsNewBadge: "Nouveau",
    tutorialSkip: "Passer",
    tutorialNext: "Suivant",
    firstAddStep1: "ÉTAPE 1 SUR 2",
    firstAddStep2: "Étape 2 sur 2 : vérifier et ajouter",
    firstAddStep2Body: "Vérifiez la formule, le prix et la date du premier paiement, puis touchez « Ajouter » en bas. Vous pourrez modifier plus tard.",
    firstAddSave: "Ajouter",
    firstAddDoneTitle: "Votre premier abonnement est ajouté !",
    firstAddDoneBody: "Vous recevrez un rappel avant chaque prélèvement. Ajoutez les autres avec « {add} ».",
    firstAddCta: "Ajouter mon premier abonnement",
    shareFamilyPlanTip: "{plan} ({cycle} {price}) couvre jusqu'à {max} personnes : à {n}, cela fait {each} chacun.",
    shareSwitchPlan: "Passer à {plan}",
    shareOverPlanLimit: "{plan} est limité à {max} personnes.",
  },
  en: {
    overview: 'Overview',
    add: 'Add',
    calendar: 'Calendar',
    analysis: 'Analysis',
    settings: 'Settings',
    monthly: 'Monthly spend',
    yearly: 'Yearly spend',
    active: 'active subs',
    addSub: 'Add subscription',
    search: 'Search a service…',
    manual: 'Enter manually',
    save: 'Save',
    name: 'Name',
    price: 'Price',
    cycle: 'Billing cycle',
    category: 'Category',
    next: 'Contract start date',
    contractStart: 'Contract start date',
    note: 'Note',
    addListSortLabel: 'View',
    sortGroupAlpha: 'A–Z',
    sortGroupCategory: 'By category',
    emptyHomeTitle: 'No subscriptions yet',
    emptyHomeBody: 'Add your first subscription to track spending in one place.',
    emptyAddTitle: 'Pick a service',
    emptyAddBody: 'Search for a provider or enter details manually.',
    dailyCostLabel: 'Per day',
    monthlyCostLabel: 'Per month',
    yearlyCostLabel: 'Per year',
    cancelPageUnavailable: 'We don\'t have a direct cancellation link for {name}. Please cancel it from the {name} app or website.',
    openCancelPage: 'Open cancellation page',
    selectPlan: 'Choose a plan',
    customPrice: 'Custom price',
    planEffectiveDate: 'Effective from',
    editPlan: 'Change plan',
    subscriptionDetail: 'Subscription details',
    pickMonth: 'Month',
    pickYear: 'Year',
    customPlan: 'Custom',
    currentPlanLabel: 'current',
    privacy:
      'Subslip keeps everything on your device. No account, no cloud — your subscriptions stay with you.',
    start: 'Get started',
    pro: 'Upgrade to Pro',
    limit: 'Free supports up to 5 subscriptions. Pro unlocks unlimited tracking.',
    totalMonth: 'Due this month',
    diagnosis: 'Subscription check-in',
    language: 'Language',
    vat: 'VAT',
    reminders: 'Reminder',
    export: 'Export CSV',
    version: 'Version',
    vatDe: '19% VAT (DE)',
    vatFr: '20% VAT (FR)',
    vatNone: 'No VAT',
    reminderOff: 'Off',
    reminderDaysBefore: 'days before',
    dataPrivacy: 'Data & privacy',
    proBlurb: 'Unlimited subscriptions, unlimited diagnosis, Analytics, real-time exchange rates, CSV export, data backup, and custom logos.',
    categoryBreakdown: 'By category',
    thisMonth: 'This month',
    lastMonth: 'Last month',
    topSubscriptions: 'Highest-cost subscriptions',
    spendingTrend: 'Spending over time',
    perDay: '/day',
    next30Days: 'Next 30 days',
    sortDate: 'Date',
    sortCost: 'Cost',
    sortAlpha: 'A–Z',
    delete: 'Remove',
    deleteTitle: 'Remove subscription?',
    deleteMessage: '“{name}” will be removed from your overview.',
    cancel: 'Cancel',
    back: 'Back',
    tagline: 'Your subscriptions, neatly packed.',
    privacyBadge: '100% local · GDPR-friendly',
    onboarding1Title: 'Everything in one place',
    onboarding1Body: 'Monthly spend, upcoming charges, and categories — like unboxing your subs.',
    onboarding2Title: 'Never miss a charge',
    onboarding2Body: 'Calendar and reminders before each payment.',
    onboarding3Title: 'Your data stays here',
    onboarding3Body:
      'Subslip keeps everything on your device. No account, no cloud — your subscriptions stay with you.',
    validationTitle: 'Please check',
    validationBody: 'Name and price are required.',
    cycleMonthly: 'Monthly',
    cycleQuarterly: 'Quarterly',
    cycleAnnual: 'Annual',
    catStreaming: 'Streaming',
    catMusic: 'Music',
    catProductivity: 'Productivity',
    catGaming: 'Gaming',
    catHealth: 'Health',
    catNews: 'News',
    catOther: 'Other',
    proTrendHint: 'Track unlimited subscriptions and export your data with Pro.',
    rankPosition: 'Rank',
    monthBreakdownTotal: 'total',
    monthBreakdownEmpty: 'No charges in this month.',
    dayBreakdownEmpty: 'No charge on this day.',
    daysUntilTemplate: 'in {n} days',
    billingPresetToday: 'Today',
    billingPresetIn7: 'In 7 days',
    billingPreset1st: '1st of month',
    billingPreset15th: '15th of month',
    billingTapToPick: 'Tap to pick a date',
    billingDone: 'Done',
    diagnosisIntro:
      'A quick check-in per subscription: usage, duplicates, price — see what to keep and what to cancel.',
    diagnosisEmpty: 'Add a subscription first, then run the check-in.',
    diagnosisStart: 'Start check-in',
    diagnosisProgress: 'Subscription {progress}',
    diagnosisNext: 'Next subscription',
    diagnosisFinish: 'See results',
    diagnosisQUsage: 'How often do you use it?',
    diagnosisUsageDaily: 'Daily',
    diagnosisUsageWeekly: 'Weekly',
    diagnosisUsageRare: 'Rarely',
    diagnosisQDuplicate: 'Do you have a similar service?',
    diagnosisQWorth: 'Is the price worth it?',
    diagnosisWorthYes: 'Yes',
    diagnosisWorthMaybe: 'So-so',
    diagnosisWorthNo: 'No',
    diagnosisQForgot: 'Did you almost forget about it?',
    diagnosisQMiss: 'Would you miss it?',
    diagnosisMissYes: 'Yes',
    diagnosisMissMaybe: 'Maybe',
    diagnosisMissNo: 'No',
    diagnosisYes: 'Yes',
    diagnosisNo: 'No',
    diagnosisSummaryTitle: 'Your check-in results',
    diagnosisScore: 'Score',
    diagnosisResultKeep: 'Keep — good fit',
    diagnosisResultReview: 'Review — room to optimize',
    diagnosisResultCancel: 'Cancel recommended',
    diagnosisOpen: 'Start subscription check-in',
    trendTapHint: 'Tap a bar for a breakdown',
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    currency: 'Currency',
    currencyChangeFailedTitle: 'Exchange rate unavailable',
    currencyChangeFailedBody: 'Check your internet connection and try again.',
    reminderNotificationTitle: '{name} – payment in {days} days',
    reminderNotificationBody: '{price} will be charged. Still using it?',
    reminderRefillTitle: 'Keep your reminders coming',
    reminderRefillBody: 'Open Subslip to schedule your next payment reminders.',
    paywallTitle: 'Subslip Pro',
    paywallRestore: 'Restore purchases',
    paywallRestoreSuccess: 'Purchases restored',
    paywallRestoreNone: 'No previous purchases found',
    paywallUnavailable: 'Store unavailable right now. Please try again later.',
    paywallContinue: 'Continue',
    paywallActiveTitle: "You're on Pro",
    paywallActiveBody: 'Thanks for supporting Subslip.',
    paywallManage: 'Manage subscription',
    paywallTerms: 'Terms of Use',
    paywallPrivacy: 'Privacy Policy',
    paywallLegalNote:
      'Payment will be charged to your Apple ID account. Subscription automatically renews unless cancelled at least 24 hours before the end of the current period. You can cancel anytime in App Store settings.',
    paywallLifetimeNote: 'One-time payment. No subscription, no auto-renewal.',
    paywallRecommended: 'Recommended',
    paywallLoading: 'Loading…',
    paywallDurationMonthly: 'Monthly',
    paywallDurationYearly: 'Yearly',
    paywallDurationLifetime: 'Lifetime',
    paywallFeatureBackup: 'Back up and restore your data',
    diagnosisUnlimitedProOnly: 'Unlimited subscription diagnosis checks with Pro',
    customLogoProOnly: 'Set a custom logo/photo for any subscription',
    backupData: 'Back up data',
    restoreData: 'Restore backup',
    resetData: 'Delete all data',
    resetConfirmTitle: 'Delete all data?',
    resetConfirmMessage: 'This removes all tracked subscriptions from this device. This cannot be undone.',
    restoreSuccess: 'Backup restored',
    restoreInvalid: 'This file is not a valid Subslip backup.',
    trialEndingNotificationTitle: '{name}: free trial ends {date}',
    trialEndingNotificationBody: 'After that it becomes paid ({price}).',
    billingTodayNotificationTitle: '{name} – payment today',
    billingTodayNotificationBody: '{price} is charged today.',
    trialEndsTodayNotificationTitle: '{name}: free trial ends today',
    trialEndsTodayNotificationBody: 'From tomorrow it becomes paid ({price}).',
    trialFollowUpNotificationTitle: 'Did you cancel {name}?',
    trialFollowUpNotificationBody: 'The free trial is over. Open Subslip to let us know.',
    trialFollowUpTitle: 'Free trial finished',
    trialFollowUpBody: 'The free trial for {name} has ended. Did you cancel it, or are you continuing?',
    trialFollowUpCancelled: 'I cancelled it',
    trialFollowUpContinue: 'I’m continuing',
    trialFollowUpLater: 'Ask me later',
    dueToday: 'Today',
    continuePlanTitle: 'Choose your plan',
    continuePlanBody: 'The free trial for {name} is over. Pick the plan you moved onto.',
    continuePlanSave: 'Update plan',
    share: 'Share',
    shareTitle: 'My subscriptions',
    shareSubtitle: 'Snapshot from Subslip',
    shareSubsLabel: 'Subscriptions',
    shareCheckupTitle: 'Check-in results',
    shareCta: 'Share my summary',
    shareDiagnosisPrompt: 'Share your results?',
    shareUnavailable: 'Sharing isn’t available on this device.',
    shareGeneratedBy: 'Made with Subslip',
    rateTitle: 'Enjoying Subslip?',
    rateBody: 'You’ve added 3 subscriptions. A quick App Store rating helps a lot.',
    rateNow: 'Rate Subslip',
    rateLater: 'Not now',
    widgetTitle: 'Home Screen widget',
    widgetBody: 'Touch and hold your Home Screen, tap +, then search for Subslip.',
    widgetDiagLabel: 'Widget data',
    widgetDiagMissing: 'Not available in this build',
    widgetDiagUnreachable: 'Shared storage unreachable',
    widgetDiagEmpty: 'Nothing written yet',
    widgetDiagOk: '{total} · {n} upcoming',
    diagnosisAlreadyDoneTitle: 'Already checked',
    diagnosisAlreadyDoneBody: 'You\'ve already checked all your subscriptions once. Upgrade to Pro to re-check them.',
    diagnosisViewHistory: 'View past results',
    diagnosisHistoryTitle: 'Past results',
    diagnosisCancelButton: 'Cancel this subscription',
    diagnosisCancelled: 'Cancelled',
    diagnosisCancelConfirmTitle: 'Cancel subscription?',
    diagnosisCancelConfirmBody: 'Mark "{name}" as cancelled. You can undo this from its details.',
    diagnosisCancelConfirm: 'Cancel it',
    diagnosisSavingsTitle: 'Savings from cancellations',
    diagnosisSavingsMonthly: 'Per month',
    diagnosisSavingsYearly: 'Per year',
    diagnosisSavingsBreakdown: 'Breakdown',
    diagnosisHistoryCount: '{n} checked',
    diagnosisHistoryLowLabel: 'below 50',
    momVsLastMonth: 'vs last month',
    freeTrial: 'Free trial',
    freeTrialDuration: 'Trial length',
    freeTrialDaysUnit: 'days',
    freeTrialBadge: 'Trial',
    freeTrialEndsLabel: 'Trial ends',
    prevYear: 'Previous year',
    nextYear: 'Next year',
    photoPermissionDenied: 'Photo access was not granted.',
    choosePhoto: 'Choose photo',
    analyticsLockedTitle: 'Unlock Analytics with Pro',
    analyticsLockedBody: 'Category breakdown, spending trends, and rankings with Subslip Pro.',
    filterAll: 'All',
    fxProOnly: 'Real-time exchange rates are a Pro feature.',
    viewTutorial: 'View tutorial',
    analyticsProOnly: 'Category breakdown, trends, and rankings with Pro',
    notificationsLabel: 'Notifications',
    notificationsOn: 'On',
    notificationsOff: 'Off',
    enableNotificationsBtn: 'Enable',
    openSettingsBtn: 'Open Settings',
    manageSubscription: 'Manage/cancel subscription',
    csvMonthlyEquivalent: 'Monthly equivalent',
    csvStarted: 'Started',
    csvNextBilling: 'Next billing',
    errorBoundaryTitle: 'Something went wrong',
    errorBoundaryBody: 'Subslip ran into an unexpected error. Your data is safe on this device.',
    errorBoundaryRetry: 'Try again',
    scrollToTop: 'Scroll to top',
    digestNotificationTitle: '{month}: {total} in subscriptions',
    digestNotificationBody: '{n} renew this month. Still using all of them?',
    primerTitle: 'Never get charged by surprise',
    primerBody: 'We’ll remind you {days} days before {name} renews, plus a short monthly summary. Nothing else.',
    primerEnable: 'Turn on reminders',
    primerLater: 'Not now',
    remindersOffTitle: 'Reminders are off',
    remindersOffBody: 'You won’t hear from Subslip before your next charge.',
    remindersOffCta: 'Turn on',
    quickStartTitle: 'Which ones do you pay for?',
    quickStartBody: 'Tap one to add it — it takes 10 seconds. You can add the rest later.',
    quickStartBrowse: 'Search all services',
    quickStartSkip: 'Skip for now',
    popularServicesTitle: 'Popular — tap to add',
    widgetTipTitle: 'See your next charge without opening the app',
    widgetTipDismiss: 'Got it',
    receiptButton: 'My receipt',
    receiptHeading: 'SUBSCRIPTION RECEIPT',
    receiptPerMonth: 'Per month',
    receiptPerYear: 'Per year',
    receiptLifetime: 'Paid so far',
    receiptWorkHours: 'That’s {hours} hours of work a year',
    receiptWageLabel: 'Your hourly pay (optional, stays on this phone)',
    receiptShare: 'Share my receipt',
    receiptFooter: 'What’s on yours? · Subslip',
    lifetimeLabel: 'Paid so far (approx.)',
    hikeCardTitle: 'Price went up',
    hikeLine: '{name}: {old} → {new} (+{pct}%)',
    hikeUpdate: 'Update',
    hikeIgnore: 'Ignore',
    rotationTitle: 'Rotate, don’t stack',
    rotationBody: 'Keep one streaming service at a time and switch every month — save about {amount} a year.',
    rotationHowTo: 'Cancel before it renews, then start the next one. Subslip reminds you.',
    alternativesTitle: 'Cheaper or free options',
    altFree: 'Free',
    altFreeTier: 'Free plan',
    altLibrary: 'Free with a library card',
    altFamily: 'Share a family plan',
    altCheaper: 'Cheaper plan',
    appearance: 'Appearance',
    themeSystem: 'Automatic',
    themeLight: 'Light',
    themeDark: 'Dark',
    testNotificationBtn: "Send a test notification",
    testNotificationTitle: "Subslip reminders are on",
    testNotificationBody: "This is how a reminder will look before a charge.",
    nextReminderLine: "Next reminder {date} · {n} scheduled",
    noRemindersScheduled: "No reminders scheduled yet",
    weekAheadTitle: "Renewing this week: {n}",
    weekAheadBody: "{total} goes out in the next 7 days. Still using all of them?",
    remainingTitle: "Still to be charged this month",
    remainingDetail: "{n} left · next {date}",
    remainingNone: "Nothing left to be charged this month",
    widgetOpenToUpdate: "Open Subslip to update",
    untilPaydayLine: "Until payday ({date}): {amount}",
    setPaydayCta: "Set your payday to see what goes out before it",
    trialsExpectedLine: "+{amount} expected after free trials end",
    trialsExpectedTitle: "Expected after the free trial ends",
    byMethodTitle: "This month by payment method",
    methodNone: "No payment method",
    methodCard: "Card",
    methodBank: "Bank account",
    methodWallet: "Wallet",
    methodOther: "Other",
    paymentMethodTitle: "Payment method",
    paymentMethodPlaceholder: "e.g. Visa 1234, PayPal",
    paymentMethodNeedsLabel: "Type a name for the payment method first.",
    paydayTitle: "Payday",
    paydayIntro: "See what will be charged before your next payday. Stored only on this device.",
    paydayNone: "Not set",
    paydayMonthly: "Monthly on a day",
    paydayLastDay: "Last day of the month",
    paydayLastBusinessDay: "Last business day",
    paydayTwice: "Twice a month",
    paydayBiweekly: "Every 2 weeks",
    paydayWeekly: "Weekly",
    paydayDayLabel: "Day of the month",
    paydayDaysLabel: "Days of the month",
    paydayShortMonthHint: "In shorter months it falls on the last day.",
    paydayWeekendLabel: "If it falls on a weekend",
    weekendNone: "Keep the date",
    weekendBefore: "Business day before",
    weekendAfter: "Business day after",
    paydayRecentLabel: "Pick a recent payday",
    paydayWeekdayLabel: "Day of the week",
    paydayNextLine: "Next payday: {date}",
    paydaySummaryMonthly: "Every month on day {day}",
    paydaySummaryTwice: "Days {a} and {b} of each month",
    paydaySummaryBiweekly: "Every 2 weeks (from {date})",
    paydaySummaryWeekly: "Every week: {weekday}",
    tomorrowSummaryLabel: "Evening-before summary",
    tomorrowSummaryHint: "The evening before a charge day, one notification lists everything due tomorrow.",
    tomorrowNotificationTitle: "Tomorrow: {total} will be charged",
    tomorrowNotificationBodyMore: "{names} and {n} more",
    hikeNotificationTitle: "{name} raised its price",
    hikeNotificationBody: "{old} → {new} (+{pct}%). Tap to update or review it.",
    priceListCheckedLine: "Catalog prices last checked {date}",
    viewBilled: "Billed",
    viewMine: "My share",
    myShareMonthlyLabel: "My share per month",
    shareSectionTitle: "Split cost",
    shareNotShared: "Not shared. Split it with family or friends to see your own share.",
    shareStart: "Split this subscription",
    shareEdit: "Edit split",
    shareSheetTitle: "Split",
    shareIntro: "Names stay on this device. The others don't need the app.",
    sharePeople: "Shared with",
    shareAddPersonPlaceholder: "Add a name",
    shareAdd: "Add",
    shareMethod: "How to split",
    splitEqual: "Equally",
    splitFixed: "Fixed amounts",
    splitPercent: "Percentages",
    shareRestIsYours: "Whatever is left is your part.",
    sharePayer: "Who pays the bill",
    sharePaysBill: "payer",
    shareYou: "You",
    sharePreview: "Each part of the bill",
    shareOver: "These add up to more than the bill.",
    shareSavingTip: "This plan has room for {n} more → about {amount} each",
    shareStop: "Stop sharing",
    shareCollectOneBody: "Collect {amount} from {names}.",
    shareCollectEachBody: "Collect {amount} each from {names}.",
    shareCollectTotalBody: "Collect {amount} in total from {names}.",
    shareOweBody: "Your part: {amount}, to {name}.",
    settlementTitle: "Settle up",
    settlementNothing: "Nothing to settle this month.",
    settlementNoShares: "Pick a subscription below and split it — who owes whom will show up here.",
    settlementAllSettled: "All settled this month",
    settlementMarkSettled: "Mark as settled",
    settlementSettled: "Settled",
    settlementOffsetNote: "Amounts owed both ways are offset (shown with −).",
    settlementShareText: "Send as text",
    settlementShareImage: "Send as image",
    settlementMessageHeader: "Split costs · {month}",
    settlementFooter: "Split with Subslip",
    settlementPeople: "People",
    settlementPeopleHint: "Tap a name to rename it.",
    settlementRename: "Rename",
    settlementRemovePersonTitle: "Remove {name}?",
    settlementRemovePersonBody: "They will be taken out of every split.",
    testNotificationSent: "Sent! It arrives in about 5 seconds",
    settlementPaysLine: "From {from} to {to}: {amount}",
    settlementItemShare: "For {name} · {payer} paid the bill",
    settlementNetLabel: "Net",
    settlementExplain: "Whoever paid a subscription gets the others' shares back. Shares owed the other way are subtracted, so each person makes one payment.",
    splitHintTitle: "Split a subscription",
    splitHintBody: "Share Netflix or Spotify with family or friends? See each person's part and who owes whom.",
    splitPickTitle: "Choose a subscription to split",
    shareWithLine: "Split with {names}",
    splitOffShort: "Not split",
    tourRemainingTitle: "How much is still to come?",
    tourRemainingBody: "The top of Home shows what will still be charged this month, and when. Set your payday to see what goes out before it.",
    tourSplitTitle: "Split with family and friends",
    tourSplitBody: "The others don't need the app. Names stay on your phone.",
    tourSplitStep1: "Tap “Split a subscription” on Home, or open any subscription",
    tourSplitStep2: "Tap Split, add names and choose how to divide",
    tourSplitStep3: "At the end of the month, send who owes whom as text or an image",
    tourHikeTitle: "Price rises, flagged",
    tourHikeBody: "When a service you track raises its price, Subslip tells you once, with the old and the new price.",
    tourSampleName: "Alex",
    tourSampleName2: "Sam",
    whatsNewBadge: "New",
    tutorialSkip: "Skip",
    tutorialNext: "Next",
    firstAddStep1: "STEP 1 OF 2",
    firstAddStep2: "Step 2 of 2: check and add",
    firstAddStep2Body: "Check the plan, the price and the date you started paying, then tap “Add” at the bottom. You can change it later.",
    firstAddSave: "Add",
    firstAddDoneTitle: "Your first subscription is in!",
    firstAddDoneBody: "You'll get a reminder before each charge. Add the others with “{add}”.",
    firstAddCta: "Add your first subscription",
    shareFamilyPlanTip: "{plan} ({cycle} {price}) covers up to {max} people — split {n} ways, that's {each} each.",
    shareSwitchPlan: "Switch to {plan}",
    shareOverPlanLimit: "{plan} covers up to {max} people.",
  },
  es: {
    overview: 'Resumen',
    add: 'Añadir',
    calendar: 'Calendario',
    analysis: 'Análisis',
    settings: 'Ajustes',
    monthly: 'Gasto mensual',
    yearly: 'Gasto anual',
    active: 'suscripciones activas',
    addSub: 'Añadir suscripción',
    search: 'Buscar un servicio…',
    manual: 'Introducir a mano',
    save: 'Guardar',
    name: 'Nombre',
    price: 'Precio',
    cycle: 'Ciclo de facturación',
    category: 'Categoría',
    next: 'Inicio del contrato',
    contractStart: 'Inicio del contrato',
    note: 'Nota',
    addListSortLabel: 'Vista',
    sortGroupAlpha: 'A–Z',
    sortGroupCategory: 'Por categoría',
    emptyHomeTitle: 'Sin suscripciones',
    emptyHomeBody: 'Añade tu primera suscripción para controlar el gasto.',
    emptyAddTitle: 'Elige un servicio',
    emptyAddBody: 'Busca un proveedor o introduce los datos a mano.',
    dailyCostLabel: 'Al día',
    monthlyCostLabel: 'Al mes',
    yearlyCostLabel: 'Al año',
    cancelPageUnavailable: 'No disponemos de un enlace de cancelación directo para {name}. Cancélalo directamente desde la app o el sitio web de {name}.',
    openCancelPage: 'Abrir cancelación',
    selectPlan: 'Elegir plan',
    customPrice: 'Precio personalizado',
    planEffectiveDate: 'Válido desde',
    editPlan: 'Cambiar plan',
    subscriptionDetail: 'Detalles de la suscripción',
    pickMonth: 'Mes',
    pickYear: 'Año',
    customPlan: 'Personalizado',
    currentPlanLabel: 'actual',
    privacy:
      'Subslip guarda todo en tu dispositivo. Sin cuenta ni nube: tus suscripciones se quedan contigo.',
    start: 'Empezar',
    pro: 'Pasar a Pro',
    limit: 'La versión gratuita permite hasta 5 suscripciones. Pro desbloquea el seguimiento ilimitado.',
    totalMonth: 'A pagar este mes',
    diagnosis: 'Revisión de suscripciones',
    language: 'Idioma',
    vat: 'IVA',
    reminders: 'Recordatorio',
    export: 'Exportar CSV',
    version: 'Versión',
    vatDe: '19 % IVA (DE)',
    vatFr: '20 % IVA (FR)',
    vatNone: 'Sin IVA',
    reminderOff: 'Desactivado',
    reminderDaysBefore: 'días antes',
    dataPrivacy: 'Datos y privacidad',
    proBlurb: 'Suscripciones ilimitadas, diagnósticos ilimitados, análisis, tipos de cambio en tiempo real, exportación CSV, copia de seguridad y logos personalizados.',
    categoryBreakdown: 'Por categoría',
    thisMonth: 'Este mes',
    lastMonth: 'Mes anterior',
    topSubscriptions: 'Suscripciones más caras',
    spendingTrend: 'Evolución del gasto',
    perDay: '/día',
    next30Days: 'Próximos 30 días',
    sortDate: 'Fecha',
    sortCost: 'Coste',
    sortAlpha: 'A–Z',
    delete: 'Eliminar',
    deleteTitle: '¿Eliminar suscripción?',
    deleteMessage: '«{name}» se quitará de tu lista.',
    cancel: 'Cancelar',
    back: 'Atrás',
    tagline: 'Tus suscripciones, bien organizadas.',
    privacyBadge: '100 % local · RGPD',
    onboarding1Title: 'Todo en un solo lugar',
    onboarding1Body:
      'Gasto mensual, próximos cobros y categorías — como abrir tu caja de suscripciones.',
    onboarding2Title: 'No te pierdas ningún cobro',
    onboarding2Body: 'Calendario y avisos antes de cada pago.',
    onboarding3Title: 'Tus datos se quedan aquí',
    onboarding3Body:
      'Subslip guarda todo en tu dispositivo. Sin cuenta ni nube: tus suscripciones se quedan contigo.',
    validationTitle: 'Revisa los datos',
    validationBody: 'El nombre y el precio son obligatorios.',
    cycleMonthly: 'Mensual',
    cycleQuarterly: 'Trimestral',
    cycleAnnual: 'Anual',
    catStreaming: 'Streaming',
    catMusic: 'Música',
    catProductivity: 'Productividad',
    catGaming: 'Juegos',
    catHealth: 'Salud',
    catNews: 'Noticias',
    catOther: 'Otros',
    proTrendHint: 'Sigue suscripciones ilimitadas y exporta tus datos con Pro.',
    rankPosition: 'Puesto',
    monthBreakdownTotal: 'total',
    monthBreakdownEmpty: 'No hay cobros este mes.',
    dayBreakdownEmpty: 'No hay cobro ese día.',
    daysUntilTemplate: 'en {n} días',
    billingPresetToday: 'Hoy',
    billingPresetIn7: 'En 7 días',
    billingPreset1st: 'Día 1 del mes',
    billingPreset15th: 'Día 15 del mes',
    billingTapToPick: 'Toca para elegir',
    billingDone: 'Listo',
    diagnosisIntro:
      'Una revisión rápida por suscripción: uso, duplicados, precio — qué conservar y qué cancelar.',
    diagnosisEmpty: 'Añade una suscripción y luego lanza la revisión.',
    diagnosisStart: 'Iniciar revisión',
    diagnosisProgress: 'Suscripción {progress}',
    diagnosisNext: 'Siguiente',
    diagnosisFinish: 'Ver resultados',
    diagnosisQUsage: '¿Con qué frecuencia la usas?',
    diagnosisUsageDaily: 'A diario',
    diagnosisUsageWeekly: 'Cada semana',
    diagnosisUsageRare: 'Casi nunca',
    diagnosisQDuplicate: '¿Tienes un servicio parecido?',
    diagnosisQWorth: '¿Vale la pena el precio?',
    diagnosisWorthYes: 'Sí, totalmente',
    diagnosisWorthMaybe: 'Regular',
    diagnosisWorthNo: 'No',
    diagnosisQForgot: '¿Casi se te olvidaba?',
    diagnosisQMiss: '¿La echarías de menos?',
    diagnosisMissYes: 'Sí',
    diagnosisMissMaybe: 'Tal vez',
    diagnosisMissNo: 'No',
    diagnosisYes: 'Sí',
    diagnosisNo: 'No',
    diagnosisSummaryTitle: 'Resultados de la revisión',
    diagnosisScore: 'Puntuación',
    diagnosisResultKeep: 'Conservar — encaja contigo',
    diagnosisResultReview: 'Revisar — hay margen',
    diagnosisResultCancel: 'Conviene cancelar',
    diagnosisOpen: 'Iniciar revisión',
    trendTapHint: 'Toca una barra para ver el detalle',
    prevMonth: 'Mes anterior',
    nextMonth: 'Mes siguiente',
    currency: 'Moneda',
    currencyChangeFailedTitle: 'Tipo de cambio no disponible',
    currencyChangeFailedBody: 'Comprueba tu conexión a internet e inténtalo de nuevo.',
    reminderNotificationTitle: '{name}: pago en {days} días',
    reminderNotificationBody: 'Se cobrará {price}. ¿Lo sigues usando?',
    reminderRefillTitle: 'Sigue recibiendo tus recordatorios',
    reminderRefillBody: 'Abre Subslip para programar tus próximos avisos de pago.',
    paywallTitle: 'Subslip Pro',
    paywallRestore: 'Restaurar compras',
    paywallRestoreSuccess: 'Compras restauradas',
    paywallRestoreNone: 'No se encontraron compras anteriores',
    paywallUnavailable: 'Tienda no disponible ahora mismo. Inténtalo más tarde.',
    paywallContinue: 'Continuar',
    paywallActiveTitle: 'Ya tienes Pro',
    paywallActiveBody: 'Gracias por apoyar a Subslip.',
    paywallManage: 'Gestionar suscripción',
    paywallTerms: 'Términos de uso',
    paywallPrivacy: 'Privacidad',
    paywallLegalNote:
      'El pago se cargará a tu cuenta de Apple ID. La suscripción se renueva automáticamente a menos que se cancele al menos 24 horas antes del final del período actual. Puedes cancelar en cualquier momento desde los ajustes de la App Store.',
    paywallLifetimeNote: 'Pago único. Sin suscripción, sin renovación automática.',
    paywallRecommended: 'Recomendado',
    paywallLoading: 'Cargando…',
    paywallDurationMonthly: 'Mensual',
    paywallDurationYearly: 'Anual',
    paywallDurationLifetime: 'De por vida',
    paywallFeatureBackup: 'Haz copia de seguridad y restaura tus datos',
    diagnosisUnlimitedProOnly: 'Diagnósticos de suscripción ilimitados con Pro',
    customLogoProOnly: 'Configura un logo/foto personalizado para cualquier suscripción',
    backupData: 'Copia de seguridad',
    restoreData: 'Restaurar copia de seguridad',
    resetData: 'Eliminar todos los datos',
    resetConfirmTitle: '¿Eliminar todos los datos?',
    resetConfirmMessage: 'Esto elimina todas las suscripciones registradas en este dispositivo. No se puede deshacer.',
    restoreSuccess: 'Copia de seguridad restaurada',
    restoreInvalid: 'Este archivo no es una copia de seguridad válida de Subslip.',
    trialEndingNotificationTitle: '{name}: la prueba gratuita termina el {date}',
    trialEndingNotificationBody: 'Después pasará a ser de pago ({price}).',
    billingTodayNotificationTitle: '{name}: pago hoy',
    billingTodayNotificationBody: 'Hoy se cobra {price}.',
    trialEndsTodayNotificationTitle: '{name}: la prueba gratuita termina hoy',
    trialEndsTodayNotificationBody: 'Desde mañana pasa a ser de pago ({price}).',
    trialFollowUpNotificationTitle: '¿Cancelaste {name}?',
    trialFollowUpNotificationBody: 'La prueba gratuita ha terminado. Abre Subslip para decírnoslo.',
    trialFollowUpTitle: 'Prueba gratuita finalizada',
    trialFollowUpBody: 'La prueba gratuita de {name} ha terminado. ¿La cancelaste o vas a continuar?',
    trialFollowUpCancelled: 'La cancelé',
    trialFollowUpContinue: 'Voy a continuar',
    trialFollowUpLater: 'Preguntar más tarde',
    dueToday: 'Hoy',
    continuePlanTitle: 'Elige tu plan',
    continuePlanBody: 'La prueba gratuita de {name} ha terminado. Elige el plan que pagas ahora.',
    continuePlanSave: 'Actualizar plan',
    share: 'Compartir',
    shareTitle: 'Mis suscripciones',
    shareSubtitle: 'Resumen de Subslip',
    shareSubsLabel: 'Suscripciones',
    shareCheckupTitle: 'Resultados del chequeo',
    shareCta: 'Compartir mi resumen',
    shareDiagnosisPrompt: '¿Compartir tus resultados?',
    shareUnavailable: 'Compartir no está disponible en este dispositivo.',
    shareGeneratedBy: 'Hecho con Subslip',
    rateTitle: '¿Te gusta Subslip?',
    rateBody: 'Ya has añadido 3 suscripciones. Una valoración en la App Store nos ayuda mucho.',
    rateNow: 'Valorar Subslip',
    rateLater: 'Ahora no',
    widgetTitle: 'Widget en la pantalla de inicio',
    widgetBody: 'Mantén pulsada la pantalla de inicio, toca + y busca Subslip.',
    widgetDiagLabel: 'Datos del widget',
    widgetDiagMissing: 'No disponible en esta versión',
    widgetDiagUnreachable: 'Almacenamiento compartido inaccesible',
    widgetDiagEmpty: 'Aún no se ha escrito nada',
    widgetDiagOk: '{total} · {n} próximos',
    diagnosisAlreadyDoneTitle: 'Ya revisado',
    diagnosisAlreadyDoneBody: 'Ya revisaste todas tus suscripciones una vez. Pásate a Pro para volver a revisarlas.',
    diagnosisViewHistory: 'Ver resultados anteriores',
    diagnosisHistoryTitle: 'Resultados anteriores',
    diagnosisCancelButton: 'Cancelar esta suscripción',
    diagnosisCancelled: 'Cancelada',
    diagnosisCancelConfirmTitle: '¿Cancelar suscripción?',
    diagnosisCancelConfirmBody: 'Marca "{name}" como cancelada. Puedes deshacerlo desde sus detalles.',
    diagnosisCancelConfirm: 'Cancelar',
    diagnosisSavingsTitle: 'Ahorro por cancelaciones',
    diagnosisSavingsMonthly: 'Al mes',
    diagnosisSavingsYearly: 'Al año',
    diagnosisSavingsBreakdown: 'Desglose',
    diagnosisHistoryCount: '{n} revisada(s)',
    diagnosisHistoryLowLabel: 'bajo 50',
    momVsLastMonth: 'vs mes pasado',
    freeTrial: 'Prueba gratuita',
    freeTrialDuration: 'Duración de la prueba',
    freeTrialDaysUnit: 'días',
    freeTrialBadge: 'Prueba',
    freeTrialEndsLabel: 'La prueba termina',
    prevYear: 'Año anterior',
    nextYear: 'Año siguiente',
    photoPermissionDenied: 'No se concedió acceso a las fotos.',
    choosePhoto: 'Elegir foto',
    analyticsLockedTitle: 'Desbloquea el análisis con Pro',
    analyticsLockedBody: 'Desglose por categorías, evolución del gasto y ranking con Subslip Pro.',
    filterAll: 'Todas',
    fxProOnly: 'Los tipos de cambio en tiempo real son parte de Pro.',
    viewTutorial: 'Ver introducción',
    analyticsProOnly: 'Categorías, tendencias y ranking con Pro',
    notificationsLabel: 'Notificaciones',
    notificationsOn: 'Activadas',
    notificationsOff: 'Desactivadas',
    enableNotificationsBtn: 'Activar',
    openSettingsBtn: 'Abrir ajustes',
    manageSubscription: 'Gestionar/cancelar suscripción',
    csvMonthlyEquivalent: 'Equivalente mensual',
    csvStarted: 'Inicio',
    csvNextBilling: 'Próximo cobro',
    errorBoundaryTitle: 'Algo salió mal',
    errorBoundaryBody: 'Subslip encontró un error inesperado. Tus datos están a salvo en este dispositivo.',
    errorBoundaryRetry: 'Intentar de nuevo',
    scrollToTop: 'Desplazarse arriba',
    digestNotificationTitle: '{month}: {total} en suscripciones',
    digestNotificationBody: '{n} se renuevan este mes. ¿Sigues usándolas todas?',
    primerTitle: 'Que ningún cobro te pille por sorpresa',
    primerBody: 'Te avisaremos {days} días antes de que {name} se renueve, más un breve resumen mensual. Nada más.',
    primerEnable: 'Activar recordatorios',
    primerLater: 'Ahora no',
    remindersOffTitle: 'Recordatorios desactivados',
    remindersOffBody: 'Subslip no podrá avisarte antes de tu próximo cobro.',
    remindersOffCta: 'Activar',
    quickStartTitle: '¿Cuáles pagas?',
    quickStartBody: 'Toca un servicio para añadirlo: tardas 10 segundos. El resto, cuando quieras.',
    quickStartBrowse: 'Buscar todos los servicios',
    quickStartSkip: 'Ahora no',
    popularServicesTitle: 'Populares: toca para añadir',
    widgetTipTitle: 'Tu próximo cobro sin abrir la app',
    widgetTipDismiss: 'Entendido',
    receiptButton: 'Mi ticket',
    receiptHeading: 'TICKET DE SUSCRIPCIONES',
    receiptPerMonth: 'Al mes',
    receiptPerYear: 'Al año',
    receiptLifetime: 'Pagado hasta ahora',
    receiptWorkHours: 'Son {hours} horas de trabajo al año',
    receiptWageLabel: 'Tu sueldo por hora (opcional, se queda en este móvil)',
    receiptShare: 'Compartir mi ticket',
    receiptFooter: '¿Y el tuyo? · Subslip',
    lifetimeLabel: 'Pagado hasta ahora (aprox.)',
    hikeCardTitle: 'Ha subido de precio',
    hikeLine: '{name}: {old} → {new} (+{pct} %)',
    hikeUpdate: 'Actualizar',
    hikeIgnore: 'Ignorar',
    rotationTitle: 'Rota, no acumules',
    rotationBody: 'Ten solo un servicio de streaming a la vez y cambia cada mes: ahorrarás unos {amount} al año.',
    rotationHowTo: 'Cancela antes de que se renueve y empieza el siguiente. Subslip te lo recuerda.',
    alternativesTitle: 'Opciones más baratas o gratis',
    altFree: 'Gratis',
    altFreeTier: 'Plan gratuito',
    altLibrary: 'Gratis con el carné de biblioteca',
    altFamily: 'Comparte un plan familiar',
    altCheaper: 'Plan más barato',
    appearance: 'Apariencia',
    themeSystem: 'Automático',
    themeLight: 'Claro',
    themeDark: 'Oscuro',
    testNotificationBtn: "Enviar una notificación de prueba",
    testNotificationTitle: "Los recordatorios de Subslip están activados",
    testNotificationBody: "Así se verá un recordatorio antes de un cobro.",
    nextReminderLine: "Próximo recordatorio {date} · {n} programados",
    noRemindersScheduled: "Aún no hay recordatorios programados",
    weekAheadTitle: "Se renuevan esta semana: {n}",
    weekAheadBody: "{total} en los próximos 7 días. ¿Sigues usándolas todas?",
    remainingTitle: "Queda por cobrar este mes",
    remainingDetail: "Quedan {n} · el próximo el {date}",
    remainingNone: "No queda nada por cobrar este mes",
    widgetOpenToUpdate: "Abre Subslip para actualizar",
    untilPaydayLine: "Hasta el día de cobro ({date}): {amount}",
    setPaydayCta: "Indica tu día de cobro para ver lo que sale antes",
    trialsExpectedLine: "+{amount} previstos al terminar las pruebas gratis",
    trialsExpectedTitle: "Previsto al terminar la prueba gratis",
    byMethodTitle: "Este mes por método de pago",
    methodNone: "Sin método de pago",
    methodCard: "Tarjeta",
    methodBank: "Cuenta bancaria",
    methodWallet: "Monedero",
    methodOther: "Otro",
    paymentMethodTitle: "Método de pago",
    paymentMethodPlaceholder: "p. ej. Visa 1234, PayPal",
    paymentMethodNeedsLabel: "Primero escribe un nombre para el método de pago.",
    paydayTitle: "Día de cobro",
    paydayIntro: "Mira lo que se cobrará antes de tu próximo sueldo. Solo se guarda en este dispositivo.",
    paydayNone: "Sin definir",
    paydayMonthly: "Un día fijo al mes",
    paydayLastDay: "Último día del mes",
    paydayLastBusinessDay: "Último día hábil",
    paydayTwice: "Dos veces al mes",
    paydayBiweekly: "Cada 2 semanas",
    paydayWeekly: "Cada semana",
    paydayDayLabel: "Día del mes",
    paydayDaysLabel: "Días del mes",
    paydayShortMonthHint: "En los meses más cortos es el último día.",
    paydayWeekendLabel: "Si cae en fin de semana",
    weekendNone: "Mantener la fecha",
    weekendBefore: "Día hábil anterior",
    weekendAfter: "Día hábil siguiente",
    paydayRecentLabel: "Elige un cobro reciente",
    paydayWeekdayLabel: "Día de la semana",
    paydayNextLine: "Próximo cobro: {date}",
    paydaySummaryMonthly: "Cada mes el día {day}",
    paydaySummaryTwice: "Los días {a} y {b} de cada mes",
    paydaySummaryBiweekly: "Cada 2 semanas (desde el {date})",
    paydaySummaryWeekly: "Cada semana: {weekday}",
    tomorrowSummaryLabel: "Resumen la noche anterior",
    tomorrowSummaryHint: "La noche antes de un cobro, una sola notificación con todo lo que se cobra mañana.",
    tomorrowNotificationTitle: "Mañana se cobrarán {total}",
    tomorrowNotificationBodyMore: "{names} y {n} más",
    hikeNotificationTitle: "{name} ha subido su precio",
    hikeNotificationBody: "{old} → {new} (+{pct} %). Toca para actualizar o revisar.",
    priceListCheckedLine: "Precios del catálogo revisados el {date}",
    viewBilled: "Cobrado",
    viewMine: "Mi parte",
    myShareMonthlyLabel: "Mi parte al mes",
    shareSectionTitle: "Gastos compartidos",
    shareNotShared: "No compartida. Compártela con familia o amigos para ver tu parte.",
    shareStart: "Compartir esta suscripción",
    shareEdit: "Editar reparto",
    shareSheetTitle: "Compartir",
    shareIntro: "Los nombres se quedan en este dispositivo. Los demás no necesitan la app.",
    sharePeople: "Compartida con",
    shareAddPersonPlaceholder: "Añadir un nombre",
    shareAdd: "Añadir",
    shareMethod: "Cómo repartir",
    splitEqual: "A partes iguales",
    splitFixed: "Importes fijos",
    splitPercent: "Porcentajes",
    shareRestIsYours: "Lo que sobra es tu parte.",
    sharePayer: "Quién paga la factura",
    sharePaysBill: "paga",
    shareYou: "Tú",
    sharePreview: "Parte de cada uno",
    shareOver: "Suma más que la factura.",
    shareSavingTip: "Este plan tiene sitio para {n} más → unos {amount} cada uno",
    shareStop: "Dejar de compartir",
    shareCollectOneBody: "Cobra {amount} a {names}.",
    shareCollectEachBody: "Cobra {amount} a cada uno: {names}.",
    shareCollectTotalBody: "Cobra {amount} en total a {names}.",
    shareOweBody: "Tu parte: {amount}, para {name}.",
    settlementTitle: "Ajustar cuentas",
    settlementNothing: "Nada que ajustar este mes.",
    settlementNoShares: "Elige abajo una suscripción y compártela: aquí verás quién le debe a quién.",
    settlementAllSettled: "Todo ajustado este mes",
    settlementMarkSettled: "Marcar como pagado",
    settlementSettled: "Pagado",
    settlementOffsetNote: "Lo que se debe en ambos sentidos se compensa (se muestra con −).",
    settlementShareText: "Enviar como texto",
    settlementShareImage: "Enviar como imagen",
    settlementMessageHeader: "Gastos compartidos · {month}",
    settlementFooter: "Repartido con Subslip",
    settlementPeople: "Personas",
    settlementPeopleHint: "Toca un nombre para cambiarlo.",
    settlementRename: "Cambiar nombre",
    settlementRemovePersonTitle: "¿Quitar a {name}?",
    settlementRemovePersonBody: "Se quitará de todos los repartos.",
    testNotificationSent: "¡Enviada! Llega en unos 5 segundos",
    settlementPaysLine: "De {from} a {to}: {amount}",
    settlementItemShare: "Parte de {name} · pagó {payer}",
    settlementNetLabel: "Neto",
    settlementExplain: "Quien pagó una suscripción recupera la parte de los demás. Lo que se debe en sentido contrario se resta, así cada persona hace un solo pago.",
    splitHintTitle: "Compartir una suscripción",
    splitHintBody: "¿Compartes Netflix o Spotify con familia o amigos? Mira cuánto paga cada uno y quién le debe a quién.",
    splitPickTitle: "Elige una suscripción para compartir",
    shareWithLine: "Compartida con {names}",
    splitOffShort: "Sin compartir",
    tourRemainingTitle: "¿Cuánto falta por pagar?",
    tourRemainingBody: "Arriba en Inicio verás lo que aún se cobrará este mes y cuándo. Indica tu día de cobro para ver lo que sale antes.",
    tourSplitTitle: "Comparte con familia y amigos",
    tourSplitBody: "Los demás no necesitan la app. Los nombres se quedan en tu teléfono.",
    tourSplitStep1: "Toca «Compartir una suscripción» en Inicio o abre una suscripción",
    tourSplitStep2: "Toca Compartir, añade nombres y elige cómo dividir",
    tourSplitStep3: "A fin de mes, envía quién debe a quién como texto o imagen",
    tourHikeTitle: "Subidas de precio, avisadas",
    tourHikeBody: "Cuando un servicio que sigues sube de precio, Subslip te avisa una vez, con el precio anterior y el nuevo.",
    tourSampleName: "Alex",
    tourSampleName2: "Sam",
    whatsNewBadge: "Nuevo",
    tutorialSkip: "Omitir",
    tutorialNext: "Siguiente",
    firstAddStep1: "PASO 1 DE 2",
    firstAddStep2: "Paso 2 de 2: revisa y añade",
    firstAddStep2Body: "Revisa el plan, el precio y la fecha en que empezaste a pagar, y toca «Añadir» abajo. Puedes cambiarlo después.",
    firstAddSave: "Añadir",
    firstAddDoneTitle: "¡Tu primera suscripción está lista!",
    firstAddDoneBody: "Recibirás un aviso antes de cada cobro. Añade las demás con «{add}».",
    firstAddCta: "Añadir mi primera suscripción",
    shareFamilyPlanTip: "{plan} ({cycle} {price}) cubre hasta {max} personas: entre {n}, son {each} cada uno.",
    shareSwitchPlan: "Cambiar a {plan}",
    shareOverPlanLimit: "{plan} admite hasta {max} personas.",
  },
  it,
  pt,
  nl,
  sv,
  da,
  nb,
  fi,
  pl,
  cs,
  tr,
  ru,
  uk,
  ja,
  ko,
  'zh-Hans': zhHans,
  'zh-Hant': zhHant,
};

const LOCALES: Record<Language, string> = {
  en: 'en-GB',
  de: 'de-DE',
  fr: 'fr-FR',
  es: 'es-ES',
  it: 'it-IT',
  pt: 'pt-BR',
  nl: 'nl-NL',
  sv: 'sv-SE',
  da: 'da-DK',
  nb: 'nb-NO',
  fi: 'fi-FI',
  pl: 'pl-PL',
  cs: 'cs-CZ',
  tr: 'tr-TR',
  ru: 'ru-RU',
  uk: 'uk-UA',
  ja: 'ja-JP',
  ko: 'ko-KR',
  'zh-Hans': 'zh-CN',
  'zh-Hant': 'zh-TW',
};

export function localeForLanguage(lang: Language): string {
  return LOCALES[lang] ?? 'en-GB';
}

/** Each language in its own name, for the picker in Settings. */
export const LANGUAGE_NAMES: Record<Language, string> = {
  en: 'English',
  de: 'Deutsch',
  fr: 'Français',
  es: 'Español',
  it: 'Italiano',
  pt: 'Português',
  nl: 'Nederlands',
  sv: 'Svenska',
  da: 'Dansk',
  nb: 'Norsk',
  fi: 'Suomi',
  pl: 'Polski',
  cs: 'Čeština',
  tr: 'Türkçe',
  ru: 'Русский',
  uk: 'Українська',
  ja: '日本語',
  ko: '한국어',
  'zh-Hans': '简体中文',
  'zh-Hant': '繁體中文',
};
