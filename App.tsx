import 'react-native-gesture-handler';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  ImageBackground,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  useWindowDimensions,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useFonts } from 'expo-font';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Animated, {
  FadeInDown,
  FadeInUp,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

type Product = {
  id: string;
  name: string;
  tag: string;
  specs: string[];
  moq: string;
  lead: string;
  price: string;
  icon: keyof typeof Ionicons.glyphMap;
};

type Design = {
  id: string;
  name: string;
  product: string;
  material: string;
  color: string;
  finish: string;
  quantity: number;
  date: string;
};

type Order = {
  id: string;
  title: string;
  status: string;
  stage: number;
  amount: string;
  date: string;
  design: string;
};

type QuoteForm = {
  name: string;
  company: string;
  email: string;
  quantity: string;
  category: string;
  brief: string;
};

const logo = require('./assets/images/upload_1.jpeg');

const palette = {
  black: '#0B0A08',
  ink: '#18130E',
  ivory: '#F8F4ED',
  cream: '#EFE6D8',
  sand: '#D8C5AA',
  gold: '#B99658',
  mutedGold: '#C8A76A',
  bronze: '#6F5630',
  cocoa: '#3A2D22',
  mist: '#FDFBF7',
  green: '#66715A',
  rose: '#B99A86',
};

const products: Product[] = [
  {
    id: 'tote',
    name: 'Signature Retail Totes',
    tag: 'Luxury paper + cotton handles',
    specs: ['250–350gsm FSC paper', 'Hot foil / emboss / spot UV', 'Matte, soft-touch or ribbed texture'],
    moq: '500 units',
    lead: '14–21 days',
    price: 'From $1.20/unit',
    icon: 'bag-handle-outline',
  },
  {
    id: 'ecom',
    name: 'E-commerce Mailer Bags',
    tag: 'Protective branded delivery',
    specs: ['Recycled poly or kraft', 'Tamper strip', 'Water-resistant finishes'],
    moq: '1,000 units',
    lead: '12–18 days',
    price: 'From $0.42/unit',
    icon: 'cube-outline',
  },
  {
    id: 'dust',
    name: 'Cotton Dust Bags',
    tag: 'Keepsake packaging',
    specs: ['Organic cotton canvas', 'Drawstring / ribbon closure', 'Screen print or woven label'],
    moq: '300 units',
    lead: '16–24 days',
    price: 'From $1.85/unit',
    icon: 'shirt-outline',
  },
  {
    id: 'event',
    name: 'Event & Gift Bags',
    tag: 'Launches, conferences, VIP gifting',
    specs: ['Reusable non-woven / jute', 'Metal eyelets', 'Custom inserts and cards'],
    moq: '250 units',
    lead: '10–20 days',
    price: 'From $2.10/unit',
    icon: 'sparkles-outline',
  },
];

const sampleConcepts = [
  { id: 'c1', title: 'Atelier Noir', sector: 'Fashion retail', detail: 'Black soft-touch tote, muted gold foil mark, tone-on-tone ribbon handles.' },
  { id: 'c2', title: 'Earthline Studio', sector: 'Wellness', detail: 'Ivory kraft mailer, blind debossed monogram, botanical insert card.' },
  { id: 'c3', title: 'Founder Gift Kit', sector: 'Corporate gifting', detail: 'Cotton dust bag with woven patch, belly band, serialized welcome card.' },
];

const faq = [
  ['Do you show fake portfolio logos?', 'No. Luxora Carry uses sample concepts and transparent process proof until customer approvals are granted. Trust is built through clarity, not invented achievements.'],
  ['Can you support international B2B orders?', 'Yes. The workflow includes export-ready specs, consolidated proofs, production milestones, and shipping documentation for global teams.'],
  ['Can I approve artwork before production?', 'Every order includes digital proofing, print placement review, and a production-ready specification sheet before manufacturing starts.'],
  ['What assets do you need?', 'Vector logo, preferred colors, approximate quantity, dimensions, usage context, and any sustainability or compliance requirements.'],
];

const timeline = [
  { id: '01', title: 'Discovery', body: 'Brand goals, product use, quantities, and timeline are captured in a structured B2B brief.' },
  { id: '02', title: 'Concept & quote', body: 'We prepare material options, decoration methods, target unit cost, and production schedule.' },
  { id: '03', title: 'Proofing', body: 'Artwork placement, dielines, color references, and finishing details are reviewed before approval.' },
  { id: '04', title: 'Production', body: 'Manufacturing status, quality checks, and packing updates are logged inside your dashboard.' },
  { id: '05', title: 'Delivery', body: 'Shipment milestones, documents, invoices, and reorder-ready specs remain saved for your team.' },
];

const initialOrders: Order[] = [
  { id: 'LC-2408', title: 'Atelier Noir retail totes', status: 'Proof review', stage: 2, amount: '$3,840', date: '18 Aug', design: 'Atelier Noir' },
  { id: 'LC-2372', title: 'Earthline recycled mailers', status: 'In production', stage: 3, amount: '$2,180', date: '03 Aug', design: 'Earthline Studio' },
  { id: 'LC-2291', title: 'Founder cotton dust bags', status: 'Delivered', stage: 5, amount: '$1,640', date: '21 Jul', design: 'Founder Gift Kit' },
];

const notificationSeed = [
  { id: 'n1', title: 'Proof ready', body: 'Atelier Noir dieline is ready for approval.', unread: true },
  { id: 'n2', title: 'Payment received', body: 'Deposit for LC-2372 has been recorded.', unread: false },
  { id: 'n3', title: 'Spec saved', body: 'Cotton dust bag reorder sheet was updated.', unread: true },
];

function currencyEstimate(quantity: number, product: string, finish: string) {
  const base = product.includes('Tote') ? 1.2 : product.includes('Mailer') ? 0.42 : product.includes('Dust') ? 1.85 : 2.1;
  const finishAdd = finish.includes('Foil') ? 0.28 : finish.includes('Emboss') ? 0.22 : finish.includes('UV') ? 0.18 : 0.1;
  return Math.round(quantity * (base + finishAdd));
}

function GlassCard({ children, style, dark = false }: { children: React.ReactNode; style?: any; dark?: boolean }) {
  return (
    <BlurView intensity={Platform.OS === 'ios' ? 28 : 18} tint={dark ? 'dark' : 'light'} style={[styles.glass, style]}>
      {children}
    </BlurView>
  );
}

function MagneticButton({ title, icon, onPress, variant = 'dark' }: { title: string; icon?: keyof typeof Ionicons.glyphMap; onPress: () => void; variant?: 'dark' | 'light' | 'gold' }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const bg = variant === 'dark' ? palette.black : variant === 'gold' ? palette.gold : palette.ivory;
  const color = variant === 'light' ? palette.black : palette.ivory;
  return (
    <Animated.View style={animated}>
      <TouchableOpacity
        activeOpacity={0.88}
        onPressIn={() => { scale.value = withSpring(0.96); }}
        onPressOut={() => { scale.value = withSpring(1); }}
        onPress={onPress}
        style={[styles.button, { backgroundColor: bg }]}
        accessibilityRole="button"
        accessibilityLabel={title}
      >
        <Text style={[styles.buttonText, { color }]}>{title}</Text>
        {icon ? <Ionicons name={icon} size={18} color={color} /> : null}
      </TouchableOpacity>
    </Animated.View>
  );
}

function Kicker({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return <Text style={[styles.kicker, dark && { color: palette.mutedGold }]}>{children}</Text>;
}

function SectionTitle({ kicker, title, body, dark = false }: { kicker: string; title: string; body?: string; dark?: boolean }) {
  return (
    <Animated.View entering={FadeInUp.duration(650)} style={styles.sectionTitle}>
      <Kicker dark={dark}>{kicker}</Kicker>
      <Text style={[styles.h2, dark && { color: palette.ivory }]}>{title}</Text>
      {body ? <Text style={[styles.body, dark && { color: '#E8DDCD' }]}>{body}</Text> : null}
    </Animated.View>
  );
}

function PlanningBlock() {
  const ia = ['Home', 'About', 'Products', 'Customizer', 'Quote', 'Dashboard', 'Orders', 'Designs', 'Payments', 'Help'];
  const components = ['AnimatedHero', 'TrustPillars', 'ProductSpecCard', 'BagCustomizer', 'QuoteWizard', 'OrderTimeline', 'DashboardShell'];
  return (
    <View style={styles.planningWrap}>
      <SectionTitle
        kicker="Strategy first"
        title="Information architecture, wireframes, and component plan"
        body="A production plan for the full responsive website and authenticated mobile experience, translated here into a premium native app prototype."
      />
      <FlatList
        horizontal
        data={ia}
        keyExtractor={(item) => item}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 10, paddingRight: 24 }}
        renderItem={({ item, index }) => (
          <View style={styles.iaPill}>
            <Text style={styles.iaIndex}>{String(index + 1).padStart(2, '0')}</Text>
            <Text style={styles.iaText}>{item}</Text>
          </View>
        )}
      />
      <View style={styles.wireframeGrid}>
        {['Hero + trust bar', 'Configurator + specs', 'Dashboard + bottom nav'].map((label, i) => (
          <View key={label} style={styles.wireframeCard}>
            <View style={styles.wireTop} />
            <View style={[styles.wireBlock, { width: i === 1 ? '72%' : '88%' }]} />
            <View style={[styles.wireLine, { width: '55%' }]} />
            <View style={[styles.wireLine, { width: '80%' }]} />
            <Text style={styles.wireLabel}>{label}</Text>
          </View>
        ))}
      </View>
      <View style={styles.componentPanel}>
        <Text style={styles.componentTitle}>React / Next / API blueprint</Text>
        <Text style={styles.componentBody}>Next.js routes map to native screens; Tailwind tokens become React Native style primitives; Express + Prisma models cover User, OTP, Quote, Order, Design, Payment, Notification, and CloudinaryAsset.</Text>
        <View style={styles.tokenWrap}>
          {components.map((item) => <Text key={item} style={styles.token}>{item}</Text>)}
        </View>
      </View>
    </View>
  );
}

