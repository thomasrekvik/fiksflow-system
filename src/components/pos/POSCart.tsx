import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Plus, Minus, Trash2, CreditCard, Banknote, Smartphone, X, ShoppingCart, Percent, Frown } from "lucide-react";
import LostCustomerMenu from "./LostCustomerMenu";
import { useCompany } from "@/hooks/use-company";
import { getCurrencySymbol, getVatRate } from "@/lib/formatHelpers";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  inventoryId?: string;
  discount?: number;
  discountAmount?: number;
};

interface Props {
  cart: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onPay: (method: string) => void;
  onUpdatePrice: (id: string, newPrice: number) => void;
  onUpdateDiscount: (id: string, discount: number, discountAmount?: number) => void;
  orderDiscount: number;
  onOrderDiscountChange: (discount: number) => void;
  selectedLocation?: string;
}

const POSCart = ({ cart, onUpdateQuantity, onRemove, onClear, onPay, onUpdatePrice, onUpdateDiscount, orderDiscount, onOrderDiscountChange, selectedLocation }: Props) => {
  const { company } = useCompany();
  const cur = getCurrencySymbol(company);
  const vatRate = getVatRate(company);
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editPriceValue, setEditPriceValue] = useState("");
  const [discountItemId, setDiscountItemId] = useState<string | null>(null);
  const [discountPercent, setDiscountPercent] = useState("");
  const [discountKr, setDiscountKr] = useState("");
  const [showOrderDiscount, setShowOrderDiscount] = useState(false);
  const [orderDiscountValue, setOrderDiscountValue] = useState("");
  const [openLostMenuId, setOpenLostMenuId] = useState<string | null>(null);

  const itemsTotal = cart.reduce((sum, i) => {
    const disc = i.discount || 0;
    const discAmt = i.discountAmount || 0;
    const linePrice = i.price * i.quantity;
    if (discAmt > 0) return sum + (linePrice - discAmt * i.quantity);
    return sum + linePrice * (1 - disc / 100);
  }, 0);

  const total = orderDiscount > 0 ? itemsTotal * (1 - orderDiscount / 100) : itemsTotal;
  const totalMva = total - total / (1 + vatRate / 100);

  const startEditPrice = (id: string, currentPrice: number) => {
    setEditingPriceId(id);
    setEditPriceValue(currentPrice.toString());
  };

  const commitPrice = () => {
    if (editingPriceId) {
      const val = parseFloat(editPriceValue);
      if (!isNaN(val) && val >= 0) onUpdatePrice(editingPriceId, val);
      setEditingPriceId(null);
    }
  };

  const openDiscount = (id: string, currentPercent: number, currentAmount: number) => {
    setDiscountItemId(id);
    setDiscountPercent(currentPercent ? currentPercent.toString() : "");
    setDiscountKr(currentAmount ? currentAmount.toString() : "");
  };

  const commitDiscount = () => {
    if (discountItemId) {
      const pct = parseFloat(discountPercent) || 0;
      const amt = parseFloat(discountKr) || 0;
      if (amt > 0) {
        onUpdateDiscount(discountItemId, 0, amt);
      } else {
        onUpdateDiscount(discountItemId, Math.min(100, Math.max(0, pct)), 0);
      }
      setDiscountItemId(null);
    }
  };

  const openOrderDiscount = () => {
    setOrderDiscountValue(orderDiscount ? orderDiscount.toString() : "");
    setShowOrderDiscount(true);
  };

  const commitOrderDiscount = () => {
    const val = parseFloat(orderDiscountValue) || 0;
    onOrderDiscountChange(Math.min(100, Math.max(0, val)));
    setShowOrderDiscount(false);
  };

  return (
    <div className="w-full md:w-[380px] border-l bg-card flex flex-col">
      <div className="p-4 border-b">
        <h2 className="font-semibold flex items-center gap-2">
          <ShoppingCart className="h-4 w-4" />
          Handlekurv
          {cart.length > 0 && <Badge variant="secondary">{cart.reduce((s, i) => s + i.quantity, 0)}</Badge>}
        </h2>
      </div>

      <ScrollArea className="flex-1 p-4">
        {cart.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <ShoppingCart className="h-10 w-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Handlekurven er tom</p>
            <p className="text-xs">Klikk på et produkt for å legge til</p>
          </div>
        ) : (
          <div className="space-y-2">
            {cart.map(item => {
              const discAmt = item.discountAmount || 0;
              const discPct = item.discount || 0;
              const linePrice = item.price * item.quantity;
              const discounted = discAmt > 0
                ? linePrice - discAmt * item.quantity
                : discPct > 0 ? linePrice * (1 - discPct / 100) : linePrice;
              const isLostOpen = openLostMenuId === item.id;
              return (
                <div key={item.id} className="p-2 rounded-lg border bg-background space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 min-w-0">
                      <button
                        onClick={() => openDiscount(item.id, item.discount || 0, item.discountAmount || 0)}
                        className="text-sm font-medium truncate text-left hover:text-primary transition-colors w-full"
                        title="Klikk for rabatt"
                      >
                        {item.name}
                      </button>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`h-6 w-6 shrink-0 hover:bg-warning/10 ${isLostOpen ? "text-warning bg-warning/10" : "text-warning/70"}`}
                      onClick={() => setOpenLostMenuId(isLostOpen ? null : item.id)}
                      title="Kunde ønsket ikke produktet"
                    >
                      <Frown className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive shrink-0" onClick={() => onRemove(item.id)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => onUpdateQuantity(item.id, -1)}>
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-6 text-center text-xs font-medium">{item.quantity}</span>
                      <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => onUpdateQuantity(item.id, 1)}>
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <div className="flex items-center gap-1">
                      {discPct > 0 && (
                        <Badge variant="secondary" className="text-[9px] px-1 py-0">-{discPct}%</Badge>
                      )}
                      {discAmt > 0 && (
                        <Badge variant="secondary" className="text-[9px] px-1 py-0">-{cur} {discAmt}</Badge>
                      )}
                      {editingPriceId === item.id ? (
                        <Input
                          autoFocus
                          className="w-20 h-6 text-xs text-right"
                          value={editPriceValue}
                          onChange={e => setEditPriceValue(e.target.value)}
                          onBlur={commitPrice}
                          onKeyDown={e => e.key === "Enter" && commitPrice()}
                        />
                      ) : (
                        <button
                          onClick={() => startEditPrice(item.id, item.price)}
                          className="text-sm font-semibold hover:text-primary transition-colors"
                          title="Klikk for å endre pris"
                        >
                          {cur} {discounted.toFixed(2)}
                        </button>
                      )}
                    </div>
                  </div>
                  {isLostOpen && (
                    <LostCustomerMenu
                      item={item}
                      selectedLocation={selectedLocation}
                      onClose={() => setOpenLostMenuId(null)}
                      onSaved={() => {
                        setOpenLostMenuId(null);
                        onRemove(item.id);
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </ScrollArea>

      <div className="p-4 border-t space-y-3">
        <div className="space-y-1 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span>{cur} {(total - totalMva).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>MVA ({vatRate}%)</span>
            <span>{cur} {totalMva.toFixed(2)}</span>
          </div>
          {orderDiscount > 0 && (
            <div className="flex justify-between text-muted-foreground">
              <span>Ordrerabatt</span>
              <span>-{orderDiscount}%</span>
            </div>
          )}
          <Separator />
          <div className="flex justify-between text-lg font-bold">
            <span>Totalt</span>
            <span>{cur} {total.toFixed(2)}</span>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Button className="h-11 text-sm" disabled={cart.length === 0} onClick={() => onPay("Kort")}>
            <CreditCard className="h-4 w-4 mr-1" /> Kort
          </Button>
          <Button className="h-11 text-sm" variant="secondary" disabled={cart.length === 0} onClick={() => onPay("Kontant")}>
            <Banknote className="h-4 w-4 mr-1" /> Kontant
          </Button>
          <Button className="h-11 text-sm" variant="secondary" disabled={cart.length === 0} onClick={() => onPay("Vipps")}>
            <Smartphone className="h-4 w-4 mr-1" /> Vipps
          </Button>
        </div>
        {cart.length > 0 && (
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" size="sm" onClick={openOrderDiscount}>
              <Percent className="h-3 w-3 mr-1" /> Rabatt
            </Button>
            <Button variant="outline" size="sm" onClick={onClear}>
              <X className="h-3 w-3 mr-1" /> Tøm kurv
            </Button>
          </div>
        )}
      </div>

      {/* Item discount dialog */}
      <Dialog open={!!discountItemId} onOpenChange={() => setDiscountItemId(null)}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-sm">
              <Percent className="h-4 w-4" /> Rabatt på vare
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Prosent (%)</Label>
              <Input
                autoFocus
                type="number"
                min="0"
                max="100"
                placeholder="0"
                value={discountPercent}
                onChange={e => { setDiscountPercent(e.target.value); setDiscountKr(""); }}
                onKeyDown={e => e.key === "Enter" && commitDiscount()}
              />
            </div>
            <div className="text-center text-xs text-muted-foreground">eller</div>
            <div>
              <Label className="text-xs">Beløp ({cur})</Label>
              <Input
                type="number"
                min="0"
                placeholder="0"
                value={discountKr}
                onChange={e => { setDiscountKr(e.target.value); setDiscountPercent(""); }}
                onKeyDown={e => e.key === "Enter" && commitDiscount()}
              />
            </div>
          </div>
          <DialogFooter>
            <Button size="sm" onClick={commitDiscount}>Lagre</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Order discount dialog */}
      <Dialog open={showOrderDiscount} onOpenChange={setShowOrderDiscount}>
        <DialogContent className="sm:max-w-xs">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-sm">
              <Percent className="h-4 w-4" /> Rabatt på hele bestillingen
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label className="text-xs">Prosent (%)</Label>
            <Input
              autoFocus
              type="number"
              min="0"
              max="100"
              placeholder="0"
              value={orderDiscountValue}
              onChange={e => setOrderDiscountValue(e.target.value)}
              onKeyDown={e => e.key === "Enter" && commitOrderDiscount()}
            />
          </div>
          <DialogFooter>
            <Button size="sm" onClick={commitOrderDiscount}>Lagre</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default POSCart;
