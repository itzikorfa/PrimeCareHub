import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
  Platform,
} from 'react-native';
import { Link, Redirect } from 'expo-router';
import { useAuth } from '../store/auth.store';

const { width: SCREEN_W } = Dimensions.get('window');
const IS_WEB = Platform.OS === 'web';
const CONTENT_MAX = 900;

// ─── Palette ──────────────────────────────────────────────────────────────────
const C = {
  bg: '#080d1a',
  bgCard: '#0f1829',
  bgCardBorder: '#1a2740',
  blue: '#3b7cff',
  blueDim: '#1e3a6e',
  blueGlow: '#1d4ed8',
  teal: '#00d4aa',
  white: '#f0f4ff',
  muted: '#6b7fa8',
  mutedLight: '#8fa0c4',
  pill1: '#ff6b6b',
  pill2: '#4e9fff',
  pill3: '#c084fc',
  pill4: '#fbbf24',
  pill5: '#34d399',
};

// ─── Pill Visuals ─────────────────────────────────────────────────────────────
function Pill({ color, w, h, radius }: { color: string; w: number; h: number; radius: number }) {
  return (
    <View
      style={{
        width: w,
        height: h,
        borderRadius: radius,
        backgroundColor: color,
        shadowColor: color,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.6,
        shadowRadius: 12,
        elevation: 8,
      }}
    />
  );
}

function HeroPills() {
  return (
    <View style={s.heroPills}>
      <View style={s.pillRow}>
        <Pill color={C.pill1} w={40} h={40} radius={20} />
        <Pill color={C.pill2} w={72} h={32} radius={16} />
        <Pill color={C.pill3} w={40} h={40} radius={20} />
      </View>
      <View style={[s.pillRow, { marginTop: 12 }]}>
        <Pill color={C.pill4} w={56} h={28} radius={14} />
        <Pill color={C.pill5} w={72} h={32} radius={16} />
        <Pill color={C.pill1} w={40} h={40} radius={20} />
        <Pill color={C.pill2} w={40} h={40} radius={20} />
      </View>
    </View>
  );
}

// ─── Features ─────────────────────────────────────────────────────────────────
const FEATURES = [
  { icon: '💊', color: C.pill1, title: 'Visual Pill Tracker', desc: 'See colour, shape, and dose count at a glance — we draw each medication for you.' },
  { icon: '⏱', color: C.teal, title: 'Flexible Scheduling', desc: 'Specific times, repeating intervals, or day-of-week patterns per medication.' },
  { icon: '🔔', color: C.pill4, title: 'Smart Reminders', desc: 'Upcoming list with food constraints: before meals, after food, before sleep.' },
  { icon: '🌍', color: C.pill2, title: 'iOS · Android · Web', desc: 'One codebase, every device. Your data syncs across all platforms.' },
  { icon: '🏥', color: C.pill3, title: 'Community Catalog', desc: 'Browse medications others shared. Import and personalise with one tap.' },
  { icon: '🔒', color: C.mutedLight, title: 'Private by Default', desc: 'Medications stay private until you explicitly share them.' },
];