function Hero({ onQuote, onCustomizer }: { onQuote: () => void; onCustomizer: () => void }) {
  const progress = useSharedValue(0);
  useEffect(() => { progress.value = withTiming(1, { duration: 1200 }); }, []);
  const imageStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(progress.value, [0, 1], [28, 0]) }, { scale: interpolate(progress.value, [0, 1], [0.94, 1]) }],
    opacity: progress.value,
  }));
  return (
    <LinearGradient colors={[palette.ivory, '#FCFAF6', '#E8DCC9']} style={styles.hero}>
      <View style={styles.enterpriseNav}>
        <View style={styles.logoLockup}>
          <Image source={logo} style={styles.navLogo} contentFit="cover" />
          <View>
            <Text style={styles.brandName}>Luxora Carry</Text>
            <Text style={styles.brandSub}>Custom branded bags</Text>
          </View>
        </View>
        <View style={styles.navPill}><Text style={styles.navPillText}>B2B</Text></View>
      </View>
      <Animated.View entering={FadeInDown.duration(700)}>
        <Kicker>Premium identity systems for packaging</Kicker>
        <Text style={styles.h1}>We help businesses create a strong brand identity through premium custom-branded bags.</Text>
        <Text style={styles.heroBody}>Minimal, transparent, and production-minded. Design retail totes, mailers, dust bags, and gift bags with refined finishes, clear timelines, and no fake achievements.</Text>
      </Animated.View>
      <Animated.View style={[styles.heroVisual, imageStyle]}>
        <ImageBackground source={logo} resizeMode="cover" imageStyle={{ opacity: 0.08 }} style={styles.mockStage}>
          <View style={styles.mockBag}>
            <View style={styles.handle} />
            <LinearGradient colors={[palette.black, '#231B12']} style={styles.bagBody}>
              <Image source={logo} style={styles.bagLogo} contentFit="cover" />
              <Text style={styles.bagCopy}>FOIL STAMP • SOFT TOUCH • FSC PAPER</Text>
            </LinearGradient>
          </View>
          <GlassCard style={styles.floatSpec}>
            <Text style={styles.floatNumber}>14–21</Text>
            <Text style={styles.floatText}>day typical production window after proof approval</Text>
          </GlassCard>
        </ImageBackground>
      </Animated.View>
      <View style={styles.heroActions}>
        <MagneticButton title="Build a quote" icon="arrow-forward" onPress={onQuote} />
        <MagneticButton title="Open customizer" icon="color-wand-outline" onPress={onCustomizer} variant="light" />
      </View>
      <View style={styles.trustBar}>
        {['Transparent samples', 'Approval-first proofing', 'Export-ready specs'].map((item) => (
          <View key={item} style={styles.trustItem}>
            <Ionicons name="checkmark-circle" size={16} color={palette.gold} />
            <Text style={styles.trustText}>{item}</Text>
          </View>
        ))}
      </View>
    </LinearGradient>
  );
}

