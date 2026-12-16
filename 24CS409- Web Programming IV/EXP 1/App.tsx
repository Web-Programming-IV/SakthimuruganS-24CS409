import { StatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  api,
  AdminOverview,
  Booking,
  clearToken,
  loadToken,
  Payment,
  Role,
  saveToken,
  Service,
  User,
} from "./src/api";

type Tab = "Home" | "Bookings" | "Payments" | "Users" | "Services" | "Profile";
type AuthResponse = { token: string; user: User };

const palette = {
  ink: "#202c28",
  muted: "#738078",
  green: "#1e7558",
  greenDark: "#155940",
  canvas: "#f6f7f2",
  white: "#ffffff",
  border: "#e5e9e2",
  pale: "#e7f2eb",
  orange: "#fff1dc",
  red: "#a83b35",
};
const TAMIL_NADU_CITIES = [
  "Chennai",
  "Coimbatore",
  "Madurai",
  "Tiruchirappalli",
  "Salem",
  "Tiruppur",
  "Erode",
  "Vellore",
  "Thanjavur",
  "Thoothukudi",
];

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [booting, setBooting] = useState(true);
  const [tab, setTab] = useState<Tab>("Home");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    loadToken()
      .then(async (savedToken) => {
        if (!savedToken) return;
        const response = await api<{ user: User }>("/me", { token: savedToken });
        if (active) {
          setToken(savedToken);
          setUser(response.user);
        }
      })
      .catch(async () => {
        await clearToken();
      })
      .finally(() => {
        if (active) setBooting(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleAuthenticated = (result: AuthResponse) => {
    setToken(result.token);
    setUser(result.user);
    setTab("Home");
    setError("");
    void saveToken(result.token);
  };

  const handleUserUpdate = (updatedUser: User) => setUser(updatedUser);

  const logout = async () => {
    await clearToken();
    setToken(null);
    setUser(null);
    setError("");
  };

  if (booting) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={palette.green} />
        <Text style={styles.muted}>Getting things ready…</Text>
      </View>
    );
  }

  if (!token || !user) {
    return (
      <>
        <StatusBar style="dark" />
        <AuthScreen onAuthenticated={handleAuthenticated} />
      </>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Dashboard
        token={token}
        user={user}
        tab={tab}
        onTab={setTab}
        onLogout={logout}
        onUserUpdate={handleUserUpdate}
        error={error}
        setError={setError}
      />
    </>
  );
}

function AuthScreen({ onAuthenticated }: { onAuthenticated: (result: AuthResponse) => void }) {
  const [registering, setRegistering] = useState(false);
  const [role, setRole] = useState<"customer" | "provider">("customer");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = registering
        ? await api<AuthResponse>("/auth/register", {
            method: "POST",
            body: { name, phone, email, password, role },
          })
        : await api<AuthResponse>("/auth/login", {
            method: "POST",
            body: { email, password },
          });
      onAuthenticated(result);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.authPage}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.authContent} keyboardShouldPersistTaps="handled">
        <View style={styles.brandMark}><Text style={styles.brandGlyph}>⌂</Text></View>
        <Text style={styles.eyebrow}>LOCAL SERVICE BOOKING</Text>
        <Text style={styles.authTitle}>A little help,{`\n`}right at home.</Text>
        <Text style={styles.authSubtitle}>Trusted local professionals, booked in a few taps.</Text>

        <View style={styles.authCard}>
          <Text style={styles.sectionTitle}>{registering ? "Create your account" : "Welcome back"}</Text>
          {registering && (
            <>
              <Field label="Your name" value={name} onChangeText={setName} placeholder="Alex Morgan" />
              <Field label="Phone number (+91)" value={phone} onChangeText={setPhone} placeholder="+91 98765 43210" keyboardType="phone-pad" />
              <Text style={styles.fieldLabel}>I’m joining as</Text>
              <View style={styles.roleChoice}>
                {(["customer", "provider"] as const).map((option) => (
                  <Pressable
                    key={option}
                    onPress={() => setRole(option)}
                    style={[styles.roleOption, role === option && styles.roleOptionSelected]}
                  >
                    <Text style={[styles.roleOptionText, role === option && styles.roleOptionTextSelected]}>
                      {option === "customer" ? "Customer" : "Provider"}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </>
          )}
          <Field label="Email address" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" />
          <Field label="Password" value={password} onChangeText={setPassword} placeholder="At least 8 characters" secureTextEntry />
          {!!error && <Text style={styles.errorText}>{error}</Text>}
          <ActionButton title={registering ? "Create account" : "Sign in"} onPress={submit} busy={busy} />
          <Pressable onPress={() => { setRegistering(!registering); setError(""); }}>
            <Text style={styles.switchAuth}>
              {registering ? "Already have an account? Sign in" : "New here? Create an account"}
            </Text>
          </Pressable>
        </View>
        <Text style={styles.authFootnote}>Simple bookings. Better days at home.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Dashboard({
  token,
  user,
  tab,
  onTab,
  onLogout,
  onUserUpdate,
  error,
  setError,
}: {
  token: string;
  user: User;
  tab: Tab;
  onTab: (tab: Tab) => void;
  onLogout: () => void;
  onUserUpdate: (user: User) => void;
  error: string;
  setError: (message: string) => void;
}) {
  const [services, setServices] = useState<Service[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [adminServices, setAdminServices] = useState<Service[]>([]);
  const [adminOverview, setAdminOverview] = useState<AdminOverview | null>(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      if (user.role === "customer") {
        const requests: Promise<unknown>[] = [
          api<{ bookings: Booking[] }>("/bookings", { token }).then((data) => setBookings(data.bookings)),
          api<{ payments: Payment[] }>("/payments", { token }).then((data) => setPayments(data.payments)),
        ];
        if (tab === "Home") {
          const suffix = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : "";
          requests.push(
            api<{ services: Service[] }>(`/services${suffix}`).then((data) => setServices(data.services)),
          );
        }
        await Promise.all(requests);
      } else if (user.role === "provider") {
        const data = await api<{ bookings: Booking[] }>("/provider/bookings", { token });
        setBookings(data.bookings);
      } else {
        const requests: Promise<unknown>[] = [];
        if (tab === "Home" || tab === "Bookings") {
          requests.push(api<{ bookings: Booking[] }>("/admin/bookings", { token }).then((data) => setBookings(data.bookings)));
        }
        if (tab === "Home" || tab === "Users") {
          requests.push(api<{ users: User[] }>("/admin/users", { token }).then((data) => setUsers(data.users)));
        }
        if (tab === "Home" || tab === "Services") {
          requests.push(api<{ services: Service[] }>("/admin/services", { token }).then((data) => setAdminServices(data.services)));
        }
        if (tab === "Home") {
          requests.push(
            api<{ payments: Payment[] }>("/payments", { token }).then((data) => setPayments(data.payments)),
            api<AdminOverview>("/admin/overview", { token }).then(setAdminOverview),
          );
        }
        await Promise.all(requests);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to load your dashboard.");
    } finally {
      setLoading(false);
    }
  }, [query, setError, tab, token, user.role]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const tabs: Tab[] = user.role === "customer"
    ? ["Home", "Bookings", "Payments", "Profile"]
    : user.role === "provider"
      ? ["Home", "Bookings", "Profile"]
      : ["Home", "Bookings", "Users", "Services", "Profile"];

  return (
    <View style={styles.page}>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.topBrand}>home<Text style={styles.topBrandAccent}>kind</Text></Text>
          <Text style={styles.roleCaption}>{user.role === "admin" ? "ADMIN CONSOLE" : `${user.role.toUpperCase()} SPACE`}</Text>
        </View>
        <Pressable onPress={onLogout} style={styles.avatar}>
          <Text style={styles.avatarText}>{user.name.slice(0, 1).toUpperCase()}</Text>
        </Pressable>
      </View>
      {!!error && (
        <Pressable onPress={() => setError("")} style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}  ×</Text>
        </Pressable>
      )}
      <ScrollView
        key={`${user.role}-${tab}`}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void loadData()} tintColor={palette.green} />}
        keyboardShouldPersistTaps="handled"
      >
        {user.role === "customer" && tab === "Home" && (
          <CustomerHome
            user={user}
            token={token}
            services={services}
            query={query}
            setQuery={setQuery}
            onBooked={loadData}
            setError={setError}
          />
        )}
        {user.role === "customer" && tab === "Bookings" && (
          <CustomerBookings bookings={bookings} payments={payments} token={token} onRefresh={loadData} setError={setError} />
        )}
        {user.role === "customer" && tab === "Payments" && <PaymentsList payments={payments} />}
        {tab === "Profile" && <ProfileScreen user={user} token={token} onUserUpdate={onUserUpdate} onLogout={onLogout} setError={setError} />}
        {user.role === "provider" && tab === "Home" && <ProviderHome user={user} bookings={bookings} />}
        {user.role === "provider" && tab === "Bookings" && (
          <ProviderBookings bookings={bookings} token={token} onRefresh={loadData} setError={setError} />
        )}
        {user.role === "admin" && tab === "Home" && (
          <AdminHome bookings={bookings} users={users} services={adminServices} payments={payments} overview={adminOverview} />
        )}
        {user.role === "admin" && tab === "Bookings" && (
          <AdminBookings bookings={bookings} users={users} token={token} onRefresh={loadData} setError={setError} />
        )}
        {user.role === "admin" && tab === "Users" && (
          <AdminUsers users={users} token={token} onRefresh={loadData} setError={setError} />
        )}
        {user.role === "admin" && tab === "Services" && (
          <AdminServices services={adminServices} token={token} onRefresh={loadData} setError={setError} />
        )}
        {loading && !services.length && !bookings.length && !users.length && tab !== "Home" && (
          <ActivityIndicator style={styles.inlineLoader} color={palette.green} />
        )}
      </ScrollView>
      <View style={styles.tabBar}>
        {tabs.map((item) => (
          <Pressable key={item} onPress={() => { setError(""); onTab(item); }} style={styles.tabItem}>
            <Text style={[styles.tabIcon, tab === item && styles.tabActive]}>{tabIcon(item)}</Text>
            <Text style={[styles.tabLabel, tab === item && styles.tabActive]}>{item}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function CustomerHome({
  user,
  token,
  services,
  query,
  setQuery,
  onBooked,
  setError,
}: {
  user: User;
  token: string;
  services: Service[];
  query: string;
  setQuery: (value: string) => void;
  onBooked: () => Promise<void>;
  setError: (message: string) => void;
}) {
  const [selected, setSelected] = useState<Service | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Chennai");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const categories = useMemo(() => ["All", ...Array.from(new Set(services.map((service) => service.category)))], [services]);
  const [category, setCategory] = useState("All");
  const visibleServices = category === "All" ? services : services.filter((service) => service.category === category);

  const book = async () => {
    if (!selected || !date.trim() || !time.trim() || !address.trim()) {
      setError("Choose a date, time, and address to book your service.");
      return;
    }
    const scheduled = new Date(`${date.trim()}T${time.trim()}:00`);
    if (Number.isNaN(scheduled.getTime())) {
      setError("Enter the date as YYYY-MM-DD and time as HH:MM.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api("/bookings", {
        method: "POST",
        token,
        body: {
          service_id: selected.id,
          scheduled_at: scheduled.toISOString(),
          address: `${address.trim()}, ${city}, Tamil Nadu, India`,
          notes,
        },
      });
      setSelected(null);
      setDate("");
      setTime("");
      setAddress("");
      setNotes("");
      await onBooked();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not place your booking.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <View>
      <View style={styles.hero}>
        <Text style={styles.heroEyebrow}>YOUR HOME, IN GOOD HANDS</Text>
        <Text style={styles.heroTitle}>Good morning,{`\n`}{user.name.split(" ")[0]}.</Text>
        <Text style={styles.heroSub}>What can we help you take care of today?</Text>
        <View style={styles.heroDecor}><Text style={styles.heroDecorText}>✳</Text></View>
      </View>
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput value={query} onChangeText={setQuery} placeholder="Try “plumbing” or “cleaning”" placeholderTextColor="#849087" style={styles.searchInput} />
      </View>
      <SectionHeading title="Explore services" subtitle="Little jobs, handled with care." />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        {categories.map((item) => (
          <Pressable key={item} onPress={() => setCategory(item)} style={[styles.chip, category === item && styles.chipSelected]}>
            <Text style={[styles.chipText, category === item && styles.chipTextSelected]}>{item}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <View style={styles.serviceGrid}>
        {visibleServices.map((service, index) => (
          <Pressable key={service.id} onPress={() => setSelected(service)} style={styles.serviceCard}>
            <View style={[styles.serviceIcon, { backgroundColor: serviceTint(index) }]}>
              <Text style={styles.serviceEmoji}>{serviceEmoji(service.category)}</Text>
            </View>
            <Text style={styles.serviceCategory}>{service.category.toUpperCase()}</Text>
            <Text style={styles.serviceName}>{service.name}</Text>
            <Text style={styles.serviceDescription} numberOfLines={2}>{service.description}</Text>
            <View style={styles.serviceBottom}>
              <Text style={styles.price}>From {formatINR(service.price)}</Text>
              <Text style={styles.arrow}>↗</Text>
            </View>
          </Pressable>
        ))}
        {!visibleServices.length && <EmptyState title="No services found" subtitle="Try another search or category." />}
      </View>
      {selected && (
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View><Text style={styles.eyebrow}>{selected.category.toUpperCase()}</Text><Text style={styles.modalTitle}>{selected.name}</Text></View>
              <Pressable onPress={() => setSelected(null)}><Text style={styles.closeButton}>×</Text></Pressable>
            </View>
            <Text style={styles.modalDescription}>{selected.description} · From {formatINR(selected.price)}</Text>
            <Field label="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} placeholder="2026-12-31" />
            <Field label="Time" value={time} onChangeText={setTime} placeholder="HH:MM (24 hour)" />
            <Field label="House / street / area" value={address} onChangeText={setAddress} placeholder="e.g. 12, Anna Nagar" />
            <Text style={styles.fieldLabel}>City or town · Tamil Nadu</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
              {TAMIL_NADU_CITIES.map((item) => (
                <Pressable key={item} onPress={() => setCity(item)} style={[styles.chip, city === item && styles.chipSelected]}>
                  <Text style={[styles.chipText, city === item && styles.chipTextSelected]}>{item}</Text>
                </Pressable>
              ))}
            </ScrollView>
            <Field label="Anything we should know? (optional)" value={notes} onChangeText={setNotes} placeholder="Add a note for your provider" />
            <ActionButton title="Request this service" onPress={book} busy={busy} />
          </View>
        </View>
      )}
    </View>
  );
}

function CustomerBookings({
  bookings,
  payments,
  token,
  onRefresh,
  setError,
}: {
  bookings: Booking[];
  payments: Payment[];
  token: string;
  onRefresh: () => Promise<void>;
  setError: (message: string) => void;
}) {
  const [busyId, setBusyId] = useState<number | null>(null);
  const cancelBooking = async (booking: Booking) => {
    setBusyId(booking.id);
    try {
      await api(`/bookings/${booking.id}/cancel`, { method: "PATCH", token });
      await onRefresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to cancel booking.");
    } finally {
      setBusyId(null);
    }
  };
  const recordPayment = async (booking: Booking, method: "cash" | "demo_online") => {
    setBusyId(booking.id);
    try {
      const result = await api<{ notice: string }>(`/bookings/${booking.id}/payment`, {
        method: "POST",
        token,
        body: { method },
      });
      setError(result.notice);
      await onRefresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to record payment.");
    } finally {
      setBusyId(null);
    }
  };
  return (
    <View>
      <PageIntro eyebrow="YOUR SCHEDULE" title="My bookings" subtitle="Keep track of every visit, from request to done." />
      {!bookings.length ? <EmptyState title="Your schedule is clear" subtitle="Book a service and it will appear here." /> :
        bookings.map((booking) => (
          <BookingCard key={booking.id} booking={booking} footer={
            <View style={styles.actionRow}>
              {["pending", "accepted"].includes(booking.status) && <SmallButton title="Cancel" kind="light" onPress={() => void cancelBooking(booking)} busy={busyId === booking.id} />}
              {!payments.some((payment) => payment.booking_id === booking.id) && !["cancelled", "rejected"].includes(booking.status) && (
                <>
                  <SmallButton title="Demo payment record" kind="green" onPress={() => void recordPayment(booking, "demo_online")} busy={busyId === booking.id} />
                  <SmallButton title="Choose cash" kind="light" onPress={() => void recordPayment(booking, "cash")} busy={busyId === booking.id} />
                </>
              )}
            </View>
          } />
        ))}
    </View>
  );
}

function PaymentsList({ payments }: { payments: Payment[] }) {
  return (
    <View>
      <PageIntro eyebrow="PAYMENT RECORDS" title="Payments" subtitle="A transparent record of your service payments." />
      <View style={styles.noticeCard}><Text style={styles.noticeIcon}>ⓘ</Text><Text style={styles.noticeText}>Demo payments are not charged. Choosing cash only records your preference.</Text></View>
      {!payments.length ? <EmptyState title="No payment records yet" subtitle="Choose cash or a demo record from a booking." /> :
        payments.map((payment) => (
          <View key={payment.id} style={styles.paymentCard}>
            <View style={styles.paymentIcon}><Text style={styles.serviceEmoji}>↗</Text></View>
            <View style={styles.flexOne}>
              <Text style={styles.cardTitle}>{payment.service_name}</Text>
              <Text style={styles.cardMeta}>Booking #{payment.booking_id} · {formatDate(payment.created_at)}</Text>
            </View>
            <View style={styles.paymentAmount}>
              <Text style={styles.price}>{formatINR(payment.amount)}</Text>
              <Text style={styles.paymentStatus}>{payment.method === "cash" ? "CASH SELECTED" : "DEMO ONLY"}</Text>
            </View>
          </View>
        ))}
    </View>
  );
}

function ProviderHome({ user, bookings }: { user: User; bookings: Booking[] }) {
  const openCount = bookings.filter((booking) => booking.status === "pending").length;
  const activeCount = bookings.filter((booking) => ["accepted", "in_progress"].includes(booking.status)).length;
  return (
    <View>
      <View style={[styles.hero, styles.providerHero]}>
        <Text style={styles.heroEyebrow}>PROVIDER WORKSPACE</Text>
        <Text style={styles.heroTitle}>Good work starts{`\n`}with you, {user.name.split(" ")[0]}.</Text>
        <Text style={styles.heroSub}>Here’s what’s happening with your jobs.</Text>
        <View style={styles.heroDecor}><Text style={styles.heroDecorText}>✳</Text></View>
      </View>
      <View style={styles.statsRow}>
        <StatCard label="OPEN REQUESTS" value={String(openCount)} tint={palette.orange} />
        <StatCard label="IN PROGRESS" value={String(activeCount)} tint={palette.pale} />
      </View>
      <PageIntro eyebrow="UP NEXT" title="Your work, your way" subtitle="Review new requests and update jobs as you go." />
      <View style={styles.noticeCard}><Text style={styles.noticeIcon}>✦</Text><Text style={styles.noticeText}>You’ll find new customer requests in the Bookings tab.</Text></View>
    </View>
  );
}

function ProviderBookings({
  bookings,
  token,
  onRefresh,
  setError,
}: {
  bookings: Booking[];
  token: string;
  onRefresh: () => Promise<void>;
  setError: (message: string) => void;
}) {
  const [busyId, setBusyId] = useState<number | null>(null);
  const act = async (booking: Booking, action: "accept" | "reject" | "start" | "complete") => {
    setBusyId(booking.id);
    try {
      await api(`/provider/bookings/${booking.id}`, { method: "PATCH", token, body: { action } });
      await onRefresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to update booking.");
    } finally {
      setBusyId(null);
    }
  };
  return (
    <View>
      <PageIntro eyebrow="YOUR JOBS" title="Bookings" subtitle="Manage requests and keep customers in the loop." />
      {!bookings.length ? <EmptyState title="No bookings yet" subtitle="New service requests will show up here." /> :
        bookings.map((booking) => (
          <BookingCard key={booking.id} booking={booking} footer={
            <View style={styles.actionRow}>
              {booking.status === "pending" && <SmallButton title="Accept" kind="green" onPress={() => void act(booking, "accept")} busy={busyId === booking.id} />}
              {booking.status === "pending" && <SmallButton title="Decline" kind="light" onPress={() => void act(booking, "reject")} busy={busyId === booking.id} />}
              {booking.status === "accepted" && <SmallButton title="Start job" kind="light" onPress={() => void act(booking, "start")} busy={busyId === booking.id} />}
              {["accepted", "in_progress"].includes(booking.status) && <SmallButton title="Mark complete" kind="green" onPress={() => void act(booking, "complete")} busy={busyId === booking.id} />}
            </View>
          } />
        ))}
    </View>
  );
}

function AdminHome({
  bookings,
  users,
  services,
  payments,
  overview,
}: {
  bookings: Booking[];
  users: User[];
  services: Service[];
  payments: Payment[];
  overview: AdminOverview | null;
}) {
  const providers = users.filter((item) => item.role === "provider").length;
  return (
    <View>
      <View style={[styles.hero, styles.adminHero]}>
        <Text style={styles.heroEyebrow}>PLATFORM OVERVIEW</Text>
        <Text style={styles.heroTitle}>A clear view{`\n`}of the whole picture.</Text>
        <Text style={styles.heroSub}>Manage people, services, and bookings in one place.</Text>
        <View style={styles.heroDecor}><Text style={styles.heroDecorText}>✳</Text></View>
      </View>
      <View style={styles.statsGrid}>
        <StatCard label="TOTAL BOOKINGS" value={String(overview?.bookings ?? bookings.length)} tint={palette.pale} />
        <StatCard label="CUSTOMERS" value={String(overview?.customers ?? users.filter((item) => item.role === "customer").length)} tint="#e8eefb" />
        <StatCard label="PROVIDERS" value={String(overview?.providers ?? providers)} tint={palette.orange} />
        <StatCard label="SERVICES" value={String(services.length)} tint="#f5eafa" />
      </View>
      <View style={styles.noticeCard}><Text style={styles.noticeIcon}>▤</Text><Text style={styles.noticeText}>
        {overview?.demo_payment_records ?? payments.filter((payment) => payment.method === "demo_online").length} demo records · {overview?.cash_payment_selections ?? payments.filter((payment) => payment.method === "cash").length} cash selections. No live charges are processed.
      </Text></View>
      <PageIntro eyebrow="ADMIN TOOLS" title="Everything in reach" subtitle="Use the tabs below to manage each part of the service." />
    </View>
  );
}

function AdminBookings({
  bookings,
  users,
  token,
  onRefresh,
  setError,
}: {
  bookings: Booking[];
  users: User[];
  token: string;
  onRefresh: () => Promise<void>;
  setError: (message: string) => void;
}) {
  const [providerIds, setProviderIds] = useState<Record<number, string>>({});
  const [busyId, setBusyId] = useState<number | null>(null);
  const providers = users.filter((item) => item.role === "provider" && item.is_active);
  const update = async (booking: Booking, values: { provider_id?: number | null; status?: string }) => {
    setBusyId(booking.id);
    try {
      await api(`/admin/bookings/${booking.id}`, { method: "PATCH", token, body: values });
      await onRefresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to update booking.");
    } finally {
      setBusyId(null);
    }
  };
  return (
    <View>
      <PageIntro eyebrow="OPERATIONS" title="All bookings" subtitle="Track requests and assign active providers." />
      {!bookings.length ? <EmptyState title="No bookings yet" subtitle="Customer requests will appear here." /> :
        bookings.map((booking) => {
          const providerText = providerIds[booking.id] ?? (booking.provider_id ? String(booking.provider_id) : "");
          return (
            <BookingCard key={booking.id} booking={booking} footer={
              <View style={{ gap: 10 }}>
                <View style={styles.adminAssignRow}>
                  <TextInput
                    value={providerText}
                    onChangeText={(value) => setProviderIds((current) => ({ ...current, [booking.id]: value }))}
                    placeholder="Provider ID"
                    keyboardType="number-pad"
                    style={[styles.input, styles.providerIdInput]}
                  />
                  <SmallButton
                    title="Assign"
                    kind="green"
                    busy={busyId === booking.id}
                    onPress={() => {
                      const id = Number(providerText);
                      if (!providerText.trim() || !Number.isInteger(id)) {
                        setError("Enter a valid active provider ID.");
                        return;
                      }
                      void update(booking, { provider_id: id, status: booking.status === "pending" ? "accepted" : booking.status });
                    }}
                  />
                  {booking.provider_id !== null && <SmallButton title="Unassign" kind="light" busy={busyId === booking.id} onPress={() => void update(booking, { provider_id: null })} />}
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.actionRow}>
                  {(["pending", "accepted", "in_progress", "rejected", "completed", "cancelled"] as const).map((status) => (
                    <SmallButton key={status} title={status} kind={booking.status === status ? "green" : "light"} busy={busyId === booking.id} onPress={() => void update(booking, { status })} />
                  ))}
                </ScrollView>
                {providers.length === 0 && <Text style={styles.helperText}>Add an active provider before assigning this booking.</Text>}
              </View>
            } />
          );
        })}
    </View>
  );
}

function AdminUsers({
  users,
  token,
  onRefresh,
  setError,
}: {
  users: User[];
  token: string;
  onRefresh: () => Promise<void>;
  setError: (message: string) => void;
}) {
  const [busyId, setBusyId] = useState<number | null>(null);
  const toggle = async (user: User) => {
    setBusyId(user.id);
    try {
      await api(`/admin/users/${user.id}`, { method: "PATCH", token, body: { is_active: !user.is_active } });
      await onRefresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to update account.");
    } finally {
      setBusyId(null);
    }
  };
  return (
    <View>
      <PageIntro eyebrow="PEOPLE" title="User accounts" subtitle={`${users.length} accounts across the platform.`} />
      {users.map((item) => (
        <View key={item.id} style={styles.userCard}>
          <View style={styles.userAvatar}><Text style={styles.avatarText}>{item.name.slice(0, 1).toUpperCase()}</Text></View>
          <View style={styles.flexOne}>
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardMeta}>{item.email}</Text>
            <Text style={styles.userRole}>{item.role.toUpperCase()} · {item.is_active ? "ACTIVE" : "DISABLED"}</Text>
          </View>
          <SmallButton title={item.is_active ? "Disable" : "Enable"} kind="light" busy={busyId === item.id} onPress={() => void toggle(item)} />
        </View>
      ))}
    </View>
  );
}

function AdminServices({
  services,
  token,
  onRefresh,
  setError,
}: {
  services: Service[];
  token: string;
  onRefresh: () => Promise<void>;
  setError: (message: string) => void;
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try {
      await api("/admin/services", { method: "POST", token, body: { name, category, price: Number(price), description } });
      setName("");
      setCategory("");
      setPrice("");
      setDescription("");
      await onRefresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to add service.");
    } finally {
      setBusy(false);
    }
  };
  const toggle = async (service: Service) => {
    try {
      await api(`/admin/services/${service.id}`, { method: "PATCH", token, body: { active: !service.active } });
      await onRefresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to update service.");
    }
  };
  return (
    <View>
      <PageIntro eyebrow="CATALOG" title="Services" subtitle="Keep your local service catalog up to date." />
      <View style={styles.formCard}>
        <Text style={styles.sectionTitle}>Add a service</Text>
        <Field label="Service name" value={name} onChangeText={setName} placeholder="Window cleaning" />
        <View style={styles.twoFields}>
          <View style={styles.flexOne}><Field label="Category" value={category} onChangeText={setCategory} placeholder="Cleaning" /></View>
          <View style={styles.flexOne}>          <Field label="Starting price (₹)" value={price} onChangeText={setPrice} placeholder="500" keyboardType="decimal-pad" /></View>
        </View>
        <Field label="Description" value={description} onChangeText={setDescription} placeholder="What customers can expect" />
        <ActionButton title="Add service" onPress={save} busy={busy} />
      </View>
      <SectionHeading title="Service catalog" subtitle={`${services.filter((service) => service.active).length} currently visible to customers`} />
      {services.map((service) => (
        <View key={service.id} style={styles.serviceAdminCard}>
          <View style={styles.serviceIcon}><Text style={styles.serviceEmoji}>{serviceEmoji(service.category)}</Text></View>
          <View style={styles.flexOne}>
            <Text style={styles.cardTitle}>{service.name}</Text>
            <Text style={styles.cardMeta}>{service.category} · From {formatINR(service.price)} · {service.active ? "Active" : "Hidden"}</Text>
          </View>
          <SmallButton title={service.active ? "Hide" : "Show"} kind="light" onPress={() => void toggle(service)} />
        </View>
      ))}
    </View>
  );
}

function ProfileScreen({
  user,
  token,
  onUserUpdate,
  onLogout,
  setError,
}: {
  user: User;
  token: string;
  onUserUpdate: (user: User) => void;
  onLogout: () => void;
  setError: (message: string) => void;
}) {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    setError("");
    try {
      const response = await api<{ user: User }>("/me", {
        method: "PATCH",
        token,
        body: {
          name,
          phone,
          ...(currentPassword || newPassword ? { current_password: currentPassword, new_password: newPassword } : {}),
        },
      });
      onUserUpdate(response.user);
      setCurrentPassword("");
      setNewPassword("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to update your profile.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <View>
      <PageIntro eyebrow="YOUR ACCOUNT" title="Profile" subtitle="Keep your contact details up to date." />
      <View style={styles.formCard}>
        <View style={styles.profileIdentity}>
          <View style={styles.profileAvatar}><Text style={styles.profileAvatarText}>{user.name.slice(0, 1).toUpperCase()}</Text></View>
          <View style={styles.flexOne}>
            <Text style={styles.cardTitle}>{user.name}</Text>
            <Text style={styles.cardMeta}>{user.email}</Text>
            <Text style={styles.userRole}>{user.role.toUpperCase()}</Text>
          </View>
        </View>
        <Field label="Full name" value={name} onChangeText={setName} placeholder="Your name" />
        <Field label="Phone number (+91)" value={phone} onChangeText={setPhone} placeholder="+91 98765 43210" keyboardType="phone-pad" />
        <Field label="Current password (to change password)" value={currentPassword} onChangeText={setCurrentPassword} placeholder="Current password" secureTextEntry />
        <Field label="New password" value={newPassword} onChangeText={setNewPassword} placeholder="At least 8 characters" secureTextEntry />
        <ActionButton title="Save changes" onPress={save} busy={busy} />
      </View>
      <Pressable onPress={onLogout} style={styles.logoutButton}>
        <Text style={styles.logoutText}>Sign out</Text>
      </Pressable>
    </View>
  );
}

function BookingCard({ booking, footer }: { booking: Booking; footer?: React.ReactNode }) {
  return (
    <View style={styles.bookingCard}>
      <View style={styles.bookingTop}>
        <View style={styles.flexOne}>
          <Text style={styles.eyebrow}>{booking.service_name.toUpperCase()}</Text>
          <Text style={styles.cardTitle}>{formatDate(booking.scheduled_at)}</Text>
        </View>
        <StatusPill status={booking.status} />
      </View>
      <View style={styles.bookingInfo}>
        <InfoLine icon="◷" value={formatTime(booking.scheduled_at)} />
        <InfoLine icon="⌖" value={booking.address} />
        {booking.customer_name && <InfoLine icon="○" value={`Customer: ${booking.customer_name}`} />}
        {booking.provider_name && <InfoLine icon="✦" value={`Provider: ${booking.provider_name}`} />}
        {booking.notes ? <InfoLine icon="✎" value={booking.notes} /> : null}
      </View>
      <View style={styles.bookingBottom}>
        <Text style={styles.price}>{formatINR(booking.price)}</Text>
        <Text style={styles.cardMeta}>Booking #{booking.id}</Text>
      </View>
      {footer ? <View style={styles.bookingFooter}>{footer}</View> : null}
    </View>
  );
}

function Field({
  label,
  ...props
}: React.ComponentProps<typeof TextInput> & { label: string }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        {...props}
        style={[styles.input, props.style]}
        placeholderTextColor="#9aa49c"
        autoCapitalize={props.autoCapitalize ?? "sentences"}
      />
    </View>
  );
}

function ActionButton({ title, onPress, busy }: { title: string; onPress: () => void; busy?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={busy} style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed, busy && styles.disabled]}>
      {busy ? <ActivityIndicator color={palette.white} /> : <Text style={styles.primaryButtonText}>{title}</Text>}
    </Pressable>
  );
}

function SmallButton({
  title,
  onPress,
  busy,
  kind,
}: {
  title: string;
  onPress: () => void;
  busy?: boolean;
  kind: "green" | "light";
}) {
  return (
    <Pressable onPress={onPress} disabled={busy} style={[styles.smallButton, kind === "green" ? styles.smallButtonGreen : styles.smallButtonLight, busy && styles.disabled]}>
      {busy ? <ActivityIndicator size="small" color={kind === "green" ? palette.white : palette.green} /> : (
        <Text style={[styles.smallButtonText, kind === "green" && styles.smallButtonTextGreen]}>{title}</Text>
      )}
    </Pressable>
  );
}

function SectionHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionSubtitle}>{subtitle}</Text>
    </View>
  );
}

function PageIntro({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return (
    <View style={styles.pageIntro}>
      <Text style={styles.eyebrow}>{eyebrow}</Text>
      <Text style={styles.pageTitle}>{title}</Text>
      <Text style={styles.pageSubtitle}>{subtitle}</Text>
    </View>
  );
}

function StatusPill({ status }: { status: string }) {
  const tint = status === "accepted" || status === "completed" ? styles.statusGreen : status === "pending" ? styles.statusOrange : styles.statusGray;
  return <View style={[styles.statusPill, tint]}><Text style={styles.statusText}>{status.replace("_", " ")}</Text></View>;
}

function StatCard({ label, value, tint }: { label: string; value: string; tint: string }) {
  return (
    <View style={[styles.statCard, { backgroundColor: tint }]}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function EmptyState({ title, subtitle }: { title: string; subtitle: string }) {
  return <View style={styles.emptyState}><Text style={styles.emptyGlyph}>✳</Text><Text style={styles.emptyTitle}>{title}</Text><Text style={styles.emptySubtitle}>{subtitle}</Text></View>;
}

function InfoLine({ icon, value }: { icon: string; value: string }) {
  return <View style={styles.infoLine}><Text style={styles.infoIcon}>{icon}</Text><Text style={styles.infoText}>{value}</Text></View>;
}

function tabIcon(tab: Tab) {
  const icons: Record<Tab, string> = { Home: "⌂", Bookings: "▣", Payments: "↗", Users: "◉", Services: "✳", Profile: "○" };
  return icons[tab];
}

function serviceEmoji(category: string) {
  const key = category.toLowerCase();
  if (key.includes("clean")) return "✧";
  if (key.includes("plumb")) return "⌁";
  if (key.includes("electric")) return "ϟ";
  if (key.includes("appliance")) return "❄";
  if (key.includes("paint")) return "◒";
  return "⌘";
}

function serviceTint(index: number) {
  return ["#e8f1e8", "#f7eddc", "#e7edf8", "#e7f1f0", "#f4e9f4", "#f7eadf"][index % 6];
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function formatTime(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

function formatINR(amount: number) {
  return `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(amount)}`;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: palette.canvas },
  loading: { flex: 1, alignItems: "center", justifyContent: "center", gap: 14, backgroundColor: palette.canvas },
  muted: { color: palette.muted, fontSize: 14 },
  authPage: { flex: 1, backgroundColor: palette.canvas },
  authContent: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 24, paddingVertical: 36 },
  brandMark: { width: 52, height: 52, borderRadius: 18, backgroundColor: palette.green, alignItems: "center", justifyContent: "center", marginBottom: 22 },
  brandGlyph: { color: palette.white, fontSize: 30, fontWeight: "700" },
  eyebrow: { color: palette.green, letterSpacing: 1.5, fontSize: 10, fontWeight: "800" },
  authTitle: { color: palette.ink, fontSize: 38, fontWeight: "700", lineHeight: 43, marginTop: 12, letterSpacing: -1.2 },
  authSubtitle: { color: palette.muted, fontSize: 15, lineHeight: 22, marginTop: 10, marginBottom: 26 },
  authCard: { padding: 20, backgroundColor: palette.white, borderRadius: 20, borderColor: palette.border, borderWidth: 1 },
  sectionTitle: { color: palette.ink, fontSize: 19, fontWeight: "700", letterSpacing: -0.3 },
  fieldWrap: { marginTop: 14, flex: 1 },
  fieldLabel: { color: "#46564c", fontSize: 12, fontWeight: "700", marginBottom: 7 },
  input: { height: 48, borderRadius: 11, borderWidth: 1, borderColor: palette.border, paddingHorizontal: 13, fontSize: 14, color: palette.ink, backgroundColor: "#fff" },
  roleChoice: { flexDirection: "row", backgroundColor: palette.canvas, padding: 4, borderRadius: 11, marginTop: 2 },
  roleOption: { flex: 1, height: 37, borderRadius: 8, justifyContent: "center", alignItems: "center" },
  roleOptionSelected: { backgroundColor: palette.white, elevation: 1 },
  roleOptionText: { color: palette.muted, fontSize: 13, fontWeight: "600" },
  roleOptionTextSelected: { color: palette.green, fontWeight: "700" },
  primaryButton: { backgroundColor: palette.green, borderRadius: 12, minHeight: 50, alignItems: "center", justifyContent: "center", marginTop: 20, paddingHorizontal: 18 },
  primaryButtonText: { color: palette.white, fontWeight: "700", fontSize: 15 },
  pressed: { opacity: 0.88 },
  disabled: { opacity: 0.65 },
  switchAuth: { textAlign: "center", color: palette.green, fontWeight: "700", fontSize: 13, marginTop: 18, padding: 5 },
  errorText: { color: palette.red, fontSize: 13, lineHeight: 18, marginTop: 12 },
  authFootnote: { color: palette.muted, fontSize: 12, textAlign: "center", marginTop: 24 },
  topBar: { height: 72, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 22, backgroundColor: palette.canvas },
  topBrand: { color: palette.ink, fontSize: 20, fontWeight: "800", letterSpacing: -0.8 },
  topBrandAccent: { color: palette.green },
  roleCaption: { color: palette.muted, fontSize: 9, fontWeight: "700", letterSpacing: 1.2, marginTop: 2 },
  avatar: { width: 39, height: 39, borderRadius: 14, backgroundColor: palette.pale, alignItems: "center", justifyContent: "center" },
  avatarText: { color: palette.green, fontSize: 15, fontWeight: "800" },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 28 },
  tabBar: { height: 70, flexDirection: "row", backgroundColor: palette.white, borderTopColor: palette.border, borderTopWidth: 1, paddingBottom: Platform.OS === "ios" ? 9 : 2 },
  tabItem: { flex: 1, alignItems: "center", justifyContent: "center", gap: 3 },
  tabIcon: { color: "#929c95", fontSize: 20, lineHeight: 23, fontWeight: "600" },
  tabLabel: { color: "#929c95", fontSize: 10, fontWeight: "600" },
  tabActive: { color: palette.green, fontWeight: "800" },
  hero: { minHeight: 208, backgroundColor: "#e7f0e5", borderRadius: 22, padding: 21, justifyContent: "center", overflow: "hidden", marginTop: 4 },
  providerHero: { backgroundColor: "#f3ead9" },
  adminHero: { backgroundColor: "#e5edf1" },
  heroEyebrow: { color: palette.green, fontSize: 9, fontWeight: "800", letterSpacing: 1.6 },
  heroTitle: { color: palette.ink, fontSize: 29, lineHeight: 34, letterSpacing: -0.8, fontWeight: "700", marginTop: 11 },
  heroSub: { color: "#5c6e63", fontSize: 13, lineHeight: 19, marginTop: 8, maxWidth: "82%" },
  heroDecor: { position: "absolute", right: -17, bottom: -30, width: 126, height: 126, borderRadius: 63, backgroundColor: "rgba(255,255,255,0.42)", alignItems: "center", justifyContent: "center" },
  heroDecorText: { color: "rgba(30,117,88,0.42)", fontSize: 76 },
  searchBox: { height: 50, flexDirection: "row", alignItems: "center", backgroundColor: palette.white, borderRadius: 13, borderColor: palette.border, borderWidth: 1, marginTop: 17, paddingHorizontal: 14 },
  searchIcon: { color: palette.green, fontSize: 26, marginRight: 9 },
  searchInput: { flex: 1, fontSize: 13, color: palette.ink, height: "100%" },
  sectionHeading: { marginTop: 25, marginBottom: 13 },
  sectionSubtitle: { fontSize: 12, color: palette.muted, marginTop: 4 },
  chipRow: { gap: 8, paddingVertical: 1 },
  chip: { paddingHorizontal: 14, height: 32, borderRadius: 20, backgroundColor: palette.white, borderColor: palette.border, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  chipSelected: { backgroundColor: palette.green, borderColor: palette.green },
  chipText: { color: palette.muted, fontSize: 11, fontWeight: "600" },
  chipTextSelected: { color: palette.white },
  serviceGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginTop: 14 },
  serviceCard: { width: "48.2%", backgroundColor: palette.white, borderRadius: 16, padding: 13, borderWidth: 1, borderColor: palette.border, marginBottom: 12, minHeight: 187 },
  serviceIcon: { width: 40, height: 40, borderRadius: 13, alignItems: "center", justifyContent: "center", marginBottom: 12 },
  serviceEmoji: { color: palette.green, fontSize: 21, fontWeight: "600" },
  serviceCategory: { color: palette.muted, fontSize: 8, letterSpacing: 1.1, fontWeight: "800" },
  serviceName: { color: palette.ink, fontSize: 14, fontWeight: "700", marginTop: 5 },
  serviceDescription: { color: palette.muted, fontSize: 10, lineHeight: 15, marginTop: 5, minHeight: 30 },
  serviceBottom: { marginTop: "auto", paddingTop: 11, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  price: { color: palette.greenDark, fontWeight: "800", fontSize: 13 },
  arrow: { color: palette.green, fontSize: 17 },
  modalBackdrop: { position: "absolute", top: -80, left: -20, right: -20, bottom: -80, backgroundColor: "rgba(22,35,28,0.46)", justifyContent: "center", padding: 18, zIndex: 5 },
  modalCard: { backgroundColor: palette.white, borderRadius: 20, padding: 20, maxHeight: "95%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  modalTitle: { color: palette.ink, fontSize: 23, fontWeight: "700", marginTop: 5 },
  closeButton: { fontSize: 28, color: palette.muted, lineHeight: 30, paddingHorizontal: 5 },
  modalDescription: { color: palette.muted, lineHeight: 20, fontSize: 13, marginTop: 7, marginBottom: 2 },
  pageIntro: { paddingTop: 17, paddingBottom: 18 },
  pageTitle: { color: palette.ink, fontSize: 29, fontWeight: "700", letterSpacing: -0.8, marginTop: 7 },
  pageSubtitle: { color: palette.muted, fontSize: 13, lineHeight: 19, marginTop: 5 },
  emptyState: { alignItems: "center", backgroundColor: palette.white, borderRadius: 17, padding: 28, marginTop: 6, borderWidth: 1, borderColor: palette.border },
  emptyGlyph: { color: palette.green, fontSize: 28, marginBottom: 9 },
  emptyTitle: { color: palette.ink, fontSize: 16, fontWeight: "700" },
  emptySubtitle: { color: palette.muted, fontSize: 12, marginTop: 5, textAlign: "center", lineHeight: 18 },
  bookingCard: { backgroundColor: palette.white, borderRadius: 16, borderWidth: 1, borderColor: palette.border, padding: 15, marginBottom: 12 },
  bookingTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 8 },
  cardTitle: { color: palette.ink, fontSize: 15, fontWeight: "700", marginTop: 4 },
  cardMeta: { color: palette.muted, fontSize: 11, marginTop: 4, lineHeight: 16 },
  statusPill: { paddingHorizontal: 9, paddingVertical: 5, borderRadius: 20 },
  statusGreen: { backgroundColor: "#e4f2e9" },
  statusOrange: { backgroundColor: "#fff0d6" },
  statusGray: { backgroundColor: "#edf0ed" },
  statusText: { color: "#45544b", fontSize: 9, fontWeight: "800", textTransform: "uppercase" },
  bookingInfo: { borderTopWidth: 1, borderTopColor: "#eff1ed", marginTop: 12, paddingTop: 10, gap: 8 },
  infoLine: { flexDirection: "row", gap: 8, alignItems: "flex-start" },
  infoIcon: { color: palette.green, width: 16, fontSize: 13 },
  infoText: { flex: 1, color: "#617067", fontSize: 12, lineHeight: 17 },
  bookingBottom: { borderTopColor: "#eff1ed", borderTopWidth: 1, marginTop: 12, paddingTop: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  bookingFooter: { marginTop: 12 },
  actionRow: { flexDirection: "row", gap: 8, flexWrap: "wrap", alignItems: "center" },
  smallButton: { borderRadius: 9, minHeight: 34, paddingHorizontal: 12, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  smallButtonGreen: { backgroundColor: palette.green, borderColor: palette.green },
  smallButtonLight: { backgroundColor: palette.white, borderColor: palette.border },
  smallButtonText: { color: "#55635a", fontSize: 11, fontWeight: "700", textTransform: "capitalize" },
  smallButtonTextGreen: { color: palette.white },
  noticeCard: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#eaf2eb", padding: 14, borderRadius: 13, marginVertical: 10 },
  noticeIcon: { color: palette.green, fontSize: 17, fontWeight: "700" },
  noticeText: { color: "#486052", fontSize: 12, lineHeight: 17, flex: 1 },
  paymentCard: { flexDirection: "row", alignItems: "center", padding: 13, backgroundColor: palette.white, borderWidth: 1, borderColor: palette.border, borderRadius: 15, marginBottom: 10, gap: 11 },
  paymentIcon: { height: 43, width: 43, borderRadius: 14, backgroundColor: palette.pale, alignItems: "center", justifyContent: "center" },
  flexOne: { flex: 1 },
  paymentAmount: { alignItems: "flex-end" },
  paymentStatus: { color: palette.green, fontSize: 8, fontWeight: "800", letterSpacing: 1, marginTop: 4 },
  statsRow: { flexDirection: "row", gap: 11, marginTop: 15 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 10, marginTop: 15 },
  statCard: { minHeight: 96, flex: 1, minWidth: "46%", borderRadius: 15, padding: 15, justifyContent: "center" },
  statValue: { color: palette.ink, fontSize: 28, fontWeight: "700" },
  statLabel: { color: palette.muted, fontSize: 9, fontWeight: "800", letterSpacing: 1, marginTop: 4 },
  userCard: { backgroundColor: palette.white, borderRadius: 14, padding: 12, flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 9, borderWidth: 1, borderColor: palette.border },
  userAvatar: { width: 39, height: 39, borderRadius: 13, backgroundColor: palette.pale, alignItems: "center", justifyContent: "center" },
  userRole: { color: palette.green, fontSize: 8, fontWeight: "800", marginTop: 5, letterSpacing: 0.7 },
  formCard: { padding: 15, backgroundColor: palette.white, borderWidth: 1, borderColor: palette.border, borderRadius: 16, marginBottom: 10 },
  twoFields: { flexDirection: "row", gap: 10 },
  serviceAdminCard: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12, backgroundColor: palette.white, borderWidth: 1, borderColor: palette.border, borderRadius: 14, marginBottom: 9 },
  profileIdentity: { flexDirection: "row", gap: 12, alignItems: "center", paddingBottom: 9 },
  profileAvatar: { width: 52, height: 52, borderRadius: 18, backgroundColor: palette.pale, alignItems: "center", justifyContent: "center" },
  profileAvatarText: { color: palette.green, fontSize: 20, fontWeight: "800" },
  logoutButton: { backgroundColor: palette.white, borderWidth: 1, borderColor: palette.border, borderRadius: 12, minHeight: 48, justifyContent: "center", alignItems: "center", marginTop: 9 },
  logoutText: { color: palette.red, fontSize: 14, fontWeight: "700" },
  adminAssignRow: { flexDirection: "row", gap: 7, alignItems: "center" },
  providerIdInput: { flex: 1, height: 36 },
  helperText: { color: palette.muted, fontSize: 11 },
  errorBanner: { backgroundColor: "#fff0ed", marginHorizontal: 18, paddingHorizontal: 13, paddingVertical: 10, borderRadius: 10 },
  inlineLoader: { marginTop: 30 },
});
