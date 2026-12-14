import { Route, Switch, useLocation } from "wouter";
import { useEffect, lazy, Suspense } from "react";
import { Provider } from "./components/provider";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";
import { loadSettings, waUrl } from "./lib/settings";

// Storefront pages (eager — carregam na visita inicial)
import Index from "./pages/index";
import ColecaoCamisas from "./pages/colecao-camisas";
import Products from "./pages/products";
import ProductDetail from "./pages/product-detail";
import Cart from "./pages/cart";
import Schools from "./pages/schools";
import Personalizados from "./pages/personalizados";
import Contact from "./pages/contact";
import Definicoes from "./pages/definicoes";
import NotFound from "./pages/not-found";

// Admin pages (lazy — só carregam se o utilizador for ao /admin)
const AdminLogin        = lazy(() => import("./pages/admin-login"));
const AdminLayout       = lazy(() => import("./pages/admin-layout"));
const AdminDashboard    = lazy(() => import("./pages/admin-dashboard"));
const AdminProducts     = lazy(() => import("./pages/admin-products"));
const AdminCategories   = lazy(() => import("./pages/admin-categories"));
const AdminOrders       = lazy(() => import("./pages/admin-orders"));
const AdminUsers        = lazy(() => import("./pages/admin-users"));
const AdminCustomization = lazy(() => import("./pages/admin-customization"));
const AdminCustomOrders = lazy(() => import("./pages/admin-custom-orders"));

// Layout components
import Navbar from "./components/Navbar";
import BottomNav from "./components/BottomNav";
import Footer from "./components/Footer";

const PAGE_TITLES: Record<string, string> = {
  "/produtos":        "Produtos",
  "/colecao-escolar": "Coleção escolar",
  "/carrinho":        "Carrinho",
  "/escolas":         "Escolas",
  "/personalizados":  "Personalizados",
  "/contacto":        "Contacto",
  "/definicoes":      "Definições",
};

// Pages that show back arrow instead of hamburger
const BACK_PAGES = ["/carrinho", "/escolas", "/personalizados", "/contacto", "/definicoes"];

// Scroll to top on route change
function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location]);
  return null;
}

function WhatsAppFAB() {
  const [location] = useLocation();
  if (location === "/carrinho") return null;
  return (
    <a
      href={waUrl("Olá! Tenho uma questão sobre os vossos uniformes.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contactar via WhatsApp"
      className="fixed bottom-20 lg:bottom-6 right-4 lg:right-8 z-40 flex items-center justify-center w-13 h-13 rounded-full shadow-lg transition-transform active:scale-95 hover:scale-105"
      style={{ background: "#25D366", width: 52, height: 52 }}
    >
      <svg viewBox="0 0 24 24" width="26" height="26" fill="white" xmlns="http://www.w3.org/2000/svg">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
        <path d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.659 1.438 5.168L2 22l4.978-1.41A9.935 9.935 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18a7.946 7.946 0 01-4.075-1.124l-.292-.174-3.035.859.86-3.12-.19-.31A7.94 7.94 0 014 12c0-4.411 3.589-8 8-8s8 3.589 8 8-3.589 8-8 8z"/>
      </svg>
    </a>
  );
}

function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const isDetail = location.startsWith("/produto/");
  const title = !isDetail ? (PAGE_TITLES[location] || undefined) : undefined;
  const showBack = BACK_PAGES.some((p) => location === p || location.startsWith(p + "/"));

  if (isDetail) {
    return (
      <>
        <main>{children}</main>
        <Footer compactOnMobile />
        <WhatsAppFAB />
        <BottomNav />
      </>
    );
  }

  return (
    <>
      <Navbar title={title} back={showBack ? "/" : undefined} />
      <main>{children}</main>
      <Footer compactOnMobile={location === "/carrinho" || location === "/personalizados"} />
      <WhatsAppFAB />
      <BottomNav />
    </>
  );
}

function AdminFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-6 h-6 border-2 border-gray-300 border-t-gray-800 rounded-full animate-spin" />
    </div>
  );
}

function AdminRoutes() {
  return (
    <Suspense fallback={<AdminFallback />}>
      <Switch>
        <Route path="/admin/login" component={AdminLogin} />
        <Route path="/admin">
          {() => <AdminLayout><AdminDashboard /></AdminLayout>}
        </Route>
        <Route path="/admin/produtos">
          {() => <AdminLayout><AdminProducts /></AdminLayout>}
        </Route>
        <Route path="/admin/categorias">
          {() => <AdminLayout><AdminCategories /></AdminLayout>}
        </Route>
        <Route path="/admin/encomendas">
          {() => <AdminLayout><AdminOrders /></AdminLayout>}
        </Route>
        <Route path="/admin/utilizadores">
          {() => <AdminLayout><AdminUsers /></AdminLayout>}
        </Route>
        <Route path="/admin/personalizacao">
          {() => <AdminLayout><AdminCustomization /></AdminLayout>}
        </Route>
        <Route path="/admin/personalizados">
          {() => <AdminLayout><AdminCustomOrders /></AdminLayout>}
        </Route>
      </Switch>
    </Suspense>
  );
}

function AppRoutes() {
  const [location] = useLocation();
  if (location.startsWith("/admin")) return <AdminRoutes />;

  return (
    <StorefrontLayout>
      <Switch>
        <Route path="/" component={Index} />
        <Route path="/produtos" component={Products} />
        <Route path="/colecao-escolar" component={ColecaoCamisas} />
        <Route path="/produto/:id" component={ProductDetail} />
        <Route path="/carrinho" component={Cart} />
        <Route path="/escolas" component={Schools} />
        <Route path="/personalizados" component={Personalizados} />
        <Route path="/contacto" component={Contact} />
        <Route path="/definicoes" component={Definicoes} />
        <Route path="/definicoes/:sub" component={Definicoes} />
        <Route component={NotFound} />
      </Switch>
    </StorefrontLayout>
  );
}

function App() {
  useEffect(() => { loadSettings(); }, []);
  return (
    <Provider>
      <ScrollToTop />
      <AppRoutes />
      {import.meta.env.DEV && <AgentFeedback />}
      {null}
    </Provider>
  );
}

export default App;