function WhyBlocks() {
  const choose = [
    ['Transparent by design', 'No invented client logos, no exaggerated milestones — just clear samples, specs, and process visibility.'],
    ['Premium finish literacy', 'We guide materials, print methods, tolerances, and cost trade-offs with practical B2B language.'],
    ['Dashboard-ready operations', 'Orders, saved specs, proof activity, payments, and support stay connected for repeat purchasing.'],
  ];
  const reasons = [
    ['Memorable unboxing', 'A bag becomes the first tactile brand moment after purchase.'],
    ['Mobile advertising', 'Reusable bags carry your mark through streets, events, hotels, and offices.'],
    ['Perceived value', 'Luxury finishes make everyday transactions feel intentional and premium.'],
    ['Operational consistency', 'Saved specs help teams reorder without re-briefing every detail.'],
  ];
  return (
    <View style={styles.sectionPad}>
      <SectionTitle kicker="About" title="A calm, premium partner for branded carry goods" body="Luxora Carry is positioned for founders, retail teams, events, agencies, hospitality brands, and corporate buyers who want packaging that feels considered without an opaque procurement process." />
      <View style={styles.cardGrid}>
        {choose.map(([title, body], index) => (
          <Animated.View entering={FadeInUp.delay(index * 120)} key={title} style={styles.infoCard}>
            <Text style={styles.cardNumber}>0{index + 1}</Text>
            <Text style={styles.cardTitle}>{title}</Text>
            <Text style={styles.cardBody}>{body}</Text>
          </Animated.View>
        ))}
      </View>
      <SectionTitle kicker="Why brand your bags" title="Packaging that keeps working after the sale" />
      <View style={styles.reasonGrid}>
        {reasons.map(([title, body]) => (
          <View key={title} style={styles.reasonCard}>
            <Ionicons name="diamond-outline" size={22} color={palette.gold} />
            <Text style={styles.reasonTitle}>{title}</Text>
            <Text style={styles.reasonBody}>{body}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function ProductCard({ item, onQuote }: { item: Product; onQuote: (category: string) => void }) {
  return (
    <Animated.View entering={FadeInDown.duration(520)} style={styles.productCard}>
      <View style={styles.productHead}>
        <View style={styles.productIcon}><Ionicons name={item.icon} size={24} color={palette.ivory} /></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.productTitle}>{item.name}</Text>
          <Text style={styles.productTag}>{item.tag}</Text>
        </View>
      </View>
      <View style={styles.specList}>
        {item.specs.map((spec) => (
          <View key={spec} style={styles.specRow}>
            <Ionicons name="ellipse" size={6} color={palette.gold} />
            <Text style={styles.specText}>{spec}</Text>
          </View>
        ))}
      </View>
      <View style={styles.productMeta}>
        <Text style={styles.metaText}>MOQ {item.moq}</Text>
        <Text style={styles.metaText}>{item.lead}</Text>
        <Text style={styles.metaText}>{item.price}</Text>
      </View>
      <MagneticButton title="Quote this" icon="create-outline" onPress={() => onQuote(item.name)} variant="gold" />
    </Animated.View>
  );
}

function ProductSection({ onQuote }: { onQuote: (category: string) => void }) {
  return (
    <View style={[styles.sectionPad, { backgroundColor: palette.black }]}> 
      <SectionTitle dark kicker="Product system" title="Luxury-inspired bags with practical specifications" body="Each category includes quantity logic, production windows, finish options, and quote-ready detail for enterprise procurement." />
      <FlatList
        data={products}
        scrollEnabled={false}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
        renderItem={({ item }) => <ProductCard item={item} onQuote={onQuote} />}
      />
    </View>
  );
}

function BagCustomizer({ designs, setDesigns }: { designs: Design[]; setDesigns: React.Dispatch<React.SetStateAction<Design[]>> }) {
  const [product, setProduct] = useState('Signature Retail Totes');
  const [material, setMaterial] = useState('Soft-touch FSC paper');
  const [color, setColor] = useState('Noir');
  const [finish, setFinish] = useState('Muted gold foil');
  const [quantity, setQuantity] = useState(750);
  const [saved, setSaved] = useState(false);
  const colors: Record<string, string> = { Noir: palette.black, Ivory: '#EFE7DA', Cocoa: '#4A3629', Sage: '#727A61' };
  const estimate = currencyEstimate(quantity, product, finish);
  const saveDesign = () => {
    const design: Design = { id: `D-${Date.now()}`, name: `${color} ${product.split(' ')[0]} concept`, product, material, color, finish, quantity, date: new Date().toLocaleDateString() };
    setDesigns((prev) => [design, ...prev]);
    setSaved(true);
    setTimeout(() => setSaved(false), 1600);
  };
  return (
    <View style={styles.sectionPad}>
      <SectionTitle kicker="Live customizer" title="Shape a bag concept in real time" body="A native adaptation of the requested website configurator. Select category, material, color, finish, and quantity to create saved designs." />
      <View style={styles.customizerShell}>
        <LinearGradient colors={['#F8F4ED', '#E6D6BE']} style={styles.customPreview}>
          <View style={[styles.previewBag, { backgroundColor: colors[color] }]}>
            <View style={[styles.previewHandle, { borderColor: color === 'Ivory' ? palette.cocoa : palette.gold }]} />
            <Image source={logo} style={styles.previewLogo} contentFit="cover" />
            <Text style={[styles.previewText, { color: color === 'Ivory' ? palette.black : palette.ivory }]}>LUXORA CARRY</Text>
          </View>
          <GlassCard style={styles.estimateCard}>
            <Text style={styles.estimateLabel}>Estimated production</Text>
            <Text style={styles.estimateValue}>${estimate.toLocaleString()}</Text>
            <Text style={styles.estimateFine}>Subject to proof, freight, and taxes</Text>
          </GlassCard>
        </LinearGradient>
        <View style={styles.controlPanel}>
          <OptionGroup label="Product" value={product} options={products.map((p) => p.name)} onChange={setProduct} />
          <OptionGroup label="Material" value={material} options={['Soft-touch FSC paper', 'Recycled kraft', 'Organic cotton', 'Jute blend']} onChange={setMaterial} />
          <OptionGroup label="Color" value={color} options={Object.keys(colors)} onChange={setColor} />
          <OptionGroup label="Finish" value={finish} options={['Muted gold foil', 'Blind emboss', 'Spot UV', 'Woven label']} onChange={setFinish} />
          <View style={styles.quantityRow}>
            <Pressable style={styles.qtyBtn} onPress={() => setQuantity(Math.max(250, quantity - 250))}><Text style={styles.qtyBtnText}>−</Text></Pressable>
            <View style={styles.qtyCenter}><Text style={styles.qtyValue}>{quantity}</Text><Text style={styles.qtyLabel}>units</Text></View>
            <Pressable style={styles.qtyBtn} onPress={() => setQuantity(quantity + 250)}><Text style={styles.qtyBtnText}>+</Text></Pressable>
          </View>
          <MagneticButton title={saved ? 'Saved to designs' : 'Save design'} icon={saved ? 'checkmark' : 'bookmark-outline'} onPress={saveDesign} />
          <Text style={styles.savedCount}>{designs.length} saved design{designs.length === 1 ? '' : 's'} in your dashboard</Text>
        </View>
      </View>
    </View>
  );
}

function OptionGroup({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <View style={styles.optionGroup}>
      <Text style={styles.optionLabel}>{label}</Text>
      <FlatList
        horizontal
        data={options}
        keyExtractor={(item) => item}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8 }}
        renderItem={({ item }) => {
          const active = item === value;
          return (
            <Pressable onPress={() => onChange(item)} style={[styles.optionPill, active && styles.optionPillActive]}>
              <Text style={[styles.optionPillText, active && styles.optionPillTextActive]}>{item}</Text>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

function ConceptsGallery() {
  return (
    <View style={styles.sectionPad}>
      <SectionTitle kicker="Sample concepts" title="Transparent inspiration, not fake portfolio claims" body="These concept systems demonstrate finish direction, sector fit, and production thinking while avoiding invented client achievements." />
      <FlatList
        horizontal
        data={sampleConcepts}
        keyExtractor={(item) => item.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 14, paddingRight: 24 }}
        renderItem={({ item, index }) => (
          <LinearGradient colors={index % 2 ? ['#2A2118', '#080706'] : ['#EFE4D2', '#C9AB77']} style={styles.conceptCard}>
            <View style={styles.conceptBag}>
              <Image source={logo} style={styles.conceptLogo} contentFit="cover" />
            </View>
            <Text style={[styles.conceptTitle, index % 2 && { color: palette.ivory }]}>{item.title}</Text>
            <Text style={[styles.conceptSector, index % 2 && { color: palette.mutedGold }]}>{item.sector}</Text>
            <Text style={[styles.conceptDetail, index % 2 && { color: '#E7D9C6' }]}>{item.detail}</Text>
          </LinearGradient>
        )}
      />
      <View style={styles.galleryMosaic}>
        {[palette.black, palette.ivory, palette.cocoa, palette.gold].map((color, index) => (
          <View key={color} style={[styles.mosaicTile, { backgroundColor: color, height: index % 2 ? 150 : 108 }]}>
            <Image source={logo} style={styles.mosaicLogo} contentFit="cover" />
            <Text style={[styles.mosaicText, { color: color === palette.ivory ? palette.black : palette.ivory }]}>Premium mockup {index + 1}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function WorkflowFAQ() {
  const [open, setOpen] = useState('Do you show fake portfolio logos?');
  return (
    <View style={[styles.sectionPad, { backgroundColor: '#F1E7D9' }]}> 
      <SectionTitle kicker="Workflow" title="Animated production timeline" body="Designed for motion with split-text reveals, parallax blocks, and Framer/GSAP sequencing on web; delivered here with native Reanimated reveals." />
      <FlatList
        data={timeline}
        scrollEnabled={false}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInUp.delay(index * 110)} style={styles.timelineRow}>
            <View style={styles.timelineBadge}><Text style={styles.timelineId}>{item.id}</Text></View>
            <View style={styles.timelineContent}>
              <Text style={styles.timelineTitle}>{item.title}</Text>
              <Text style={styles.timelineBody}>{item.body}</Text>
            </View>
          </Animated.View>
        )}
      />
      <SectionTitle kicker="FAQ" title="Procurement clarity" />
      <FlatList
        data={faq}
        scrollEnabled={false}
        keyExtractor={(item) => item[0]}
        renderItem={({ item }) => {
          const isOpen = item[0] === open;
          return (
            <Pressable style={styles.faqItem} onPress={() => setOpen(isOpen ? '' : item[0])} accessibilityRole="button">
              <View style={styles.faqHead}>
                <Text style={styles.faqQuestion}>{item[0]}</Text>
                <Ionicons name={isOpen ? 'remove' : 'add'} size={20} color={palette.gold} />
              </View>
              {isOpen ? <Text style={styles.faqAnswer}>{item[1]}</Text> : null}
            </Pressable>
          );
        }}
      />
    </View>
  );
}

function QuoteFormView({ quote, setQuote, onSubmit }: { quote: QuoteForm; setQuote: React.Dispatch<React.SetStateAction<QuoteForm>>; onSubmit: () => void }) {
  const update = (key: keyof QuoteForm, value: string) => setQuote((prev) => ({ ...prev, [key]: value }));
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.sectionPad}>
      <SectionTitle kicker="Contact" title="Advanced quotation form" body="Capture enough detail for a meaningful response while keeping the first interaction elegant and low-friction." />
      <View style={styles.formCard}>
        <Input label="Name" value={quote.name} onChangeText={(v) => update('name', v)} placeholder="Amina Laurent" />
        <Input label="Company" value={quote.company} onChangeText={(v) => update('company', v)} placeholder="Maison Studio" />
        <Input label="Work email" value={quote.email} onChangeText={(v) => update('email', v)} placeholder="amina@company.com" keyboardType="email-address" />
        <Input label="Estimated quantity" value={quote.quantity} onChangeText={(v) => update('quantity', v)} placeholder="1000" keyboardType="numeric" />
        <Input label="Category" value={quote.category} onChangeText={(v) => update('category', v)} placeholder="Signature Retail Totes" />
        <Input label="Brief" value={quote.brief} onChangeText={(v) => update('brief', v)} placeholder="Finish, timeline, destination, dimensions..." multiline />
        <MagneticButton title="Submit quote request" icon="send-outline" onPress={onSubmit} />
      </View>
    </KeyboardAvoidingView>
  );
}

function Input(props: { label: string; value: string; onChangeText: (v: string) => void; placeholder: string; keyboardType?: any; multiline?: boolean; secureTextEntry?: boolean }) {
  return (
    <View style={styles.inputWrap}>
      <Text style={styles.inputLabel}>{props.label}</Text>
      <TextInput
        style={[styles.input, props.multiline && styles.textarea]}
        value={props.value}
        onChangeText={props.onChangeText}
        placeholder={props.placeholder}
        placeholderTextColor="#9D8F7D"
        keyboardType={props.keyboardType}
        multiline={props.multiline}
        returnKeyType={props.multiline ? 'default' : 'next'}
        secureTextEntry={props.secureTextEntry}
        accessibilityLabel={props.label}
      />
    </View>
  );
}

function LandingScreen({ designs, setDesigns, setOrders }: { designs: Design[]; setDesigns: React.Dispatch<React.SetStateAction<Design[]>>; setOrders: React.Dispatch<React.SetStateAction<Order[]>> }) {
  const listRef = useRef<FlatList<string>>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [quote, setQuote] = useState<QuoteForm>({ name: '', company: '', email: '', quantity: '', category: '', brief: '' });
  const sections = ['plan', 'hero', 'why', 'products', 'customizer', 'concepts', 'workflow', 'quote'];
  const jumpTo = (index: number) => listRef.current?.scrollToIndex({ index, animated: true, viewPosition: 0.02 });
  const submitQuote = () => {
    if (!quote.name.trim() || !quote.company.trim() || !quote.email.includes('@') || !quote.category.trim()) {
      Alert.alert('Complete required details', 'Please enter name, company, valid email, and category so the quote can be routed.');
      return;
    }
    const order: Order = { id: `LC-${Math.floor(2500 + Math.random() * 700)}`, title: `${quote.company} ${quote.category}`, status: 'Quote requested', stage: 1, amount: 'Pending', date: new Date().toLocaleDateString(undefined, { day: '2-digit', month: 'short' }), design: quote.category };
    setOrders((prev) => [order, ...prev]);
    Alert.alert('Quote request received', 'A dashboard activity and order draft have been created for your team.');
    setQuote({ name: '', company: '', email: '', quantity: '', category: '', brief: '' });
  };
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 700);
  }, []);
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <FlatList
        ref={listRef}
        data={sections}
        keyExtractor={(item) => item}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.gold} />}
        renderItem={({ item }) => {
          if (item === 'plan') return <PlanningBlock />;
          if (item === 'hero') return <Hero onQuote={() => jumpTo(7)} onCustomizer={() => jumpTo(4)} />;
          if (item === 'why') return <WhyBlocks />;
          if (item === 'products') return <ProductSection onQuote={(category) => { setQuote((q) => ({ ...q, category })); jumpTo(7); }} />;
          if (item === 'customizer') return <BagCustomizer designs={designs} setDesigns={setDesigns} />;
          if (item === 'concepts') return <ConceptsGallery />;
          if (item === 'workflow') return <WorkflowFAQ />;
          return <QuoteFormView quote={quote} setQuote={setQuote} onSubmit={submitQuote} />;
        }}
      />
    </SafeAreaView>
  );
}

