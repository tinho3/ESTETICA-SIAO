/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  ShoppingCart,
  Search,
  Plus,
  Minus,
  Trash,
  User,
  CreditCard,
  DollarSign,
  CheckCircle,
  Tag,
  Sparkles,
  ShoppingBag,
  Info
} from "lucide-react";
import { Tenant, User as AppUser, Client, ProductItem } from "../types";
import { DatabaseService, saveDB, getInitialDB } from "../utils/storage";

interface PDVProps {
  tenant: Tenant;
  user: AppUser;
  products: ProductItem[];
  clients: Client[];
  onRefreshData: () => void;
}

interface CartItem {
  product: ProductItem;
  quantity: number;
}

export default function PDV({
  tenant,
  user,
  products,
  clients,
  onRefreshData
}: PDVProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [selectedClientId, setSelectedClientId] = useState("");
  const [discount, setDiscount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState("pix");

  // Cart state
  const [cart, setCart] = useState<CartItem[]>([]);

  // Categories list
  const categories = ["all", "Insumos", "Equipamento", "Vitrine"];

  const handleAddToCart = (prod: ProductItem) => {
    if (prod.stock <= 0) {
      alert(`O produto ${prod.name} está esgotado.`);
      return;
    }

    const existingIndex = cart.findIndex(item => item.product.id === prod.id);
    if (existingIndex > -1) {
      const currentQty = cart[existingIndex].quantity;
      if (currentQty >= prod.stock) {
        alert(`Não é possível adicionar mais unidades. Estoque máximo de ${prod.stock} atingido.`);
        return;
      }
      const updated = [...cart];
      updated[existingIndex].quantity += 1;
      setCart(updated);
    } else {
      setCart([...cart, { product: prod, quantity: 1 }]);
    }
  };

  const handleUpdateQty = (idx: number, qty: number) => {
    if (qty <= 0) {
      handleRemoveItem(idx);
      return;
    }
    const targetItem = cart[idx];
    if (qty > targetItem.product.stock) {
      alert(`Quantidade desejada excede o estoque disponível (${targetItem.product.stock}).`);
      return;
    }
    const updated = [...cart];
    updated[idx].quantity = qty;
    setCart(updated);
  };

  const handleRemoveItem = (idx: number) => {
    setCart(cart.filter((_, i) => i !== idx));
  };

  const handleClearCart = () => {
    setCart([]);
    setDiscount(0);
    setSelectedClientId("");
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      alert("O carrinho está vazio.");
      return;
    }

    const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const finalTotal = Math.max(subtotal - discount, 0);

    DatabaseService.executeAction((db) => {
      // 1. Deduct stock for each item sold
      cart.forEach(item => {
        const dbProd = db.products.find(p => p.id === item.product.id);
        if (dbProd) {
          dbProd.stock = Math.max(dbProd.stock - item.quantity, 0);
        }
      });

      // 2. Log in Ledger
      const buyerLabel = selectedClientId ? clients.find(c => c.id === selectedClientId)?.name : "Consumidor Final";
      const txDesc = `Venda PDV Rápido - ${buyerLabel} (${cart.length} itens)`;

      db.financials.unshift({
        id: `tx-pdv-${Date.now()}`,
        tenantId: tenant.id,
        type: "revenue",
        category: "Venda PDV",
        description: txDesc,
        amount: finalTotal,
        date: new Date().toISOString().split("T")[0],
        status: "paid",
        paymentMethod: paymentMethod
      });

      // 3. Award loyalty points if registered client selected
      if (selectedClientId) {
        const dbClient = db.clients.find(c => c.id === selectedClientId);
        if (dbClient) {
          // 1 point per R$ 10 spent
          const pointsEarned = Math.floor(finalTotal / 10);
          dbClient.loyaltyPoints += pointsEarned;
          
          DatabaseService.addNotification(
            tenant.id,
            "Pontos de Fidelidade",
            `Cliente ${dbClient.name} ganhou +${pointsEarned} pontos de fidelidade!`,
            "success"
          );
        }
      }
    });

    DatabaseService.logActivity(tenant.id, user.id, user.name, `Realizou uma venda rápida no PDV (R$ ${finalTotal.toFixed(2)})`, "PDV");
    DatabaseService.addNotification(tenant.id, "Venda PDV Concluída", `Venda no valor de R$ ${finalTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2 })} realizada com sucesso.`, "success");

    // Clear cart & refresh
    handleClearCart();
    onRefreshData();
  };

  // Filter products
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
                          p.sku.toLowerCase().includes(search.toLowerCase());
    
    const matchesCategory = categoryFilter === "all" ? true : p.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const cartTotal = Math.max(cartSubtotal - discount, 0);

  return (
    <div className="grid lg:grid-cols-3 gap-6 text-left">
      
      {/* PRODUCTS DISPLAY PANEL (2 COLS) */}
      <div className="lg:col-span-2 space-y-4">
        
        {/* FILTERS PANEL */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Pesquisar produto por nome ou SKU do fabricante..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-250 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none"
            />
          </div>

          <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-2 text-xs font-bold rounded-lg uppercase tracking-wider shrink-0 border transition-all ${
                  categoryFilter === cat
                    ? "bg-blue-600 text-white border-transparent"
                    : "bg-slate-50 dark:bg-slate-950 text-slate-450 border-slate-200 dark:border-slate-850"
                }`}
              >
                {cat === "all" ? "Todos" : cat}
              </button>
            ))}
          </div>
        </div>

        {/* PRODUCTS CARDS GRID */}
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
          {filteredProducts.length === 0 ? (
            <div className="sm:col-span-3 bg-white dark:bg-slate-900 p-12 text-center text-slate-400 rounded-2xl border border-slate-200/80 dark:border-slate-850">
              <ShoppingBag className="w-10 h-10 text-slate-300 dark:text-slate-800 mx-auto mb-2" />
              Nenhum produto correspondente.
            </div>
          ) : (
            filteredProducts.map((p) => {
              const isOutOfStock = p.stock <= 0;
              const isLowStock = p.stock <= p.minStock;

              return (
                <div
                  key={p.id}
                  onClick={() => !isOutOfStock && handleAddToCart(p)}
                  className={`bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm flex flex-col justify-between cursor-pointer transition-all hover:shadow-md hover:scale-[1.01] select-none ${
                    isOutOfStock ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                >
                  <div className="space-y-3">
                    {/* Placeholder colored banner/photo */}
                    <div className="w-full h-24 rounded-xl bg-slate-100 dark:bg-slate-950 flex items-center justify-center text-slate-400 font-extrabold text-xs">
                      <ShoppingBag className="w-8 h-8 text-slate-300 dark:text-slate-800" />
                    </div>

                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider mb-0.5">{p.category}</span>
                      <span className="font-extrabold text-xs text-slate-900 dark:text-white block line-clamp-2 leading-snug">
                        {p.name}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-850 pt-3 mt-3 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-black text-slate-950 dark:text-white font-mono block">
                        R$ {p.price.toFixed(2)}
                      </span>
                      <span className={`text-[9px] font-bold mt-0.5 block ${
                        isOutOfStock ? "text-rose-500" : isLowStock ? "text-amber-500" : "text-emerald-500"
                      }`}>
                        {isOutOfStock ? "Esgotado" : `Estoque: ${p.stock} un`}
                      </span>
                    </div>

                    <button
                      disabled={isOutOfStock}
                      className="p-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/10 disabled:bg-slate-300"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* SHOPPING CART / SIDE PANEL (1 COL) */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-850 shadow-sm flex flex-col justify-between h-[550px]">
        <div>
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-4.5 h-4.5 text-blue-500" />
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider">Carrinho PDV</h3>
            </div>
            
            <button
              onClick={handleClearCart}
              className="text-[10px] font-bold uppercase text-rose-500 hover:underline"
            >
              Esvaziar
            </button>
          </div>

          {/* Connected CRM Client Selection (Optional) */}
          <div className="space-y-1 mb-4">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block pl-0.5">Identificar Cliente CRM (Opcional)</label>
            <select
              value={selectedClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
              className="w-full p-2 rounded-xl border border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              <option value="">Consumidor Final (Sem cadastro)</option>
              {clients.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {selectedClientId && (
              <p className="text-[9px] text-emerald-500 font-bold pl-0.5 flex items-center gap-0.5 mt-1">
                <Info className="w-3 h-3" /> Gera pontos de fidelidade para este cliente!
              </p>
            )}
          </div>

          {/* CART ITEMS BREAKDOWN */}
          <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
            {cart.length === 0 ? (
              <span className="text-xs text-slate-400 block py-8 text-center italic">Carrinho vazio. Toque em produtos para adicioná-los.</span>
            ) : (
              cart.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-950/60 text-xs font-semibold border border-slate-100 dark:border-slate-850">
                  <div className="flex-1 min-w-0 pr-2">
                    <span className="text-slate-800 dark:text-slate-200 truncate block">{item.product.name}</span>
                    <span className="text-[10px] text-slate-450 block font-mono">Un: R$ {item.product.price.toFixed(2)}</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-center border border-slate-200 dark:border-slate-850 rounded-lg overflow-hidden bg-white dark:bg-slate-900">
                      <button
                        onClick={() => handleUpdateQty(idx, item.quantity - 1)}
                        className="px-1.5 py-0.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-xs"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-1.5 font-mono text-xs font-bold">{item.quantity}</span>
                      <button
                        onClick={() => handleUpdateQty(idx, item.quantity + 1)}
                        className="px-1.5 py-0.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-xs"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      onClick={() => handleRemoveItem(idx)}
                      className="p-1 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded"
                    >
                      <Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* CART TOTALS & CHECKOUT PANEL */}
        <div className="border-t border-slate-100 dark:border-slate-850 pt-4 space-y-4">
          <div className="space-y-1.5 text-xs font-semibold">
            <div className="flex justify-between text-slate-450">
              <span>Subtotal:</span>
              <span className="font-mono">R$ {cartSubtotal.toFixed(2)}</span>
            </div>
            
            {/* Discount field */}
            <div className="flex items-center justify-between text-rose-500">
              <span>Desconto (R$):</span>
              <input
                type="number"
                value={discount || ""}
                onChange={(e) => setDiscount(Math.max(Number(e.target.value), 0))}
                placeholder="0.00"
                className="w-20 p-1 border border-slate-200 dark:border-slate-850 rounded text-right font-mono text-xs"
              />
            </div>
            
            <div className="h-px bg-slate-100 dark:bg-slate-800 my-2" />
            <div className="flex justify-between text-slate-950 dark:text-white font-extrabold text-sm">
              <span>TOTAL GERAL:</span>
              <span className="font-mono">R$ {cartTotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-450 uppercase block pl-0.5">Forma de Pagamento</span>
            <div className="grid grid-cols-3 gap-1">
              {["pix", "cartao", "dinheiro"].map(method => (
                <button
                  key={method}
                  onClick={() => setPaymentMethod(method)}
                  className={`py-1.5 rounded-lg border text-[10px] font-bold uppercase transition-all ${
                    paymentMethod === method
                      ? "bg-blue-600 text-white border-transparent"
                      : "bg-slate-50 dark:bg-slate-950 text-slate-450 border-slate-200 dark:border-slate-850"
                  }`}
                >
                  {method === "cartao" ? "Cartão" : method}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleCheckout}
            disabled={cart.length === 0}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-lg transition-all disabled:bg-slate-350 disabled:opacity-50"
          >
            Efetivar Venda Rápida
          </button>
        </div>

      </div>

    </div>
  );
}
