import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { userHasRole } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useCompany } from "@/hooks/use-company";
import { useActiveLocation } from "@/hooks/use-active-location";
import LocationPickerDialog from "@/components/LocationPickerDialog";
import {
  Search, CreditCard, Receipt, Printer, ShoppingCart, Package, Moon, Sun, Wrench, Zap,
} from "lucide-react";
import { useTheme } from "@/hooks/use-theme";
import { formatDate, getCurrencySymbol } from "@/lib/formatHelpers";
import POSCart, { type CartItem } from "@/components/pos/POSCart";
import POSRepairTab from "@/components/pos/POSRepairTab";
import POSCategoryBrowser from "@/components/pos/POSCategoryBrowser";

type Product = {
  id: string;
  name: string;
  price: number;
  category: string | null;
  warehouse_type: string;
  barcode: string | null;
};

const POS = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { slug } = useParams<{ slug?: string }>();
  const loginPath = slug ? `/${slug}` : "/admin/login";
  const { theme, toggleTheme } = useTheme();
  const { company, locationNames } = useCompany();
  const { activeLocation, setActiveLocation, needsSelection } = useActiveLocation();
  const brandName = company?.name || "";
  const cur = getCurrencySymbol(company);
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const selectedLocation = activeLocation;
  const setSelectedLocation = (loc: string) => setActiveLocation(loc);
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastOrder, setLastOrder] = useState<{ items: CartItem[]; total: number; method: string; date: Date; repairIds: string[]; orderDiscount?: number } | null>(null);
  const [activeTab, setActiveTab] = useState("products");
  const [orderDiscount, setOrderDiscount] = useState(0);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { navigate(loginPath); return; }
      const isAdmin = await userHasRole(session.user.id, "admin");
      if (!isAdmin) navigate(loginPath);
    })();
  }, [navigate, loginPath]);

  useEffect(() => {
    if (needsSelection) setPickerOpen(true);
  }, [needsSelection]);

  const fetchProducts = async () => {
    const { data } = await supabase
      .from("inventory")
      .select("id, name, price, category, warehouse_type, barcode")
      .order("name");
    if (data) setProducts(data);
  };

  const filteredProducts = search.trim()
    ? products.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        (p.barcode && p.barcode.includes(search))
      )
    : [];

  const addInventoryProduct = useCallback((product: Product) => {
    setCart(prev => {
      const existing = prev.find(i => i.inventoryId === product.id);
      if (existing) {
        return prev.map(i => i.inventoryId === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { id: crypto.randomUUID(), name: product.name, price: product.price, quantity: 1, inventoryId: product.id }];
    });
  }, []);

  const addByName = useCallback((name: string, price: number, inventoryId: string) => {
    setCart(prev => {
      const existing = prev.find(i => i.inventoryId === inventoryId);
      if (existing) {
        return prev.map(i => i.inventoryId === inventoryId ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { id: crypto.randomUUID(), name, price, quantity: 1, inventoryId }];
    });
    toast({ title: "Lagt til", description: name });
  }, [toast]);

  const repairIdsInCart = useRef<string[]>([]);
  const addRepairToCart = useCallback((name: string, price: number, repairId: string) => {
    repairIdsInCart.current = [...repairIdsInCart.current, repairId];
    setCart(prev => [...prev, { id: crypto.randomUUID(), name, price, quantity: 1 }]);
  }, []);

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.id !== id) return i;
      const newQty = i.quantity + delta;
      return newQty > 0 ? { ...i, quantity: newQty } : i;
    }).filter(i => i.quantity > 0));
  };

  const removeFromCart = (id: string) => setCart(prev => prev.filter(i => i.id !== id));

  const updatePrice = (id: string, newPrice: number) => {
    setCart(prev => prev.map(i => i.id === id ? { ...i, price: newPrice } : i));
  };

  const updateDiscount = (id: string, discount: number, discountAmount?: number) => {
    setCart(prev => prev.map(i => i.id === id ? { ...i, discount, discountAmount } : i));
  };

  const itemsTotal = cart.reduce((sum, i) => {
    const disc = i.discount || 0;
    const discAmt = i.discountAmount || 0;
    const linePrice = i.price * i.quantity;
    if (discAmt > 0) return sum + (linePrice - discAmt * i.quantity);
    return sum + linePrice * (1 - disc / 100);
  }, 0);

  const total = orderDiscount > 0 ? itemsTotal * (1 - orderDiscount / 100) : itemsTotal;

  const handlePayment = async (method: string) => {
    const { data: { session } } = await supabase.auth.getSession();
    await supabase.from("activity_log").insert({
      action: "pos_sale",
      user_id: session?.user.id,
      user_email: session?.user.email,
      details: {
        items: cart.map(i => ({
          name: i.name,
          qty: i.quantity,
          price: i.price,
          discount: i.discount || 0,
          discountAmount: i.discountAmount || 0,
        })),
        total,
        order_discount: orderDiscount,
        payment_method: method,
        location: selectedLocation,
        repair_ids: repairIdsInCart.current,
      },
    });

    for (const rid of repairIdsInCart.current) {
      await supabase.from("repairs").update({ status: 6 }).eq("id", rid);
    }

    setLastOrder({ items: [...cart], total, method, date: new Date(), repairIds: [...repairIdsInCart.current], orderDiscount });
    setShowReceipt(true);
    setCart([]);
    setOrderDiscount(0);
    repairIdsInCart.current = [];

    toast({ title: "Betaling fullført", description: `${method} — kr ${total.toFixed(2)}` });
  };

  const handlePrint = () => {
    window.print();
    toast({ title: "Skriver ut kvittering" });
  };

  const [mobileView, setMobileView] = useState<"products" | "cart">("products");
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="min-h-screen h-[100dvh] flex flex-col bg-background text-foreground relative overflow-hidden">
      <div className="absolute inset-0 bg-mesh pointer-events-none opacity-80" />
      <div className="absolute inset-0 app-grid pointer-events-none opacity-40" />
      <LocationPickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        title="Velg avdeling for kassen"
        description="Hvilken avdeling jobber du fra? Reparasjoner og lager vises for denne avdelingen."
      />
      {/* Header */}
      <header className="relative z-10 border-b border-border/60 bg-background/80 backdrop-blur-xl px-3 md:px-4 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 md:gap-3 min-w-0">
          <div className="h-8 w-8 rounded-lg bg-gradient-accent flex items-center justify-center shadow-lime-glow shrink-0">
            <Zap className="h-4 w-4 text-[hsl(var(--accent-lime-foreground))]" strokeWidth={2.5} />
          </div>
          <h1 className="text-base md:text-lg font-semibold tracking-tight whitespace-nowrap">{brandName} <span className="text-muted-foreground font-normal">Kasse</span></h1>
          <Badge variant="outline" className="hidden md:inline-flex border-[hsl(var(--accent-lime))]/40 text-[hsl(var(--accent-lime))]">{selectedLocation}</Badge>
        </div>

        {/* Tabs + Search in header */}
        <div className="flex items-center gap-2 flex-1 justify-center max-w-lg">
          <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); setSearch(""); }} className="hidden md:block">
            <TabsList className="h-8">
              <TabsTrigger value="products" className="gap-1.5 text-xs px-3 h-7">
                <Package className="h-3.5 w-3.5" /> Produkter
              </TabsTrigger>
              <TabsTrigger value="repairs" className="gap-1.5 text-xs px-3 h-7">
                <Wrench className="h-3.5 w-3.5" /> Ordrer
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="relative hidden md:block w-48 lg:w-64">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              ref={searchRef}
              placeholder={activeTab === "products" ? "Søk produkt..." : "Søk ordre..."}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-8 h-8 text-xs"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Select value={selectedLocation} onValueChange={setSelectedLocation}>
            <SelectTrigger className="w-[130px] md:w-[180px] text-xs md:text-sm bg-card/60 border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {locationNames.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button variant="ghost" size="icon" onClick={toggleTheme}>
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button
            variant={mobileView === "cart" ? "default" : "outline"}
            size="icon"
            className="md:hidden relative"
            onClick={() => setMobileView(mobileView === "cart" ? "products" : "cart")}
          >
            <ShoppingCart className="h-4 w-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </Button>
          <Separator orientation="vertical" className="h-6 hidden md:block" />
          <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
            <Printer className="h-4 w-4" />
            <span>Skriver: Ikke tilkoblet</span>
          </div>
          <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
            <CreditCard className="h-4 w-4" />
            <span>Terminal: Ikke tilkoblet</span>
          </div>
        </div>
      </header>

      <div className="relative z-10 flex-1 min-h-0 flex overflow-hidden">
        {/* Products panel */}
        <div className={`flex-1 min-h-0 flex flex-col overflow-hidden ${mobileView === "cart" ? "hidden md:flex" : "flex"}`}>
          {/* Mobile tabs + search */}
          <div className="md:hidden px-3 pt-3 flex flex-col gap-2">
            <div className="flex gap-2">
              <Button
                variant={activeTab === "products" ? "default" : "outline"}
                size="sm"
                className="flex-1 gap-1.5"
                onClick={() => { setActiveTab("products"); setSearch(""); }}
              >
                <Package className="h-3.5 w-3.5" /> Produkter
              </Button>
              <Button
                variant={activeTab === "repairs" ? "default" : "outline"}
                size="sm"
                className="flex-1 gap-1.5"
                onClick={() => { setActiveTab("repairs"); setSearch(""); }}
              >
                <Wrench className="h-3.5 w-3.5" /> Ordrer
              </Button>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={activeTab === "products" ? "Søk produkt..." : "Søk ordre..."}
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Content based on active tab */}
          {activeTab === "products" ? (
            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-2 md:p-3">
              {search.trim() && (
                <div className="mb-3">
                  <ScrollArea className="max-h-[200px] rounded-lg border bg-card p-2">
                    {filteredProducts.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-4">Ingen treff</p>
                    ) : (
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {filteredProducts.map(product => (
                          <button
                            key={product.id}
                            onClick={() => { addInventoryProduct(product); setSearch(""); }}
                            className="p-2 rounded-lg border bg-background hover:bg-accent text-left transition-colors text-sm"
                          >
                            <p className="font-medium truncate">{product.name}</p>
                            <p className="text-primary font-bold">{cur} {product.price.toFixed(2)}</p>
                          </button>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </div>
              )}
              <POSCategoryBrowser
                onAddToCart={addByName}
                selectedLocation={selectedLocation}
              />
            </div>
          ) : (
            <div className="flex-1 min-h-0 overflow-hidden">
              <POSRepairTab onAddToCart={addRepairToCart} selectedLocation={selectedLocation} searchQuery={search} />
            </div>
          )}
        </div>

        {/* Cart */}
        <div className={`${mobileView === "cart" ? "flex" : "hidden md:flex"} min-h-0 w-full md:w-[380px] md:max-w-[380px]`}>
          <POSCart
            cart={cart}
            onUpdateQuantity={updateQuantity}
            onRemove={removeFromCart}
            onClear={() => { setCart([]); setOrderDiscount(0); repairIdsInCart.current = []; }}
            onPay={handlePayment}
            onUpdatePrice={updatePrice}
            onUpdateDiscount={updateDiscount}
            orderDiscount={orderDiscount}
            onOrderDiscountChange={setOrderDiscount}
            selectedLocation={selectedLocation}
          />
        </div>
      </div>

      <Dialog open={showReceipt} onOpenChange={setShowReceipt}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5" /> Kvittering
            </DialogTitle>
          </DialogHeader>
          {lastOrder && (
            <div className="space-y-3 text-sm" id="receipt-content">
              <div className="text-center">
                <p className="font-bold text-lg">{brandName}</p>
                <p className="text-muted-foreground">{selectedLocation}</p>
                <p className="text-muted-foreground">{formatDate(lastOrder.date, company, { withTime: true })}</p>
              </div>
              <Separator />
              {lastOrder.items.map((item, i) => {
                const disc = item.discount || 0;
                const discAmt = item.discountAmount || 0;
                const linePrice = item.price * item.quantity;
                const lineTotal = discAmt > 0 ? linePrice - discAmt * item.quantity : linePrice * (1 - disc / 100);
                return (
                  <div key={i}>
                    <div className="flex justify-between">
                      <span>{item.quantity}x {item.name}</span>
                      <span>{cur} {lineTotal.toFixed(2)}</span>
                    </div>
                    {disc > 0 && (
                      <p className="text-xs text-muted-foreground ml-4">Rabatt: -{disc}%</p>
                    )}
                    {discAmt > 0 && (
                      <p className="text-xs text-muted-foreground ml-4">Rabatt: -{cur} {discAmt.toFixed(2)}</p>
                    )}
                  </div>
                );
              })}
              <Separator />
              {(lastOrder.orderDiscount || 0) > 0 && (
                <div className="flex justify-between text-muted-foreground">
                  <span>Ordrerabatt</span>
                  <span>-{lastOrder.orderDiscount}%</span>
                </div>
              )}
              <div className="flex justify-between font-bold">
                <span>Totalt</span>
                <span>{cur} {lastOrder.total.toFixed(2)}</span>
              </div>
              <p className="text-center text-muted-foreground">Betalt med {lastOrder.method}</p>
              {company?.invoice_footer && (
                <p className="text-center text-xs text-muted-foreground pt-2 whitespace-pre-line">{company.invoice_footer}</p>
              )}
            </div>
          )}
          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-2" /> Skriv ut
            </Button>
            <Button onClick={() => setShowReceipt(false)}>Ferdig</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default POS;