function OrdersScreen({ orders, setOrders }: { orders: Order[]; setOrders: React.Dispatch<React.SetStateAction<Order[]>> }) {
  const [refreshing, setRefreshing] = useState(false);
  const advance = (id: string) => setOrders((prev) => prev.map((o) => o.id === id ? { ...o, stage: Math.min(5, o.stage + 1), status: o.stage + 1 >= 5 ? 'Delivered' : ['Quote requested', 'Proof review', 'In production', 'Quality check', 'Delivered'][o.stage] } : o));
  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); setTimeout(() => setRefreshing(false), 600); }} />}
        ListHeaderComponent={<DashboardHeader title="Orders" subtitle="Proofing, production, delivery and reorder-ready specs" icon="receipt-outline" />}
        contentContainerStyle={styles.dashboardList}
        ListEmptyComponent={<EmptyState title="No orders yet" body="Submit a quote or save a customizer concept to start your order pipeline." icon="file-tray-outline" />}
        renderItem={({ item }) => (
          <View style={styles.orderCard}>
            <View style={styles.orderTop}>
              <View>
                <Text style={styles.orderId}>{item.id}</Text>
                <Text style={styles.orderTitle}>{item.title}</Text>
              </View>
              <Text style={styles.orderAmount}>{item.amount}</Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${item.stage * 20}%` }]} />
            </View>
            <View style={styles.orderMetaRow}>
              <Text style={styles.orderStatus}>{item.status}</Text>
              <Text style={styles.orderDate}>{item.date}</Text>
            </View>
            <View style={styles.orderActions}>
              <TouchableOpacity style={styles.lightAction} onPress={() => Alert.alert('Spec sheet', `${item.design} specs are ready for export in the full Prisma-backed platform.`)}>
                <Ionicons name="document-text-outline" size={18} color={palette.black} />
                <Text style={styles.lightActionText}>Spec sheet</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.darkAction} onPress={() => advance(item.id)}>
                <Text style={styles.darkActionText}>Advance demo stage</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

function StudioScreen({ designs, setDesigns }: { designs: Design[]; setDesigns: React.Dispatch<React.SetStateAction<Design[]>> }) {
  const remove = (id: string) => setDesigns((prev) => prev.filter((d) => d.id !== id));
  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={designs}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={<DashboardHeader title="Saved designs" subtitle="Customizer concepts, finish notes and reorder inspiration" icon="color-palette-outline" />}
        contentContainerStyle={styles.dashboardList}
        ListEmptyComponent={<EmptyState title="No saved designs" body="Use the Brand customizer to save a concept here." icon="bookmark-outline" />}
        renderItem={({ item }) => (
          <View style={styles.designCard}>
            <LinearGradient colors={[palette.black, palette.cocoa]} style={styles.designPreview}>
              <Image source={logo} style={styles.designLogo} contentFit="cover" />
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={styles.designName}>{item.name}</Text>
              <Text style={styles.designDetail}>{item.product} • {item.material}</Text>
              <Text style={styles.designDetail}>{item.color} • {item.finish} • {item.quantity} units</Text>
              <View style={styles.designActions}>
                <TouchableOpacity onPress={() => Alert.alert('Quote design', `${item.name} has been attached to a quote draft.`)} style={styles.smallChip}><Text style={styles.smallChipText}>Quote</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => remove(item.id)} style={styles.smallChipLight}><Text style={styles.smallChipLightText}>Remove</Text></TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

function ActivityScreen({ notifications, setNotifications }: { notifications: typeof notificationSeed; setNotifications: React.Dispatch<React.SetStateAction<typeof notificationSeed>> }) {
  const markAll = () => setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  const activities = [
    { id: 'a1', icon: 'shield-checkmark-outline', title: 'OTP login successful', body: 'JWT session issued for mobile dashboard.' },
    { id: 'a2', icon: 'cloud-upload-outline', title: 'Cloudinary asset plan', body: 'Logo and proof files route to secured media folders.' },
    { id: 'a3', icon: 'server-outline', title: 'Prisma model blueprint', body: 'User, Order, Design, Payment and Notification schemas planned.' },
  ];
  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={[...notifications.map((n) => ({ ...n, type: 'notification' })), ...activities.map((a) => ({ ...a, unread: false, type: 'activity' }))]}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View>
            <DashboardHeader title="Activity" subtitle="Notifications, production logs and platform events" icon="notifications-outline" />
            <TouchableOpacity style={styles.markButton} onPress={markAll}><Text style={styles.markButtonText}>Mark notifications as read</Text></TouchableOpacity>
          </View>
        }
        contentContainerStyle={styles.dashboardList}
        renderItem={({ item }: any) => (
          <View style={styles.activityCard}>
            <View style={[styles.activityIcon, item.unread && { backgroundColor: palette.gold }]}>
              <Ionicons name={item.type === 'notification' ? 'notifications-outline' : item.icon} size={20} color={item.unread ? palette.black : palette.gold} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.activityTitle}>{item.title}</Text>
              <Text style={styles.activityBody}>{item.body}</Text>
            </View>
            {item.unread ? <View style={styles.unreadDot} /> : null}
          </View>
        )}
      />
    </SafeAreaView>
  );
}

function AccountScreen() {
  const [authOpen, setAuthOpen] = useState(false);
  const [authed, setAuthed] = useState(true);
  const [settings, setSettings] = useState({ email: true, push: true, twoFactor: true, darkProofs: false });
  const accountSections = [
    { id: 'profile', title: 'Profile', icon: 'person-outline', body: 'Luxora Carry buyer profile, company details, billing contact.' },
    { id: 'payments', title: 'Payments', icon: 'card-outline', body: 'Visa •••• 1842, wire transfer instructions, invoices, deposits.' },
    { id: 'help', title: 'Help center', icon: 'help-buoy-outline', body: 'Material guide, artwork checklist, support ticket, export documents.' },
    { id: 'security', title: 'Authentication', icon: 'lock-closed-outline', body: 'OTP login, Google Sign-In, JWT refresh sessions, secure device storage.' },
  ];
  const toggle = (key: keyof typeof settings) => setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={accountSections}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View>
            <DashboardHeader title="Account" subtitle="Profile, payments, help and settings" icon="person-circle-outline" />
            <View style={styles.profileCard}>
              <Image source={logo} style={styles.profileLogo} contentFit="cover" />
              <View style={{ flex: 1 }}>
                <Text style={styles.profileName}>Maison Studio Procurement</Text>
                <Text style={styles.profileMeta}>{authed ? 'Authenticated buyer • Google + OTP enabled' : 'Guest session'}</Text>
              </View>
              <TouchableOpacity style={styles.loginButton} onPress={() => setAuthOpen(true)}><Text style={styles.loginButtonText}>{authed ? 'Manage' : 'Login'}</Text></TouchableOpacity>
            </View>
          </View>
        }
        contentContainerStyle={styles.dashboardList}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.accountCard} onPress={() => Alert.alert(item.title, item.body)}>
            <View style={styles.accountIcon}><Ionicons name={item.icon as any} size={22} color={palette.gold} /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.accountTitle}>{item.title}</Text>
              <Text style={styles.accountBody}>{item.body}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#A89780" />
          </TouchableOpacity>
        )}
        ListFooterComponent={
          <View style={styles.settingsPanel}>
            <Text style={styles.settingsTitle}>Settings</Text>
            {Object.entries(settings).map(([key, value]) => (
              <View key={key} style={styles.settingRow}>
                <Text style={styles.settingLabel}>{key === 'twoFactor' ? 'Two-factor OTP' : key === 'darkProofs' ? 'Dark proof viewer' : `${key[0].toUpperCase()}${key.slice(1)} alerts`}</Text>
                <Switch value={value} onValueChange={() => toggle(key as keyof typeof settings)} thumbColor={value ? palette.gold : '#F4EEE4'} trackColor={{ false: '#D8CDBF', true: '#1F1A14' }} />
              </View>
            ))}
            <TouchableOpacity style={styles.logout} onPress={() => setAuthed((v) => !v)}><Text style={styles.logoutText}>{authed ? 'Sign out of demo session' : 'Restore demo session'}</Text></TouchableOpacity>
          </View>
        }
      />
      <AuthModal visible={authOpen} onClose={() => setAuthOpen(false)} onAuthed={() => { setAuthed(true); setAuthOpen(false); }} />
    </SafeAreaView>
  );
}

function AuthModal({ visible, onClose, onAuthed }: { visible: boolean; onClose: () => void; onAuthed: () => void }) {
  const [email, setEmail] = useState('buyer@maison.studio');
  const [otp, setOtp] = useState('');
  const [sent, setSent] = useState(false);
  const sendOtp = () => {
    if (!email.includes('@')) { Alert.alert('Email required', 'Enter a valid work email.'); return; }
    setSent(true);
    setOtp('');
    Alert.alert('OTP sent', 'Use 246810 for this secure demo flow.');
  };
  const verify = () => {
    if (otp === '246810') onAuthed(); else Alert.alert('Invalid OTP', 'Enter 246810 to verify this demo session.');
  };
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={styles.modalSafe}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Secure sign-in</Text>
          <TouchableOpacity onPress={onClose}><Ionicons name="close" size={26} color={palette.black} /></TouchableOpacity>
        </View>
        <View style={styles.authCard}>
          <Ionicons name="shield-checkmark-outline" size={34} color={palette.gold} />
          <Text style={styles.authTitle}>OTP + Google Sign-In flow</Text>
          <Text style={styles.authBody}>Production architecture uses Express, JWT refresh tokens, Prisma user sessions, OTP audit logs, and Google identity verification.</Text>
          <Input label="Work email" value={email} onChangeText={setEmail} placeholder="name@company.com" keyboardType="email-address" />
          {sent ? <Input label="One-time password" value={otp} onChangeText={setOtp} placeholder="246810" keyboardType="numeric" /> : null}
          <MagneticButton title={sent ? 'Verify OTP' : 'Send OTP'} icon="key-outline" onPress={sent ? verify : sendOtp} />
          <TouchableOpacity style={styles.googleButton} onPress={onAuthed}>
            <Ionicons name="logo-google" size={18} color={palette.black} />
            <Text style={styles.googleText}>Continue with Google</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

function DashboardHeader({ title, subtitle, icon }: { title: string; subtitle: string; icon: keyof typeof Ionicons.glyphMap }) {
  return (
    <LinearGradient colors={[palette.black, '#2C2118']} style={styles.dashHeader}>
      <View style={styles.dashIcon}><Ionicons name={icon} size={26} color={palette.gold} /></View>
      <Text style={styles.dashTitle}>{title}</Text>
      <Text style={styles.dashSubtitle}>{subtitle}</Text>
    </LinearGradient>
  );
}

function EmptyState({ title, body, icon }: { title: string; body: string; icon: keyof typeof Ionicons.glyphMap }) {
  return (
    <View style={styles.emptyState}>
      <Ionicons name={icon} size={34} color={palette.gold} />
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
    </View>
  );
}

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function Tabs({ designs, setDesigns, orders, setOrders, notifications, setNotifications }: any) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: palette.gold,
        tabBarInactiveTintColor: '#8D8273',
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = { Brand: 'sparkles-outline', Orders: 'receipt-outline', Studio: 'albums-outline', Activity: 'notifications-outline', Account: 'person-outline' };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Brand">{() => <LandingScreen designs={designs} setDesigns={setDesigns} setOrders={setOrders} />}</Tab.Screen>
      <Tab.Screen name="Orders">{() => <OrdersScreen orders={orders} setOrders={setOrders} />}</Tab.Screen>
      <Tab.Screen name="Studio">{() => <StudioScreen designs={designs} setDesigns={setDesigns} />}</Tab.Screen>
      <Tab.Screen name="Activity">{() => <ActivityScreen notifications={notifications} setNotifications={setNotifications} />}</Tab.Screen>
      <Tab.Screen name="Account" component={AccountScreen} />
    </Tab.Navigator>
  );
}

function Root() {
  const [designs, setDesigns] = useState<Design[]>([
    { id: 'D-100', name: 'Atelier Noir concept', product: 'Signature Retail Totes', material: 'Soft-touch FSC paper', color: 'Noir', finish: 'Muted gold foil', quantity: 750, date: 'Today' },
  ]);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [notifications, setNotifications] = useState(notificationSeed);
  useEffect(() => {
    AsyncStorage.getItem('luxora-state').then((raw) => {
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.designs) setDesigns(parsed.designs);
        if (parsed.orders) setOrders(parsed.orders);
        if (parsed.notifications) setNotifications(parsed.notifications);
      }
    }).catch(() => undefined);
  }, []);
  useEffect(() => {
    AsyncStorage.setItem('luxora-state', JSON.stringify({ designs, orders, notifications })).catch(() => undefined);
  }, [designs, orders, notifications]);
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs">{() => <Tabs designs={designs} setDesigns={setDesigns} orders={orders} setOrders={setOrders} notifications={notifications} setNotifications={setNotifications} />}</Stack.Screen>
    </Stack.Navigator>
  );
}

export default function App() {
  const scheme = useColorScheme();
  const [fontsLoaded] = useFonts({ ...Ionicons.font, ...MaterialIcons.font });
  const dims = useWindowDimensions();
  const navTheme = useMemo(() => ({ ...(scheme === 'dark' ? DarkTheme : DefaultTheme), colors: { ...(scheme === 'dark' ? DarkTheme.colors : DefaultTheme.colors), background: palette.ivory, primary: palette.gold } }), [scheme]);
  if (!fontsLoaded) return null;
  return (
    <View style={[styles.app, dims.width > 900 && styles.desktopFrame]}>
      <NavigationContainer theme={navTheme}>
        <Root />
      </NavigationContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: palette.ivory },
  desktopFrame: { maxWidth: 980, alignSelf: 'center', width: '100%', shadowColor: '#000', shadowOpacity: 0.14, shadowRadius: 40 },
  safe: { flex: 1, backgroundColor: palette.ivory },
  glass: { borderRadius: 26, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.38)' },
  button: { minHeight: 52, borderRadius: 999, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10, shadowColor: palette.black, shadowOpacity: 0.14, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 4 },
  buttonText: { fontSize: 15, fontWeight: '700', letterSpacing: 0.2 },
  kicker: { color: palette.gold, textTransform: 'uppercase', letterSpacing: 2.2, fontSize: 12, fontWeight: '800', marginBottom: 10 },
  h1: { fontSize: 43, lineHeight: 47, letterSpacing: -1.8, color: palette.black, fontWeight: '900' },
  h2: { fontSize: 30, lineHeight: 35, letterSpacing: -0.8, color: palette.black, fontWeight: '900' },
  body: { fontSize: 16, lineHeight: 25, color: '#675947', marginTop: 12 },
  sectionTitle: { marginBottom: 22 },
  planningWrap: { padding: 24, backgroundColor: palette.mist },
  iaPill: { flexDirection: 'row', gap: 8, alignItems: 'center', paddingVertical: 12, paddingHorizontal: 14, backgroundColor: '#FFFFFF', borderRadius: 999, borderWidth: 1, borderColor: '#E8DDCC' },
  iaIndex: { color: palette.gold, fontWeight: '900', fontSize: 11 },
  iaText: { color: palette.black, fontWeight: '700' },
  wireframeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 18 },
  wireframeCard: { flexGrow: 1, flexBasis: '30%', minWidth: 145, backgroundColor: '#FFFFFF', borderRadius: 22, padding: 14, borderWidth: 1, borderColor: '#E5DACB' },
  wireTop: { width: '38%', height: 8, backgroundColor: palette.gold, borderRadius: 20, marginBottom: 18 },
  wireBlock: { height: 58, backgroundColor: '#EEE3D3', borderRadius: 16, marginBottom: 12 },
  wireLine: { height: 8, backgroundColor: '#D9C9B4', borderRadius: 10, marginBottom: 8 },
  wireLabel: { marginTop: 8, fontWeight: '800', color: palette.cocoa, fontSize: 12 },
  componentPanel: { marginTop: 16, padding: 18, borderRadius: 26, backgroundColor: palette.black },
  componentTitle: { color: palette.ivory, fontWeight: '900', fontSize: 18 },
  componentBody: { color: '#E6D7C3', marginTop: 8, lineHeight: 22 },
  tokenWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  token: { color: palette.black, backgroundColor: palette.gold, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 999, fontSize: 12, fontWeight: '800' },
  hero: { padding: 24, paddingBottom: 34 },
  enterpriseNav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 26 },
  logoLockup: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  navLogo: { width: 50, height: 50, borderRadius: 25, borderWidth: 1, borderColor: palette.gold },
  brandName: { fontSize: 18, fontWeight: '900', color: palette.black, letterSpacing: 0.4 },
  brandSub: { fontSize: 12, color: '#746653', marginTop: 2 },
  navPill: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 999, backgroundColor: palette.black },
  navPillText: { color: palette.gold, fontWeight: '900' },
  heroBody: { marginTop: 16, color: '#5F5344', fontSize: 17, lineHeight: 27 },
  heroVisual: { height: 390, marginTop: 26, borderRadius: 36, overflow: 'hidden', shadowColor: '#000', shadowOpacity: 0.16, shadowRadius: 28, shadowOffset: { width: 0, height: 18 }, elevation: 5 },
  mockStage: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EEE5D7' },
  mockBag: { alignItems: 'center', marginTop: 20 },
  handle: { width: 112, height: 76, borderWidth: 8, borderBottomWidth: 0, borderColor: palette.gold, borderTopLeftRadius: 90, borderTopRightRadius: 90, marginBottom: -8, zIndex: 2 },
  bagBody: { width: 236, height: 250, borderRadius: 26, alignItems: 'center', justifyContent: 'center', padding: 22 },
  bagLogo: { width: 104, height: 104, borderRadius: 52, marginBottom: 24 },
  bagCopy: { color: palette.gold, letterSpacing: 1.8, fontWeight: '800', fontSize: 10, textAlign: 'center' },
  floatSpec: { position: 'absolute', right: 18, bottom: 18, width: 164, padding: 16, backgroundColor: 'rgba(255,255,255,0.42)' },
  floatNumber: { fontSize: 28, fontWeight: '900', color: palette.black },
  floatText: { color: palette.cocoa, fontSize: 12, lineHeight: 17, marginTop: 2 },
  heroActions: { flexDirection: 'row', gap: 12, marginTop: 22, flexWrap: 'wrap' },
  trustBar: { marginTop: 20, flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  trustItem: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.72)', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 9 },
  trustText: { color: palette.cocoa, fontWeight: '700', fontSize: 12 },
  sectionPad: { padding: 24, backgroundColor: palette.ivory },
  cardGrid: { gap: 14, marginBottom: 34 },
  infoCard: { backgroundColor: '#FFFFFF', borderRadius: 28, padding: 20, borderWidth: 1, borderColor: '#E9DECD', shadowColor: '#6B5032', shadowOpacity: 0.08, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 2 },
  cardNumber: { color: palette.gold, fontSize: 12, fontWeight: '900', letterSpacing: 1.4 },
  cardTitle: { marginTop: 10, color: palette.black, fontSize: 20, fontWeight: '900' },
  cardBody: { color: '#655847', lineHeight: 23, marginTop: 8 },
  reasonGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  reasonCard: { flexGrow: 1, flexBasis: '45%', minWidth: 150, backgroundColor: '#FDFBF7', borderRadius: 24, padding: 16, borderWidth: 1, borderColor: '#E4D7C4' },
  reasonTitle: { marginTop: 12, fontWeight: '900', color: palette.black, fontSize: 16 },
  reasonBody: { marginTop: 6, color: '#6A5A45', lineHeight: 20, fontSize: 13 },
  productCard: { backgroundColor: '#17120E', borderRadius: 30, padding: 18, borderWidth: 1, borderColor: '#3B2E20' },
  productHead: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  productIcon: { width: 48, height: 48, borderRadius: 16, backgroundColor: palette.gold, alignItems: 'center', justifyContent: 'center' },
  productTitle: { color: palette.ivory, fontSize: 19, fontWeight: '900' },
  productTag: { color: '#C7B797', marginTop: 3 },
  specList: { marginTop: 16, gap: 8 },
  specRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  specText: { color: '#E8DDC9', lineHeight: 21 },
  productMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 16 },
  metaText: { color: palette.black, backgroundColor: '#D9BE86', paddingHorizontal: 10, paddingVertical: 7, borderRadius: 999, fontSize: 12, fontWeight: '800' },
  customizerShell: { backgroundColor: '#FFFDF8', borderRadius: 34, overflow: 'hidden', borderWidth: 1, borderColor: '#E8DCCB' },
  customPreview: { minHeight: 350, alignItems: 'center', justifyContent: 'center', padding: 22 },
  previewBag: { width: 205, height: 230, borderRadius: 28, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.22, shadowRadius: 24, elevation: 6 },
  previewHandle: { position: 'absolute', top: -45, width: 92, height: 68, borderWidth: 7, borderBottomWidth: 0, borderTopLeftRadius: 70, borderTopRightRadius: 70 },
  previewLogo: { width: 76, height: 76, borderRadius: 38, marginBottom: 16 },
  previewText: { fontWeight: '900', letterSpacing: 2, fontSize: 12 },
  estimateCard: { position: 'absolute', left: 18, bottom: 18, padding: 16, width: 180, backgroundColor: 'rgba(255,255,255,0.5)' },
  estimateLabel: { color: '#725F45', fontWeight: '700', fontSize: 12 },
  estimateValue: { fontSize: 28, fontWeight: '900', color: palette.black, marginTop: 2 },
  estimateFine: { color: '#756650', fontSize: 11, marginTop: 2 },
  controlPanel: { padding: 18, gap: 16 },
  optionGroup: { gap: 8 },
  optionLabel: { color: palette.black, fontWeight: '900', fontSize: 13, textTransform: 'uppercase', letterSpacing: 1.2 },
  optionPill: { paddingHorizontal: 13, paddingVertical: 9, borderRadius: 999, borderWidth: 1, borderColor: '#D8CBB9', backgroundColor: '#FBF7F0' },
  optionPillActive: { backgroundColor: palette.black, borderColor: palette.black },
  optionPillText: { color: palette.cocoa, fontWeight: '700', fontSize: 12 },
  optionPillTextActive: { color: palette.gold },
  quantityRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#F3E9DA', borderRadius: 24, padding: 10 },
  qtyBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: palette.black, alignItems: 'center', justifyContent: 'center' },
  qtyBtnText: { color: palette.ivory, fontSize: 28, lineHeight: 30 },
  qtyCenter: { alignItems: 'center' },
  qtyValue: { fontSize: 25, fontWeight: '900', color: palette.black },
  qtyLabel: { color: '#74634E', fontSize: 12 },
  savedCount: { color: '#756650', textAlign: 'center', fontSize: 12 },
  conceptCard: { width: 260, minHeight: 355, borderRadius: 32, padding: 20, justifyContent: 'flex-end' },
  conceptBag: { width: 130, height: 150, backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 24, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.28)' },
  conceptLogo: { width: 78, height: 78, borderRadius: 39 },
  conceptTitle: { fontSize: 23, fontWeight: '900', color: palette.black },
  conceptSector: { marginTop: 4, color: palette.bronze, fontWeight: '800' },
  conceptDetail: { marginTop: 10, color: '#4D4034', lineHeight: 21 },
  galleryMosaic: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 22 },
  mosaicTile: { flexGrow: 1, flexBasis: '45%', minWidth: 145, borderRadius: 26, padding: 16, justifyContent: 'space-between' },
  mosaicLogo: { width: 48, height: 48, borderRadius: 24, opacity: 0.88 },
  mosaicText: { fontWeight: '900' },
  timelineRow: { flexDirection: 'row', gap: 14, marginBottom: 14 },
  timelineBadge: { width: 50, height: 50, borderRadius: 25, backgroundColor: palette.black, alignItems: 'center', justifyContent: 'center' },
  timelineId: { color: palette.gold, fontWeight: '900' },
  timelineContent: { flex: 1, padding: 16, backgroundColor: '#FFFDF8', borderRadius: 24, borderWidth: 1, borderColor: '#E2D4C0' },
  timelineTitle: { color: palette.black, fontSize: 18, fontWeight: '900' },
  timelineBody: { color: '#625540', marginTop: 6, lineHeight: 22 },
  faqItem: { backgroundColor: '#FFFDF8', borderRadius: 22, padding: 16, marginBottom: 10, borderWidth: 1, borderColor: '#E1D1BB' },
  faqHead: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, alignItems: 'center' },
  faqQuestion: { flex: 1, color: palette.black, fontWeight: '900', fontSize: 16 },
  faqAnswer: { color: '#645743', lineHeight: 22, marginTop: 10 },
  formCard: { backgroundColor: '#FFFDF8', borderRadius: 30, padding: 18, gap: 14, borderWidth: 1, borderColor: '#E6D9C7' },
  inputWrap: { gap: 7 },
  inputLabel: { color: palette.black, fontWeight: '900', fontSize: 13 },
  input: { minHeight: 50, borderRadius: 18, paddingHorizontal: 14, backgroundColor: '#F5EDDF', color: palette.black, borderWidth: 1, borderColor: '#E1D3BE' },
  textarea: { minHeight: 112, paddingTop: 14, textAlignVertical: 'top' },
  dashboardList: { padding: 18, paddingBottom: 110, gap: 14 },
  dashHeader: { borderRadius: 32, padding: 22, marginBottom: 4 },
  dashIcon: { width: 52, height: 52, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  dashTitle: { color: palette.ivory, fontSize: 34, fontWeight: '900', letterSpacing: -1 },
  dashSubtitle: { color: '#DDCDB7', marginTop: 8, lineHeight: 22 },
  orderCard: { backgroundColor: '#FFFDF8', borderRadius: 28, padding: 18, borderWidth: 1, borderColor: '#E4D7C3' },
  orderTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  orderId: { color: palette.gold, fontWeight: '900', letterSpacing: 1.2 },
  orderTitle: { color: palette.black, fontSize: 18, fontWeight: '900', marginTop: 4, flexShrink: 1 },
  orderAmount: { color: palette.black, fontWeight: '900', fontSize: 16 },
  progressTrack: { height: 9, backgroundColor: '#E8DDCE', borderRadius: 99, marginTop: 18, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: palette.gold, borderRadius: 99 },
  orderMetaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  orderStatus: { color: palette.cocoa, fontWeight: '800' },
  orderDate: { color: '#8B7C67' },
  orderActions: { flexDirection: 'row', gap: 10, marginTop: 16, flexWrap: 'wrap' },
  lightAction: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 13, paddingVertical: 11, backgroundColor: '#F0E5D5', borderRadius: 999 },
  lightActionText: { color: palette.black, fontWeight: '800' },
  darkAction: { paddingHorizontal: 15, paddingVertical: 11, backgroundColor: palette.black, borderRadius: 999 },
  darkActionText: { color: palette.ivory, fontWeight: '800' },
  emptyState: { alignItems: 'center', padding: 34, backgroundColor: '#FFFDF8', borderRadius: 30, borderWidth: 1, borderColor: '#E2D5C2' },
  emptyTitle: { color: palette.black, fontSize: 20, fontWeight: '900', marginTop: 12 },
  emptyBody: { color: '#665844', textAlign: 'center', marginTop: 8, lineHeight: 22 },
  designCard: { flexDirection: 'row', gap: 14, padding: 14, backgroundColor: '#FFFDF8', borderRadius: 28, borderWidth: 1, borderColor: '#E1D4C2' },
  designPreview: { width: 104, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  designLogo: { width: 56, height: 56, borderRadius: 28 },
  designName: { color: palette.black, fontSize: 18, fontWeight: '900' },
  designDetail: { color: '#6C5C48', lineHeight: 21, marginTop: 3 },
  designActions: { flexDirection: 'row', gap: 8, marginTop: 10 },
  smallChip: { backgroundColor: palette.black, paddingHorizontal: 13, paddingVertical: 8, borderRadius: 999 },
  smallChipText: { color: palette.ivory, fontWeight: '800' },
  smallChipLight: { backgroundColor: '#F0E5D5', paddingHorizontal: 13, paddingVertical: 8, borderRadius: 999 },
  smallChipLightText: { color: palette.black, fontWeight: '800' },
  markButton: { alignSelf: 'flex-start', backgroundColor: '#FFFDF8', borderRadius: 999, paddingHorizontal: 16, paddingVertical: 11, borderWidth: 1, borderColor: '#E2D5C1' },
  markButtonText: { color: palette.black, fontWeight: '900' },
  activityCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#FFFDF8', borderRadius: 24, padding: 16, borderWidth: 1, borderColor: '#E1D5C4' },
  activityIcon: { width: 46, height: 46, borderRadius: 17, backgroundColor: palette.black, alignItems: 'center', justifyContent: 'center' },
  activityTitle: { color: palette.black, fontWeight: '900', fontSize: 16 },
  activityBody: { color: '#665945', marginTop: 4, lineHeight: 20 },
  unreadDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: palette.gold },
  profileCard: { flexDirection: 'row', alignItems: 'center', gap: 13, backgroundColor: '#FFFDF8', borderRadius: 28, padding: 15, borderWidth: 1, borderColor: '#E3D7C7' },
  profileLogo: { width: 58, height: 58, borderRadius: 29 },
  profileName: { color: palette.black, fontWeight: '900', fontSize: 17 },
  profileMeta: { color: '#746550', lineHeight: 20, marginTop: 2 },
  loginButton: { backgroundColor: palette.black, paddingHorizontal: 13, paddingVertical: 10, borderRadius: 999 },
  loginButtonText: { color: palette.ivory, fontWeight: '900' },
  accountCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#FFFDF8', borderRadius: 24, padding: 16, borderWidth: 1, borderColor: '#E2D5C3' },
  accountIcon: { width: 48, height: 48, borderRadius: 18, backgroundColor: palette.black, alignItems: 'center', justifyContent: 'center' },
  accountTitle: { color: palette.black, fontWeight: '900', fontSize: 17 },
  accountBody: { color: '#675945', lineHeight: 20, marginTop: 3 },
  settingsPanel: { marginTop: 4, backgroundColor: '#FFFDF8', borderRadius: 28, padding: 18, borderWidth: 1, borderColor: '#E0D3C0' },
  settingsTitle: { color: palette.black, fontSize: 20, fontWeight: '900', marginBottom: 8 },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#EFE5D8' },
  settingLabel: { color: palette.cocoa, fontWeight: '800' },
  logout: { marginTop: 16, backgroundColor: palette.black, borderRadius: 999, alignItems: 'center', padding: 14 },
  logoutText: { color: palette.ivory, fontWeight: '900' },
  modalSafe: { flex: 1, backgroundColor: palette.ivory },
  modalHeader: { padding: 22, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: 24, fontWeight: '900', color: palette.black },
  authCard: { margin: 22, padding: 20, borderRadius: 30, backgroundColor: '#FFFDF8', borderWidth: 1, borderColor: '#E4D8C7', gap: 14 },
  authTitle: { color: palette.black, fontSize: 22, fontWeight: '900' },
  authBody: { color: '#675946', lineHeight: 22 },
  googleButton: { flexDirection: 'row', gap: 9, justifyContent: 'center', alignItems: 'center', padding: 15, borderRadius: 999, backgroundColor: '#F2E6D5', borderWidth: 1, borderColor: '#DFD1BE' },
  googleText: { color: palette.black, fontWeight: '900' },
  tabBar: { position: 'absolute', marginHorizontal: 14, marginBottom: Platform.OS === 'ios' ? 8 : 12, borderRadius: 28, height: 72, backgroundColor: '#14100D', borderTopWidth: 0, paddingTop: 10, shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 20, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
  tabLabel: { fontSize: 11, fontWeight: '800', marginBottom: Platform.OS === 'ios' ? 0 : 8 },
});