const STEPS = [
  { n: '01', title: 'Add your medications', desc: 'Enter name, type, colour, shape, and dose — we render the visual automatically.' },
  { n: '02', title: 'Define a schedule', desc: 'Pick exact times, set an hourly interval, or choose days of the week.' },
  { n: '03', title: 'Never miss a dose', desc: 'Open Reminders to see everything due in the next 48 hours, with pill icons.' },
];

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function LandingPage() {
  const { accessToken, isLoading } = useAuth();
  if (!isLoading && accessToken) return <Redirect href="/(app)/medications" />;

  return (
    <ScrollView style={s.root} contentContainerStyle={s.rootContent}>
      <View style={s.center}>

        {/* ── Nav ───────────────────────────────────────────────────────── */}
        <View style={s.nav}>
          <View style={s.navLogo}>
            <View style={s.navDot} />
            <Text style={s.navLogoText}>PrimeCareHub</Text>
          </View>
          <View style={s.navActions}>
            <Link href="/(auth)/login" asChild>
              <TouchableOpacity style={s.navLogin}>
                <Text style={s.navLoginText}>Log In</Text>
              </TouchableOpacity>
            </Link>
            <Link href="/(auth)/signup" asChild>
              <TouchableOpacity style={s.navSignup}>
                <Text style={s.navSignupText}>Sign Up</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>

        {/* ── Hero ──────────────────────────────────────────────────────── */}
        <View style={s.hero}>
          {/* Glow blob */}
          <View style={s.glow} />

          <View style={s.badge}>
            <View style={s.badgeDot} />
            <Text style={s.badgeText}>Free forever · No account required to browse</Text>
          </View>

          <Text style={s.heroTitle}>
            Never miss{'\n'}a dose again.
          </Text>

          <Text style={s.heroSub}>
            Beautiful medication scheduling with visual pill previews — across iPhone, Android, and web from a single app.
          </Text>

          <HeroPills />

          <View style={s.heroCtas}>
            <Link href="/(auth)/signup" asChild>
              <TouchableOpacity style={s.ctaPrimary}>
                <Text style={s.ctaPrimaryText}>Get started free  →</Text>
              </TouchableOpacity>
            </Link>
            <Link href="/(auth)/login" asChild>
              <TouchableOpacity style={s.ctaSecondary}>
                <Text style={s.ctaSecondaryText}>I have an account</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>

        {/* ── Stats ─────────────────────────────────────────────────────── */}
        <View style={s.stats}>
          {[
            { val: '100%', label: 'Free to use' },
            { val: '3', label: 'Platforms' },
            { val: '∞', label: 'Medications' },
            { val: '0', label: 'Ads ever' },
          ].map(({ val, label }, i) => (
            <View key={label} style={[s.statItem, i > 0 && s.statBorder]}>
              <Text style={s.statVal}>{val}</Text>
              <Text style={s.statLabel}>{label}</Text>
            </View>
          ))}
        </View>

        {/* ── Features ──────────────────────────────────────────────────── */}
        <View style={s.section}>
          <Text style={s.sectionEyebrow}>FEATURES</Text>
          <Text style={s.sectionTitle}>Everything you need</Text>
          <Text style={s.sectionSub}>Built for patients managing multiple medications daily.</Text>

          <View style={s.featureGrid}>
            {FEATURES.map(({ icon, color, title, desc }) => (
              <View key={title} style={[s.featureCard, IS_WEB && s.featureCardWeb]}>
                <View style={[s.featureIconWrap, { borderColor: color + '40', backgroundColor: color + '18' }]}>
                  <Text style={s.featureIcon}>{icon}</Text>
                </View>
                <Text style={[s.featureTitle, { color: C.white }]}>{title}</Text>
                <Text style={s.featureDesc}>{desc}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── How it works ──────────────────────────────────────────────── */}
        <View style={s.stepsSection}>
          <Text style={s.sectionEyebrow}>HOW IT WORKS</Text>
          <Text style={s.sectionTitle}>Three steps to clarity</Text>

          <View style={s.steps}>
            {STEPS.map(({ n, title, desc }, i) => (
              <View key={n} style={s.step}>
                <View style={s.stepLeft}>
                  <Text style={s.stepNum}>{n}</Text>
                  {i < STEPS.length - 1 && <View style={s.stepLine} />}
                </View>
                <View style={s.stepContent}>
                  <Text style={s.stepTitle}>{title}</Text>
                  <Text style={s.stepDesc}>{desc}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* ── CTA Banner ────────────────────────────────────────────────── */}
        <View style={s.ctaBanner}>
          <View style={s.ctaBannerGlow} />
          <Text style={s.ctaBannerTitle}>Start tracking today.</Text>
          <Text style={s.ctaBannerSub}>Free forever. No ads. Your data stays yours.</Text>
          <Link href="/(auth)/signup" asChild>
            <TouchableOpacity style={s.ctaBannerBtn}>
              <Text style={s.ctaBannerBtnText}>Create free account  →</Text>
            </TouchableOpacity>
          </Link>
        </View>

        {/* ── Footer ────────────────────────────────────────────────────── */}
        <View style={s.footer}>
          <View style={s.footerLogo}>
            <View style={s.navDot} />
            <Text style={[s.navLogoText, { fontSize: 13 }]}>PrimeCareHub</Text>
          </View>
          <Text style={s.footerMuted}>Your medications, your privacy.</Text>
        </View>

      </View>
    </ScrollView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  rootContent: { alignItems: 'center', paddingBottom: 0 },
  center: { width: '100%', maxWidth: CONTENT_MAX, alignSelf: 'center' },

  // Nav
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 56,
    paddingBottom: 16,
  },
  navLogo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  navDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.blue },
  navLogoText: { fontSize: 17, fontWeight: '700', color: C.white, letterSpacing: -0.3 },
  navActions: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  navLogin: { paddingHorizontal: 16, paddingVertical: 8 },
  navLoginText: { fontSize: 14, color: C.mutedLight, fontWeight: '500' },
  navSignup: {
    backgroundColor: C.blue,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 22,
  },
  navSignupText: { fontSize: 14, color: '#fff', fontWeight: '600' },

  // Hero
  hero: {
    paddingHorizontal: 28,
    paddingTop: 40,
    paddingBottom: 60,
    alignItems: 'center',
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    top: -80,
    width: 520,
    height: 520,
    borderRadius: 260,
    backgroundColor: C.blueGlow,
    opacity: 0.12,
    alignSelf: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.blueDim + '55',
    borderWidth: 1,
    borderColor: C.blue + '44',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    marginBottom: 28,
  },
  badgeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.teal },
  badgeText: { fontSize: 12, color: C.mutedLight, fontWeight: '500' },
  heroTitle: {
    fontSize: IS_WEB ? 64 : 44,
    fontWeight: '800',
    color: C.white,
    textAlign: 'center',
    letterSpacing: -1.5,
    lineHeight: IS_WEB ? 72 : 50,
    marginBottom: 20,
  },
  heroSub: {
    fontSize: IS_WEB ? 18 : 15,
    color: C.muted,
    textAlign: 'center',
    lineHeight: IS_WEB ? 28 : 22,
    maxWidth: 520,
    marginBottom: 8,
  },
  heroPills: { marginVertical: 28, alignItems: 'center', gap: 0 },
  pillRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  heroCtas: { flexDirection: IS_WEB ? 'row' : 'column', gap: 12, width: '100%', maxWidth: 420 },
  ctaPrimary: {
    flex: IS_WEB ? 1 : undefined,
    backgroundColor: C.blue,
    paddingVertical: 17,
    paddingHorizontal: 28,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: C.blue,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
  },
  ctaPrimaryText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  ctaSecondary: {
    flex: IS_WEB ? 1 : undefined,
    borderWidth: 1,
    borderColor: C.bgCardBorder,
    paddingVertical: 17,
    borderRadius: 16,
    alignItems: 'center',
  },
  ctaSecondaryText: { color: C.mutedLight, fontSize: 15, fontWeight: '500' },

  // Stats
  stats: {
    flexDirection: 'row',
    backgroundColor: C.bgCard,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: C.bgCardBorder,
    paddingVertical: 20,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statBorder: { borderLeftWidth: 1, borderColor: C.bgCardBorder },
  statVal: { fontSize: IS_WEB ? 28 : 22, fontWeight: '800', color: C.white, letterSpacing: -0.5 },
  statLabel: { fontSize: 11, color: C.muted, marginTop: 2, fontWeight: '500' },

  // Sections
  section: { paddingHorizontal: 24, paddingTop: 72, paddingBottom: 24 },
  sectionEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    color: C.blue,
    letterSpacing: 2.5,
    marginBottom: 12,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: IS_WEB ? 40 : 30,
    fontWeight: '800',
    color: C.white,
    textAlign: 'center',
    letterSpacing: -0.8,
    marginBottom: 10,
    lineHeight: IS_WEB ? 48 : 36,
  },
  sectionSub: {
    fontSize: 15,
    color: C.muted,
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 22,
  },
  featureGrid: {
    flexDirection: IS_WEB ? 'row' : 'column',
    flexWrap: IS_WEB ? 'wrap' : undefined,
    gap: 16,
  },
  featureCard: {
    backgroundColor: C.bgCard,
    borderWidth: 1,
    borderColor: C.bgCardBorder,
    borderRadius: 20,
    padding: 24,
    width: '100%',
  },
  featureCardWeb: { width: '31%' },
  featureIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  featureIcon: { fontSize: 22 },
  featureTitle: { fontSize: 15, fontWeight: '700', marginBottom: 6 },
  featureDesc: { fontSize: 13, color: C.muted, lineHeight: 20 },

  // Steps
  stepsSection: {
    paddingHorizontal: 24,
    paddingTop: 72,
    paddingBottom: 24,
    backgroundColor: C.bgCard,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: C.bgCardBorder,
    marginTop: 24,
  },
  steps: { marginTop: 40, paddingHorizontal: IS_WEB ? 60 : 0 },
  step: { flexDirection: 'row', gap: 20, marginBottom: 0 },
  stepLeft: { alignItems: 'center', width: 52 },
  stepNum: {
    fontSize: IS_WEB ? 28 : 22,
    fontWeight: '800',
    color: C.blue,
    letterSpacing: -0.5,
    width: 52,
    textAlign: 'center',
  },
  stepLine: {
    width: 1,
    flex: 1,
    minHeight: 32,
    backgroundColor: C.bgCardBorder,
    marginVertical: 8,
  },
  stepContent: { flex: 1, paddingBottom: 36 },
  stepTitle: { fontSize: 17, fontWeight: '700', color: C.white, marginBottom: 6, letterSpacing: -0.3 },
  stepDesc: { fontSize: 14, color: C.muted, lineHeight: 21 },

  // CTA Banner
  ctaBanner: {
    margin: 24,
    marginTop: 56,
    backgroundColor: C.bgCard,
    borderWidth: 1,
    borderColor: C.bgCardBorder,
    borderRadius: 28,
    paddingHorizontal: IS_WEB ? 64 : 32,
    paddingVertical: 56,
    alignItems: 'center',
    overflow: 'hidden',
  },
  ctaBannerGlow: {
    position: 'absolute',
    top: -120,
    width: 400,
    height: 400,
    borderRadius: 200,
    backgroundColor: C.blue,
    opacity: 0.08,
    alignSelf: 'center',
  },
  ctaBannerTitle: {
    fontSize: IS_WEB ? 48 : 34,
    fontWeight: '800',
    color: C.white,
    textAlign: 'center',
    letterSpacing: -1,
    marginBottom: 12,
  },
  ctaBannerSub: {
    fontSize: 15,
    color: C.muted,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
  },
  ctaBannerBtn: {
    backgroundColor: C.blue,
    paddingHorizontal: 36,
    paddingVertical: 18,
    borderRadius: 18,
    shadowColor: C.blue,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
  },
  ctaBannerBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },

  // Footer
  footer: {
    borderTopWidth: 1,
    borderColor: C.bgCardBorder,
    paddingVertical: 36,
    alignItems: 'center',
    gap: 8,
  },
  footerLogo: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  footerMuted: { fontSize: 12, color: C.muted },
});
